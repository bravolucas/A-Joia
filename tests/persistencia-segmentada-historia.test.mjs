import test from 'node:test';
import assert from 'node:assert/strict';
import {IDBFactory} from 'fake-indexeddb';
import {abrirPersistenciaSegmentadaHistoria,gravarUniversoSegmentadoHistoria,carregarUniversoSegmentadoHistoria,carregarAnoSegmentadoHistoria,criarConsultaSegmentadaHistoria} from '../src/simulacao/persistenciaSegmentadaHistoria.js';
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

test('manifesto v2 leve: consulta anual não lê restante; leitura completa detecta ausência',async()=>{
 const db=await abrir(),u=universo();await gravarUniversoSegmentadoHistoria(db,'A',u);
 const chaves=[],original=db.transaction.bind(db);
 const proxy={transaction(...args){
  const tx=original(...args),store=tx.objectStore.bind(tx);
  tx.objectStore=(...a)=>{const s=store(...a),get=s.get.bind(s);s.get=k=>{chaves.push(k);return get(k);};return s;};
  return tx;
 }};
 assert.deepEqual((await carregarAnoSegmentadoHistoria(proxy,'A',2027)).edicoes,[u.edicoes[1]]);
 assert.deepEqual(chaves,[['A','manifesto'],['A','ano',2027,1]]);
 await transacao(db,s=>s.delete(['A','restante',1]));
 assert.deepEqual((await carregarAnoSegmentadoHistoria(db,'A',2027)).edicoes,[u.edicoes[1]]);
 await assert.rejects(carregarUniversoSegmentadoHistoria(db,'A'),/estado principal ausente/);db.close();
});
test('lê manifesto experimental v1 e migra atomicamente para manifesto com selos v3',async()=>{
 const db=await abrir(),u=universo(),p=await gravarUniversoSegmentadoHistoria(db,'A',u);
 // Simula registro da revisão experimental anterior, sem reescrever os segmentos.
 await transacao(db,s=>{
  const r=s.get(['A','manifesto']);
  r.onsuccess=()=>{
   const {restanteRevisao,...h}=r.result;
   s.put({...h,versao:1,restante:p.plano.restante},['A','manifesto']);
   s.delete(['A','restante',restanteRevisao]);
  };
 });
 const l=await carregarUniversoSegmentadoHistoria(db,'A');
 assert.deepEqual(l.universo,u);
 const n={...l.universo,edicoes:[...l.universo.edicoes,edicao(2028,'Liga')]};
 const q=await gravarUniversoSegmentadoHistoria(db,'A',n,l);
 assert.equal(q.metricas.segmentosReutilizados,0);assert.equal(q.metricas.segmentosGravados,3);
 assert.equal((await carregarUniversoSegmentadoHistoria(db,'A')).integridade,true);
 assert.deepEqual((await carregarUniversoSegmentadoHistoria(db,'A')).universo,n);db.close();
});

