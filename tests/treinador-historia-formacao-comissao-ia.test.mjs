import test from 'node:test';
import assert from 'node:assert/strict';
import {contratarComissoesIAHistoria} from '../src/treinador/comissaoIAHistoria.js';
import {atualizarGestaoAnual} from '../src/treinador/mercadoTecnico.js';
import {prepararFinancasClubesV2} from '../src/treinador/financasClubesV2.js';
const clubes=['A','B','C'].map(nome=>({nome,liga:'brasileirao',elenco:60,forca:60}));
const b={ano:2030,receita:100000,resultado:30000,novoCredito:0,tetoSalarial:3000,saldo:50000};
const mundo={jogadores:clubes.flatMap(c=>Array.from({length:22},(_,i)=>({id:c.nome+i,clubeNome:c.nome,ovr:60,idade:25,liga:c.liga,salario:40,contrato:3}))),caixaClubes:{A:50000,B:50000,C:50000},financasClubesV2:Object.fromEntries(clubes.map(c=>[c.nome,{ultimoAno:2030,divida:0,saldo:50000,tetoSalarial:3000,historico:[{...b}]}]))};
const mercado={tecnicos:{},candidatosComissaoHistoria:Array.from({length:4},(_,i)=>({id:'ex-atleta:'+i,atletaId:i,nome:'Ex '+i,cargo:'preparador',anoEntrada:2031,reputacao:40}))};
test('IA contrata sem duplicação, preserva caixa e não modifica clube controlado',()=>{
 const args={mundo,mercado,clubes,ano:2031,clubeControlado:'A',seed:'teste'},antes=JSON.stringify(mundo),r=contratarComissoesIAHistoria(args);
 assert.equal(JSON.stringify(mundo),antes);assert.equal(r.caixaClubes.A,50000);
 const g=Object.values(r.gestoesClubes),p=g.flatMap(x=>x.comissao);assert.equal(p.length,2);assert.equal(new Set(p.map(x=>x.profissionalId)).size,2);
 for(const x of g){const c=x.comissao[0],f=r.financasClubesV2[x.clube];assert.equal(x.saldo,50000-c.custo);assert.equal(f.historico.at(-1).comissaoIAProxima,c.custo);assert.equal(f.saldo,x.saldo);assert.equal(c.custo,c.salario*12);}
 assert.equal(contratarComissoesIAHistoria({...args,mundo:r}),r);
 const x=g[0],atual=atualizarGestaoAnual({...x,elenco:[]},2031);assert.equal(atual.comissao[0].profissionalId,x.comissao[0].profissionalId);
 const financeiro=prepararFinancasClubesV2({mundo:r,clubes,ano:2031,temporada:{}}).balancos[x.clube];assert.equal(financeiro.comissaoPrePaga,x.comissao[0].custo);assert.equal(financeiro.salarios,financeiro.salariosJogadores);
});
test('clubes endividados, sem reserva ou com profissional já vinculado não contratam',()=>{
 const m=structuredClone(mundo);m.financasClubesV2.B.divida=30000;m.caixaClubes.C=10;
 const r=contratarComissoesIAHistoria({mundo:m,mercado,clubes,ano:2031,clubeControlado:'A'});assert.deepEqual(r.gestoesClubes,{});assert.deepEqual(r.caixaClubes,m.caixaClubes);
});
test('F11.5: IA não contrata quem espera pelo treinador do usuário',()=>{
 const args={mundo,mercado,clubes,ano:2031,clubeControlado:'A',seed:'teste'},nomes=r=>Object.values(r.gestoesClubes).flatMap(x=>x.comissao).map(x=>x.profissionalId);
 const livres=nomes(contratarComissoesIAHistoria(args)),r=nomes(contratarComissoesIAHistoria({...args,reservados:livres}));
 assert.equal(r.length,2);assert.ok(r.every(id=>!livres.includes(id)));
});
