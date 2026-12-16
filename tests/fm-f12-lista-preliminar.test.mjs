import test from 'node:test';
import {renovacaoSelecaoF12} from '../src/treinador/renovacaoSelecaoF12.js';
import {rankingResultadosF12} from '../src/treinador/rankingResultadosF12.js';
import {estatisticasSelecaoF12,lideresInternacionaisF12} from '../src/treinador/estatisticasSelecaoF12.js';
import {historicoConvocacoesF12} from '../src/treinador/historicoConvocacoesF12.js';
import assert from 'node:assert/strict';
import {agirPreliminarF12,lerPreliminarF12} from '../src/treinador/listaPreliminarF12.js';
const jogador=(id,posicao='MC',extra={})=>({id,nome:'Atleta '+id,nac:'BRA',clubeNome:'A',posicao,ovr:70,idade:24,...extra});
const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'selecao',selecao:'BRA',ano:2030,fase:'pretemporada',selecoesV2:{selecoes:{BRA:{ano:2030,convocados:[jogador(1,'GOL')]}}}},mundo:{jogadores:[...Array.from({length:4},(_,i)=>jogador(i+1,'GOL')),...Array.from({length:12},(_,i)=>jogador(i+10,'ZAG')),...Array.from({length:12},(_,i)=>jogador(i+30,'MC')),...Array.from({length:12},(_,i)=>jogador(i+50,'ATA')),jogador(90,'MC',{nac:'ARG'}),jogador(91,'MC',{suspenso:true}),jogador(92),jogador(92)]}};
const agir=(c,tipo,id)=>agirPreliminarF12(c,{nac:'BRA',ano:2030,tipo,id});
test('F12 lista preliminar manual, automática e suplentes sem modificar convocação',()=>{
 const antes=JSON.stringify(c);
 let x=agir(c,'principal','1');x=agir(x,'suplentes','1');assert.equal(lerPreliminarF12(x).principal.length,0);assert.equal(lerPreliminarF12(x).suplentes[0],'1');
 x=agir(x,'preencher');let r=lerPreliminarF12(x);assert.equal(r.principal.length,26);assert.equal(r.suplentes.length,10);assert.equal(r.goleiros,3);assert.equal(new Set([...r.principal,...r.suplentes]).size,36);
 assert.equal(agir(x,'principal','90'),x);assert.equal(agir(x,'principal','91'),x);assert.equal(agir(x,'principal','92'),x);assert.equal(agir(x,'principal',r.suplentes[0]),x);
 assert.equal(JSON.stringify(x.tecnico.selecoesV2),JSON.stringify(c.tecnico.selecoesV2));assert.equal(JSON.stringify(c),antes);
 const y=agir(x,'remover',r.principal[0]);assert.equal(lerPreliminarF12(y).principal.length,25);assert.equal(lerPreliminarF12(JSON.parse(JSON.stringify(y))).principal.length,25);
});
test('F12 escopo e fase protegidos; indisponibilidade posterior permanece visível',()=>{
 const x=agir(c,'principal','1'),r=lerPreliminarF12(x);assert.equal(r.goleiros,1);
 const y={...x,mundo:{jogadores:x.mundo.jogadores.map(a=>a.id===1?{...a,lesao:{jogosRestantes:2}}:a)}};
 assert.equal(lerPreliminarF12(y).invalidos,1);assert.equal(lerPreliminarF12(y).goleiros,0);
 const z={...x,tecnico:{...x.tecnico,fase:'calendario'}};assert.equal(agir(z,'remover','1'),z);
 const novo={...x,tecnico:{...x.tecnico,ano:2031}};assert.equal(lerPreliminarF12(novo).principal.length,0);assert.equal(agir(novo,'principal','2'),novo);
 assert.equal(agir({...x,tecnico:{...x.tecnico,modalidade:'express'}},'preencher').tecnico.preliminarF12,x.tecnico.preliminarF12);
});

