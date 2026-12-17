import test from 'node:test';
import assert from 'node:assert/strict';
import {perfilCalibracaoHistoria} from '../src/simulacao/calibracaoHistoria.js';
import {taxasPartidaTecnico,probabilidadesMotorTecnico} from '../src/simulacao/motorPartidaTecnico.js';
import {simularFinalizacoesHistoria} from '../src/simulacao/finalizacoesHistoria.js';
import {criarEstadoDinamicoHistoria,taxasDinamicasHistoria,simularDinamicaHistoria,PARAMETROS_DISCIPLINA_HISTORIA as D} from '../src/simulacao/dinamicaPartidaHistoria.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
test('perfis opt-in por liga, padrão preservado e mando simétrico',()=>{
 assert.equal(perfilCalibracaoHistoria('brasileirao'),null);
 assert.equal(perfilCalibracaoHistoria('constructor'),null);
 const a={forca:70},b={forca:70};
 assert.deepEqual(taxasPartidaTecnico(a,b,0),{pro:1.28,contra:1.28});
 assert.deepEqual(taxasPartidaTecnico({...a,calibracaoHistoria:'brasileirao'},b,.13),taxasPartidaTecnico(a,b,.13));
 for(const liga of ['alemanha','espanha']){
  const x={...a,calibracaoHistoria:liga},t=taxasPartidaTecnico(x,b,.13),v=taxasPartidaTecnico(b,x,-.13);
  assert.equal(t.pro,v.contra);assert.equal(t.contra,v.pro);
  assert.ok(t.pro>t.contra);
  const p=probabilidadesMotorTecnico(x,b,.13);assert.ok(Math.abs(p.vitoria+p.empate+p.derrota-1)<1e-10);
 }
 assert.ok(taxasPartidaTecnico({...a,calibracaoHistoria:'alemanha'},b,0).pro>taxasPartidaTecnico({...a,calibracaoHistoria:'espanha'},b,0).pro);
});
test('qualidade média de chance ajusta volume sem alterar a identidade entre gols e lances',()=>{
 const p=perfilCalibracaoHistoria('espanha');let chutes=0,gols=0;
 for(let i=0;i<500;i++){
  const j=simularFinalizacoesHistoria({pro:1.5,contra:1.1},geradorTecnico('calibracao|'+i),{calibracao:p});
  assert.equal(j.pro+j.contra,j.finalizacoes.filter(f=>f.desfecho==='gol').length);
  assert.ok(j.finalizacoes.every(f=>f.xg>0&&f.xg<1));
  gols+=j.pro+j.contra;chutes+=j.finalizacoes.length;
 }
 assert.ok(chutes/500>22);assert.ok(Math.abs(gols/500-2.6)<.25);
});
test('sessão mantém configuração após serialização e partidas antigas não recebem perfil retroativo',()=>{
 const sem={...D,amareloPorMinuto:0,vermelhoPorMinuto:0,lesaoPorMinuto:0};
 const ctx={semente:'calibrada',manual:true,pro:'A',contra:'B',calibracaoHistoria:'alemanha'};
 const taxas={pro:1.4,contra:1.1};
 const r=simularDinamicaHistoria(taxas,null,ctx,{disciplina:sem}),p=simularDinamicaHistoria(taxas,null,ctx,{duracao:45,disciplina:sem});
 const fim=simularDinamicaHistoria(taxas,null,{estado:JSON.parse(JSON.stringify(p.dinamicaHistoria))},{inicio:45,duracao:45,disciplina:sem});
 assert.deepEqual([...p.finalizacoes,...fim.finalizacoes],r.finalizacoes);
 assert.deepEqual(fim.dinamicaHistoria.calibracaoHistoria,perfilCalibracaoHistoria('alemanha'));
 assert.equal(criarEstadoDinamicoHistoria({...ctx,calibracaoHistoria:undefined}).calibracaoHistoria,undefined);
});
test('segunda substituição na vaga compara com titular original',()=>{
 const p=(id,ovr,inicio,fim)=>({id,ovr,vaga:'ATA',posicao:'ATA',inicio,fim});
 const e={participantes:[p('a',70,1,30),p('b',90,31,60),p('c',80,61,90)],substituicoes:[{minuto:31,sai:{id:'a'},entra:{id:'b'}},{minuto:61,sai:{id:'b'},entra:{id:'c'}}],disciplina:[],oponentes:[],genericosPro:[]};
 const taxas={pro:1.4,contra:1.1};
 const r=taxasDinamicasHistoria(taxas,e,70);
 assert.ok(r.pro>taxas.pro);assert.ok(r.contra<taxas.contra);
});
