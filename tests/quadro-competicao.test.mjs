import test from 'node:test';
import assert from 'node:assert/strict';
import {criarJogador,jogarTemporada} from '../src/jogador/rapido.js';
import {avancarCalendarioJogador,dadosCalendarioJogador} from '../src/jogador/copasJogador.js';
import {competicoesDoClube,quadroCompeticao} from '../src/jogador/quadroCompeticao.js';

const c=criarJogador({nome:'Atleta Teste',nac:'BRA',posicao:'ATA',personalidade:'ascensao',origem:'base',pe:'destro',numero:9,ritmo:'normal',simulacaoLiga:'jogo-a-jogo',codigo:'SIG-CAL'});
c.clubeNome='Flamengo';c.idade=22;c.ano=2027;c.desafioAno=c.ano;c.flags.baseEscolhida=true;
const inicio=jogarTemporada(c,{copasInterativas:true}).card;
const em=data=>avancarCalendarioJogador(inicio,{modo:'ate',data});
const quadros=card=>Object.fromEntries(competicoesDoClube(dadosCalendarioJogador(card).copas).map(x=>[x.nome,quadroCompeticao(x)]));

test('o painel só lê a campanha, sem alterar o save',()=>{
 for(const data of [2,5,9,10.5]){
  const card=em(data),antes=JSON.stringify(card);
  quadros(card);assert.equal(JSON.stringify(card),antes);
 }
});
test('antes do mata-mata há grupos e nenhuma chave',()=>{
 const q=quadros(em(5)).Libertadores;
 assert.equal(q.tabelas.length,8);assert.equal(q.colunas.length,0);
 assert.ok(q.tabelas[0].linhas.some(x=>x.nome==='Flamengo'));
 assert.match(q.situacao,/^\dº no grupo [A-H]$/);
});
test('a chave liga cada confronto aos dois que o alimentaram e mostra só resultados registrados',()=>{
 const card=em(10.5),campanha=card.calendarioCopas.campeonatos.find(x=>x.nome==='Libertadores'),q=quadros(card).Libertadores;
 assert.deepEqual(q.colunas.map(f=>f.jogos.length),[8,4,2,1]);
 for(let i=1;i<q.colunas.length;i++)if(!q.colunas[i].futura)q.colunas[i].jogos.forEach((g,k)=>{
  const origem=q.colunas[i-1].jogos.slice(2*k,2*k+2).map(x=>x.vencedor);
  assert.deepEqual([...origem].sort(),[...g.times].sort());
 });
 const registrados=campanha.fases.flatMap(f=>f.jogos).length;
 assert.equal(q.colunas.flatMap(f=>f.jogos).filter(g=>g.jogo).length,registrados);
});
test('ida e volta viram dois jogos e um agregado, sem contar partida a mais',()=>{
 const g=quadros(em(10.5)).Libertadores.jogos.find(x=>x.agregado);
 assert.equal(g.partidas.length,2);
 const do_time=(p,n)=>p.casa===n?p.golsCasa:p.golsFora;
 for(const n of [g.agregado.casa,g.agregado.fora])assert.equal(do_time(g.agregado,n),g.partidas.reduce((s,p)=>s+do_time(p,n),0));
});
test('copa com sorteio a cada fase não promete ligação entre fases futuras',()=>{
 const q=quadros(em(5))['Copa do Brasil'];
 assert.ok(q.colunas[0].atual);assert.ok(!q.colunas[0].ligada);
 assert.ok(q.colunas.slice(1).every(f=>f.futura&&f.jogos.every(g=>g.times.every(t=>t===null))));
});
