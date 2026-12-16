import test from 'node:test';
import assert from 'node:assert/strict';
import {iniciarLivroH6,registrarPartidaH6} from '../src/jogador/historia2/participacao.js';
import {iniciarBaseMensalH4,observarLigaH4} from '../src/jogador/historia2/integracaoMensal.js';
const attrs=Object.fromEntries(['velocidade','drible','finalizacao','passe','defesa','fisico'].map(a=>[a,60]));
const c={museuId:'m',ano:2030,idade:20,posicao:'ATA',attrs,potencial:Object.fromEntries(Object.keys(attrs).map(a=>[a,90]))};
const rodadas=[{rodada:1,data:-4.8,casa:true,adversario:'B'},{rodada:2,data:-4.3,casa:false,adversario:'C'},{rodada:3,data:-3.8,casa:true,adversario:'D'},{rodada:4,data:-3.2,casa:false,adversario:'E'}];
const base=()=>({ano:2030,clube:'A',ligaPropria:{liga:'liga-teste',rodadas,indice:0}});
const iniciar=()=>iniciarBaseMensalH4(c,iniciarLivroH6(c,base(),{optIn:true}),{optIn:true});
function jogar(card,i,{ficha=true,adversario}={}){
 const r=rodadas[i],adv=adversario||r.adversario;
 const j={ano:2030,competicao:'liga',data:r.data,casa:r.casa?'A':adv,fora:r.casa?adv:'A',golsCasa:1,golsFora:1,lances:ficha?{jogou:true,titular:true,minutos:90,gols:0,assist:1}:null};
 const k={...card,ligaPropria:{...card.ligaPropria,indice:i+1}};
 return registrarPartidaH6(k,j,'liga|liga-teste|'+r.rodada);
}
test('H4 janela europeia só encerra com todas as rodadas previstas',()=>{
 let k=iniciar();assert.ok(k.baseMensalH4);assert.equal(observarLigaH4(k).projecao.mesesObservados,0);
 k=jogar(k,0);assert.equal(observarLigaH4(k).janelas[0].fechada,false);
 k=jogar(k,1);const m=observarLigaH4(k);
 assert.equal(m.projecao.mesesObservados,1);assert.equal(m.janelas[0].mesCalendario,7);assert.equal(m.janelas[0].ano,2029);
 assert.equal(m.minutos,180);assert.equal(m.titularidades,2);assert.ok(m.projecao.saldo.passe>0);
 assert.equal(m.janelas[1].aceita,false);assert.equal(c.attrs.passe,60);
 assert.deepEqual(observarLigaH4(JSON.parse(JSON.stringify(k))),m);
});
test('H4 rejeita janela com registro ausente, ficha insuficiente ou adversário incorreto',()=>{
 let k=jogar(iniciar(),1);assert.equal(observarLigaH4(k).janelas[0].aceita,false);
 k=jogar(jogar(iniciar(),0),1,{ficha:false});assert.equal(observarLigaH4(k).janelas[0].aceita,false);
 k=jogar(jogar(iniciar(),0),1,{adversario:'X'});assert.equal(observarLigaH4(k),null);
});
test('H4 não usa copas para preencher rodadas e não grava em legado',()=>{
 const a=base();assert.equal(iniciarBaseMensalH4(c,a,{optIn:true}),a);
 let k=jogar(iniciar(),0);
 k=registrarPartidaH6({...k,ligaPropria:{...k.ligaPropria,indice:2}},{ano:2030,competicao:'Copa',data:-4.2,casa:'A',fora:'C',golsCasa:0,golsFora:0,lances:{jogou:true,titular:true,minutos:90,gols:0,assist:0}},'copa-1');
 assert.equal(observarLigaH4(k).janelas[0].aceita,false);
 assert.equal(observarLigaH4(k).rodadasRegistradas,1);
});
test('H4 base preservada e meses recalculados sem duplicar evolução',()=>{
 const a=iniciar(),b=iniciarBaseMensalH4({...c,attrs:{...attrs,passe:80}},a,{optIn:true});assert.equal(b,a);
 let k=a;for(let i=0;i<4;i++)k=jogar(k,i);
 const m=observarLigaH4(k);assert.equal(m.projecao.mesesObservados,2);
 assert.deepEqual(observarLigaH4(k),m);assert.equal(k.baseMensalH4.meses.length,0);
});

import {planejarAgendaLigaH7} from '../src/jogador/historia2/preparacao.js';
test('H7 agenda parcial condicional não interpreta pausa de seleção ou tela de resultado como jogo',()=>{
 const k=iniciar(),p=planejarAgendaLigaH7(c,k,{tipo:'selecao',data:-4.95});
 assert.equal(p.condicional,true);assert.equal(p.situacao,'desconhecida');assert.equal(p.dias.length,7);
 assert.equal(p.dias[0].ano,2029);assert.equal(p.dias[0].mes,7);
 assert.equal(p.dias[0].compromisso,false);assert.ok(p.dias.some(d=>d.compromisso));
 assert.equal(planejarAgendaLigaH7({...c,museuId:'outro'},k,{tipo:'liga',data:-4.8}),null);
 assert.equal(planejarAgendaLigaH7(c,base(),{tipo:'liga',data:-4.8}),null);
 const a=planejarAgendaLigaH7(c,k,{tipo:'copa',data:-4.95,decisao:{adversario:'F'}});
 assert.equal(a.dias[0].compromisso,true);
});
