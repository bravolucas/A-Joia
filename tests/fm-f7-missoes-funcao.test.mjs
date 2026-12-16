import test from 'node:test';
import assert from 'node:assert/strict';
import {agirScoutingHistoria,planejarMissaoScoutingF7,estadoScoutingHistoria,avancarMissoesScoutingF7,pesquisarScoutingHistoria} from '../src/treinador/scoutingHistoria.js';
import {avaliarAlvoMissaoF7,faixaFuncaoObservadaF7} from '../src/treinador/criteriosMissaoF7.js';
import {registrarAcompanhamentoMensalF2} from '../src/treinador/acompanhamentoMensalF2.js';
import {VERSAO_ECONOMIA} from '../src/simulacao/economia.js';
import {FUNCOES_F1} from '../src/simulacao/funcoesAtletaF1.js';
const ctx={clube:'A',ano:2030};
const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',...ctx,fase:'calendario',gestao:{...ctx,saldo:100,tetoSalarial:10,elenco:[],comissao:[]}},mundo:{jogadores:[{id:'1',nome:'Alvo 1',posicao:'MC',idade:20,ovr:65,potencial:85,clubeNome:'B',valor:50,salario:4,contrato:2,economia:VERSAO_ECONOMIA},{id:'2',nome:'Alvo 2',posicao:'MC',idade:20,ovr:95,potencial:99,clubeNome:'C',valor:200,salario:20,contrato:2,economia:VERSAO_ECONOMIA},{id:'3',nome:'Alvo 3',posicao:'ATA',idade:20,ovr:60,potencial:90,clubeNome:null,valor:0,salario:3,contrato:0,economia:VERSAO_ECONOMIA}]}};
function autorizar(c,f){const p=planejarMissaoScoutingF7(c,f);return agirScoutingHistoria(c,{...ctx,tipo:'missao-f7',filtros:p.criterios,chaveMissao:p.chave});}
function jogo(c,id){const j={...ctx,partidaId:id,data:1.2,casa:'A',fora:'B',golsCasa:1,golsFora:0,escalacao:{clube:'A'}};return avancarMissoesScoutingF7(c,{...c,tecnico:registrarAcompanhamentoMensalF2(c.tecnico,j)},j);}
test('F7: função, preço, salário e orçamento não filtram por potencial oculto',()=>{
 const f={funcao:'organizador',potencialMin:95,notaFuncaoMin:16,valorMax:100,salarioMax:5,dentroOrcamento:true};
 const p=planejarMissaoScoutingF7(c,f);assert.deepEqual(p.alvos.map(x=>x.id),['1']);assert.equal(p.alvos[0].relatorio,null);
 assert.equal(avaliarAlvoMissaoF7(p.alvos[0],p.criterios).classificacao,'a-verificar');
 assert.equal(planejarMissaoScoutingF7(c,{...f,somenteLivres:true}).alvos.length,0);
 assert.equal(planejarMissaoScoutingF7(c,{funcao:'invalida'}),null);
});
test('F7: aprofundamento exige relatório inicial, reserva dois créditos e devolve dois ao cancelar',()=>{
 const f={funcao:'organizador',nivel:'aprofundado',prazoJogos:1,limite:1,potencialMin:80};
 assert.equal(planejarMissaoScoutingF7(c,f).alvos.length,0);
 const a=agirScoutingHistoria(c,{...ctx,id:'1',tipo:'relatorio'}),p=planejarMissaoScoutingF7(a,f);assert.equal(p.custoTotal,2);
 const b=autorizar(a,f),s=estadoScoutingHistoria(b);assert.equal(s.gastos,3);assert.equal(s.relatorios[0].nivel,'inicial');
 const cancelado=agirScoutingHistoria(b,{...ctx,tipo:'cancelar-missao-f7',chaveMissao:s.filaF7[0].chave});assert.equal(estadoScoutingHistoria(cancelado).gastos,1);
 const n=jogo(b,'a'),r=estadoScoutingHistoria(n);assert.equal(r.gastos,3);assert.equal(r.relatorios[0].nivel,'aprofundado');assert.equal(r.missoesF7[0].custo,2);
 const pub=pesquisarScoutingHistoria(n).find(x=>x.id==='1');assert.equal(avaliarAlvoMissaoF7(pub,f).classificacao,'confirmado');
});
test('F7: faixas ponderadas não revelam ponto exato e faltas de bandas não são estimadas',()=>{
 const papel=FUNCOES_F1.find(f=>f.id==='organizador'),bandas=Object.fromEntries(Object.keys(papel.pesos).map(k=>[k,[11,15]]));
 const j={posicao:'MC',relatorio:{nivel:'aprofundado',potencialFaixa:[81,85],atributosObservadosF7:{grupo:bandas}}};
 assert.deepEqual(faixaFuncaoObservadaF7(j,'organizador'),[11,15]);
 assert.equal(avaliarAlvoMissaoF7(j,{funcao:'organizador',notaFuncaoMin:13,potencialMin:80}).classificacao,'possivel');
 assert.equal(avaliarAlvoMissaoF7(j,{funcao:'organizador',notaFuncaoMin:16}).classificacao,'abaixo');
 assert.equal(avaliarAlvoMissaoF7({...j,relatorio:{...j.relatorio,atributosObservadosF7:{}}},{funcao:'organizador',notaFuncaoMin:13}).classificacao,'a-verificar');
});
