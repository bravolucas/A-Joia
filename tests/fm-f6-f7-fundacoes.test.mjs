import test from 'node:test';
import assert from 'node:assert/strict';
import {pautaConversasF6,painelVestiarioHistoria,agirConvivenciaHistoria,avaliarExpectativaHistoria} from '../src/treinador/convivenciaHistoria.js';
import {agirScoutingHistoria,pesquisarScoutingHistoria,planejarMissaoScoutingF7,estadoScoutingHistoria} from '../src/treinador/scoutingHistoria.js';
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
 assert.equal(Object.values(r).flatMap(Object.values).length,24);
 assert.equal(r.goleiro,undefined);
 assert.ok(r.mental.movimentacao);
 const goleiro={...c,mundo:{jogadores:[{...c.mundo.jogadores[0],posicao:'GOL'}]}};
 const avaliado=acao(acao(goleiro,'relatorio'),'aprofundar');
 const bandasGoleiro=pesquisarScoutingHistoria(avaliado)[0].relatorio.atributosObservadosF7;
 assert.equal(Object.keys(bandasGoleiro.goleiro).length,5);
 assert.ok(bandasGoleiro.goleiro.segurancaMaos.every(v=>v>=1&&v<=20));
 for(const faixa of Object.values(r).flatMap(Object.values))assert.ok(faixa[0]>=1&&faixa[1]<=20&&faixa[1]-faixa[0]===4);
 assert.equal(pesquisarScoutingHistoria({...b,tecnico:{...b.tecnico,ano:2031}})[0].relatorio,null);
 assert.strictEqual(b.mundo,c.mundo);
});


test('F6: conversa não elimina pedido de saída, não modifica promessa e rejeita ações fora do contexto',()=>{
 const acordo={id:'1',papel:'titular',jogos:Array.from({length:8},()=>({minutos:0,duracao:90})),conversa:false};
 const t={modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030,fase:'calendario',gestao:{clube:'A',elenco:[{id:'1',nome:'A'}]},convivenciaHistoria:{versao:1,clube:'A',ano:2030,acordos:[acordo],partidas:[]}};
 const c={tecnico:t},acao={tipo:'conversa-f6',id:'1',ano:2030,clube:'A',resposta:'saida'};
 const novo=agirConvivenciaHistoria(c,acao),a=novo.tecnico.convivenciaHistoria.acordos[0];
 assert.equal(a.conversa,true);assert.equal(a.conversaF6.resposta,'saida');assert.equal(avaliarExpectativaHistoria(a).status,'pedido_transferencia');
 assert.equal(a.papel,acordo.papel);assert.strictEqual(a.jogos,acordo.jogos);
 assert.strictEqual(agirConvivenciaHistoria(novo,acao),novo);assert.strictEqual(agirConvivenciaHistoria(c,{...acao,resposta:'oportunidades'}),c);
 assert.strictEqual(agirConvivenciaHistoria(c,{...acao,resposta:'__proto__'}),c);
 const manual={tecnico:{...t,partidaManualHistoria:{}}};assert.strictEqual(agirConvivenciaHistoria(manual,acao),manual);
});
test('F7: missão usa filtros públicos, créditos existentes e autorização não reutilizável',()=>{
 const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030,fase:'calendario'},mundo:{jogadores:[{id:'1',nome:'Alvo A',clubeNome:'B',liga:'br',posicao:'ATA',idade:20,ovr:81},{id:'2',nome:'Alvo B',clubeNome:'C',liga:'br',posicao:'ATA',idade:21,ovr:60},{id:'3',nome:'Outro',clubeNome:'C',liga:'br',posicao:'MC',idade:20,ovr:90}]}};
 const filtros={posicao:'ATA',idadeMax:21,liga:'br',limite:2},p=planejarMissaoScoutingF7(c,filtros);
 assert.deepEqual(p.alvos.map(x=>x.id),['1','2']);assert.ok(p.alvos.every(x=>!Object.hasOwn(x,'ovr')));
 const acao={tipo:'missao-f7',clube:'A',ano:2030,filtros,chaveMissao:p.chave},n=agirScoutingHistoria(c,acao),s=estadoScoutingHistoria(n);
 assert.equal(s.gastos,2);assert.equal(s.missoesF7.length,1);assert.deepEqual(s.missoesF7[0].ids,['1','2']);assert.strictEqual(n.mundo,c.mundo);
 assert.strictEqual(agirScoutingHistoria(n,acao),n);assert.strictEqual(agirScoutingHistoria(c,{...acao,chaveMissao:'obsoleta'}),c);
 assert.equal(planejarMissaoScoutingF7(c,{...filtros,delegada:true}),null);
 assert.equal(planejarMissaoScoutingF7(c,null),null);
 assert.equal(estadoScoutingHistoria({...n,tecnico:{...n.tecnico,ano:2031}}).missoesF7,undefined);
});
