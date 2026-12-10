import test from 'node:test';
import assert from 'node:assert/strict';
import {IDBFactory} from 'fake-indexeddb';
import {abrirPersistenciaSegmentadaHistoria,gravarUniversoSegmentadoHistoria,carregarUniversoSegmentadoHistoria,carregarAnoSegmentadoHistoria} from '../src/simulacao/persistenciaSegmentadaHistoria.js';
const edicao=(ano,nome)=>({ano,nome,jogos:[{casa:'A',fora:'B',golsCasa:2,golsFora:1}],texto:'História ⚽'});
const universo=()=>({versao:1,anos:[2026,2027],edicoes:[edicao(2026,'Liga'),edicao(2027,'Copa')],atletas:{a:{id:'a',historico:[2026,2027]}},clubes:{A:{nome:'A'}}});
const abrir=async(factory=new IDBFactory())=>abrirPersistenciaSegmentadaHistoria({indexedDB:factory});
function transacao(db,acao){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('segmentos','readwrite'),loja=tx.objectStore('segmentos');
  acao(loja,tx);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error??Error('abortada'));
 });
}
test('recarrega save completo, consulta ano isolado e reutiliza segmentos após recarga',async()=>{
 const factory=new IDBFactory();let db=await abrir(factory);
 const u=universo(),p=await gravarUniversoSegmentadoHistoria(db,'A',u);
 assert.equal(p.revisao,1);assert.equal(p.metricas.segmentosGravados,2);
 db.close();db=await abrir(factory);
 const l=await carregarUniversoSegmentadoHistoria(db,'A');
 assert.deepEqual(l.universo,u);assert.deepEqual((await carregarAnoSegmentadoHistoria(db,'A',2027)).edicoes,[u.edicoes[1]]);
 assert.equal(await carregarAnoSegmentadoHistoria(db,'A',9999),null);
 const novo={...l.universo,anos:[...l.universo.anos,2028],edicoes:[...l.universo.edicoes,edicao(2028,'Liga')]};
 const q=await gravarUniversoSegmentadoHistoria(db,'A',novo,l);
 assert.deepEqual(q.metricas,{segmentosGravados:1,segmentosReutilizados:2,segmentosRemovidos:0});
 assert.equal(q.revisao,2);assert.deepEqual((await carregarUniversoSegmentadoHistoria(db,'A')).universo,novo);
 db.close();
});
test('duas gravações concorrentes da mesma revisão: uma vence, a outra não sobrescreve',async()=>{
 const db=await abrir(),u=universo(),p=await gravarUniversoSegmentadoHistoria(db,'A',u);
 const a={...u,edicoes:[...u.edicoes,edicao(2028,'A')]},b={...u,edicoes:[...u.edicoes,edicao(2028,'B')]};
 const r=await Promise.allSettled([gravarUniversoSegmentadoHistoria(db,'A',a,p),gravarUniversoSegmentadoHistoria(db,'A',b,p)]);
 assert.equal(r.filter(x=>x.status==='fulfilled').length,1);assert.match(r.find(x=>x.status==='rejected').reason.message,/conflito de revisão/);
 const vencedor=r.find(x=>x.status==='fulfilled').value;
 assert.deepEqual((await carregarUniversoSegmentadoHistoria(db,'A')).universo,vencedor.universo);
 await assert.rejects(gravarUniversoSegmentadoHistoria(db,'A',u),/conflito de revisão/);
 db.close();
});
test('falha no meio da transação reverte escritas, exclusões e cabeçalho',async()=>{
 const db=await abrir(),u=universo(),p=await gravarUniversoSegmentadoHistoria(db,'A',u);
 const novo={...u,edicoes:[{...u.edicoes[0],nome:'Alterada'},edicao(2028,'Nova')]};
 const original=db.transaction.bind(db);
 // Falha deliberada na publicação do cabeçalho depois de agendar put/delete.
 const proxy={transaction(...args){
  const tx=original(...args),store=tx.objectStore.bind(tx);
  tx.objectStore=(...a)=>{const s=store(...a),put=s.put.bind(s);s.put=(v,k)=>{if(k[1]==='manifesto')throw Error('Falha injetada');return put(v,k);};return s;};
  return tx;
 }};
 await assert.rejects(gravarUniversoSegmentadoHistoria(proxy,'A',novo,p),/Falha injetada/);
 const l=await carregarUniversoSegmentadoHistoria(db,'A');
 assert.equal(l.revisao,1);assert.deepEqual(l.universo,u);
 assert.equal(await carregarAnoSegmentadoHistoria(db,'A',2028),null);
 const q=await gravarUniversoSegmentadoHistoria(db,'A',novo,l);
 assert.equal(q.revisao,2);assert.deepEqual((await carregarUniversoSegmentadoHistoria(db,'A')).universo,novo);
 assert.equal(await carregarAnoSegmentadoHistoria(db,'A',2027),null);db.close();
});
test('segmento ausente é detectado e não substituído silenciosamente; slots isolados',async()=>{
 const db=await abrir(),u=universo(),p=await gravarUniversoSegmentadoHistoria(db,'A',u);
 await gravarUniversoSegmentadoHistoria(db,'B',u);
 await transacao(db,s=>s.delete(['A','ano',2026,1]));
 await assert.rejects(carregarUniversoSegmentadoHistoria(db,'A'),/segmento inválido ou ausente/);
 await assert.rejects(gravarUniversoSegmentadoHistoria(db,'A',{...u,edicoes:[...u.edicoes,edicao(2028,'Nova')]},p),/segmento reutilizado ausente/);
 assert.deepEqual((await carregarUniversoSegmentadoHistoria(db,'B')).universo,u);
 await assert.rejects(gravarUniversoSegmentadoHistoria(db,'B',u,p),/snapshot anterior inválido/);
 assert.equal(await carregarUniversoSegmentadoHistoria(db,'C'),null);db.close();
});
test('recusa banco de produção',async()=>{
 await assert.rejects(abrirPersistenciaSegmentadaHistoria({indexedDB:new IDBFactory(),nomeBanco:'ajoia-carreiras'}),/banco não experimental/);
});
