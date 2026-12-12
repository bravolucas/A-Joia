import test from 'node:test';
import assert from 'node:assert/strict';
import {compactarJogos,jogosDaEdicao} from '../src/simulacao/mundoVivo.js';
import {indexarLances} from '../src/simulacao/lancesMundo.js';

const jogo=(r,casa,fora,gc,gf,extra={})=>({rodada:r,casa,fora,golsCasa:gc,golsFora:gf,...extra});
const lances=k=>[{ids:['a'+k],gols:[],notas:[7]},null];
const sumula=k=>[{k},{k:-k}];
const registro=k=>({partidaId:'p'+k,finalizacoes:[{m:k}],escalacao:{clube:'A'}});
function lista(){
 return [
  jogo(1,'A','B',1,0,{sumula:sumula(1),lancesAtletas:lances(1)}),
  jogo(1,'C','D',2,2),
  jogo(2,'B','C',0,3,{sumula:sumula(2),...registro(2)}),
  jogo(2,'D','A',1,1,{lancesAtletas:lances(4)}),
  jogo(3,'A','E',4,0,{sumula:sumula(5),...registro(5),lancesAtletas:lances(5)}), // clube novo na 3ª rodada
  jogo(3,'B','D',0,0),
 ];
}
for(const arquivarSumulas of [false,true])test(`compactação em blocos lê o mesmo que a compactação inteira (arquivarSumulas=${arquivarSumulas})`,()=>{
 const todos=lista(),inteira=compactarJogos(todos,{arquivarSumulas});
 // Três avanços de rodada, cada um anexando só os jogos novos.
 let c=compactarJogos(todos.slice(0,2),{arquivarSumulas});
 c=compactarJogos([...jogosDaEdicao({jogos:c},{incluirSumulas:false}),...todos.slice(2,4)],{arquivarSumulas,anterior:c});
 c=compactarJogos([...jogosDaEdicao({jogos:c},{incluirSumulas:false}),...todos.slice(4)],{arquivarSumulas,anterior:c});
 assert.equal(c.blocos.length,3,'um bloco por avanço');
 assert.deepEqual(jogosDaEdicao({jogos:c}),jogosDaEdicao({jogos:inteira}));
 assert.deepEqual([...indexarLances({jogos:c})],[...indexarLances({jogos:inteira})]);
 // Recompactar a leitura em blocos volta ao formato original de uma string só.
 assert.deepEqual(jogosDaEdicao({jogos:compactarJogos(jogosDaEdicao({jogos:c}),{arquivarSumulas})}),jogosDaEdicao({jogos:inteira}));
});
test('avanço sem jogo novo preserva os blocos; save antigo (string) continua legível',()=>{
 const todos=lista(),antiga=compactarJogos(todos.slice(0,4));
 assert.equal(typeof antiga.registrosHistoria,'string');
 const igual=compactarJogos(jogosDaEdicao({jogos:antiga},{incluirSumulas:false}),{anterior:antiga});
 assert.deepEqual(jogosDaEdicao({jogos:igual}),jogosDaEdicao({jogos:antiga}));
 const mais=compactarJogos([...jogosDaEdicao({jogos:antiga},{incluirSumulas:false}),...todos.slice(4)],{anterior:antiga});
 assert.deepEqual(jogosDaEdicao({jogos:mais}),jogosDaEdicao({jogos:compactarJogos(todos)}));
});
for(const limiteBlocos of [64,3,1])test(`muitos avanços com limite de ${limiteBlocos} blocos: a leitura não muda`,()=>{
 const todos=[...lista(),...lista().map(j=>({...j,rodada:j.rodada+3}))];
 let c=null;
 for(let i=1;i<=todos.length;i++){
  const ant=c?jogosDaEdicao({jogos:c},{incluirSumulas:false}):[];
  c=compactarJogos([...ant,...todos.slice(i-1,i)],{arquivarSumulas:true,limiteBlocos,...(c?{anterior:c}:{})});
  assert.deepEqual(jogosDaEdicao({jogos:c}),jogosDaEdicao({jogos:compactarJogos(todos.slice(0,i),{arquivarSumulas:true})}),'avanço '+i);
  assert.ok((c.blocos?.length||1)<=Math.min(i,limiteBlocos),'blocos dentro do limite');
  if(limiteBlocos===1)assert.ok(!c.blocos&&typeof c.sumulas==='string','um bloco só volta ao formato original');
 }
 assert.ok(todos.length>6);
});