test('cache usa LRU, preserva revisão reutilizada e não permite mutação do segmento',async()=>{
 const db=await abrir(),u=universo(),p=await gravarUniversoSegmentadoHistoria(db,'A',u);
 const q=criarConsultaSegmentadaHistoria(db,{maxAnos:1,maxBytes:100000});
 const primeira=await q.consultarAno('A',2026);primeira.edicoes[0].nome='Mutação';
 assert.equal((await q.consultarAno('A',2026)).edicoes[0].nome,'Liga');
 assert.equal(q.metricas().acertos,1);assert.equal(q.metricas().anos,1);
 const n={...u,edicoes:[...u.edicoes,edicao(2028,'Nova')]};
 const v=await gravarUniversoSegmentadoHistoria(db,'A',n,p);
 await q.consultarAno('A',2026);assert.equal(q.metricas().acertos,2);
 await q.consultarAno('A',2027);assert.equal(q.metricas().expulsoes,1);
 await q.consultarAno('A',2026);assert.equal(q.metricas().faltas,3);
 const a={...n,edicoes:[{...u.edicoes[0],nome:'Corrigida'},...n.edicoes.slice(1)]};
 await gravarUniversoSegmentadoHistoria(db,'A',a,v);
 assert.equal((await q.consultarAno('A',2026)).edicoes[0].nome,'Corrigida');
 assert.equal(q.metricas().faltas,4);assert.equal(q.metricas().anos,1);
 q.limpar('A');assert.equal(q.metricas().anos,0);assert.equal(q.metricas().bytes,0);db.close();
});
test('cache limitado por bytes, isolamento de slots e detecção de segmento ausente mesmo em cache',async()=>{
 const db=await abrir(),u=universo();await gravarUniversoSegmentadoHistoria(db,'A',u);
 await gravarUniversoSegmentadoHistoria(db,'B',{...u,edicoes:[edicao(2026,'Outra carreira')]});
 const pequeno=criarConsultaSegmentadaHistoria(db,{maxBytes:1});
 assert.equal((await pequeno.consultarAno('A',2026)).edicoes[0].nome,'Liga');assert.equal(pequeno.metricas().anos,0);
 const q=criarConsultaSegmentadaHistoria(db,{maxAnos:3,maxBytes:100000});
 await q.consultarAno('A',2026);assert.equal((await q.consultarAno('B',2026)).edicoes[0].nome,'Outra carreira');
 await transacao(db,s=>s.delete(['A','ano',2026,1]));
 await assert.rejects(q.consultarAno('A',2026),/segmento inválido ou ausente/);
 assert.equal((await q.consultarAno('B',2026)).edicoes[0].nome,'Outra carreira');assert.equal(q.metricas().anos,1);db.close();
});

test('detecta modificação de conteúdo na mesma chave e revisão, inclusive em cache',async()=>{
 const db=await abrir(),u=universo();await gravarUniversoSegmentadoHistoria(db,'A',u);
 const q=criarConsultaSegmentadaHistoria(db,{maxBytes:100000});
 assert.equal((await q.consultarAno('A',2026)).edicoes[0].nome,'Liga');
 await transacao(db,s=>{const r=s.get(['A','ano',2026,1]);r.onsuccess=()=>{const v=r.result;v.edicoes[0].jogos[0].golsCasa=9;s.put(v,['A','ano',2026,1]);};});
 await assert.rejects(q.consultarAno('A',2026),/Integridade histórica divergente/);
 assert.equal(q.metricas().anos,0);
 await assert.rejects(carregarAnoSegmentadoHistoria(db,'A',2026),/Integridade histórica divergente/);
 await assert.rejects(carregarUniversoSegmentadoHistoria(db,'A'),/Integridade histórica divergente/);
 assert.equal((await carregarAnoSegmentadoHistoria(db,'A',2027)).edicoes[0].nome,'Copa');db.close();
});
test('detecta corrupção no restante sem bloquear consulta a ano íntegro',async()=>{
 const db=await abrir(),u=universo();await gravarUniversoSegmentadoHistoria(db,'A',u);
 await transacao(db,s=>{const r=s.get(['A','restante',1]);r.onsuccess=()=>{const v=r.result;v.atletas.a.historico.push(2099);s.put(v,['A','restante',1]);};});
 await assert.rejects(carregarUniversoSegmentadoHistoria(db,'A'),/Integridade histórica divergente/);
 assert.deepEqual((await carregarAnoSegmentadoHistoria(db,'A',2026)).edicoes,[u.edicoes[0]]);db.close();
});
test('selo detecta alteração de Blob comprimido e metadados, preserva registros íntegros',async()=>{
 const db=await abrir(),u=universo();u.edicoes[0].texto='Á⚽'.repeat(200000);
 await gravarUniversoSegmentadoHistoria(db,'A',u,null,{opcoesCodec:{limiarBlob:1}});
 assert.deepEqual((await carregarAnoSegmentadoHistoria(db,'A',2026)).edicoes,[u.edicoes[0]]);
 await transacao(db,s=>{const r=s.get(['A','ano',2026,1]);r.onsuccess=()=>{const v=r.result;assert.ok(v.dados instanceof Blob);v.dados=new Blob([v.dados.slice(0,-1),new Uint8Array([255])]);s.put(v,['A','ano',2026,1]);};});
 await assert.rejects(carregarAnoSegmentadoHistoria(db,'A',2026),/Integridade histórica divergente/);db.close();
});
