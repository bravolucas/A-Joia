import test from 'node:test';
import assert from 'node:assert/strict';
import {opcoesAprendizadoPosicionalF5,metaAprendizadoPosicionalF5,escolherPosicaoAprendidaF5,aplicarPosicaoAprendidaF5} from '../src/simulacao/aprendizadoPosicionalF5.js';
import {podeAtuarNaVaga} from '../src/simulacao/escalacaoApta.js';
import {definirFocoIndividualF5,consultarFocoIndividualF5,registrarExposicaoIndividualF5,posicoesEvolucaoF5} from '../src/treinador/focoIndividualF5.js';
import {diaMedicoHistoria} from '../src/treinador/departamentoMedicoHistoria.js';
const p={id:'p',clubeNome:'A',posicao:'MC',idade:20,ovr:70,potencial:90,posicoesSecundarias:[{posicao:'MEI',apto:false}]};
test('F5: novas posições próximas, sem aptidão imediata e sem goleiro de linha',()=>{
 const op=opcoesAprendizadoPosicionalF5(p);assert.deepEqual(op.map(x=>x.posicao),['VOL','MEI']);
 assert.equal(podeAtuarNaVaga(p,'MEI'),false);
 assert.deepEqual(opcoesAprendizadoPosicionalF5({...p,posicao:'GOL'}),[]);
 assert.deepEqual(opcoesAprendizadoPosicionalF5({...p,idade:33}),[]);
 assert.deepEqual(opcoesAprendizadoPosicionalF5({...p,emprestimo:{}}),[]);
 const meta=metaAprendizadoPosicionalF5(p);assert.ok(meta>=36&&meta<=90);
 assert.equal(escolherPosicaoAprendidaF5(p,[{funcao:'posicao:MEI',dias:meta-1}]),null);
 assert.equal(escolherPosicaoAprendidaF5(p,[{funcao:'posicao:MEI',dias:meta}]),'MEI');
 const n=aplicarPosicaoAprendidaF5(p,'MEI');assert.equal(podeAtuarNaVaga(n,'MEI'),true);
 assert.equal(podeAtuarNaVaga(p,'MEI'),false);assert.equal(n.ovr,p.ovr);assert.equal(n.posicao,p.posicao);
 assert.strictEqual(aplicarPosicaoAprendidaF5(n,'MEI'),n);
 assert.strictEqual(aplicarPosicaoAprendidaF5(p,'GOL'),p);
});
test('F5: plano posicional usa somente técnica/tática, preserva foco exclusivo e respeita confirmação anual',()=>{
 let c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030,fase:'calendario'},mundo:{jogadores:[p]}};
 c=definirFocoIndividualF5(c,'p','posicao:MEI');assert.equal(consultarFocoIndividualF5(c,p).posicao,'MEI');
 const meta=metaAprendizadoPosicionalF5(p);
 for(let i=0;i<Math.ceil(meta/3);i++){
  const data=1+(i+1)*7/28,dia=diaMedicoHistoria(2030,data),tipos=['tecnica','tatica','fisico','descanso','tecnica','recuperacao'],treino={chave:'j'+dia,clube:'A',ano:2030,anterior:dia-7,dia,sessoesF5:tipos.map((tipo,j)=>({dia:dia-6+j,tipo})),lesoes:[]};
  c={...c,tecnico:registrarExposicaoIndividualF5(c,{...c.tecnico,ultimoTreinoHistoria:treino},{ano:2030,data,escalacao:{clube:'A',treinoHistoria:treino}})};
 }
 assert.equal(c.tecnico.exposicaoIndividualF5.registros[0].dias,Math.ceil(meta/3)*3);
 assert.equal(posicoesEvolucaoF5(c.tecnico,[p],2030,'A').get('p'),'MEI');
 assert.equal(posicoesEvolucaoF5(c.tecnico,[p],2031,'A').size,0);
 assert.equal(podeAtuarNaVaga(c.mundo.jogadores[0],'MEI'),false);
 assert.throws(()=>definirFocoIndividualF5(c,'p','posicao:GOL'));
});
