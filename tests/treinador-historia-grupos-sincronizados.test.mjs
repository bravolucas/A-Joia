import test from 'node:test';import assert from 'node:assert/strict';
import {criarCampanhaCopa,decisaoCopa,escolherCopa,continuarCopa} from '../src/treinador/copasEscolha.js';
import {dataCopa} from '../src/competicoes/calendarioCopas.js';
import {provaTerceirosLibertadoresHistoria} from '../src/competicoes/repescagensPersistentes.js';
const clubes=Array.from({length:32},(_,i)=>({nome:'C'+String(i).padStart(2,'0'),forca:60+i%22,pais:'P'+i%10}));
const op={nome:'Libertadores',tipo:'continental',usuario:'C00',forcaUsuario:60,clubes,ano:2030,formato:'grupos',seed:'grupos-sync-2030',motorTecnicoVersao:2,gruposSincronizadosHistoria:true};
test('os oito grupos avançam exatamente uma rodada por partida do usuário; reload reproduz placares',()=>{
 let c=criarCampanhaCopa(op);
 assert.equal(c.rodada,0);
 for(let i=1;i<=6;i++){
  const d=decisaoCopa(c);assert.ok(d?.grupo);
  const n=escolherCopa(c,d.chave,'controlar');
  assert.deepEqual(escolherCopa(JSON.parse(JSON.stringify(c)),d.chave,'controlar'),n);
  assert.equal(n.rodada,i);assert.equal(n.grupos.length,8);
  for(const g of n.grupos){assert.equal(g.jogos.length,2*i);assert.ok(g.classificacao.every(x=>x.jogos===i));assert.ok(g.jogos.every(j=>j.rodada>=1&&j.rodada<=i));}
  if(i<6)assert.deepEqual(provaTerceirosLibertadoresHistoria(n,2030),[]);
  else assert.equal(provaTerceirosLibertadoresHistoria(n,2030).length,8);
  c=continuarCopa(n);
 }
 assert.equal(new Set(c.grupos.flatMap(g=>g.classificacao.map(x=>x.nome))).size,32);
 const legado=criarCampanhaCopa({...op,gruposSincronizadosHistoria:false}),n=escolherCopa(legado,decisaoCopa(legado).chave,'controlar');
 assert.equal(n.grupos.length,0);assert.equal(n.jogosOutrosGrupos,undefined);
});
test('História Sul: volta posterior à ida nas preliminares, playoff e oitavas; legado mantém política',()=>{
 for(const fase of [{preContinental:true,tamanho:2},{playoff:true,tamanho:32},{tamanho:16}]){
  const c={...op,...fase,fase:'mata',regrasMataMataVersao:1,gruposSincronizadosHistoria:1,manual:[],adversario:{nome:'C01'},forcas:{C01:70},resultado:null};
  const ida=dataCopa(c),volta=dataCopa({...c,pernaIda:{golsCasa:0,golsFora:0}});
  assert.ok(volta>ida);assert.ok(Math.abs(volta-ida-.24)<1e-9);
  const legado={...c,gruposSincronizadosHistoria:undefined};assert.equal(dataCopa(legado),dataCopa({...legado,pernaIda:{}}));
 }
});
