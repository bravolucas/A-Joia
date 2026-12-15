import test from 'node:test';
import assert from 'node:assert/strict';
import {agirConvivenciaHistoria,registrarConvivenciaHistoria,avaliarExpectativaHistoria,pautaConversasF6,moralIndividualHistoria} from '../src/treinador/convivenciaHistoria.js';
import {criarPromessaMinutosF6,registrarPromessaMinutosF6} from '../src/treinador/promessaMinutosF6.js';
const base=()=>({tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'A',ano:2030,fase:'calendario',gestao:{clube:'A',elenco:[{id:'1',nome:'Um'},{id:'2',nome:'Dois'}]},convivenciaHistoria:{versao:1,clube:'A',ano:2030,acordos:[{id:'1',papel:'titular',jogos:Array.from({length:5},()=>({minutos:0,duracao:90})),conversa:false}],partidas:['anterior']}}});
const acao={tipo:'conversa-f6',id:'1',clube:'A',ano:2030,resposta:'prometer-minutos'};
const acordo=t=>t.convivenciaHistoria.acordos[0];
const jogo=(n,min=90,extra={})=>({partidaId:'p'+n,ano:2030,escalacao:{clube:'A',titulares:Array.from({length:11},(_,i)=>({jogador:{id:String(i+2)}})),banco:[{id:'1'}]},cargaFisicaHistoria:[['2',90],...(min?[['1',min]]:[])],...extra});
test('F6: promessa explícita não retroage nem altera moral, papel ou minutos',()=>{
 const c=base(),a=acordo(c.tecnico),n=agirConvivenciaHistoria(c,acao),p=acordo(n.tecnico);
 assert.deepEqual(p.promessaF6,criarPromessaMinutosF6(.7));assert.equal(p.papel,a.papel);assert.equal(p.jogos,a.jogos);
 assert.deepEqual(moralIndividualHistoria(n.tecnico,p),moralIndividualHistoria(c.tecnico,a));assert.equal(pautaConversasF6(n.tecnico)[0].promessaF6,p.promessaF6);
 assert.equal(agirConvivenciaHistoria(n,acao),n);
 const manual={tecnico:{...c.tecnico,partidaManualHistoria:{}}};assert.equal(agirConvivenciaHistoria(manual,acao),manual);
 const express={tecnico:{...c.tecnico,modalidade:'express'}};assert.equal(agirConvivenciaHistoria(express,acao),express);
});
test('F6: quatro partidas futuras, exclusão de afastados e duplicatas, persistência e conclusão',()=>{
 let t=agirConvivenciaHistoria(base(),acao).tecnico;
 const afastado=jogo(0,0);afastado.escalacao.lesionados=[{id:'1'}];
 t=registrarConvivenciaHistoria(t,afastado);assert.equal(acordo(t).promessaF6.jogos,0);
 t=registrarConvivenciaHistoria(t,jogo(1));assert.equal(registrarConvivenciaHistoria(t,jogo(1)),t);
 t=JSON.parse(JSON.stringify(t));
 for(let i=2;i<=4;i++)t=registrarConvivenciaHistoria(t,jogo(i));
 assert.deepEqual(acordo(t).promessaF6,{versao:1,meta:.7,jogos:4,minutos:360,possiveis:360,status:'cumprida'});
 t=registrarConvivenciaHistoria(t,jogo(5,0));assert.equal(acordo(t).promessaF6.status,'cumprida');assert.equal(acordo(t).promessaF6.jogos,4);
});
test('F6: descumprimento é registrado sem substituir avaliação original ou executar transferência',()=>{
 let t=agirConvivenciaHistoria(base(),acao).tecnico;
 for(let i=1;i<=4;i++)t=registrarConvivenciaHistoria(t,jogo(i,0));
 assert.equal(acordo(t).promessaF6.status,'descumprida');assert.equal(avaliarExpectativaHistoria(acordo(t)).status,'pedido_transferencia');
 assert.equal(t.gestao.elenco.length,2);
 assert.equal(agirConvivenciaHistoria({tecnico:t},acao).tecnico,t);
});
test('F6: prorrogação computa minutos efetivos e entradas inválidas são rejeitadas',()=>{
 const p=criarPromessaMinutosF6(.7);assert.equal(registrarPromessaMinutosF6(p,121,120),p);assert.equal(criarPromessaMinutosF6(0),null);
 const a=registrarPromessaMinutosF6(p,90,120);assert.equal(a.possiveis,120);assert.equal(a.minutos,90);assert.equal(a.jogos,1);
});
