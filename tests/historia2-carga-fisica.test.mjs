import test from 'node:test';
import assert from 'node:assert/strict';
import {cargaClubeH7} from '../src/jogador/historia2/cargaFisica.js';
import {contextoEscalacaoH,prepararEscalacaoH} from '../src/jogador/historia2/escalacaoLiga.js';
import {iniciarLivroH6,registrarPartidaH6} from '../src/jogador/historia2/participacao.js';
const atleta={museuId:'h7',ano:2030,clubeNome:'A',posicao:'ATA',historia2:{versao:1,ativo:true,motorLiga:1},mundo:{jogadores:[]}};
const rodadas=[{rodada:1,data:1,casa:true,adversario:'B'},{rodada:2,data:1.15,casa:true,adversario:'C'}];
const novo=()=>prepararEscalacaoH(atleta,iniciarLivroH6(atleta,{ano:2030,clube:'A',share:.7,ligaPropria:{liga:'L',rodadas,indice:0}},{optIn:true}),80);
const jogar=(card,{competicao='Copa',data=1.1,minutos=90,origem='copa1',adv='D',ficha=true}={})=>registrarPartidaH6(card,{ano:2030,competicao,data,casa:'A',fora:adv,golsCasa:1,golsFora:0,lances:ficha?{jogou:minutos>0,titular:minutos===90,minutos,gols:0,assist:0}:null},origem);
const liga=()=>{const a=jogar(novo(),{competicao:'liga',data:1,origem:'liga|L|1',adv:'B'});return {...a,ligaPropria:{...a.ligaPropria,indice:1}};};
const confirmadas=a=>[{...rodadas[0],ficha:a.livroH6.partidas[0]?.ficha??null}];
test('H7 acrescenta minutos de copa datada, sem duplicar liga',()=>{
 const a=liga(),b=jogar(a);
 const x=contextoEscalacaoH(a,rodadas[1]),y=contextoEscalacaoH(b,rodadas[1]);
 assert.equal(x.minutosRecentes,90);assert.equal(y.minutosRecentes,180);
 assert.equal(y.fisico.minutosLiga,90);assert.equal(y.fisico.minutosCopas,90);
 assert.ok(y.titular<x.titular);assert.equal(y.fisico.carga,1);
 assert.deepEqual(contextoEscalacaoH(JSON.parse(JSON.stringify(b)),rodadas[1]),y);
});
test('H7 desgaste residual decai com o intervalo entre partidas',()=>{
 const a=jogar(novo(),{data:1});
 const x=cargaClubeH7(a,1.02),y=cargaClubeH7(a,1.12),z=cargaClubeH7(a,1.21);
 assert.ok(x.desgasteResidual>y.desgasteResidual);assert.ok(y.desgasteResidual>z.desgasteResidual);
 assert.equal(z.desgasteResidual,0);assert.equal(z.minutos,90);
 assert.equal(cargaClubeH7(a,1.25).minutos,0);
});
test('H7 não incorpora datas futuras, partidas sem ficha ou seleção sem data',()=>{
 let a=jogar(novo(),{data:1.3,origem:'futura'});
 a=jogar(a,{data:null,origem:'semdata'});
 a=jogar(a,{data:1.1,origem:'semficha',ficha:false});
 a={...a,livroSelecaoH12:{partidas:[{ficha:{minutos:90}}]}};
 const h=cargaClubeH7(a,1.15);
 assert.equal(h.minutos,0);assert.equal(h.semData,1);assert.equal(h.semFicha,1);assert.equal(h.selecaoSemData,1);
 assert.equal(h.recomendacao,'confirmar-cobertura');assert.equal(h.cobertura,'parcial');
});
test('H7 rodada sem ficha conhecida invalida carga completa de liga',()=>{
 const a=novo();const b={...a,ligaPropria:{...a.ligaPropria,indice:1}};
 const h=cargaClubeH7(b,1.15,{rodadasConfirmadas:[{...rodadas[0],ficha:null}]});
 assert.equal(h.carga,null);assert.equal(h.desgasteResidual,null);assert.equal(h.ligaIncompleta,true);
});
test('H7 não conta rodada extra nem livro conflitante',()=>{
 const a=liga(),b=jogar(a,{competicao:'liga',data:1.1,origem:'liga|L|999'});
 const h=cargaClubeH7(b,1.15,{rodadasConfirmadas:confirmadas(b)});
 assert.equal(h.minutos,90);assert.equal(h.invalidas,1);
 assert.equal(cargaClubeH7({...b,livroH6:{...b.livroH6,conflito:true}},1.15),null);
});
