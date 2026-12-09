import test from 'node:test';
import assert from 'node:assert/strict';
import {provaTerceirosLibertadoresHistoria} from '../src/competicoes/repescagensPersistentes.js';
import {criarRepescagemSulHistoria,decisaoCopa,escolherCopa,continuarCopa,resumoCampanhaCopa} from '../src/treinador/copasEscolha.js';
const clubes=Array.from({length:32},(_,i)=>({nome:'L'+String(i).padStart(2,'0'),forca:70,pais:'P'+i%8}));
const grupos=Array.from({length:8},(_,i)=>{
 const nomes=clubes.slice(i*4,i*4+4).map(x=>x.nome),jogos=nomes.flatMap(casa=>nomes.filter(fora=>fora!==casa).map(fora=>({casa,fora,golsCasa:0,golsFora:0,vencedor:null})));
 return {grupo:'Grupo '+i,jogos,classificacao:nomes.map((nome,k)=>({nome,posicao:k+1,jogos:6,pontos:6,golsPro:0,golsContra:0,vitorias:0,empates:6,derrotas:0}))};
});
const lib={nome:'Libertadores',ano:2030,usuario:'L02',repescagemSulamericana:true,seed:'cap5-lib',motorTecnicoVersao:2,perfilTecnicoUsuario:{},pool:clubes,forcas:Object.fromEntries(clubes.map(x=>[x.nome,x.forca])),grupos};
const diretos=Array.from({length:36},(_,i)=>({nome:'S'+i,forca:65+i%8,pais:'Q'+i%9}));
const op={libertadores:lib,clubes:[...diretos,...clubes],ano:2030,usuario:'L02',forcaUsuario:70};
test('prova de terceiros rejeita calendário parcial, duplicata, posição falsa e edição errada',()=>{
 assert.equal(provaTerceirosLibertadoresHistoria(lib,2030).length,8);
 assert.deepEqual(provaTerceirosLibertadoresHistoria(lib,2031),[]);
 for(const alterar of [g=>g.jogos.pop(),g=>g.jogos[1]=g.jogos[0],g=>g.classificacao[2].pontos++,g=>{g.classificacao[1].posicao=3;g.classificacao[2].posicao=2}]){
  const x=structuredClone(lib);alterar(x.grupos[0]);assert.deepEqual(provaTerceirosLibertadoresHistoria(x,2030),[]);
 }
});
test('usuário entra no playoff sem repetir fase de grupos e oito terceiros são únicos',()=>{
 const antes=JSON.stringify(op),c=criarRepescagemSulHistoria(op);assert.ok(c);
 assert.equal(c.tamanho,32);assert.equal(c.playoff,true);assert.equal(c.grupos.length,8);assert.equal(c.jogosUsuario.length,0);
 const inscritos=c.grupos.flatMap(g=>g.classificacao.map(x=>x.nome));assert.equal(new Set(inscritos).size,32);assert.ok(inscritos.every(n=>n.startsWith('S')));
 assert.equal(c.classificadosRepescagem.length,8);assert.ok(c.classificadosRepescagem.includes('L02'));
 const segundos=c.grupos.map(g=>g.classificacao[1].nome),lideres=c.grupos.map(g=>g.classificacao[0].nome);
 assert.deepEqual(new Set(c.quadroMata.flat()),new Set([...segundos,...c.classificadosRepescagem]));
 assert.deepEqual(new Set(c.sementesOitavas),new Set(lideres));
 const d=decisaoCopa(c);assert.ok(segundos.includes(d.adversario));assert.equal(d.grupo,false);assert.match(d.fase,/Playoff/);
 assert.deepEqual(criarRepescagemSulHistoria(JSON.parse(antes)),c);assert.equal(JSON.stringify(op),antes);
 assert.equal(criarRepescagemSulHistoria({...op,libertadores:{...lib,eliminadoPre:true}}),null);
 assert.equal(criarRepescagemSulHistoria({...op,usuario:'L00',libertadores:{...lib,usuario:'L00'}}),null);
 assert.equal(criarRepescagemSulHistoria({...op,clubes:diretos.slice(0,31)}),null);
 let n=c;
 for(let i=0;i<100&&(n.fase!=='fim'||n.resultado);i++){const d=decisaoCopa(n);n=d?escolherCopa(n,d.chave,d.penaltis?'canto':'controlar'):continuarCopa(n);}
 assert.equal(n.fase,'fim');assert.ok(n.campeao);assert.ok(!n.resultado);
 assert.deepEqual(resumoCampanhaCopa(n).repescagemOrigemHistoria.terceiros,c.classificadosRepescagem);
 assert.ok(n.jogosUsuario.every(j=>j.fase!=='Fase de grupos'));
});
