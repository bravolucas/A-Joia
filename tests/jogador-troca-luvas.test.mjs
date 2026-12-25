import test from 'node:test';
import assert from 'node:assert/strict';
import {criarJogador,iniciarNegociacao,fecharNegociacao,trocarSalarioPorLuvas,efeitoTrocaLuvas,chancePedidoNegociacao,ajustarNegociacao} from '../src/jogador/rapido.js';
const atleta=()=>{const c=criarJogador({nome:'Mesa',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',codigo:'MESA'});c.clubeNome='Santos';c.patrimonio=100;return c;};
test('troca de salário por luvas: salário menor, luvas pagas na assinatura',()=>{
 const c=atleta(),n=iniciarNegociacao(c,{clube:'Santos',tipo:'renovacao'});
 const sem=fecharNegociacao(c,n),com=fecharNegociacao(c,trocarSalarioPorLuvas(n,20));
 const e=efeitoTrocaLuvas(n.termos,20);
 assert.equal(com.contrato.salario,e.salario);assert.ok(com.contrato.salario<sem.contrato.salario);
 assert.equal(com.contrato.luvasTroca,e.luvasTroca);assert.equal(com.c.patrimonio,c.patrimonio+e.luvasTroca);
 assert.equal(sem.c.patrimonio,c.patrimonio);assert.equal(sem.contrato.luvasTroca,undefined);
 assert.ok(e.luvasTroca<(n.termos.salario-e.salario)*n.termos.anos,'receber antes custa 10%');
});
test('troca não gasta pedido nem paciência; valores inválidos são ignorados',()=>{
 const n=iniciarNegociacao(atleta(),{clube:'Santos',tipo:'renovacao'}),t=trocarSalarioPorLuvas(n,30);
 assert.equal(t.pedidos,n.pedidos);assert.equal(t.paciencia,n.paciencia);
 assert.equal(trocarSalarioPorLuvas(n,15),n);
});
test('chance do próximo pedido acompanha a paciência',()=>{
 const n=iniciarNegociacao(atleta(),{clube:'Santos',tipo:'renovacao'});
 const p=chancePedidoNegociacao(n);assert.ok(p>=15&&p<=95);
 const depois=ajustarNegociacao(n,'salario',1);
 assert.ok(chancePedidoNegociacao(depois)<=p||depois.paciencia>=n.paciencia);
 assert.equal(chancePedidoNegociacao({...n,colapsou:true}),0);
});
