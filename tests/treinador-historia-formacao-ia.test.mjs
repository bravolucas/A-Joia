import test from 'node:test';
import assert from 'node:assert/strict';
import {investirAcademiasIAHistoria,cotarObraAcademiaHistoria,planejarInvestimentoAcademiaIAHistoria} from '../src/treinador/investimentoAcademiaHistoria.js';
import {nacionalidadeAcademiaHistoria} from '../src/simulacao/nacionalidadeAcademiaHistoria.js';
import {atualizarAcademiasV2} from '../src/treinador/baseFormacaoV2.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
const clube={nome:'Academia teste',liga:'brasileirao',forca:65},academia={estrutura:65,ultimoAno:2031,candidatos:[],promocoes:[],sequencia:0};
const balanco={ano:2030,receita:100000,resultado:30000,divida:0,novoCredito:0,tetoSalarial:3000};
const ctx={clube,academia,balanco,caixa:50000,folhaMensal:1000,ano:2031};
const seed=Array.from({length:2000},(_,i)=>'teste-'+i).find(seed=>planejarInvestimentoAcademiaIAHistoria({...ctx,seed}));
test('IA respeita caixa, dívida, reserva, folha, crédito e clube do usuário',()=>{
 assert.ok(seed);const q=planejarInvestimentoAcademiaIAHistoria({...ctx,seed});assert.equal(q.custo,cotarObraAcademiaHistoria(65).custo);assert.equal(q.anoConclusao,2032);
 for(const patch of [{caixa:100},{folhaMensal:3001},{balanco:{...balanco,divida:26000}},{balanco:{...balanco,novoCredito:1}},{balanco:{...balanco,resultado:0}},{clubeControlado:clube.nome},{academia:{...academia,ultimoInvestimento:{ano:2031}}}])assert.equal(planejarInvestimentoAcademiaIAHistoria({...ctx,...patch,seed}),null);
});
test('projeto contratado uma vez, sem alteração retroativa da turma',()=>{
 const args={clubes:[clube,clube],academias:{[clube.nome]:academia},caixa:{[clube.nome]:ctx.caixa},balancos:{[clube.nome]:balanco},folhas:new Map([[clube.nome,1000]]),ano:2031,seed};
 const copia=JSON.stringify(args.academias),r=investirAcademiasIAHistoria(args);assert.equal(JSON.stringify(args.academias),copia);assert.equal(r.investimentos[clube.nome],1057);assert.equal(r.academias[clube.nome].estrutura,65);
 assert.deepEqual(investirAcademiasIAHistoria({...args,academias:r.academias}).investimentos,{});
 const a=atualizarAcademiasV2({jogadores:[],clubes:[clube],academias:r.academias,ano:2032,historia:true}).academias[clube.nome];assert.equal(a.estrutura,70);assert.equal(a.projetoEstrutura,null);
});
test('alcance da academia preserva maioria local e amplia diversidade',()=>{
 const amostra=estrutura=>{const rng=geradorTecnico('nacionalidade-'+estrutura),nacs=Array.from({length:10000},()=>nacionalidadeAcademiaHistoria('brasileirao',rng,estrutura));return {local:nacs.filter(n=>n==='BRA').length,diversidade:new Set(nacs).size};};
 const pequena=amostra(30),grande=amostra(95);assert.ok(pequena.local>=9000);assert.ok(grande.local>=7400&&grande.local<pequena.local-1000);assert.ok(grande.diversidade>10);
});
