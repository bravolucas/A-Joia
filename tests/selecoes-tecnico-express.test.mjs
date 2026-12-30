import test from 'node:test';
import assert from 'node:assert/strict';
import {agendaSelecaoExpress,merecimentoSelecaoExpress,simularSelecoesTecnicoExpress,ofertasSelecaoTecnicoExpress} from '../src/jogador/express/selecoesTecnicoExpress.js';
const catalogo=Array.from({length:52},(_,i)=>({nac:'N'+i,nome:'Seleção '+i,forca:65+i%20,confederacao:'UEFA'}));
const classificar=lista=>lista.slice(0,48);
test('vagas da Copa são fixadas no ano anterior e edição não se duplica',()=>{
 const a=simularSelecoesTecnicoExpress({catalogo,ano:2029,seed:'teste',classificar});
 assert.equal(a.mundo.vagas.ids.length,48);
 const b=simularSelecoesTecnicoExpress({catalogo:[...catalogo].reverse(),anterior:a.mundo,ano:2030,seed:'teste',classificar,usuario:'N0'});
 assert.deepEqual(b.mundo.edicoes[0].participantes,a.mundo.vagas.ids);assert.ok(b.card.jogos>=3);assert.equal(b.card.jogos,b.card.vitorias+b.card.empates+b.card.derrotas);
 assert.equal(simularSelecoesTecnicoExpress({catalogo,anterior:b.mundo,ano:2030,seed:'teste',classificar}).mundo,b.mundo);
});
test('anos sem torneio geram amistosos sem inventar troféus',()=>{
 const a=simularSelecoesTecnicoExpress({catalogo:catalogo.map(n=>({...n,confederacao:'CONMEBOL'})),ano:2031,seed:'teste',classificar,usuario:'N0'});
 assert.equal(a.card.jogos,4);assert.equal(a.card.titulo,false);assert.equal(a.mundo.edicoes.length,0);
 assert.deepEqual(ofertasSelecaoTecnicoExpress({tecnico:{temporadas:[],reputacao:99},selecoes:catalogo,ano:2031,seed:'teste'}),[]);
});
const mundo=Object.entries({UEFA:24,CONMEBOL:9,CAF:13,AFC:12,CONCACAF:10,OFC:8}).flatMap(([confederacao,q])=>Array.from({length:q},(_,i)=>({nac:confederacao+i,nome:confederacao+' '+i,forca:88-i*2,confederacao})));
const ciclo=(usuario,seed)=>{let anterior;const cards=[];for(let ano=2029;ano<2033;ano++){const r=simularSelecoesTecnicoExpress({catalogo:mundo,anterior,ano,seed,classificar,usuario});anterior=r.mundo;cards.push(r.card);assert.equal(anterior.vagas.ids.length,48);assert.equal(new Set(anterior.vagas.ids).size,48);}return cards;};
test('técnico de seleção disputa Copa, eliminatórias e o torneio do continente',()=>{
 for(const [nac,ano,nome] of [['UEFA0',2032,'Eurocopa'],['CONMEBOL0',2032,'Copa América'],['AFC0',2031,'Copa da Ásia'],['CAF0',2031,'Copa Africana de Nações'],['CONCACAF0',2029,'Copa Ouro'],['OFC0',2032,'Copa das Nações da Oceania']]){
  const nomes=ciclo(nac,'ciclo').map(c=>c.competicoes.map(x=>x.nome));
  assert.ok(nomes[0].includes('Eliminatórias da Copa'),nac);assert.ok(nomes[1].includes('Copa do Mundo'),nac);assert.ok(nomes[ano-2029].includes(nome),nac);
  assert.deepEqual(agendaSelecaoExpress({confederacao:nac.slice(0,-1),ano}).includes(nome),true);
 }
});
test('a vaga na Copa vem da tabela das eliminatórias e os números fecham',()=>{
 let dentro=0,fora=0;
 for(const nac of ['CONMEBOL3','CONMEBOL7','UEFA12','AFC8'])for(let k=0;k<8;k++){
  const cards=ciclo(nac,'vaga-'+k),elim=cards[0].competicoes.find(c=>c.nome==='Eliminatórias da Copa'),copa=cards[1].competicoes.find(c=>c.nome==='Copa do Mundo');
  if(elim.resultado==='Não se classificou'){fora++;assert.equal(copa.resultado,'Não classificada');assert.equal(cards[1].jogos,4);}else{dentro++;assert.ok(copa.jogos>=3);}
  for(const c of cards){assert.equal(c.jogos,c.vitorias+c.empates+c.derrotas);assert.equal(c.jogos,c.competicoes.reduce((n,x)=>n+x.jogos,0));assert.ok(c.jogos>=3);}
 }
 assert.ok(dentro>0&&fora>0);
 assert.equal(merecimentoSelecaoExpress({competicoes:[{nome:'Copa do Mundo',titulo:true}]}),10);
});
