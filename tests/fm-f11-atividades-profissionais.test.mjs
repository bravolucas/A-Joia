import test from 'node:test';
import assert from 'node:assert/strict';
import {registrarAtividadeGestaoF11,relatorioAtividadesF11} from '../src/treinador/atividadesProfissionaisF11.js';
const criar=()=>({tecnico:{modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:'A',gestao:{ano:2030,clube:'A',movimentos:[]}}});
const adicionar=(c,m)=>({...c,tecnico:{...c.tecnico,gestao:{...c.tecnico.gestao,movimentos:[...c.tecnico.gestao.movimentos,m]}}});
test('F11 registra apenas operações novas confirmadas e preserva carreira após troca',()=>{
 const c=criar(),a=adicionar(c,{tipo:'promocao-base',ano:2030,jogador:1}),r=registrarAtividadeGestaoF11(c,a,'promocao-base-historia');
 assert.equal(relatorioAtividadesF11(r.tecnico).totais['promocao-base'],1);assert.equal(c.tecnico.atividadesF11,undefined);
 assert.equal(registrarAtividadeGestaoF11(r,r,'promocao-base-historia'),r);
 const b=adicionar(r,{tipo:'compra',ano:2030,jogador:2}),s=registrarAtividadeGestaoF11(r,b,'compra-scouting');
 const t={...s.tecnico,ano:2031,clube:'B',gestao:{ano:2031,clube:'B',movimentos:[]}},x={tecnico:t},y=adicionar(x,{tipo:'renovacao',ano:2031,jogador:3});
 const z=registrarAtividadeGestaoF11(x,y,'renovacao'),f=relatorioAtividadesF11(JSON.parse(JSON.stringify(z.tecnico)));
 assert.equal(f.anosRegistrados,2);assert.equal(f.totais.compra,1);assert.equal(f.totais.renovacao,1);assert.equal(f.totais['promocao-base'],1);assert.equal(f.registros.length,3);
});
test('F11 ignora reimportação, operação sem efeito, escopo inválido e Express',()=>{
 const c=criar(),a=adicionar(c,{tipo:'compra',ano:2030,jogador:1}),b=adicionar(a,{tipo:'venda',ano:2030,jogador:2});
 assert.equal(registrarAtividadeGestaoF11(c,a,'renovacao'),a);
 assert.equal(registrarAtividadeGestaoF11(a,a,'compra'),a);
 const alterado={tecnico:{...b.tecnico,gestao:{...b.tecnico.gestao,movimentos:[{tipo:'compra',ano:2030,jogador:9},b.tecnico.gestao.movimentos[1]]}}};
 assert.equal(registrarAtividadeGestaoF11(a,alterado,'venda'),alterado);
 assert.equal(registrarAtividadeGestaoF11({...c,tecnico:{...c.tecnico,modalidade:'express'}},a,'compra'),a);
 assert.equal(registrarAtividadeGestaoF11(c,{...a,tecnico:{...a.tecnico,clube:'B'}},'compra').tecnico.atividadesF11,undefined);
 const t={...c.tecnico,temporadas:[{ano:2028,clube:'A',formacao:'4-3-3',jogos:20},{ano:2028,clube:'A',formacao:'4-3-3',jogos:20},{ano:2029,clube:'B',formacao:'4-4-2',jogos:1,interrompida:true}]};
 assert.equal(relatorioAtividadesF11(t).formacoes.length,1);assert.equal(relatorioAtividadesF11(t).formacoes[0].campanhas,1);assert.equal(relatorioAtividadesF11(t).registros.length,0);
});
