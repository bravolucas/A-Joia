import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ler=p=>readFileSync(new URL('../src/'+p,import.meta.url),'utf8');
test('participação individual antecede a cronologia da partida',()=>{
 const s=ler('comum/ResumoPartida.jsx');assert.ok(s.indexOf('aria-label="Sua participação na partida"')<s.indexOf('className="resumo-partida-lista"'));
});
test('placar e resumo vêm antes de probabilidades e cenas de resultado',()=>{
 const liga=ler('treinador/PartidaLiga.jsx'),copa=ler('treinador/CopaEscolha.jsx');
 assert.ok(liga.indexOf('<ResumoPartida jogo=')<liga.indexOf('{resultado&&<Revelacao'));
 assert.ok(copa.indexOf('<ResumoPartida jogo=')<copa.indexOf('<CenaViceFinal key='));
 assert.ok(copa.indexOf('<ResumoPartida jogo=')<copa.indexOf('{r?.revelacao&&!r.penaltisPendentes'));
});
test('controle do sorteio fica antes dos grupos e está fixado durante a rolagem',()=>{
 const s=ler('treinador/SorteioCopa.jsx');assert.ok(s.indexOf('Pular sorteio')<s.indexOf('className="sct-grupos"'));
 assert.match(ler('treinador/SorteioCopa.css'),/\.sct-acoes-topo\{position:sticky;top:0/);
});
test('liga jogo a jogo não tem atraso; principais jogos e copas têm animação',()=>{
 const liga=ler('treinador/PartidaLiga.jsx');
 assert.match(liga,/const cinematica=\(dados.simulacaoLiga==='principais'\|\|!!playoff\)&&!!resultado/);
 assert.match(liga,/useState\(\(\)=>cinematica&&!reduzir\)/);
 assert.match(ler('treinador/CopaEscolha.jsx'),/<SimulacaoCopa/);
 assert.match(ler('treinador/CopaEscolha.jsx'),/TEMPO_PRE_RESULTADO_COPA/);
});

test('placar final aparece antes da minitabela e não se repete no resultado',()=>{
 const liga=ler('treinador/PartidaLiga.jsx');
 assert.ok(liga.indexOf('<PlacarFinal jogo=')<liga.indexOf('{resultado&&<MiniClassificacao dados='));
 assert.equal((liga.match(/<PlacarFinal /g)||[]).length,1);
 assert.match(ler('treinador/CopaEscolha.jsx'),/<PlacarFinal jogo=/);
});
test('calendário mostra as duas opções de ritmo mesmo em saves existentes',()=>{
 const s=ler('treinador/CalendarioTemporada.jsx');
 assert.match(s,/Como simular a temporada/);assert.match(s,/Jogos importantes/);assert.match(s,/Simular jogos importantes/);assert.match(s,/modo:"ritmoLiga",ritmo:id/);
});
