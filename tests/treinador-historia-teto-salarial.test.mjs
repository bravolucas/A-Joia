import test from 'node:test';
import assert from 'node:assert/strict';
import {planejarTetoSalarialHistoria,podeAlterarFolhaHistoria} from '../src/treinador/tetoSalarialHistoria.js';
import {inicializarOrcamentoMercadoHistoria,contextoFinanceiroOfertasHistoria} from '../src/treinador/financasOfertasHistoria.js';
import {prepararFinancasClubesV2,finalizarFinancasClubesV2} from '../src/treinador/financasClubesV2.js';
import {VERSAO_ECONOMIA} from '../src/simulacao/economia.js';
const p=(id,clubeNome,salario=50)=>({id,nome:'Atleta '+id,clubeNome,salario,ovr:75,idade:26,posicao:'MC',liga:'brasileirao',contrato:3,economia:VERSAO_ECONOMIA});
test('teto operacional cobre contratos herdados sem criar dinheiro, com margem limitada',()=>{
 const normal=planejarTetoSalarialHistoria({meta:700,folha:1000,saldo:4000});
 assert.equal(normal.metaSalarial,700);
 assert.equal(normal.tetoSalarial,1100);
 assert.equal(normal.margemContingencia,100);
 const crise=planejarTetoSalarialHistoria({meta:700,folha:1000,saldo:100,divida:10000});
 assert.equal(crise.tetoSalarial,1000);assert.equal(crise.margemContingencia,0);
 assert.equal(podeAlterarFolhaHistoria(1100,1050,1000),true);
 assert.equal(podeAlterarFolhaHistoria(1100,1100,1000),true);
 assert.equal(podeAlterarFolhaHistoria(1100,1101,1000),false);
});
test('dez clubes herdados: migrar uma vez, preservar caixa, salários e histórico, sem reiniciar orçamento ao trocar',()=>{
 const nomes=Array.from({length:10},(_,i)=>'Clube '+i);
 const jogadores=nomes.flatMap((nome,i)=>Array.from({length:20},(_,j)=>p(i*100+j,nome)));
 const caixaClubes=Object.fromEntries(nomes.map(nome=>[nome,4000]));
 const financasClubesV2=Object.fromEntries(nomes.map(nome=>[nome,{ultimoAno:2029,saldo:4000,divida:0,tetoSalarial:500,folhaMensal:999,historico:[{ano:2029,tetoSalarial:500}]}]));
 let c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:nomes[0],gestao:{clube:nomes[0],ano:2030,saldo:4000,elenco:[]}},mundo:{temporada:4,jogadores,caixaClubes,financasClubesV2}};
 const antes=structuredClone(c);c=inicializarOrcamentoMercadoHistoria(c);
 assert.deepEqual(c.mundo.jogadores,antes.mundo.jogadores);assert.deepEqual(c.mundo.caixaClubes,antes.mundo.caixaClubes);
 for(const nome of nomes){
  c=inicializarOrcamentoMercadoHistoria({...c,tecnico:{...c.tecnico,clube:nome,gestao:{clube:nome,ano:2030,saldo:999999,elenco:[]}}});
  assert.equal(c.tecnico.gestao.saldo,4000);assert.equal(c.tecnico.gestao.tetoSalarial,1100);
  assert.equal(c.mundo.financasClubesV2[nome].folhaMensal,1000);
  assert.deepEqual(c.mundo.financasClubesV2[nome].historico,antes.mundo.financasClubesV2[nome].historico);
  assert.equal(contextoFinanceiroOfertasHistoria(c).disponivel(nome).folha,100);
 }
 // Aumento de folha não recalcula o teto durante a janela.
 c={...c,mundo:{...c.mundo,jogadores:c.mundo.jogadores.concat(p(2000,nomes[0],200))}};
 c=inicializarOrcamentoMercadoHistoria(JSON.parse(JSON.stringify(c)));
 assert.equal(c.mundo.financasClubesV2[nomes[0]].tetoSalarial,1100);
 assert.equal(c.mundo.financasClubesV2[nomes[0]].folhaMensal,1200);
 assert.equal(contextoFinanceiroOfertasHistoria(c).disponivel(nomes[0]).folha,-100);
});
test('novo clube: orçamento parte da folha real e não de elenco provisório',()=>{
 const jogadores=[p(1,'A',500),p(2,'A',500),p(3,'B',1000)];
 const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,ano:2026,clube:'A',gestao:{clube:'A',ano:2026,saldo:4000,tetoSalarial:1,elenco:[]}},mundo:{temporada:0,jogadores,caixaClubes:{A:4000,B:4000}}};
 const r=inicializarOrcamentoMercadoHistoria(c);
 assert.equal(r.tecnico.gestao.tetoSalarial,1100);assert.equal(r.mundo.tetosMercadoInicialHistoria.B,1100);
 assert.deepEqual(r.mundo.caixaClubes,c.mundo.caixaClubes);
 const again=inicializarOrcamentoMercadoHistoria(JSON.parse(JSON.stringify(r)));
 assert.deepEqual(again.mundo.planosSalariaisIniciaisHistoria,r.mundo.planosSalariaisIniciaisHistoria);
});
test('virada anual: orçamento acompanha elenco final e exclui comissão vencida',()=>{
 const mundo={temporada:1,jogadores:[p(1,'A',5000)],caixaClubes:{A:4000},gestoesClubes:{A:{clube:'A',ano:2030,comissao:[{ano:2030,salario:20,custo:240}]}}};
 const clubes=[{nome:'A',forca:60,liga:'brasileirao'}],ano=2030;
 const prep=prepararFinancasClubesV2({mundo,clubes,ano,historia:true});
 assert.equal(prep.balancos.A.tetoSalarialVersao,2);
 const jogadores=[...mundo.jogadores,p(2,'A',100)];
 const fim=finalizarFinancasClubesV2(mundo,prep,jogadores);
 assert.equal(fim.financasClubesV2.A.folhaMensal,5100);
 assert.ok(fim.financasClubesV2.A.tetoSalarial>=5100);
 assert.equal(fim.financasClubesV2.A.saldo,prep.caixa.A);
 assert.equal(fim.financasClubesV2.A.divida,prep.balancos.A.divida);
});
test('Express e motor legado não recebem nova régua salarial',()=>{
 const c={tecnico:{modalidade:'express',motorTecnicoVersao:2},mundo:{jogadores:[]}};
 assert.equal(inicializarOrcamentoMercadoHistoria(c),c);
 const mundo={jogadores:[p(1,'A',5000)]},clubes=[{nome:'A',forca:60,liga:'brasileirao'}];
 const prep=prepararFinancasClubesV2({mundo,clubes,ano:2030});
 assert.equal(prep.balancos.A.tetoSalarialVersao,undefined);
});