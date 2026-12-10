import test from 'node:test';
import assert from 'node:assert/strict';
import {planejarArquivoSegmentadoHistoria,recomporArquivoSegmentadoHistoria,codificarSegmentoAnoHistoria,lerSegmentoAnoHistoria,decodificarArquivoSegmentadoHistoria} from '../src/simulacao/arquivoHistoricoSegmentado.js';
const e=(ano,nome)=>({ano,nome,campeao:'Clube '+nome,jogos:{partidas:[[0,1,2,0]],sumulas:'á⚽',lancesAtletas:[1,2]},extra:{preservar:true}});
const fixture=()=>({versao:1,anos:[2026,2027],clubes:{A:{historico:[{ano:2026}]}},edicoes:[e(2026,'A'),e(2027,'B'),e(2026,'C')],atletas:{'id:1':{historico:[]}},campoFuturo:{teste:[null,1]}});
test('reconstrói JSON e ordem de edições intercaladas, sem modificar o original',()=>{
 const u=fixture(),antes=JSON.stringify(u),p=planejarArquivoSegmentadoHistoria(u);
 assert.deepEqual(p.alterados,[2026,2027]);assert.deepEqual(p.removidos,[]);
 assert.equal(JSON.stringify(recomporArquivoSegmentadoHistoria(p.manifesto,p.restante,p.segmentos)),antes);
 assert.equal(JSON.stringify(u),antes);
 const vazio={versao:1,edicoes:[],anos:[]},v=planejarArquivoSegmentadoHistoria(vazio);
 assert.deepEqual(recomporArquivoSegmentadoHistoria(v.manifesto,v.restante,v.segmentos),vazio);
});
test('novo ano reutiliza segmentos antigos; alteração, remoção e reordenação são detectadas',()=>{
 const u=fixture(),p=planejarArquivoSegmentadoHistoria(u);
 const n={...u,anos:[...u.anos,2028],edicoes:[...u.edicoes,e(2028,'D')]};
 const q=planejarArquivoSegmentadoHistoria(n,p);
 assert.deepEqual(q.alterados,[2028]);assert.equal(q.segmentos.get(2026),p.segmentos.get(2026));assert.equal(q.segmentos.get(2027),p.segmentos.get(2027));
 const r=planejarArquivoSegmentadoHistoria({...n,edicoes:[{...u.edicoes[0],campeao:'Outro'},u.edicoes[2],n.edicoes[3]]},q);
 assert.deepEqual(r.alterados,[2026]);assert.deepEqual(r.removidos,[2027]);assert.equal(r.segmentos.get(2028),q.segmentos.get(2028));
 const reordenado=planejarArquivoSegmentadoHistoria({...u,edicoes:[u.edicoes[2],u.edicoes[1],u.edicoes[0]]},p);assert.deepEqual(reordenado.alterados,[2026]);
 const restaurado=planejarArquivoSegmentadoHistoria(JSON.parse(JSON.stringify(u)),p);assert.deepEqual(restaurado.alterados,[2026,2027]);
});
test('leitura sob demanda abre apenas o ano pedido, preservando gzip e formato pequeno',async()=>{
 const u=fixture();u.edicoes[0].texto='Á⚽'.repeat(200000);const p=planejarArquivoSegmentadoHistoria(u),disco=new Map();
 for(const [ano,s] of p.segmentos)disco.set('ano:'+ano,await codificarSegmentoAnoHistoria(s,{limiarBlob:1}));
 assert.equal(disco.get('ano:2026').formatoArquivo,'ajoia-universo-gzip-v1');assert.ok(disco.get('ano:2026').dados instanceof Blob);
 const lidos=[];const carregar=async k=>{lidos.push(k);return disco.get(k);};
 assert.deepEqual(await lerSegmentoAnoHistoria(p.manifesto,2027,carregar),p.segmentos.get(2027));assert.deepEqual(lidos,['ano:2027']);
 assert.equal(await lerSegmentoAnoHistoria(p.manifesto,9999,carregar),null);assert.equal(lidos.length,1);
 assert.deepEqual(await decodificarArquivoSegmentadoHistoria(p.manifesto,p.restante,carregar),u);
 disco.delete('ano:2026');await assert.rejects(decodificarArquivoSegmentadoHistoria(p.manifesto,p.restante,carregar),/segmento inválido ou ausente/);
});
test('rejeita manifesto corrompido, índices duplicados, segmentos trocados e campos ausentes',()=>{
 const p=planejarArquivoSegmentadoHistoria(fixture()),m=p.manifesto;
 const verificar=(manifesto=m,restante=p.restante,segmentos=p.segmentos)=>recomporArquivoSegmentadoHistoria(manifesto,restante,segmentos);
 assert.throws(()=>verificar({...m,ordem:[...m.ordem,m.ordem[0]]}),/índice duplicado/);
 assert.throws(()=>verificar({...m,ordem:m.ordem.slice(1)}),/ordem incompleta/);
 assert.throws(()=>verificar({...m,anos:[...m.anos,m.anos[0]]}),/descritor anual/);
 assert.throws(()=>verificar(m,p.restante,new Map([[2026,p.segmentos.get(2027)],[2027,p.segmentos.get(2026)]])),/segmento inválido/);
 assert.throws(()=>verificar(m,{versao:1}),/campos principais/);
 assert.throws(()=>planejarArquivoSegmentadoHistoria({versao:1,edicoes:[{nome:'Sem ano'}]}),/ano válido/);
});
