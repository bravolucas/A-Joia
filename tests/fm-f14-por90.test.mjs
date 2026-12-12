import test from 'node:test';
import assert from 'node:assert/strict';
import {compactarLances,chaveLances} from '../src/simulacao/lancesMundo.js';
import {metricasPor90Atleta,metricasElencoTemporadaF14,comparacaoPosicaoPor90,MINUTOS_MINIMOS_POR90,MINUTOS_MINIMOS_COMPARACAO} from '../src/simulacao/metricasPor90F14.js';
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
test('F14.3: comparação por posição usa colegas do mesmo setor nas mesmas edições',()=>{
 const f=(gols,ids,minutos)=>({ids,gols,minutos});
 const u={edicoes:[
  edicao(2030,[
   f([['9',null,10],['9','10',20]],['9','10','11','12','13'],[90,90,90,90,90]),
   ...Array.from({length:10},()=>f([['11',null,5]],['9','10','11','12','13'],[90,90,90,90,90])),
  ]),
  // Edição em que o atleta não atuou: fica fora da comparação.
  edicao(2031,[f([['50',null,1],['50',null,2]],['50'],[1000])]),
 ]};
 const c={tecnico:{universo:u},mundo:{jogadores:[{id:9,posicao:'ATA'},{id:10,posicao:'MEI'},{id:11,posicao:'PD'},{id:12,posicao:'CA'},{id:50,posicao:'ATA'}]}};
 const antes=JSON.stringify(c);
 const r=comparacaoPosicaoPor90(c,9);
 assert.equal(r.setor,'ATA');assert.equal(r.pares,2,'11 e 12 são atacantes; 50 é de outra edição; 13 sem posição');
 assert.equal(r.semPosicao,1);
 const g=r.metricas.find(m=>m.chave==='golsPor90');
 assert.equal(g.valor,.18);assert.equal(g.mediana,.46);assert.equal(g.percentil,50,'acima do 12 (0) e abaixo do 11');
 assert.equal(comparacaoPosicaoPor90(c,10).pares,0);
 assert.equal(comparacaoPosicaoPor90(c,404),null,'sem posição conhecida não compara');
 assert.equal(JSON.stringify(c),antes);
 assert.ok(MINUTOS_MINIMOS_COMPARACAO>=MINUTOS_MINIMOS_POR90);
});
test('F14.3: no gol, menos gols sofridos é melhor',()=>{
 const u={edicoes:[edicao(2030,[
  ...Array.from({length:10},()=>({ids:['1'],gols:[],minutos:[90],goleiros:[['1',3,1,0]]})),
  ...Array.from({length:10},()=>({ids:['2'],gols:[],minutos:[90],goleiros:[['2',1,0,2]]})),
 ])]};
 const c={universo:u,mundo:{jogadores:[{id:1,posicao:'GOL'},{id:2,posicao:'GOL'}]}};
 const s=comparacaoPosicaoPor90(c,1).metricas.find(m=>m.chave==='sofridosPor90');
 assert.equal(s.menorMelhor,true);assert.equal(s.percentil,100);
});
test('F14.3: comparação inclui a nota média quando as súmulas têm notas',()=>{
 const u={edicoes:[edicao(2030,[
  ...Array.from({length:10},()=>({ids:['1','2','3'],gols:[],minutos:[90,90,90],notas:[7,6,8]})),
 ])]};
 const c={universo:u,mundo:{jogadores:[{id:1,posicao:'ZAG'},{id:2,posicao:'LD'},{id:3,posicao:'ATA'}]}};
 const n=comparacaoPosicaoPor90(c,1).metricas.find(m=>m.chave==='notaMedia');
 assert.equal(n.valor,7);assert.equal(n.mediana,6);assert.equal(n.percentil,100,'só o lateral (DEF) é colega do zagueiro');
});
test('F14.3: índice por atleta acompanha edições novas no mesmo arquivo',()=>{
 const u={edicoes:[edicao(2030,[{ids:['5'],gols:[['5',null,3]],minutos:[90]}])]};
 const c={universo:u};
 assert.equal(metricasPor90Atleta(c,5).jogos,1);
 assert.equal(metricasPor90Atleta(c,6).jogos,0);
 u.edicoes.push(edicao(2031,[{ids:['5','6'],gols:[],minutos:[90,90]}]));
 assert.equal(metricasPor90Atleta(c,5).jogos,2,'edição anexada entra');
 assert.equal(metricasPor90Atleta(c,6).jogos,1);
 u.edicoes[1]=edicao(2031,[{ids:['6'],gols:[],minutos:[45]}]);
 assert.equal(metricasPor90Atleta(c,5).jogos,1,'edição trocada é relida');
});
test('F14.3: visão do elenco conta só o lado do clube e só a temporada pedida',()=>{
 const jogos=[{casa:'A',fora:'B',golsCasa:1,golsFora:1,rodada:1},{casa:'B',fora:'A',golsCasa:0,golsFora:2,rodada:2}];
 const fichas=[[{ids:['7','8'],gols:[['7','8',10]],minutos:[90,90],notas:[7,6]},{ids:['7'],gols:[['7',null,80]],minutos:[90],notas:[8]}],
  [{ids:['3'],gols:[],minutos:[90]},{ids:['7','8'],gols:[['8',null,30],['7','8',60]],minutos:[90,60],notas:[6,8]}]];
 const ed=(ano,nomes)=>({ano,nome:'Liga',tipo:'liga',jogos:{nomes,partidas:[]},lancesAtletas:compactarLances(fichas.map((f,i)=>[chaveLances(jogos[i]),f]))});
 const c={tecnico:{universo:{edicoes:[ed(2030,['A','B']),ed(2031,['A','B']),ed(2030,['C','D'])]}}},antes=JSON.stringify(c);
 const m=metricasElencoTemporadaF14(c,{clube:'A',ano:2030,ids:['7','8','3']});
 // '7' também aparece no lado do B no jogo 1 (transferido): não conta para o A.
 assert.deepEqual([m.get('7').jogos,m.get('7').minutos,m.get('7').notaMedia],[2,180,6.5]);
 assert.equal(m.get('7').participacoesPor90,1,'dois gols em 180 minutos');
 assert.equal(m.get('7').amostraSuficiente,false);
 assert.deepEqual([m.get('8').jogos,m.get('8').minutos],[2,150]);
 assert.equal(m.has('3'),false,'atleta só do adversário não entra');
 assert.equal(metricasElencoTemporadaF14(c,{clube:'A',ano:2031,ids:['7']}).get('7').minutos,180);
 assert.equal(metricasElencoTemporadaF14(c,{clube:'Z',ano:2030,ids:['7']}).size,0);
 assert.equal(metricasElencoTemporadaF14({},{clube:'A',ano:2030}).size,0);
 assert.equal(JSON.stringify(c),antes,'consulta não altera o save');
});
