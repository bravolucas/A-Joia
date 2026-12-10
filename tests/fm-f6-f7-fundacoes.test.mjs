import test from 'node:test';
import assert from 'node:assert/strict';
import {pautaConversasF6,painelVestiarioHistoria} from '../src/treinador/convivenciaHistoria.js';
import {agirScoutingHistoria,pesquisarScoutingHistoria} from '../src/treinador/scoutingHistoria.js';
test('F6: prioridade de conversas usa minutagem real e não altera moral ou promessas',()=>{
 const elenco=[{id:'a',nome:'A',idade:28},{id:'b',nome:'B',idade:20}];
 const t={modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030,gestao:{clube:'A',elenco},convivenciaHistoria:{versao:1,clube:'A',ano:2030,acordos:[{id:'a',papel:'titular',jogos:Array.from({length:8},()=>({minutos:0,duracao:90}))},{id:'b',papel:'titular',jogos:[{minutos:0,duracao:90}]}],partidas:[]},calendarioRecentes:[0,1,2].map(i=>({ano:2030,partidaId:String(i),escalacao:{clube:'A'},prorrogacao:true,cargaFisicaHistoria:[['a',90]]}))};
 const antes=JSON.stringify(t),r=pautaConversasF6(t);
 assert.equal(r.length,1);assert.equal(r[0].id,'a');assert.equal(r[0].status,'pedido_transferencia');
 assert.equal(painelVestiarioHistoria(t).jogadores[0].participacaoRecente,.75);
 assert.equal(JSON.stringify(t),antes);assert.deepEqual(pautaConversasF6({...t,modalidade:'express'}),[]);
});
test('F7: atributos em bandas apenas após aprofundamento, sem dados exatos',()=>{
 const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030},mundo:{jogadores:[{id:'1',nome:'Jogador',clubeNome:'B',posicao:'ATA',idade:20,ovr:80,potencial:92}]}};
 const acao=(c,tipo)=>agirScoutingHistoria(c,{tipo,id:'1',clube:'A',ano:2030});
 const a=acao(c,'relatorio'),b=acao(a,'aprofundar');
 assert.equal(pesquisarScoutingHistoria(a)[0].relatorio.atributosObservadosF7,undefined);
 const r=pesquisarScoutingHistoria(b)[0].relatorio.atributosObservadosF7;
 assert.equal(Object.values(r).flatMap(Object.values).length,15);
 for(const faixa of Object.values(r).flatMap(Object.values))assert.ok(faixa[0]>=1&&faixa[1]<=20&&faixa[1]-faixa[0]===4);
 assert.equal(pesquisarScoutingHistoria({...b,tecnico:{...b.tecnico,ano:2031}})[0].relatorio,null);
 assert.strictEqual(b.mundo,c.mundo);
});
