import test from 'node:test';
import assert from 'node:assert/strict';
import {credenciaisProfissionaisF11,CREDENCIAIS_F11} from '../src/treinador/credenciaisProfissionaisF11.js';
import {comprarItemLojaTecnico,itensLojaTecnico} from '../src/treinador/lojaTecnico.js';
const criar=()=>({idade:46,tecnico:{modalidade:'historia',motorTecnicoVersao:2,ano:2032,idade:46,fase:'pretemporada',clube:'A',clubeInicialEscolhido:true,salario:10,formacaoLoja:5,reputacao:60,temporadas:Array.from({length:6},(_,i)=>({ano:2026+i,clube:'A',jogos:20})),carteiraTecnico:{saldo:200,pagamentos:[],compras:[2026,2027,2028].map(ano=>({id:'licenca',ano,clube:'A'}))}}});
test('F11 compra credenciais em sequência sem bônus, com saldo pessoal e uma por ano',()=>{
 const c=criar(),[a,b,d]=CREDENCIAIS_F11;
 assert.equal(credenciaisProfissionaisF11(c.tecnico).atual,null);
 assert.throws(()=>comprarItemLojaTecnico(c,b.id,99,99),/anterior/);
 const n=comprarItemLojaTecnico(c,a.id,99,99);assert.equal(n.tecnico.carteiraTecnico.saldo,180);assert.equal(n.tecnico.formacaoLoja,5);assert.equal(n.tecnico.reputacao,60);assert.equal(c.tecnico.carteiraTecnico.saldo,200);
 assert.equal(credenciaisProfissionaisF11(n.tecnico).atual,a.id);assert.equal(comprarItemLojaTecnico(n,a.id,99,99),n);
 assert.throws(()=>comprarItemLojaTecnico(n,b.id,99,99),/Uma credencial/);
 const m=comprarItemLojaTecnico({...n,tecnico:{...n.tecnico,ano:2033}},b.id,99,99);
 const f=comprarItemLojaTecnico({...m,tecnico:{...m.tecnico,ano:2034}},d.id,99,99);
 assert.equal(f.tecnico.carteiraTecnico.saldo,110);assert.equal(credenciaisProfissionaisF11(JSON.parse(JSON.stringify(f)).tecnico).atual,d.id);
});
test('F11 não concede experiência fictícia nem permite compra indevida',()=>{
 const c=criar(),id=CREDENCIAIS_F11[0].id;
 const t={...c.tecnico,temporadas:[{ano:2031,clube:'A',jogos:20,interrompida:true},{ano:2030,clube:'B',jogos:20,avaliacaoSelecaoPendente:true},{ano:2032,clube:'A',jogos:20}]};
 assert.equal(credenciaisProfissionaisF11(t).anosExperiencia,0);assert.throws(()=>comprarItemLojaTecnico({...c,tecnico:t},id,80,80),/Experiência/);
 const semCurso={...c.tecnico,carteiraTecnico:{...c.tecnico.carteiraTecnico,compras:[]}};
 assert.throws(()=>comprarItemLojaTecnico({...c,tecnico:semCurso},id,80,80),/Formação/);
 const semSaldo={...c.tecnico,carteiraTecnico:{...c.tecnico.carteiraTecnico,saldo:0}};
 assert.throws(()=>comprarItemLojaTecnico({...c,tecnico:semSaldo},id,80,80),/Saldo/);
 const express={...c.tecnico,modalidade:'express'};
 assert.equal(credenciaisProfissionaisF11(express),null);assert.ok(!itensLojaTecnico(express).some(x=>x.id===id));assert.throws(()=>comprarItemLojaTecnico({...c,tecnico:express},id,80,80));
});

test('F11 rejeita credencial em estado financeiro ou calendário inválido',()=>{
 const c=criar(),id=CREDENCIAIS_F11[0].id;
 for(const saldo of [undefined,NaN,Infinity]){
  const t={...c.tecnico,carteiraTecnico:{...c.tecnico.carteiraTecnico,saldo}};
  assert.throws(()=>comprarItemLojaTecnico({...c,tecnico:t},id,80,80),/inválido/);
 }
 assert.throws(()=>comprarItemLojaTecnico({...c,tecnico:{...c.tecnico,ano:NaN}},id,80,80),/Ano da carreira/);
 assert.throws(()=>comprarItemLojaTecnico({...c,tecnico:{...c.tecnico,idade:85}},id,80,80),/temporada/);
});
