import test from 'node:test';
import assert from 'node:assert/strict';
import {iniciarLivroH6,registrarPartidaH6} from '../src/jogador/historia2/participacao.js';
import {iniciarCicloH,projetarCicloH,resumirCicloFechadoH} from '../src/jogador/historia2/cicloTemporada.js';
const attrs=Object.fromEntries(['velocidade','drible','finalizacao','passe','defesa','fisico'].map(a=>[a,60]));
const c={museuId:'h16',ano:2030,idade:20,posicao:'ATA',attrs,potencial:Object.fromEntries(Object.keys(attrs).map(a=>[a,90]))};
const rodadas=[1.1,1.3,2.1,2.3,2.6,3.1].map((data,i)=>({rodada:i+1,data,casa:i%2===0,adversario:'B'+i}));
const novo=(rs=rodadas)=>iniciarCicloH(c,iniciarLivroH6(c,{ano:2030,clube:'A',ligaPropria:{liga:'brasileirao',rodadas:rs,indice:0}},{optIn:true}));
function jogar(card,i,{ficha=true,titular=true,competicao='liga'}={}){
 const r=card.ligaPropria.rodadas[i];
 const j={ano:card.ano,data:r.data,competicao,casa:r.casa?'A':r.adversario,fora:r.casa?r.adversario:'A',golsCasa:1,golsFora:1,lances:ficha?{jogou:true,titular,minutos:titular?90:30,gols:0,assist:0}:null};
 return registrarPartidaH6(card,j,'liga|brasileirao|'+r.rodada);
}
const avancar=(card,i)=>({...card,ligaPropria:{...card.ligaPropria,indice:i,concluida:i===card.ligaPropria.rodadas.length}});
test('ciclo: janela incompleta não gera evolução; fechamento usa calendário independente',()=>{
 let a=novo();a=avancar(jogar(a,0),1);
 assert.equal(projetarCicloH(a).projecao.mesesObservados,0);
 a=avancar(jogar(a,1),2);
 const h=projetarCicloH(a);assert.equal(h.projecao.mesesObservados,1);assert.equal(h.janelas[0].estado,'projetada');assert.equal(h.janelas[1].estado,'aberta');assert.equal(c.attrs.passe,60);
 assert.deepEqual(projetarCicloH(JSON.parse(JSON.stringify(a))),h);
});
test('ciclo: rodada consumida sem registro e copa não preenchem denominador',()=>{
 let a=novo();a=jogar(a,0);a=jogar(a,1,{competicao:'Copa'});
 a=avancar(a,2);
 const h=projetarCicloH(a);assert.equal(h.janelas[0].estado,'registro-ausente');assert.equal(h.projecao.mesesObservados,0);
});
test('ciclo: meses de edição negativos não viram datas civis falsas',()=>{
 const rs=rodadas.map(r=>({...r,data:r.data-5}));let a=novo(rs);a=avancar(jogar(jogar(a,0),1),2);
 const h=projetarCicloH(a);assert.equal(h.janelas[0].mes,1);assert.equal(h.janelas[0].desde,-4);assert.equal(h.projecao.mesesObservados,1);
});
test('ciclo: tendência e carga exigem fichas; ausência não significa banco',()=>{
 let a=novo();for(let i=0;i<5;i++)a=jogar(a,i,{titular:i<3});a=avancar(a,5);
 const h=projetarCicloH(a);assert.equal(h.titularidade.status,'rotacao');assert.equal(h.titularidade.titularidades,3);assert.equal(h.carga.disponibilidade,null);
 let b=novo();for(let i=0;i<5;i++)b=jogar(b,i,{ficha:i!==4});b=avancar(b,5);
 assert.equal(projetarCicloH(b).titularidade.status,null);assert.equal(projetarCicloH(b).carga.minutosLiga,null);
});
test('ciclo: resumo anual preserva OVR real, sem aplicar saldo e sem duplicar',()=>{
 let a=novo();for(let i=0;i<rodadas.length;i++)a=jogar(a,i);a={...avancar(a,rodadas.length),ovrDepois:65};
 const b=resumirCicloFechadoH(a);assert.equal(b.resumoCicloH.ovrAnualReal,65);assert.equal(b.resumoCicloH.aplicado,false);assert.equal(b.resumoCicloH.projecao.mesesObservados,2);
 assert.equal(a.resumoCicloH,undefined);assert.equal(resumirCicloFechadoH(b),b);
 assert.equal(projetarCicloH({...a,livroH6:{...a.livroH6,conflito:true}}),null);
 const legado={ano:2030};assert.equal(resumirCicloFechadoH(legado),legado);
});
test('ciclo: fechamento inconsistente não consolida evolução',()=>{
 let a=avancar(jogar(jogar(novo(),0),1),2);
 a={...a,ligaPropria:{...a.ligaPropria,concluida:true}};
 assert.equal(projetarCicloH(a),null);
 assert.equal(resumirCicloFechadoH(a),a);
});
test('ciclo: calendário fora de doze janelas não omite rodadas da auditoria',()=>{
 const rs=rodadas.map((r,i)=>i===rodadas.length-1?{...r,data:13.1}:r);
 const a=novo(rs);
 assert.equal(projetarCicloH(a),null);
 assert.ok(projetarCicloH(novo()));
});

test('ciclo: carga legada inválida não vira minutos conhecidos',()=>{
 const a=avancar(jogar(novo(),0),1);for(const minutos of [null,-1,91,'90']){
 const b=structuredClone(a);b.livroH6.partidas[0].ficha.minutos=minutos;assert.equal(projetarCicloH(b).carga.minutosLiga,null);
 }
 assert.equal(projetarCicloH(a).carga.minutosLiga,90);
});
test('ciclo: calendário não admite adversário vazio ou o próprio clube',()=>{
 for(const adversario of ['',' ','A'])assert.equal(projetarCicloH(novo(rodadas.map((r,i)=>i===0?{...r,adversario}:r))),null);
});
