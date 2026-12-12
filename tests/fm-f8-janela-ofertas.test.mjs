import test from 'node:test';
import assert from 'node:assert/strict';
import {prepararGestaoTecnico,negociarElencoTecnico,ofertasPendentesTecnico,responderOfertaTecnico} from '../src/treinador/mercadoTecnico.js';
import {agendarOfertasF8,aplicarDiaOfertasF8,proximoEventoJanelaF8,relogioOfertasF8,frustradosJanelaF8,rotuloPrazoOfertaF8,DIAS_JANELA_OFERTAS_F8,PRAZO_OFERTA_F8} from '../src/treinador/janelaOfertasF8.js';
import {moralIndividualHistoria} from '../src/treinador/convivenciaHistoria.js';
import {mensagensEscritorioF10} from '../src/treinador/escritorioF10.js';
import {gerarMundoJogadores,simularTemporadaMundo} from '../src/comum/lib.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';

let mundo=null;
const carreira=(extra={})=>{
 if(!mundo){mundo=gerarMundoJogadores(geradorTecnico('ofertas'));mundo=simularTemporadaMundo({...mundo,anoCalendario:2029},geradorTecnico('ofertas|sim'),{ano:2029});}
 return prepararGestaoTecnico({nome:'Treinador',idade:45,ano:2030,mundo:structuredClone(mundo),tecnico:{clube:'Flamengo',liga:'brasileirao',elenco:86,ano:2030,fase:'pretemporada',temporadas:[],personagens:[],reputacao:50,moral:50,diretoria:60,torcida:50,...extra}});
};
const historia={modalidade:'historia',motorTecnicoVersao:2};
const oferta=(id,extra={})=>({id,mundoId:id,nome:'Atleta '+id,clube:'Clube '+id,tipo:'definitiva',valor:100,status:'pendente',...extra});

test('agenda: chegada estável dentro da janela e prazo de no máximo 7 dias',()=>{
 const ofs=Array.from({length:40},(_,i)=>oferta('o'+i));
 const a=agendarOfertasF8(ofs,{dia:1,fim:DIAS_JANELA_OFERTAS_F8});
 assert.deepEqual(a,agendarOfertasF8(ofs,{dia:1,fim:DIAS_JANELA_OFERTAS_F8}),'sorteio estável');
 for(const o of a){
  assert.ok(o.chegada>=1&&o.chegada<=DIAS_JANELA_OFERTAS_F8);
  assert.ok(o.prazo>=o.chegada&&o.prazo-o.chegada<=PRAZO_OFERTA_F8-1&&o.prazo<=DIAS_JANELA_OFERTAS_F8);
  assert.equal(o.status,o.chegada<=1?'pendente':'agendada');
 }
 assert.ok(a.some(o=>o.chegada===1)&&a.some(o=>o.chegada>10),'parte chega no início, parte ao longo da janela');
 const listadas=agendarOfertasF8(ofs,{dia:10,fim:28},{apenas:'x'});
 assert.ok(listadas.every(o=>o.chegada>=11&&o.chegada<=13),'atleta listado recebe propostas em 1 a 3 dias');
 const fimJanela=agendarOfertasF8(ofs,{dia:28,fim:28},{apenas:'x'});
 assert.ok(fimJanela.every(o=>o.chegada===28&&o.prazo===28&&o.status==='pendente'));
});

test('dia aplicado: chegadas viram pendentes, prazos vencidos expiram, atleta vendido encerra',()=>{
 const g={elenco:[{id:'a'},{id:'b'}],ofertas:{ano:2030,dia:1,fim:28,itens:[
  oferta('a',{chegada:1,prazo:7}),oferta('b',{chegada:5,prazo:11,status:'agendada'}),oferta('c',{chegada:5,prazo:11,status:'agendada'})]}};
 const d5=aplicarDiaOfertasF8(g,5);
 assert.deepEqual(d5.ofertas.itens.map(o=>o.status),['pendente','pendente','encerrada']);
 const d8=aplicarDiaOfertasF8(d5,8);
 assert.deepEqual(d8.ofertas.itens.map(o=>o.status),['expirada','pendente','encerrada']);
 assert.equal(d8.ofertas.dia,8);
});

