import test from 'node:test';
import assert from 'node:assert/strict';
import {pesosAutoriaHistoria,multiplicadorAutoriaHistoria} from '../src/simulacao/atributosAutoriaHistoria.js';
import {codificarAtributosHistoria,GRUPOS_ATRIBUTOS_HISTORIA,perfilAtletaHistoria} from '../src/simulacao/perfilAtletaHistoria.js';
import {atribuirAutoriaHistoria} from '../src/treinador/autoriaPartidaHistoria.js';
import {gerarLancesAoJogar} from '../src/simulacao/lancesMundo.js';
import {elencosParaLigasRapidas} from '../src/jogador/escalacoesLigasRapido.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
test('peso relativo ao OVR é limitado e a ausência é neutra',()=>{
 const a=Object.fromEntries(Object.values(GRUPOS_ATRIBUTOS_HISTORIA).flat().map(k=>[k,70]));
 const p={id:1,ovr:70,posicao:'ATA',atributosHistoria:codificarAtributosHistoria(a)};
 assert.deepEqual(pesosAutoriaHistoria(p),[100,100]);
 assert.equal(multiplicadorAutoriaHistoria({}),1);assert.equal(multiplicadorAutoriaHistoria({pesosAutoriaHistoria:[200,1]}),1);
 assert.equal(multiplicadorAutoriaHistoria({pesosAutoriaHistoria:[130,70]}),1.3);
 assert.equal(multiplicadorAutoriaHistoria({pesosAutoriaHistoria:[130,70]},true),.7);
 for(let i=0;i<99;i++){const p={id:i,ovr:i+1,posicao:'MC'};assert.ok(pesosAutoriaHistoria(p).every(v=>v>=70&&v<=130));}
});
test('autoria do clube controlado favorece finalizador sem mudar placar ou minutos',()=>{
 const a={id:'a',nome:'A',ovr:70,posicao:'ATA',pesosAutoriaHistoria:[130,70]},b={...a,id:'b',nome:'B',pesosAutoriaHistoria:[70,130]};
 let golsA=0,golsB=0;
 for(let i=0;i<600;i++){
  const j={partidaId:'teste-'+i,casa:'X',fora:'Y',golsCasa:2,golsFora:0,escalacao:{clube:'X',titulares:[a,b].map(jogador=>({vaga:'ATA',jogador})),banco:[]},cronologia:[{tipo:'gol',time:'X',lado:'casa',minuto:20},{tipo:'gol',time:'X',lado:'casa',minuto:80}]};
  const r=atribuirAutoriaHistoria(j);assert.equal(r.golsCasa,2);assert.equal(r.golsFora,0);
  assert.deepEqual(r.cronologia.map(e=>e.minuto),[20,80]);
  for(const [id,assist] of r.lancesAtletas[0].gols){if(id==='a')golsA++;else golsB++;assert.notEqual(id,assist);}
 }
 assert.ok(golsA>golsB*1.25);
});
test('IA: pesos de passe favorecem assistências, sem atribuir eventos a ausentes',()=>{
 const elenco=[{id:'a',setor:'ATA',ovr:70,pesosAutoriaHistoria:[100,130]},{id:'b',setor:'ATA',ovr:70,pesosAutoriaHistoria:[100,70]},{id:'c',setor:'ATA',ovr:70,pesosAutoriaHistoria:[100,100]},{id:'fora',setor:'ATA',ovr:99,pesosAutoriaHistoria:[130,130]}];
 const ficha={minutos:['a',90,'b',90,'c',90],titulares:3};let aa=0,ab=0;
 for(let i=0;i<500;i++){const d=gerarLancesAoJogar(ficha,elenco,3,1,geradorTecnico('autoria-'+i));assert.equal(d.gols.length,3);for(const [id,assist,min] of d.gols){assert.notEqual(id,'fora');assert.notEqual(assist,'fora');assert.notEqual(id,assist);assert.ok(min>=1&&min<=90);if(assist==='a')aa++;if(assist==='b')ab++;}}
 assert.ok(aa>ab*1.15);
 const p={id:1,nome:'Atleta',clubeNome:'X',posicao:'MC',ovr:70};
 assert.equal(elencosParaLigasRapidas([p]).X[0].pesosAutoriaHistoria,undefined);
 assert.deepEqual(elencosParaLigasRapidas([p],{atributosHistoria:true}).X[0].pesosAutoriaHistoria,pesosAutoriaHistoria(p));
});