test('F12 promove suplente apto do mesmo setor somente por ação explícita e invalida confirmação',()=>{
 let x=c;
 for(const id of ['1','2','3','10','11','12','13','30','31','32','50','51','52'])x=agir(x,'principal',id);
 for(const id of ['4','14','15'])x=agir(x,'suplentes',id);
 x=agir(x,'confirmar');assert.equal(lerPreliminarF12(x).confirmada,true);
 const y={...x,mundo:{...x.mundo,jogadores:x.mundo.jogadores.map(p=>p.id===1?{...p,suspenso:true}:p)}};
 const r=lerPreliminarF12(y),antes=JSON.stringify(y);
 assert.deepEqual(r.substituicoes.map(({id,suplente})=>({id,suplente})),[{id:'1',suplente:'4'}]);
 const substituir=(c,id,suplente)=>agirPreliminarF12(c,{nac:'BRA',ano:2030,tipo:'substituir-indisponivel',id,suplente});
 assert.equal(substituir(y,'1','14'),y);assert.equal(substituir(x,'1','4'),x);
 const z=substituir(y,'1','4'),novo=lerPreliminarF12(z);
 assert.equal(novo.principal.length,r.principal.length);assert.equal(novo.principal[0],'4');assert.equal(novo.suplentes.includes('4'),false);
 assert.equal(novo.goleiros,3);assert.equal(novo.confirmada,false);assert.equal(novo.impedimento,null);
 assert.equal(JSON.stringify(y),antes);assert.equal(substituir(z,'1','4'),z);
 assert.equal(lerPreliminarF12(JSON.parse(JSON.stringify(z))).principal[0],'4');
 const suspensos={...y,mundo:{...y.mundo,jogadores:y.mundo.jogadores.map(p=>p.id===4?{...p,suspenso:true}:p)}};
 assert.equal(lerPreliminarF12(suspensos).substituicoes.length,0);assert.equal(substituir(suspensos,'1','4'),suspensos);
 const fase={...y,tecnico:{...y.tecnico,fase:'resultado'}};assert.equal(substituir(fase,'1','4'),fase);
});

test('F12 histórico conta temporadas convocadas, sem confundir jogos e sem reescrever saves',()=>{
 const atleta=(id,nac='BRA',clubeNome='A')=>({id,nac,nome:'Atleta '+id,posicao:'MC',clubeNome});
 const ano=(ano,convocadosSelecao)=>({ano,tipoEquipe:'selecao',convocadosSelecao});
 const t={modalidade:'historia',motorTecnicoVersao:2,temporadas:[
  ano(2030,[atleta(1),atleta(1),atleta(2)]),ano(2030,[atleta(1),atleta(2)]),
  ano(2031,[atleta(1,'BRA','B'),atleta(3)]),ano(2032,[atleta(1,'ARG')]),
  ano(2033,[atleta(4)]),ano(2033,[atleta(5)]),ano(2034,[atleta(6),atleta(7,'ARG')]),
  {...ano(2035,[atleta(8)]),tipoEquipe:'clube'},ano(2036,[]),ano(2037,[{id:9,nome:'Sem nacionalidade'}])
 ]};
 const antes=JSON.stringify(t),h=historicoConvocacoesF12(t,'BRA');
 assert.deepEqual(h.campanhas,[{ano:2031,total:2},{ano:2030,total:2}]);
 assert.equal(h.divergentes,1);assert.equal(h.atletas.length,3);
 assert.deepEqual(h.atletas[0].anos,[2031,2030]);assert.equal(h.atletas[0].total,2);assert.equal(h.atletas[0].clube,'B');
 assert.equal(JSON.stringify(t),antes);assert.deepEqual(historicoConvocacoesF12(JSON.parse(antes),'BRA'),h);
 assert.equal(historicoConvocacoesF12({...t,modalidade:'express'},'BRA'),null);
 assert.equal(historicoConvocacoesF12(t,'ARG').campanhas.length,1);
});

