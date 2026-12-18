import test from 'node:test';
import assert from 'node:assert/strict';
import LZString from 'lz-string';
import {compactarJogos,anexarJogosCompactados,jogosDaEdicao} from '../src/simulacao/mundoVivo.js';
import {lerArquivoLZ,anexarArquivoLZ,indexarLances} from '../src/simulacao/lancesMundo.js';

// Jogos sintéticos: alguns com registro História (partidaId + finalizações), súmulas e lances.
const jogo=(r,i,{historia=false,sumula=false,lances=false}={})=>({casa:'C'+i,fora:'F'+(i%3),golsCasa:(r+i)%4,golsFora:i%2,rodada:r,
 ...(historia?{partidaId:'p'+r+'-'+i,finalizacoes:[{minuto:10}],escalacao:{clube:'C'+i},cronologia:[{tipo:'gol',minuto:10}]}:{}),
 ...(sumula?{sumula:{gols:[r,i]}}:{}),...(lances?{lancesAtletas:[{ids:['a'+i],gols:[['a'+i,null,10]]},null]}:{})});
const rodada=(r,op)=>Array.from({length:4},(_,i)=>jogo(r,i,op(r,i)));
const semRotulos=js=>js.map(({vencedor,penaltis,...j})=>j);

for(const arquivarSumulas of [false,true])test('incremental equivale a compactar tudo de uma vez (súmulas arquivadas: '+arquivarSumulas+')',()=>{
 // Registros História e súmulas só aparecem a partir da 3ª rodada: exige preenchimento alinhado.
 const op=(r,i)=>({historia:r>=3&&i%2===0,sumula:r>=3,lances:r>=2&&i!==1});
 let todos=[],arquivo=null;
 for(let r=1;r<=6;r++){
  const novos=rodada(r,op);todos=[...todos,...novos];
  arquivo=arquivo?anexarJogosCompactados(arquivo,novos,{arquivarSumulas}):compactarJogos(novos,{arquivarSumulas});
  assert.deepEqual(semRotulos(jogosDaEdicao({jogos:arquivo})),semRotulos(jogosDaEdicao({jogos:compactarJogos(todos,{arquivarSumulas})})),'rodada '+r);
 }
 assert.ok(Array.isArray(arquivo.lancesAtletas)&&arquivo.lancesAtletas.length>1,'lances em blocos');
 // Recarregar (JSON) não muda a leitura.
 assert.deepEqual(jogosDaEdicao({jogos:JSON.parse(JSON.stringify(arquivo))}),jogosDaEdicao({jogos:arquivo}));
});

test('arquivo LZ: texto único (formato antigo) e blocos são lidos; cache não compartilha objetos',()=>{
 const antigo=LZString.compressToUTF16(JSON.stringify([1,2]));
 assert.deepEqual(lerArquivoLZ(antigo),[1,2]);
 const blocos=anexarArquivoLZ(antigo,[3]);
 assert.equal(blocos.length,2);assert.deepEqual(lerArquivoLZ(blocos),[1,2,3]);
 const a=lerArquivoLZ(anexarArquivoLZ(null,[{x:1}])),b=lerArquivoLZ(anexarArquivoLZ(null,[{x:1}]));
 a[0].x=9;assert.equal(b[0].x,1);
 assert.equal(lerArquivoLZ(undefined),null);
 assert.equal(indexarLances({jogos:{lancesAtletas:anexarArquivoLZ(null,[['k',[1,2]]])}}).get('k').length,1);
});

test('jogos inválidos não entram nem desalinham o arquivo incremental',()=>{
 const a=compactarJogos([jogo(1,0,{historia:true})]);
 const b=anexarJogosCompactados(a,[{casa:'X',fora:'Y',golsCasa:null,golsFora:1},jogo(2,1,{historia:true})]);
 const js=jogosDaEdicao({jogos:b});
 assert.equal(js.length,2);assert.equal(js[1].partidaId,'p2-1');assert.equal(js[0].partidaId,'p1-0');
});
