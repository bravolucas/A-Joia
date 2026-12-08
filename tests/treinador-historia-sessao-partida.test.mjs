import test from 'node:test';
import assert from 'node:assert/strict';
import {iniciarSessaoPartidaHistoria as iniciar,avancarSessaoPartidaHistoria as avancar,decidirSessaoPartidaHistoria as decidir,resultadoSessaoPartidaHistoria as resultado,painelSessaoPartidaHistoria as painel} from '../src/treinador/sessaoPartidaHistoria.js';
import {PARAMETROS_DISCIPLINA_HISTORIA as D,taxasDinamicasHistoria,criarEstadoDinamicoHistoria} from '../src/simulacao/dinamicaPartidaHistoria.js';
const sem={...D,amareloPorMinuto:0,vermelhoPorMinuto:0};
const vagas=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','MEI','ATA','ATA'];
const titulares=vagas.map((vaga,i)=>({vaga,jogador:{id:String(i),nome:'Titular '+i,posicao:vaga,ovr:70,condicaoHistoria:100}}));
const banco=['ATA','MC','ZAG','LE','LD','GOL'].map((posicao,i)=>({id:'r'+i,nome:'Reserva '+i,posicao,ovr:85,condicaoHistoria:100}));
const contexto={semente:'sessao-teste',pro:'A',contra:'B',escalacao:{clube:'A',titulares,banco}};
const taxas={pro:1.6,contra:1.3};
test('segmentação e recarga não alteram a simulação sem novas decisões',()=>{
 const s=iniciar(taxas,contexto),unica=avancar(s,90,sem);
 const meio=avancar(s,45,sem);
 const duas=avancar(JSON.parse(JSON.stringify(meio)),90,sem);
 assert.deepEqual(resultado(duas),resultado(unica));assert.equal(s.estado.ate,0);
 assert.throws(()=>resultado(meio));assert.throws(()=>avancar(meio,45,sem));
});
test('troca manual muda somente o futuro e não usa jogador inapto',()=>{
 const meio=avancar(iniciar(taxas,contexto),45,sem);
 assert.throws(()=>decidir(meio,{tipo:'troca',sai:'9',entra:'r1'}));
 const com=decidir(meio,{tipo:'troca',sai:'9',entra:'r0'});
 assert.equal(painel(com).trocasRestantes,4);
 assert.throws(()=>decidir(com,{tipo:'troca',sai:'10',entra:'r0'}));
 const fim=avancar(com,90,sem);
 assert.deepEqual(fim.finalizacoes.filter(f=>f.minuto<=45),meio.finalizacoes);
 assert.equal(fim.estado.participantes.find(p=>p.id==='9').fim,45);
 assert.equal(fim.estado.participantes.find(p=>p.id==='r0').inicio,46);
 assert.equal(fim.estado.substituicoes.length,1);
});
test('mudança tática vale apenas a partir do minuto seguinte',()=>{
 const meio=avancar(iniciar(taxas,contexto),30,sem);
 const com=decidir(meio,{tipo:'tatica',estilo:'atacar'});
 assert.deepEqual(taxasDinamicasHistoria(taxas,com.estado,30),taxasDinamicasHistoria(taxas,meio.estado,30));
 assert.ok(taxasDinamicasHistoria(taxas,com.estado,31).pro>taxasDinamicasHistoria(taxas,meio.estado,31).pro);
 assert.throws(()=>decidir(meio,{tipo:'tatica',estilo:'invalido'}));
});
test('desgaste durante o jogo afeta a capacidade sem modificar OVR',()=>{
 const s=criarEstadoDinamicoHistoria(contexto);
 assert.deepEqual(taxasDinamicasHistoria(taxas,s,1),taxas);
 const fim=taxasDinamicasHistoria(taxas,s,90);
 assert.ok(fim.pro<taxas.pro);assert.ok(fim.contra>taxas.contra);
 assert.ok(s.participantes.every(p=>p.ovr===70));
 const meio=avancar(iniciar(taxas,contexto),45,sem);assert.ok(painel(meio).campo.every(p=>p.condicaoAtual<100));
});
test('cinco trocas e três janelas, sem retorno de substituído',()=>{
 let s=iniciar(taxas,contexto);
 for(const [sai,entra] of [['9','r0'],['6','r1']])s=decidir(s,{tipo:'troca',sai,entra});
 s=avancar(s,20,sem);s=decidir(s,{tipo:'troca',sai:'2',entra:'r2'});
 s=avancar(s,40,sem);s=decidir(s,{tipo:'troca',sai:'4',entra:'r3'});s=decidir(s,{tipo:'troca',sai:'1',entra:'r4'});
 s=avancar(s,60,sem);
 assert.equal(painel(s).trocasRestantes,0);assert.equal(painel(s).janelasRestantes,0);
 assert.throws(()=>decidir(s,{tipo:'troca',sai:'0',entra:'r5'}));
 assert.equal(avancar(s,90,sem).estado.substituicoes.length,5);
});
