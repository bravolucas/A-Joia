import test from 'node:test';
import assert from 'node:assert/strict';
import {planejarRecuperacaoTransicaoF8} from '../src/treinador/recuperacaoTransicaoF8.js';
const clube={nome:'A',forca:50,liga:'serieD'},ano=2030;
const p=(id,posicao,extra={})=>({id,posicao,idade:24,ovr:50,contrato:0,clubeNome:null,...extra});
function mundo(teto=100){return {jogadores:[p('a','ZAG',{clubeNome:'A',contrato:2,salario:2}),p('b','MC',{clubeNome:'A',contrato:2,salario:2}),...['GOL','LD','LE','ZAG','VOL','MEI','PD','PE','ATA','GOL'].map((pos,i)=>p('l'+i,pos)),p('fora','ATA',{clubeNome:'B',contrato:2}),p('apos','ATA',{aposentado:true}),p('mov','ATA',{movimentos:[{ano,para:'B',de:null}]})],academiasV2:{A:{candidatos:[p('j','ATA',{idade:18,clubeNome:'A',contrato:3,potencial:65}),p('menor','ATA',{idade:17,clubeNome:'A'})]}},financasClubesV2:{A:{saldo:100,tetoSalarial:teto}},gestoesClubes:{A:{comissao:[{ano,salario:5}]}}};}
const executar=m=>planejarRecuperacaoTransicaoF8({mundo:m,clube,ano,clubeControlado:'B'});
test('F8 planeja recuperação usando atletas existentes, sem alterar o mundo',()=>{
 const m=mundo(),antes=JSON.stringify(m),r=executar(m);assert.equal(r.antes,2);assert.equal(r.depois,11);assert.equal(r.acoes.length,9);assert.equal(r.acoes[0].posicao,'GOL');assert.equal(r.folha,9);assert.ok(r.margemFinal>=0);
 assert.equal(new Set(r.acoes.map(a=>a.id)).size,r.acoes.length);assert.ok(r.acoes.every(a=>!['fora','apos','mov','menor'].includes(a.id)));assert.equal(JSON.stringify(m),antes);assert.deepEqual(executar(m),r);
});
test('F8 respeita teto, controle humano e ausência de orçamento',()=>{
 const m=mundo(9);assert.equal(executar(m).acoes.length,0);assert.equal(executar(m).motivo,'sem-margem-confirmada');assert.equal(planejarRecuperacaoTransicaoF8({mundo:m,clube,ano,clubeControlado:'A'}),null);
 const n=mundo(12);const r=executar(n);assert.ok(r.acoes.reduce((s,a)=>s+a.salario,0)<=3);assert.ok(r.depois<11);
 delete n.financasClubesV2.A;assert.equal(executar(n).acoes.length,0);
});
test('F8 não extrapola a meta emergencial e não inventa profissionais',()=>{
 const m=mundo();m.jogadores=m.jogadores.filter(p=>p.clubeNome==='A');m.academiasV2.A.candidatos=[];
 assert.equal(executar(m).depois,2);assert.equal(executar(m).acoes.length,0);
 const n=mundo();n.jogadores=n.jogadores.map(p=>p.id.startsWith('l')?{...p,clubeNome:'A',contrato:2}:p);
 assert.equal(executar(n).motivo,'sem-emergencia');assert.equal(executar(n).acoes.length,0);
});
