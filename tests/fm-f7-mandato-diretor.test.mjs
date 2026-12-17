import test from 'node:test';
import assert from 'node:assert/strict';
import {configurarMandatoDiretorF7,mandatoDiretorF7,avancarMandatoDiretorF7} from '../src/treinador/mandatoDiretorF7.js';
import {registrarAcompanhamentoMensalF2} from '../src/treinador/acompanhamentoMensalF2.js';
import {VERSAO_ECONOMIA} from '../src/simulacao/economia.js';
const ctx={clube:'A',ano:2030,investimentoMax:60,salarioTotalMax:4,limite:3};
const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'A',ano:2030,fase:'calendario',gestao:{clube:'A',ano:2030,saldo:100,tetoSalarial:20,elenco:[],comissao:[{id:'diretor-esportivo',profissionalId:'d',ano:2030,salario:1}]}},mundo:{jogadores:[{id:'1',nome:'Alvo 1',clubeNome:'B',posicao:'GOL',idade:20,ovr:65,valor:50,salario:3,contrato:2,economia:VERSAO_ECONOMIA},{id:'2',nome:'Alvo 2',clubeNome:'C',posicao:'ZAG',idade:20,ovr:99,valor:30,salario:3,contrato:2,economia:VERSAO_ECONOMIA}]}};
function jogar(c,id,extra={}){const j={clube:'A',ano:2030,partidaId:id,data:2.2,casa:'A',fora:'B',golsCasa:1,golsFora:0,escalacao:{clube:'A'},...extra};return avancarMandatoDiretorF7(c,{...c,tecnico:registrarAcompanhamentoMensalF2(c.tecnico,j)},j);}
test('F7: mandato periódico respeita limites agregados, persistência e não movimenta recursos',()=>{
 let a=configurarMandatoDiretorF7(c,'diretor',ctx);const g=a.tecnico.gestao;
 for(let i=1;i<=3;i++){a=jogar(a,String(i));assert.equal(mandatoDiretorF7(a.tecnico).partidas,i);assert.equal(mandatoDiretorF7(a.tecnico).relatorio,null);}
 a=JSON.parse(JSON.stringify(a));const dup=jogar(a,'3');assert.equal(mandatoDiretorF7(dup.tecnico).partidas,3);
 const b=jogar(a,'4'),d=mandatoDiretorF7(b.tecnico),r=d.relatorio.plano;
 assert.equal(d.partidas,0);assert.ok(r.escolhidos.length>0);assert.ok(r.escolhidos.reduce((n,x)=>n+x.valorEstimado,0)<=60);assert.ok(r.escolhidos.reduce((n,x)=>n+x.salarioEstimado,0)<=4);
 assert.ok(r.escolhidos.every(x=>x.faixaObservada===null));assert.equal(r.caixaProjetado,100-r.escolhidos.reduce((n,x)=>n+x.valorEstimado,0));
 assert.strictEqual(b.mundo,a.mundo);assert.strictEqual(b.tecnico.gestao,a.tecnico.gestao);assert.deepEqual(b.tecnico.gestao,g);assert.equal(b.tecnico.scoutingHistoria,undefined);
 assert.strictEqual(configurarMandatoDiretorF7(b,'diretor',ctx),b);
});
test('F7: revogação, troca de responsável, escopo e resultados não confirmados',()=>{
 const a=configurarMandatoDiretorF7(c,'diretor',ctx);
 assert.equal(mandatoDiretorF7(jogar(a,'wo',{wo:true}).tecnico).partidas,0);
 assert.equal(mandatoDiretorF7(configurarMandatoDiretorF7(a,'manual',ctx).tecnico),null);
 assert.equal(mandatoDiretorF7({...a.tecnico,ano:2031}),null);
 assert.equal(mandatoDiretorF7({...a.tecnico,gestao:{...a.tecnico.gestao,comissao:[]}}),null);
 assert.throws(()=>configurarMandatoDiretorF7(c,'diretor',{...ctx,investimentoMax:-1}));
 assert.throws(()=>configurarMandatoDiretorF7(c,'diretor',{...ctx,salarioTotalMax:1.5}));
 assert.throws(()=>configurarMandatoDiretorF7({...c,tecnico:{...c.tecnico,modalidade:'express'}},'diretor',ctx));
});
