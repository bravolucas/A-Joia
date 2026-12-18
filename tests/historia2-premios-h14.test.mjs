import test from 'node:test';
import assert from 'node:assert/strict';
import {aplicarDefesasConciliadasH14,auditoriaPremiosH14,ORIGEM_DEFESAS_H14} from '../src/jogador/historia2/premiosH14.js';

const flags={versao:1,ativo:true,motorLiga:1,motorEstatisticas:1,motorProducaoAtiva:1,motorPosicional:1};
const base=(extra={})=>({historia2:{...flags},museuId:'m1',ano:2027,posicao:'GOL',...extra});
const card=(extra={})=>({ano:2027,posicao:'GOL',clube:'Flamengo',jogos:10,gols:0,assist:0,minutos:900,defesas:31,origemDefesas:'simulacao-temporada',...extra});

test('H14: sem opt-in integral, o card não muda',()=>{
 const k=card();
 for(const c of [base({historia2:{...flags,ativo:false}}),base({historia2:{...flags,motorProducaoAtiva:0}}),base({tecnico:{}}),base({aposentado:true}),base({museuId:''}),base({ano:2028})])
  assert.equal(aplicarDefesasConciliadasH14(c,k),k);
});

test('H14: jogador de linha não recebe defesas conciliadas',()=>{
 const k=card({posicao:'ATA'});
 assert.equal(aplicarDefesasConciliadasH14(base({posicao:'ATA'}),k),k);
});

test('H14: goleiro sem produção conciliada mantém defesas da simulação',()=>{
 const k=card({conciliacaoEstatisticasH6:{versao:1,aplicado:false,problemas:['x'],totais:{}}});
 const r=aplicarDefesasConciliadasH14(base(),k);
 assert.equal(r,k);assert.equal(r.defesas,31);assert.notEqual(r.origemDefesas,ORIGEM_DEFESAS_H14);
});

test('H14: auditoria só existe com livro H6 ativo do mesmo atleta',()=>{
 const entrada={ovr:70,gols:0,assist:0,nota:7,jogos:10,defesas:31};
 assert.equal(auditoriaPremiosH14(base({historia2:{...flags,ativo:false}}),card(),entrada),null);
 assert.equal(auditoriaPremiosH14(base(),card(),entrada),null,'sem livro H6');
 const livro={versao:1,atletaId:'outro',ano:2027,clube:'Flamengo',perfilProducao:{modo:'ativo',atletaId:'outro',ano:2027,clube:'Flamengo',posicao:'GOL'}};
 assert.equal(auditoriaPremiosH14(base(),card({livroH6:livro}),entrada),null,'identidade diferente');
});

test('H14: auditoria marca origem legada quando a produção não foi conciliada',()=>{
 const livro={versao:1,atletaId:'m1',ano:2027,clube:'Flamengo',perfilProducao:{modo:'ativo',atletaId:'m1',ano:2027,clube:'Flamengo',posicao:'GOL'}};
 const entrada={ovr:70,gols:0,assist:0,nota:7,jogos:10,defesas:31};
 const a=auditoriaPremiosH14(base(),card({livroH6:livro}),entrada,{pesoTitulos:2,bonusFama:1,score:50});
 assert.equal(a.versao,1);assert.equal(a.origemProducao,'temporada-legada');assert.equal(a.origemNota,'temporada-legada');
 assert.equal(a.origemDefesas,'simulacao-temporada');assert.equal(a.entradas.defesas,31);assert.equal(a.score,50);
 assert.equal(a.botaOuro,null);
});
