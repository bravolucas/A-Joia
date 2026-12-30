import test from 'node:test';
import assert from 'node:assert/strict';
import LZString from 'lz-string';
import {anexarArquivoLZ,compactarLances,lerArquivoLZ} from '../src/simulacao/lancesMundo.js';
import {anexarJogosCompactados,compactarJogos,jogosDaEdicao} from '../src/simulacao/mundoVivo.js';
const jogo=i=>({casa:'São Bernardo',fora:'Avaí '+i%9,golsCasa:i%4,golsFora:i%3,rodada:i+1,
 sumula:[{ids:['1','2'],minutos:['1',90,'2',i],titulares:1},{ids:['3'],minutos:['3',90],titulares:1}],
 lancesAtletas:[{ids:['1','2'],gols:[['1','2',i%90]],notas:[7.1,6.4]},{ids:['3'],gols:[],notas:[5.9]}]});
const jogos=Array.from({length:60},(_,i)=>jogo(i));
const emLZ=arquivo=>({...arquivo,sumulas:LZString.compressToUTF16(JSON.stringify(lerArquivoLZ(arquivo.sumulas))),
 lancesAtletas:LZString.compressToUTF16(JSON.stringify(lerArquivoLZ(arquivo.lancesAtletas)))});
test('arquivo novo devolve súmulas e lances idênticos, com acentos',()=>{
 const arquivo=compactarJogos(jogos,{arquivarSumulas:true});
 assert.match(arquivo.sumulas,/^z1:/);assert.match(arquivo.lancesAtletas,/^z1:/);
 const lidos=jogosDaEdicao({jogos:JSON.parse(JSON.stringify(arquivo))});
 assert.deepEqual(lidos.map(j=>[j.casa,j.fora,j.sumula,j.lancesAtletas]),jogos.map(j=>[j.casa,j.fora,j.sumula,j.lancesAtletas]));
 assert.deepEqual(lerArquivoLZ(compactarLances([['Ação €',null]])),[['Ação €',null]]);
});
test('save antigo em LZ abre com o mesmo conteúdo e recebe rodadas novas',()=>{
 const antigo=emLZ(compactarJogos(jogos.slice(0,40),{arquivarSumulas:true}));
 assert.doesNotMatch(antigo.sumulas,/^z1:/);
 assert.deepEqual(jogosDaEdicao({jogos:antigo}),jogosDaEdicao({jogos:compactarJogos(jogos.slice(0,40),{arquivarSumulas:true})}));
 const misto=anexarJogosCompactados(antigo,jogos.slice(40),{arquivarSumulas:true});
 assert.deepEqual(jogosDaEdicao({jogos:misto}),jogosDaEdicao({jogos:compactarJogos(jogos,{arquivarSumulas:true})}));
});
test('lista de blocos antigos e novos mantém a ordem',()=>{
 const blocos=anexarArquivoLZ(LZString.compressToUTF16('[1,2]'),[3]);
 assert.deepEqual(lerArquivoLZ(blocos),[1,2,3]);assert.equal(lerArquivoLZ(null),null);
});