test('F12 estatísticas internacionais usam fichas, distinguem clubes, agenda e dados ausentes',()=>{
 const ficha={ids:['1','2','3','4'],minutos:[90,75,15,0],gols:[['2','1',20],['3','2',80]],goleiros:[['1',4,0,1]]};
 const jogo=(id,lado=0,f=ficha)=>({partidaId:id,casa:lado===0?'Brasil':'Argentina',fora:lado===0?'Argentina':'Brasil',golsCasa:lado===0?2:1,golsFora:lado===0?1:2,lancesAtletas:lado===0?[f,null]:[null,f],participantesHistoria:[{id:'1',nome:'Goleiro'},{id:'2',nome:'Atacante'},{id:'3',nome:'Reserva'}]});
 const cp=(jogosUsuario)=>({nome:'Copa do Mundo',tipo:'copaMundo',ano:2030,selecao:'Brasil',usuario:'Brasil',jogosUsuario});
 const j=jogo('j1'),j2=jogo('j2',1,{...ficha,minutos:undefined}),sem={casa:'Brasil',fora:'Uruguai',golsCasa:1,golsFora:1};
 const t={modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'selecao',selecao:'BRA',clube:'Brasil',temporadas:[{ano:2030,tipoEquipe:'selecao',clube:'Brasil',convocadosSelecao:[{nac:'BRA',id:'1'}],torneios:[cp([j])]},
 {ano:2029,tipoEquipe:'clube',clube:'Brasil',convocadosSelecao:[{nac:'BRA',id:'1'}],torneios:[cp([jogo('clube')])]}],
 copasEmJogo:{ano:2030,clube:'Brasil',campeonatos:[cp([j,j,j2,sem])]}};
 const antes=JSON.stringify(t),h=estatisticasSelecaoF12(t);
 assert.equal(h.partidas,2);assert.equal(h.semFicha,1);assert.equal(h.atletas.find(a=>a.id==='2').gols,2);
 assert.equal(h.atletas.find(a=>a.id==='2').assistencias,2);assert.equal(h.atletas.find(a=>a.id==='1').defesas,8);
 assert.equal(h.atletas.find(a=>a.id==='2').minutos,75);assert.equal(h.atletas.find(a=>a.id==='2').jogosComMinutos,1);
 assert.equal(h.atletas.find(a=>a.id==='2').defesas,null);assert.equal(h.atletas.find(a=>a.id==='4').jogos,1);
 assert.equal(estatisticasSelecaoF12(t,2029).partidas,0);assert.deepEqual(h.anos,[2030]);
 assert.equal(estatisticasSelecaoF12({...t,modalidade:'express'}),null);assert.equal(JSON.stringify(t),antes);
 const conflitos={...t,copasEmJogo:{...t.copasEmJogo,campeonatos:[cp([j,{...j,golsCasa:3},j2])]}};
 assert.equal(estatisticasSelecaoF12(conflitos).divergentes,1);assert.equal(estatisticasSelecaoF12(conflitos).partidas,1);
});

test('F12 ranking de resultados pondera competições, preserva histórico e não confunde força com desempenho',()=>{
 const catalogo=[{nome:'Brasil',nac:'BRA',elenco:60},{nome:'Argentina',nac:'ARG',elenco:99},{nome:'Uruguai',nac:'URU',elenco:80}];
 const j=(casa,fora,golsCasa,golsFora)=>({casa,fora,golsCasa,golsFora});
 const mundial={ano:2030,nome:'Copa do Mundo',tipo:'copaMundo',jogos:[j('Brasil','Argentina',2,0),j('Brasil','Uruguai',1,0),j('Argentina','Uruguai',0,0)]};
 const continental={ano:2031,nome:'Copa América',tipo:'continentalSelecao',jogos:{nomes:['Brasil','Argentina','Uruguai'],partidas:[[0,1,0,1],[1,2,1,0],[2,0,0,0]]}};
 const arquivo={edicoes:[mundial,mundial,continental,{...continental,nome:'Clube',tipo:'liga'}, {...mundial,nome:'Incompleta',historicoIncompleto:true}]};
 const antes=JSON.stringify(arquivo),r=rankingResultadosF12(arquivo,catalogo);
 assert.deepEqual(r.historico.map(x=>x.ano),[2030,2031]);assert.equal(r.historico[0].ranking.length,0);
 const atual=r.historico[1].ranking;assert.equal(atual[0].nac,'BRA');assert.equal(atual[0].jogos,4);
 assert.equal(atual[0].indice,66.67);assert.equal(atual[0].vitorias,2);
 assert.equal(JSON.stringify(arquivo),antes);
 const conflito=rankingResultadosF12({edicoes:[...arquivo.edicoes,{...mundial,jogos:[j('Brasil','Argentina',9,0)]}]},catalogo);
 assert.equal(conflito.divergentes,1);assert.equal(conflito.historico[0].ano,2031);
 const futuro=rankingResultadosF12({edicoes:[...arquivo.edicoes,{...mundial,ano:2035}]},catalogo);
 assert.equal(futuro.historico.at(-1).ranking.length,0);
 assert.deepEqual(futuro.historico.slice(0,2),r.historico);
});

