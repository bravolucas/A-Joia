import test from 'node:test';
import assert from 'node:assert/strict';
import {iniciarLivroH6,registrarPartidaH6} from '../src/jogador/historia2/participacao.js';
import {partidasOficiaisCopaH6,reconciliarCopaEncerradaH6,coberturaCopasH6} from '../src/jogador/historia2/coberturaCopas.js';
const c={museuId:'auditoria',ano:2030};
const partida=(casa='A',fora='B',golsCasa=1,golsFora=0)=>({casa,fora,golsCasa,golsFora});
const campanha=(jogosUsuario)=>({nome:'Copa',ano:2030,usuario:'A',fase:'fim',resultado:null,jogosUsuario});
const novo=()=>iniciarLivroH6(c,{ano:2030,clube:'A'},{optIn:true});
test('H6 desdobra ida/volta, não conta placar agregado nem pênaltis como jogo',()=>{
 const cp=campanha([{...partida('A','B',3,2),agregado:true,penaltis:true,partidas:[partida(),{...partida('B','A',2,2),prorrogacao:{golsCasa:1,golsFora:1}}]}]);
 const p=partidasOficiaisCopaH6(cp,'A');assert.equal(p.partidas.length,2);assert.equal(p.invalidas,0);
 const b=reconciliarCopaEncerradaH6(novo(),cp);
 assert.equal(b.livroH6.partidas.length,2);assert.equal(b.livroH6.partidas[1].duracao,120);
 assert.ok(b.livroH6.partidas.every(p=>p.ficha===null&&p.data===null));
});
test('H6 preserva ficha interativa e completa somente placar ausente',()=>{
 const cp=campanha([partida(),partida('B','A',1,1)]);
 const a=registrarPartidaH6(novo(),{...partida(),ano:2030,competicao:'Copa',data:3,lances:{jogou:true,titular:true,minutos:90,gols:1,assist:0}},'interativa');
 const b=reconciliarCopaEncerradaH6(a,cp);
 assert.equal(b.livroH6.partidas[0],a.livroH6.partidas[0]);assert.equal(b.livroH6.partidas[1].ficha,null);
 assert.equal(reconciliarCopaEncerradaH6(JSON.parse(JSON.stringify(b)),cp).livroH6.partidas.length,2);
 const m=coberturaCopasH6({...b,torneios:[cp]}).copas[0];assert.deepEqual([m.oficiais,m.registros,m.fichas,m.faltantes,m.excedentes],[2,2,1,0,0]);
});
test('H6 multiplicidade de placar mantém dois jogos iguais',()=>{
 const cp=campanha([partida(),partida()]);
 const a=reconciliarCopaEncerradaH6(novo(),cp);
 assert.equal(a.livroH6.partidas.length,2);assert.equal(new Set(a.livroH6.partidas.map(p=>p.id)).size,2);
 assert.equal(reconciliarCopaEncerradaH6(a,cp),a);
});
test('H6 não completa campanha em aberto, inválida, de outro clube ou com excedente',()=>{
 const a=novo(),cp=campanha([partida()]);
 for(const v of [{...cp,fase:'mata'},{...cp,resultado:{}},{...cp,usuario:'B'},{...cp,ano:2031},campanha([{agregado:true,partidas:[partida()]}])])assert.equal(reconciliarCopaEncerradaH6(a,v),a);
 const b=registrarPartidaH6(a,{...partida('A','C'),ano:2030,competicao:'Copa'},'excedente');
 assert.equal(reconciliarCopaEncerradaH6(b,cp),b);
 const m=coberturaCopasH6({...b,torneios:[cp]}).copas[0];assert.equal(m.faltantes,1);assert.equal(m.excedentes,1);
});

test('H6 auditoria de copas do clube não acusa partidas internacionais inválidas',()=>{
 const cp=campanha([partida()]);
 const a=reconciliarCopaEncerradaH6(novo(),cp);
 const selecao={nome:'Copa do Mundo',tipo:'copaMundo',ano:2030,selecao:'Brasil',jogosUsuario:[partida('Brasil','Argentina')]};
 const continental={...selecao,nome:'Continental',tipo:'continentalSelecao',selecao:undefined};
 const r=coberturaCopasH6({...a,torneios:[cp,selecao,continental]});
 assert.deepEqual(r.copas.map(t=>t.nome),['Copa']);
 assert.equal(r.copas[0].invalidas,0);
});

test('H6 reconhece agregado sem marcador e confere soma com mando invertido',()=>{
 const ida=partida('B','A',1,2),volta=partida('A','B',3,1);
 const agregado={...partida('A','B',5,2),partidas:[ida,volta]};
 const cp=campanha([agregado]),r=partidasOficiaisCopaH6(cp,'A');
 assert.equal(r.invalidas,0);assert.equal(r.partidas.length,2);
 assert.deepEqual(r.partidas.map(p=>[p.casa,p.fora,p.golsCasa,p.golsFora]),[['B','A',1,2],['A','B',3,1]]);
 for(const x of [{...agregado,golsCasa:6},{...agregado,partidas:[ida,ida]},{...agregado,partidas:[ida,{...volta,fora:'C'}]},{...agregado,partidas:[{...ida,prorrogacao:true},volta]}]){
  const a=novo(),invalida=campanha([x]);assert.equal(partidasOficiaisCopaH6(invalida,'A').invalidas,1);
  assert.equal(reconciliarCopaEncerradaH6(a,invalida),a);
 }
});
test('H6 auditoria distingue placares iguais com durações diferentes',()=>{
 const j=partida(),cp=campanha([{...j,prorrogacao:true}]);
 const a=registrarPartidaH6(novo(),{...j,ano:2030,competicao:'Copa',data:3,lances:{jogou:true,titular:true,minutos:90,gols:1,assist:0}},'interativa');
 const b=reconciliarCopaEncerradaH6(a,cp);
 assert.equal(b,a);
 const m=coberturaCopasH6({...b,torneios:[cp]}).copas[0];
 assert.deepEqual([m.registros,m.faltantes,m.excedentes],[0,1,1]);
});
