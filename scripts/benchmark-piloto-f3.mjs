import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { avancarSessaoPartidaHistoria, decidirSessaoPartidaHistoria, iniciarSessaoPartidaHistoria } from '../src/treinador/sessaoPartidaHistoria.js';
import { resumoPosseF3 } from '../src/simulacao/posseDuelosF3.js';
import { taxasPartidaTecnico } from '../src/simulacao/motorPartidaTecnico.js';

const pasta = process.argv[2];
const amostra = Number(process.argv[3] ?? 300);
if (!pasta || !Number.isInteger(amostra) || amostra < 100) {
  throw new Error('Uso: node scripts/benchmark-piloto-f3.mjs <diretório data do StatsBomb> [simulações por versão]');
}
const ler = caminho => JSON.parse(readFileSync(join(pasta, caminho), 'utf8'));
const estatisticas = () => ({ passes: 0, certos: 0, chutes: 0, xg: 0, gols: 0, segundos: 0 });
const segundos = timestamp => timestamp.split(':').reduce((acumulado, unidade) => acumulado * 60 + Number(unidade), 0);

function partidaReal(partida) {
  const casa = partida.home_team.home_team_id;
  const fora = partida.away_team.away_team_id;
  const times = { [casa]: estatisticas(), [fora]: estatisticas() };
  let anterior;
  for (const evento of ler(`events/${partida.match_id}.json`)) {
    if (evento.period !== 1 && evento.period !== 2) continue;
    const time = times[evento.team.id];
    if (evento.type.name === 'Pass') {
      time.passes++;
      time.certos += Number(!evento.pass.outcome);
    }
    if (evento.type.name === 'Shot') {
      time.chutes++;
      time.xg += evento.shot.statsbomb_xg;
      time.gols += Number(evento.shot.outcome.name === 'Goal');
    }
    if (evento.type.name === 'Own Goal For') time.gols++;
    if (anterior?.period === evento.period && anterior.possession === evento.possession && !anterior.out) {
      const intervalo = segundos(evento.timestamp) - segundos(anterior.timestamp);
      if (intervalo > 0 && intervalo <= 10) times[anterior.possession_team.id].segundos += intervalo;
    }
    anterior = evento;
  }
  assert.deepEqual([times[casa].gols, times[fora].gols], [partida.home_score, partida.away_score], String(partida.match_id));
  return [times[casa], times[fora]];
}

function agregar(partidas) {
  const total = estatisticas();
  const passes = [];
  let maiorPosse = 0;
  for (const [casa, fora] of partidas) {
    for (const k of Object.keys(total)) total[k] += casa[k] + fora[k];
    passes.push(casa.passes + fora.passes);
    maiorPosse += Math.max(casa.segundos, fora.segundos) / (casa.segundos + fora.segundos);
  }
  const n = partidas.length;
  const mediaPasses = total.passes / n;
  const desvioPasses = Math.sqrt(passes.reduce((soma, numero) => soma + (numero - mediaPasses) ** 2, 0) / n);
  return {
    partidas: n, passes: mediaPasses, desvioPasses, acerto: total.certos / total.passes,
    intervaloPasses: [Math.min(...passes), Math.max(...passes)],
    maiorPosse: maiorPosse / n, chutes: total.chutes / n, xg: total.xg / n, gols: total.gols / n
  };
}

function grupos(competicao, temporada, esperado) {
  const partidas = ler(`matches/${competicao}/${temporada}.json`).filter(p => p.competition_stage.name === 'Group Stage');
  assert.equal(partidas.length, esperado);
  return agregar(partidas.map(partidaReal));
}

const vagas = ['GOL', 'LD', 'ZAG', 'ZAG', 'LE', 'VOL', 'MC', 'MC', 'PD', 'PE', 'ATA'];
const folha = clube => ({
  clube, cadastroConfirmadoHistoria: true, banco: [],
  titulares: vagas.map((vaga, i) => ({ vaga, jogador: { id: clube + i, posicao: vaga, ovr: 75 } }))
});
const escalacao = folha('A');
const escalacaoAdversariaHistoria = folha('B');
const taxas = taxasPartidaTecnico({ forca: 75 }, { forca: 75 }, 0);
const semDisciplina = { amareloPorMinuto: 0, vermelhoPorMinuto: 0, lesaoPorMinuto: 0 };
const simuladas = { v2: [], v3: [] };
for (let i = 0; i < amostra; i++) {
  const inicial = iniciarSessaoPartidaHistoria(taxas, {
    semente: `benchmark-passes-f3|${i}`, escalacao, escalacaoAdversariaHistoria
  });
  const v3 = decidirSessaoPartidaHistoria(inicial, { tipo: 'piloto-f3-f4', ativo: true });
  const v2 = { ...v3, estado: { ...v3.estado, versaoCalibracaoF3: 2 } };
  const anterior = avancarSessaoPartidaHistoria(v2, 90, semDisciplina);
  const atual = avancarSessaoPartidaHistoria(v3, 90, semDisciplina);
  assert.deepEqual(atual.finalizacoes, anterior.finalizacoes);
  for (const [versao, jogo] of [['v2', anterior], ['v3', atual]]) {
    const resumo = resumoPosseF3(jogo.estado);
    assert.ok(resumo);
    simuladas[versao].push(['pro', 'contra'].map(lado => {
      const chutes = jogo.finalizacoes.filter(f => f.lado === lado);
      assert.equal(chutes.filter(f => f.desfecho === 'gol').length, jogo[lado]);
      return { ...resumo[lado], gols: jogo[lado], chutes: chutes.length, xg: chutes.reduce((soma, f) => soma + f.xg, 0) };
    }));
  }
}

console.log(JSON.stringify({
  referencia: grupos(55, 282, 36), validacao: grupos(43, 106, 48),
  pilotoV2: agregar(simuladas.v2), pilotoV3: agregar(simuladas.v3)
}, null, 2));
