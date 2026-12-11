import test from 'node:test';
import assert from 'node:assert/strict';
import {compactarLances,chaveLances} from '../src/simulacao/lancesMundo.js';
import {metricasPor90Atleta,MINUTOS_MINIMOS_POR90} from '../src/simulacao/metricasPor90F14.js';
const jogo=(r)=>({casa:'A',fora:'B',golsCasa:2,golsFora:1,rodada:r});
function edicao(ano,fichas){
 const jogos=fichas.map((_,i)=>jogo(i+1));
 return {ano,nome:'Liga',tipo:'liga',campeao:'A',jogos,lancesAtletas:compactarLances(fichas.map((f,i)=>[chaveLances(jogos[i]),[f,{ids:['99'],gols:[]}]]))};
}
test('F14.3: por 90 usa só minutos registrados e informa a cobertura',()=>{
 const u={edicoes:[
  edicao(2030,[
   {ids:['7','8'],gols:[['7','8',10],['7',null,50]],minutos:[90,90],notas:[8,6]},
   {ids:['7','8'],gols:[['8','7',20]],minutos:[45,90],notas:[7,7],cartoes:{amarelos:['7'],vermelhos:[]}},
   // Jogo sem minutos: conta na cobertura, não entra na divisão.
   {ids:['7'],gols:[['7',null,5]]},
  ]),
  edicao(2031,[{ids:['7'],gols:[],minutos:[135],notas:[6]}]),
 ]};
 const c={tecnico:{universo:u}},antes=JSON.stringify(c);
 const m=metricasPor90Atleta(c,7);
 assert.equal(m.jogos,4);assert.equal(m.jogosComMinutos,3);assert.equal(m.minutos,270);
 assert.equal(m.cobertura,.75);assert.equal(m.amostraSuficiente,true);
 assert.equal(m.totais.gols,2,'o gol do jogo sem minutos não entra');
 assert.equal(m.golsPor90,.67);assert.equal(m.assistenciasPor90,.33);assert.equal(m.participacoesPor90,1);
 assert.equal(m.minutosPorGol,135);assert.equal(m.cartoesPor90,.33);assert.equal(m.notaMedia,7);
 assert.deepEqual(m.temporadas.map(t=>[t.ano,t.minutos]),[[2030,135],[2031,135]]);
 assert.equal(metricasPor90Atleta(c,7,{ano:2031}).golsPor90,0);
 assert.equal(JSON.stringify(c),antes,'consulta não altera o save');
});
test('F14.3: sem minutos não há divisão; atleta ausente e arquivo inválido não quebram',()=>{
 const c={universo:{edicoes:[edicao(2030,[{ids:['5'],gols:[['5',null,3]]}]),{ano:2030,nome:'X',lancesAtletas:'corrompido'}]}};
 const m=metricasPor90Atleta(c,5);
 assert.equal(m.jogos,1);assert.equal(m.minutos,0);assert.equal(m.golsPor90,null);assert.equal(m.amostraSuficiente,false);
 assert.equal(metricasPor90Atleta(c,404).jogos,0);
 assert.equal(metricasPor90Atleta({},1).jogos,0);
 assert.ok(MINUTOS_MINIMOS_POR90>=90);
});
test('F14.3: goleiro tem defesas e gols sofridos por 90 com minutos reais',()=>{
 const c={universo:{edicoes:[edicao(2030,[{ids:['1'],gols:[],minutos:[90],goleiros:[['1',4,0,1]]},{ids:['1'],gols:[],minutos:[90],goleiros:[['1',2,1,0]]}])]}};
 const m=metricasPor90Atleta(c,1);
 assert.equal(m.defesasPor90,3);assert.equal(m.sofridosPor90,.5);
});
