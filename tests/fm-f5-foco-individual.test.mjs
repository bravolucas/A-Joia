import test from 'node:test';
import assert from 'node:assert/strict';
import {opcoesFocoIndividualF5,focosVigentesF5,definirFocoIndividualF5,projetarFocosIndividuaisF5} from '../src/treinador/focoIndividualF5.js';
import {projetarTreinoHistoria,ajustarCondicaoTreinoHistoria} from '../src/treinador/treinamentoHistoria.js';
const p={id:'p',nome:'Atleta',clubeNome:'A',posicao:'MC',idade:21,ovr:70,potencial:90,condicaoHistoria:85};
const q={...p,id:'q',posicao:'GOL'};
const t={modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030,fase:'calendario',calendarioRecentes:[{ano:2030,data:2,escalacao:{clube:'A'}}]};
const c={tecnico:t,mundo:{jogadores:[p,q,{...p,id:'b',clubeNome:'B'}]}};
const acao=(id,foco)=>({id,foco,clube:'A',ano:2030});
test('F5: foco requer atleta do clube e função com aptidão, sem mutar save',()=>{
 assert.ok(opcoesFocoIndividualF5(p).some(f=>f.id==='organizador'));
 assert.strictEqual(definirFocoIndividualF5(c,acao('p','goleiro')),c);
 assert.strictEqual(definirFocoIndividualF5(c,acao('b','organizador')),c);
 assert.strictEqual(definirFocoIndividualF5({...c,tecnico:{...t,partidaManualHistoria:{}}},acao('p','organizador')).tecnico.partidaManualHistoria!==undefined,true);
 const n=definirFocoIndividualF5(c,acao('p','organizador'));assert.equal(focosVigentesF5(n.tecnico)[0].foco,'organizador');
 assert.equal(c.tecnico.focosIndividuaisF5,undefined);
 assert.deepEqual(focosVigentesF5({...n.tecnico,ano:2031}),[]);
 assert.deepEqual(focosVigentesF5(definirFocoIndividualF5(n,acao('p','coletivo')).tecnico),[]);
});
test('F5: foco de recuperação e função alteram só prontidão temporária',()=>{
 let n=definirFocoIndividualF5(c,acao('p','organizador'));n=definirFocoIndividualF5(n,acao('q','recuperacao'));
 const micro={sessoes:[{tipo:'tecnica'},{tipo:'tatica'}],carga:6,bonus:.5};
 const f=projetarFocosIndividuaisF5(n.tecnico,[p,q],micro,'intenso');assert.equal(f.length,2);
 assert.equal(f[0].bonus,.7);assert.equal(f[1].carga,0);assert.equal(f[1].bonus,0);
 const treino={...micro,focosF5:f,sessoesF5:micro.sessoes};
 assert.equal(ajustarCondicaoTreinoHistoria(q,treino).condicaoHistoria,85);
 assert.equal(ajustarCondicaoTreinoHistoria(p,treino).ovr,70);
 assert.ok(ajustarCondicaoTreinoHistoria(p,treino).ovrEfetivoHistoria>ajustarCondicaoTreinoHistoria(p,micro).ovrEfetivoHistoria);
 assert.equal(projetarFocosIndividuaisF5(n.tecnico,[q],micro,'intenso').length,1);
 assert.equal(projetarFocosIndividuaisF5(n.tecnico,[p],micro,'recuperacao').length,0);
});
test('F5: projeção real incorpora somente foco válido e não duplica na recarga',()=>{
 const n=definirFocoIndividualF5(c,acao('p','recuperacao'));
 const r=projetarTreinoHistoria(n.tecnico,[p,q],{data:2.4});
 assert.equal(r.focosF5[0].id,'p');assert.equal(r.focosF5[0].bonus,0);
 assert.ok(!r.lesoes.some(e=>e.atleta.id==='p'));
 assert.deepEqual(r,projetarTreinoHistoria(JSON.parse(JSON.stringify(n.tecnico)),[q,p],{data:2.4}));
});
