import test from 'node:test';
import assert from 'node:assert/strict';
import {cargaDaPartidaHistoria as carga,fadigaEntrePartidasHistoria as fadiga,condicaoAtletaHistoria as condicao,disponibilidadeFisicaHistoria as disponibilidade,overEmCampoHistoria as over} from '../src/treinador/condicaoFisicaHistoria.js';
const jogo=(id,data,minutos=90)=>({partidaId:id,ano:2030,data,escalacao:{clube:'A'},dinamicaHistoria:{participantes:[{id:'p',inicio:1,fim:minutos}]}});
const ler=(j,data)=>fadiga(j,'A',2030,data).get('p')||0;
test('descanso reduz fadiga e após sete dias recupera totalmente',()=>{
 const j=jogo('1',3);assert.equal(ler([j],3),28);assert.equal(ler([j],3+3.5/28),14);assert.equal(ler([j],3.25),0);
});
test('minutos reais, prorrogação, banco e expulsão afetam carga',()=>{
 assert.deepEqual(carga(jogo('1',3,120),'A'),[['p',120]]);
 assert.equal(ler([jogo('1',3,45)],3),14);
 assert.equal(ler([jogo('1',3,0)],3),0);
 assert.equal(ler([jogo('1',3),jogo('2',3)],3),56);
});
test('deduplicação, recarga, clubes, edições e datas futuras',()=>{
 const j=jogo('1',3),outro={...jogo('2',3),escalacao:{clube:'B'}},anterior={...jogo('3',3),ano:2029};
 assert.equal(ler(JSON.parse(JSON.stringify([j,j,outro,anterior,jogo('4',4)])),3),28);
 assert.equal(ler([{...j,data:undefined}],3),0);
});
test('condição não modifica capacidade permanente e é exclusiva do História',()=>{
 const original={id:'p',ovr:80},c=condicao(original,50);
 assert.equal(c.condicaoHistoria,50);assert.equal(c.ovr,80);assert.equal(over(c),75);assert.deepEqual(original,{id:'p',ovr:80});
 const t={modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030,calendarioRecentes:[jogo('1',3)]};
 assert.equal(disponibilidade(t,{data:3}).get('p'),28);
 assert.equal(disponibilidade({...t,modalidade:'express'},{data:3}).size,0);
 assert.equal(disponibilidade(t).size,0);
});
test('registro compacto da copa equivale à súmula completa',()=>{
 const j=jogo('1',3,60),compacto={partidaId:j.partidaId,ano:j.ano,data:j.data,escalacao:j.escalacao,cargaFisicaHistoria:carga(j,'A')};
 assert.equal(ler([j],3),ler([compacto],3));
});
