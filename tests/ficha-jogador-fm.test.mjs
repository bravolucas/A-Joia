import test from 'node:test';
import assert from 'node:assert/strict';
import {montarFichaJogador,temporadasFicha,passagensPorClube,porCompeticaoFicha,trofeusAgrupados,selecoesDoAtleta,totaisFicha} from '../src/simulacao/fichaJogadorFM.js';

const universo={
 atletas:{
  '77':{id:'77',nome:'Newgen Teste',historico:[
   [2027,'Avaí',20,3,2,null,null,[],null,0,[['Brasileirão Série B',18,3,2],['Copa do Brasil',2,0,0]]],
   [2028,'Avaí',34,11,5,null,null,['Brasileirão Série B'],null,0,[['Brasileirão Série B',30,10,4],['Copa do Brasil',4,1,1]]],
   [2029,'Grêmio',30,9,6,null,null,[],null,0,[['Brasileirão',30,9,6]]],
  ]},
 },
 selecoes:{Brasil:{atletas:{'77':{jogos:5,gols:2,assist:1,titulos:[{nome:'Copa América',ano:2029}],anos:[2029,2028]}}}},
};
const bruto={id:77,nome:'Newgen Teste',posicao:'ATA',ovr:74,valor:12000,salario:90,contrato:3,daBase:true,
 historicoTemporadas:[[1,2027,'Avaí','serieB',18,60,64,20,3,2,6.9],[2,2028,'Avaí','serieB',19,64,70,34,11,5,7.4],[3,2029,'Grêmio','brasileirao',20,70,74,30,9,6,7.1]],
 movimentos:[{tipo:'transferencia',ano:2029,de:'Avaí',para:'Grêmio',valor:8500}]};
const c={universo,mundo:{jogadores:[bruto]}};
const p={id:'77',nome:'Newgen Teste',posicao:'ATA',historico:universo.atletas['77'].historico,historicoTemporadas:bruto.historicoTemporadas,movimentos:bruto.movimentos};
const conquistas={todas:[
 {ano:2028,categoria:'titulo',nome:'Brasileirão Série B',clube:'Avaí',tipo:'liga'},
 {ano:2029,categoria:'titulo',nome:'Copa América',clube:'Brasil',tipo:'continentalSelecao'},
 {ano:2028,categoria:'premio',nome:'Melhor jogador da Série B',clube:'Avaí'},
],titulos:[],premios:[]};

test('ficha FM: temporadas juntam arquivo do universo com idade, OVR e nota do cadastro', () => {
 const linhas=temporadasFicha(c,p,bruto);
 assert.deepEqual(linhas.map(l=>l.ano),[2027,2028,2029]);
 assert.equal(linhas[1].idade,19);assert.equal(linhas[1].ovr,70);assert.equal(linhas[1].ovrAntes,64);assert.equal(linhas[1].nota,7.4);
 assert.equal(linhas[2].liga,'Brasileirão');
});

test('ficha FM: totais, passagens por clube e competições sem inventar números', () => {
 const f=montarFichaJogador(c,p,{bruto,conquistas});
 assert.equal(f.totais.jogos,84);assert.equal(f.totais.gols,23);assert.equal(f.totais.assist,13);
 assert.equal(f.totais.defesas,null,'sem dado de defesas não vira zero');
 assert.equal(f.totais.titulos,1,'título de seleção não conta como título de clube');
 assert.equal(f.totais.jogosSelecao,5);
 assert.ok(Math.abs(f.totais.notaMedia-(6.9*20+7.4*34+7.1*30)/84)<1e-9);
 assert.deepEqual(f.passagens.map(x=>[x.clube,x.inicio,x.fim,x.jogos,x.titulos]),[['Avaí',2027,2028,54,1],['Grêmio',2029,2029,30,0]]);
 const serieB=f.competicoes.find(x=>x.nome==='Brasileirão Série B');
 assert.deepEqual([serieB.jogos,serieB.gols,serieB.temporadas],[48,13,2]);
 assert.equal(f.ultima.ano,2029);
});