test('próximo evento: prazo antes de chegada no mesmo dia, depois o fim da janela',()=>{
 const g={elenco:[{id:'a'},{id:'b'}],ofertas:{ano:2030,dia:1,fim:28,itens:[oferta('a',{chegada:1,prazo:7}),oferta('b',{chegada:7,prazo:13,status:'agendada'})]}};
 assert.deepEqual((({dia,tipo})=>({dia,tipo}))(proximoEventoJanelaF8(g)),{dia:7,tipo:'prazo'});
 const g13={...g,ofertas:{...g.ofertas,dia:13,itens:[]}};
 assert.deepEqual((({dia,tipo})=>({dia,tipo}))(proximoEventoJanelaF8(g13)),{dia:28,tipo:'fim'});
 assert.equal(proximoEventoJanelaF8({...g,ofertas:{...g.ofertas,dia:28,itens:[]}}),null);
 assert.equal(rotuloPrazoOfertaF8({prazo:7},7),'vence hoje');
 assert.equal(rotuloPrazoOfertaF8({prazo:7},6),'vence amanhã');
});

test('História V2: ofertas chegam ao longo da janela e o avanço pula de evento em evento',()=>{
 let c=carreira(historia);
 const r0=relogioOfertasF8(c.tecnico);assert.deepEqual(r0,{dia:1,fim:28});
 assert.ok(c.tecnico.gestao.ofertas.itens.every(o=>Number.isInteger(o.chegada)&&Number.isInteger(o.prazo)));
 assert.deepEqual(prepararGestaoTecnico(JSON.parse(JSON.stringify(c))).tecnico.gestao.ofertas,c.tecnico.gestao.ofertas,'recarregar não sorteia de novo');
 const agendada=c.tecnico.gestao.ofertas.itens.find(o=>o.status==='agendada');
 if(agendada)assert.throws(()=>responderOfertaTecnico(c,agendada.id,'recusar'),/não está mais disponível/,'proposta que ainda não chegou não pode ser respondida');
 let dias=[1],passos=0;
 for(;passos<60;passos++){
  const r=negociarElencoTecnico(c,'janela-avancar',null);
  if(r.tecnico.avisoGestao.erro){assert.match(r.tecnico.avisoGestao.texto,/último dia/);break;}
  c=r;dias.push(c.tecnico.gestao.ofertas.dia);
 }
 assert.ok(passos<60);
 assert.ok(dias.every((d,i)=>i===0||d>dias[i-1]),'o relógio só anda para frente');
 assert.equal(c.tecnico.gestao.ofertas.dia,28);
 assert.ok(c.tecnico.gestao.ofertas.itens.every(o=>o.status!=='agendada'),'tudo chegou até o fim da janela');
 assert.ok(ofertasPendentesTecnico(c.tecnico.gestao).every(o=>o.prazo>=28));
});

test('modo sem História V2 e saves antigos seguem sem relógio',()=>{
 const c=carreira();
 assert.equal(relogioOfertasF8(c.tecnico),null);
 assert.ok(c.tecnico.gestao.ofertas.itens.every(o=>o.chegada===undefined&&o.status!=='agendada'));
 const r=negociarElencoTecnico(c,'janela-avancar',null);
 assert.equal(r.tecnico.avisoGestao.erro,true);
});

test('proposta expirada por quem pediu para sair frustra o atleta e avisa no Escritório',()=>{
 const t={...historia,fase:'pretemporada',clube:'A',ano:2030,moral:50,gestao:{ano:2030,clube:'A',elenco:[{id:'9',nome:'Fulano'}],ofertas:{ano:2030,dia:10,fim:28,itens:[oferta('9',{nome:'Fulano',motivo:'pedido-saida',status:'expirada',chegada:1,prazo:7})]}}};
 assert.ok(frustradosJanelaF8(t).has('9'));
 const acordo={id:'9',papel:'titular',minutos:0,possiveis:0};
 const comFrustracao=moralIndividualHistoria(t,acordo),sem=moralIndividualHistoria({...t,gestao:{...t.gestao,ofertas:{...t.gestao.ofertas,itens:[]}}},acordo);
 assert.equal(comFrustracao.valor,sem.valor-6);assert.equal(comFrustracao.frustrado,true);
 // Janela fechada com proposta sem resposta também conta.
 const fechada={...t,fase:'calendario',gestao:{...t.gestao,ofertas:{...t.gestao.ofertas,itens:[{...t.gestao.ofertas.itens[0],status:'pendente'}]}}};
 assert.ok(frustradosJanelaF8(fechada).has('9'));
 const msgs=mensagensEscritorioF10({tecnico:t});
 assert.ok(msgs.some(m=>m.id==='oferta-expirada:9'&&/Fulano ficou frustrado/.test(m.titulo)));
});
