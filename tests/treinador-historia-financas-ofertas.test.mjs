import test from 'node:test';
import assert from 'node:assert/strict';
import {contextoFinanceiroOfertasHistoria,conciliarOfertasFinanceirasHistoria,inicializarOrcamentoMercadoHistoria} from '../src/treinador/financasOfertasHistoria.js';
import {CLUBES,LIGAS} from '../src/dados/data.js';
import {gerarOfertasTecnico} from '../src/treinador/mercadoTecnico.js';
const atleta=(id,salario=20)=>({id,mundoId:id,nome:'Atleta '+id,idade:25,qualidade:70,ovr:70,posicao:'MC',setor:'MEI',valor:500,salario,contrato:3,clubeNome:'A',liga:'brasileirao'});
const proposta=(id,valor=600,extra={})=>({id:'o'+id,mundoId:id,clube:'B',tipo:'definitiva',valor,status:'pendente',...extra});
function estado(caixa=1000,teto=100,ofertas=[]){const elenco=[atleta(1),atleta(2),atleta(3)];return {tecnico:{modalidade:'historia',motorTecnicoVersao:2,ano:2026,clube:'A',gestao:{ano:2026,clube:'A',saldo:1000,cadastroUnificado:1,elenco,listaTransferencia:[1,2,3],ofertas:{ano:2026,itens:ofertas}}},mundo:{temporada:0,jogadores:[...elenco,{...atleta(9,40),clubeNome:'B'}],caixaClubes:{A:1000,B:caixa},financasClubesV2:{B:{tetoSalarial:teto}}}};}
test('caixa zero, margem zero e contraproposta acima do orçamento são inviáveis',()=>{
 for(const c of [estado(0),estado(1000,40)])assert.equal(contextoFinanceiroOfertasHistoria(c).comporta(proposta(1),atleta(1)),false);
 const c=estado(),ctx=contextoFinanceiroOfertasHistoria(c);
 assert.equal(ctx.comporta(proposta(1),atleta(1)),true);
 assert.equal(ctx.comporta(proposta(1,1100),atleta(1)),false);
});
test('propostas simultâneas reservam caixa, folha e vaga; contraproposta substitui a reserva original',()=>{
 const c=estado(),ctx=contextoFinanceiroOfertasHistoria(c),o=proposta(1,600);
 assert.deepEqual(ctx.disponivel('B',[o]),{caixa:400,folha:40,vagas:28});
 assert.equal(ctx.comporta(proposta(2,500),atleta(2),[o]),false);
 assert.equal(ctx.comporta(proposta(1,900),atleta(1),[o],o.id),true);
 assert.equal(ctx.comporta(proposta(2,500),atleta(2),[{...o,status:'recusada'}]),true);
});
test('empréstimo com 50% de salário também consome margem',()=>{
 const c=estado(0,50),ctx=contextoFinanceiroOfertasHistoria(c);
 assert.equal(ctx.comporta(proposta(1,0,{tipo:'emprestimo',salarioPago:50}),atleta(1)),true);
 assert.equal(ctx.comporta(proposta(1,0,{tipo:'emprestimo',salarioPago:100}),atleta(1)),false);
});
test('ofertas antigas sem lastro são retiradas sem alterar caixa ou identidade',()=>{
 const c=estado(1000,100,[proposta(1,600),proposta(2,600)]),antes=structuredClone(c);
 const r=conciliarOfertasFinanceirasHistoria(c);
 assert.deepEqual(c,antes);assert.deepEqual(r.mundo,c.mundo);
 assert.deepEqual(r.tecnico.gestao.ofertas.itens.map(o=>o.status),['pendente','retirada']);
 assert.deepEqual(conciliarOfertasFinanceirasHistoria(JSON.parse(JSON.stringify(r))).tecnico.gestao.ofertas,r.tecnico.gestao.ofertas);
});
test('orçamento conhecido zero não é recriado; geração não usa estimativas para outros clubes',()=>{
 const c=estado(0),r=inicializarOrcamentoMercadoHistoria(c);
 assert.equal(r.mundo.caixaClubes.B,0);
 assert.deepEqual(gerarOfertasTecnico(c),[]);
});

test('gerador real não oferece por clube insolvente e oferece apenas dentro das reservas',()=>{
 const candidatos=CLUBES.filter(cl=>cl.forca>=65&&cl.forca<=75&&!LIGAS[cl.liga]?.naoJogavel);
 assert.ok(candidatos.length>1);
 const c=estado(),nome=candidatos[0].nome,elenco=Array.from({length:10},(_,i)=>({...atleta(i+1),clubeNome:nome}));
 c.tecnico.clube=nome;c.tecnico.gestao={...c.tecnico.gestao,clube:nome,elenco,listaTransferencia:elenco.map(j=>j.id),ofertas:{ano:2026,itens:[]}};
 c.mundo.jogadores=elenco.concat(candidatos.slice(1).map((cl,i)=>({...atleta(100+i,10),clubeNome:cl.nome,liga:cl.liga})));
 c.mundo.caixaClubes=Object.fromEntries(candidatos.map(cl=>[cl.nome,0]));
 c.mundo.financasClubesV2=Object.fromEntries(candidatos.map(cl=>[cl.nome,{tetoSalarial:100}]));
 assert.deepEqual(gerarOfertasTecnico(c),[]);
 const comprador=candidatos[1].nome;c.mundo.caixaClubes[comprador]=2000;
 const ofertas=gerarOfertasTecnico(c);assert.ok(ofertas.length>0);
 assert.ok(ofertas.every(o=>o.clube===comprador));
 assert.ok(ofertas.reduce((n,o)=>n+o.valor,0)<=2000);
 assert.ok(ofertas.length*20+10<=100);
});