test('ficha FM: transferências, marcos, troféus agrupados e seleção', () => {
 const f=montarFichaJogador(c,p,{bruto,conquistas});
 assert.ok(f.transferencias.some(t=>t.para==='Grêmio'&&t.valor===8500));
 const marcos=Object.fromEntries(f.marcos.map(m=>[m.id,m]));
 assert.equal(marcos.estreia.valor,'2027');assert.equal(marcos.gols.valor,'11 gols');assert.equal(marcos.ovr.valor,'74');
 assert.equal(marcos.transferencia.valor.valor,8500);assert.equal(marcos.titulo.valor,'Brasileirão Série B');
 assert.deepEqual(f.trofeus.map(g=>[g.tipo,g.nome,g.vezes]).sort(),[['clube','Brasileirão Série B',1],['premio','Melhor jogador da Série B',1],['selecao','Copa América',1]]);
 assert.deepEqual(f.selecoes.map(s=>[s.pais,s.jogos,s.inicio,s.fim]),[['Brasil',5,2028,2029]]);
});

test('ficha FM: jogador do usuário usa os cards da temporada (idade, OVR, nota, empréstimo)', () => {
 const cu={temporadas:[{ano:2026,clube:'Santos',idade:17,jogos:12,gols:2,assist:1,nota:6.8,ovr:61,ovrAntes:58,ligaNome:'Brasileirão',emprestado:false},
  {ano:2027,clube:'Ponte Preta',idade:18,jogos:25,gols:7,assist:3,nota:7.2,ovr:65,ovrAntes:61,emprestado:true}]};
 const voce={id:'voce',voce:true,nome:'Eu',posicao:'ATA',historico:cu.temporadas.map(t=>({ano:t.ano,clube:t.clube,jogos:t.jogos,gols:t.gols,assist:t.assist}))};
 const f=montarFichaJogador(cu,voce,{conquistas:{todas:[]}});
 assert.equal(f.linhas[1].emprestado,true);assert.equal(f.linhas[1].nota,7.2);assert.equal(f.linhas[0].liga,'Brasileirão');
 assert.equal(f.passagens[1].emprestado,true);
 assert.equal(f.totais.jogos,37);
});

test('ficha FM: atleta sem histórico, aposentado ou com dados ausentes não quebra', () => {
 const f=montarFichaJogador({},{id:'x',nome:'Vazio'},{conquistas:{todas:[]}});
 assert.equal(f.linhas.length,0);assert.equal(f.ultima,null);assert.equal(f.totais.notaMedia,null);assert.equal(f.totais.golsPorJogo,null);
 assert.deepEqual(f.marcos,[]);assert.deepEqual(f.trofeus,[]);assert.deepEqual(f.selecoes,[]);
 // Só cadastro sazonal (atleta do mundo antes do primeiro fechamento do arquivo).
 const so={id:5,nome:'Só cadastro',historicoTemporadas:[[1,2026,'Bahia','brasileirao',22,70,71,0,0,0,0]]};
 const g=montarFichaJogador({},so,{bruto:so,conquistas:{todas:[]}});
 assert.equal(g.linhas.length,1);assert.equal(g.linhas[0].nota,null,'nota zero sem jogos não é exibida');
 assert.equal(totaisFicha([],{todas:[]}).temporadas,0);
 assert.deepEqual(passagensPorClube([]),[]);assert.deepEqual(porCompeticaoFicha([]),[]);
 assert.deepEqual(trofeusAgrupados([{nome:'Liga',categoria:'titulo',ano:2030},{nome:'Liga',categoria:'titulo',ano:2028}])[0].anos,[2028,2030]);
 assert.deepEqual(selecoesDoAtleta({universo:{selecoes:{Brasil:{atletas:{x:{jogos:0}}}}}},'x'),[]);
});

test('ficha FM: montagem não altera o save', () => {
 const antes=JSON.stringify(c);
 montarFichaJogador(c,p,{bruto,conquistas});
 assert.equal(JSON.stringify(c),antes);
});

import {posicoesVisiveisFicha} from '../src/simulacao/fichaJogadorFM.js';
test('ficha normaliza posições secundárias estruturadas e antigas sem modificar o save',()=>{
 const p={posicao:'LD',posicoesSecundarias:['LE']},bruto={posicao:'LD',posicoesSecundarias:[{posicao:'LE',apto:true},'PD',{id:'ZAG',apta:true},{posicao:'LD',apto:true},null,{},42,' ','LE']};
 const antes=JSON.stringify({p,bruto});assert.deepEqual(posicoesVisiveisFicha(p,bruto),['LD','LE','PD','ZAG']);assert.equal(JSON.stringify({p,bruto}),antes);
 assert.deepEqual(posicoesVisiveisFicha(p),['LD','LE']);assert.deepEqual(posicoesVisiveisFicha({posicao:'ALE',posicoesSecundarias:['ALD']}),['ALE','ALD']);
 assert.deepEqual(posicoesVisiveisFicha({}, {posicoesSecundarias:{posicao:'LE',apto:true}}),[]);
});