test('F12 líderes internacionais preservam empates, excluem zeros e distinguem minutagem incompleta',()=>{
 const atletas=[
  {id:'a',nome:'Ana',jogos:3,gols:4,assistencias:0,minutos:270,jogosComMinutos:3,defesas:null,jogosComDefesas:0},
  {id:'b',nome:'Beto',jogos:4,gols:4,assistencias:2,minutos:300,jogosComMinutos:3,defesas:null,jogosComDefesas:0},
  {id:'c',nome:'Caio',jogos:3,gols:0,assistencias:2,minutos:210,jogosComMinutos:3,defesas:8,jogosComDefesas:3}
 ];
 const antes=JSON.stringify(atletas),r=Object.fromEntries(lideresInternacionaisF12({atletas}).map(m=>[m.id,m]));
 assert.deepEqual(r.gols.lideres.map(a=>a.id),['a','b']);assert.equal(r.gols.valor,4);
 assert.deepEqual(r.assistencias.lideres.map(a=>a.id),['b','c']);
 assert.equal(r.jogos.lideres[0].id,'b');assert.equal(r.minutos.lideres[0].id,'a');
 assert.equal(r.defesas.lideres[0].id,'c');assert.equal(JSON.stringify(atletas),antes);
 assert.deepEqual(lideresInternacionaisF12({atletas:[]}),[]);
 assert.deepEqual(lideresInternacionaisF12({atletas:[{id:'d',jogos:0,gols:0,assistencias:0,minutos:0,jogosComMinutos:0,defesas:null,jogosComDefesas:0}]}),[]);
});

test('F12 renovação recomenda jovens aptos por mérito e setor sem retirar veteranos',()=>{
 const jogadores=[jogador(1,'GOL',{idade:35,ovr:82}),jogador(2,'GOL',{idade:22,ovr:80}),
 jogador(10,'ZAG',{idade:34,ovr:80}),jogador(11,'ZAG',{idade:31,ovr:79}),
 jogador(12,'ZAG',{idade:21,ovr:78}),jogador(13,'ZAG',{idade:20,ovr:70}),
 jogador(14,'ZAG',{idade:20,ovr:95,nacOrigem:'provisoria'}),jogador(15,'ZAG',{idade:21,ovr:96,suspenso:true}),
 jogador(16,'ZAG',{idade:21,ovr:96,nac:'ARG'}),jogador(17,'ZAG',{idade:22,ovr:96,aposentado:true}),
 jogador(20,'MC',{idade:22,ovr:80})];
 const lista=[jogadores[0],jogadores[2],jogadores[3],jogadores.at(-1)];
 const anterior={ano:2029,clube:'Brasil',tipoEquipe:'selecao',convocadosSelecao:[lista[0],lista[1],jogador(99,'ATA')]};
 const x={...c,tecnico:{...c.tecnico,clube:'Brasil',temporadas:[anterior],selecoesV2:{selecoes:{BRA:{nac:'BRA',ano:2030,convocados:lista}}}},mundo:{jogadores}};
 const antes=JSON.stringify(x),r=renovacaoSelecaoF12(x);
 assert.equal(r.total,4);assert.equal(r.idadeMedia,30.5);
 assert.deepEqual(r.comparacao,{ano:2029,mantidos:2,novosNaLista:2,ausentes:1});
 assert.deepEqual(r.sucessao.map(s=>[s.veterano.id,s.candidato?.id??null]),[['1','2'],['10','12'],['11',null]]);
 assert.equal(r.setores.find(s=>s.setor==='DEF').jovensAptos,2);
 assert.equal(JSON.stringify(x),antes);
 const y=agir(x,'principal','12');assert.equal(renovacaoSelecaoF12(y).fonte,'preliminar');assert.equal(renovacaoSelecaoF12(y).total,1);
 const z={...x,tecnico:{...x.tecnico,temporadas:[anterior,{...anterior,convocadosSelecao:[lista[0]]}]}};
 assert.equal(renovacaoSelecaoF12(z).comparacao,null);assert.equal(renovacaoSelecaoF12(z).divergente,true);
 assert.equal(renovacaoSelecaoF12({...x,tecnico:{...x.tecnico,modalidade:'express'}}),null);
});

