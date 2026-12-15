import test from 'node:test';
import assert from 'node:assert/strict';
import {microcicloEntrePartidasF5} from '../src/treinador/treinoSemanalF5.js';
import {projetarTreinoHistoria,aplicarTreinoProjetadoHistoria,definirPlanoTreinoHistoria,ajustarCondicaoTreinoHistoria} from '../src/treinador/treinamentoHistoria.js';
const t={modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:'A',calendarioRecentes:[{ano:2030,data:2,escalacao:{clube:'A'}}]};
const elenco=Array.from({length:22},(_,i)=>({id:String(i),nome:'Atleta '+i,ovr:75,condicaoHistoria:85}));
test('F5: intervalo congestionado prioriza recuperação e não contabiliza jogo como treino',()=>{
 const r=microcicloEntrePartidasF5({anterior:100,dia:102,plano:'intenso'});
 assert.deepEqual(r,{sessoes:[{dia:101,tipo:'recuperacao'}],carga:-2,bonus:0,exposicaoRisco:0});
 assert.equal(microcicloEntrePartidasF5({anterior:100,dia:101,plano:'intenso'}),null);
 assert.equal(microcicloEntrePartidasF5({anterior:100,dia:108,plano:'invalido'}),null);
});
test('F5: janela longa limita sete dias, distingue intensidades e mantém tetos',()=>{
 const a=microcicloEntrePartidasF5({anterior:100,dia:120,plano:'intenso'}),b=microcicloEntrePartidasF5({anterior:100,dia:120,plano:'recuperacao'});
 assert.equal(a.sessoes.length,7);assert.equal(a.sessoes[0].dia,113);assert.equal(a.sessoes.at(-1).dia,119);
 assert.ok(a.sessoes.some(s=>s.tipo==='fisico'));assert.equal(a.carga,8);
 assert.ok(b.carga<0&&b.bonus===0);assert.ok(a.exposicaoRisco>b.exposicaoRisco);
 assert.ok(a.bonus<=1.4);
});
test('F5: rotina canônica usa microciclo e replay não duplica efeitos',()=>{
 const n=definirPlanoTreinoHistoria(t,'intenso'),p=projetarTreinoHistoria(n,elenco,{data:2.4});
 assert.equal(p.carga,8);assert.equal(p.sessoesF5.length,7);
 assert.deepEqual(p,projetarTreinoHistoria(JSON.parse(JSON.stringify(n)),[...elenco].reverse(),{data:2.4}));
 const salvo=aplicarTreinoProjetadoHistoria(n,p);assert.strictEqual(aplicarTreinoProjetadoHistoria(salvo,p),salvo);
 const a=ajustarCondicaoTreinoHistoria(elenco[0],p),b=ajustarCondicaoTreinoHistoria(elenco[0],p,{penalidade:10,diasRestantes:3});
 assert.equal(a.condicaoHistoria,77);assert.equal(b.condicaoHistoria,75);assert.equal(b.ovr,75);
 assert.equal(ajustarCondicaoTreinoHistoria(elenco[0],{carga:8,bonus:1.4},{penalidade:10,diasRestantes:3}).condicaoHistoria,67);
});