test('F12 perfil internacional preserva passagem anterior mesmo após retorno a clube',async()=>{
 const {perfilInternacionalF12}=await import('../src/treinador/estatisticasSelecaoF12.js');
 const t={modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'Clube A',temporadas:[{ano:2030,tipoEquipe:'selecao',clube:'Brasil',convocadosSelecao:[{id:1,nac:'BRA'}],torneios:[{tipo:'amistoso',nome:'Amistosos',selecao:'Brasil',jogosUsuario:[{partidaId:'a',casa:'Brasil',fora:'Argentina',golsCasa:1,golsFora:0,lancesAtletas:[{ids:[1],gols:[[1,null,20]]},null]}]}]}]};
 const antes=JSON.stringify(t),p=perfilInternacionalF12(t,1);
 assert.equal(p.length,1);assert.equal(p[0].jogos,1);assert.equal(p[0].gols,1);assert.equal(p[0].temporadas[0].ano,2030);
 assert.deepEqual(perfilInternacionalF12(t,2),[]);assert.equal(JSON.stringify(t),antes);
 assert.deepEqual(perfilInternacionalF12({...t,modalidade:'express'},1),[]);
});


test('F12 recortes anuais e perfil excluem partidas com identidade repetida entre anos',async()=>{
 const {perfilInternacionalF12}=await import('../src/treinador/estatisticasSelecaoF12.js');
 const jogo=(id,ids=[1,2])=>({partidaId:id,casa:'Brasil',fora:'Argentina',golsCasa:1,golsFora:0,
  lancesAtletas:[{ids,gols:[[ids[0],null,20]],minutos:ids.map(()=>90)},null]});
 const a=(ano,jogosUsuario)=>({ano,tipoEquipe:'selecao',clube:'Brasil',convocadosSelecao:[{id:1,nac:'BRA'}],
  torneios:[{tipo:'amistoso',nome:'Amistosos',selecao:'Brasil',jogosUsuario}]});
 const ambigua=jogo('repetido',[1,3]);
 const t={modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'selecao',selecao:'BRA',clube:'Brasil',
  temporadas:[a(2030,[jogo('2030-unico'),ambigua]),a(2031,[jogo('2031-unico'),jogo('2031-unico'),ambigua])]};
 const antes=JSON.stringify(t),geral=estatisticasSelecaoF12(t),anos=[2030,2031].map(ano=>estatisticasSelecaoF12(t,ano));
 assert.equal(geral.partidas,2);assert.equal(geral.divergentes,1);
 assert.deepEqual(anos.map(x=>x.partidas),[1,1]);assert.deepEqual(anos.map(x=>x.divergentes),[1,1]);
 assert.equal(geral.atletas.find(x=>x.id==='1').gols,2);
 assert.equal(geral.atletas.some(x=>x.id==='3'),false);
 const [p]=perfilInternacionalF12({...t,tipoEquipe:'clube',clube:'Clube A'},1);
 assert.equal(p.jogos,2);assert.equal(p.gols,2);assert.equal(p.minutos,180);
 assert.deepEqual(p.temporadas.map(x=>[x.ano,x.jogos,x.gols,x.minutos]),[[2031,1,1,90],[2030,1,1,90]]);
 assert.deepEqual(perfilInternacionalF12(t,3),[]);
 assert.equal(JSON.stringify(t),antes);
});
