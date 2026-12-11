import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { avancarSessaoPartidaHistoria, decidirSessaoPartidaHistoria, iniciarSessaoPartidaHistoria } from '../src/treinador/sessaoPartidaHistoria.js';
import { resumoPosseF3 } from '../src/simulacao/posseDuelosF3.js';
import { taxasPartidaTecnico } from '../src/simulacao/motorPartidaTecnico.js';

const pasta = process.argv[2];
const resultadosInternacionais = process.argv[4];
const amostra = Number(process.argv[3] ?? 300);
if (!pasta || !Number.isInteger(amostra) || amostra < 100) {
  throw new Error('Uso: node scripts/benchmark-piloto-f3.mjs <diretório data do StatsBomb> [simulações por versão] [results.csv internacional]');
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
  let posseFavorito = 0, partidasComFavorito = 0;
  for (const [casa, fora, favorito] of partidas) {
    for (const k of Object.keys(total)) total[k] += casa[k] + fora[k];
    passes.push(casa.passes + fora.passes);
    const segundos = casa.segundos + fora.segundos;
    maiorPosse += Math.max(casa.segundos, fora.segundos) / segundos;
    if (favorito === 0 || favorito === 1) {
      posseFavorito += (favorito === 0 ? casa : fora).segundos / segundos;
      partidasComFavorito++;
    }
  }
  const n = partidas.length;
  const mediaPasses = total.passes / n;
  const desvioPasses = Math.sqrt(passes.reduce((soma, numero) => soma + (numero - mediaPasses) ** 2, 0) / n);
  return {
    partidas: n, passes: mediaPasses, desvioPasses, acerto: total.certos / total.passes,
    intervaloPasses: [Math.min(...passes), Math.max(...passes)],
    maiorPosse: maiorPosse / n,
    ...(partidasComFavorito ? { posseFavorito: posseFavorito / partidasComFavorito, partidasComFavorito } : {}),
    chutes: total.chutes / n, xg: total.xg / n, xgPorChute: total.xg / total.chutes, gols: total.gols / n
  };
}

function grupos(competicao, temporada, esperado) {
  const partidas = ler(`matches/${competicao}/${temporada}.json`).filter(p => p.competition_stage.name === 'Group Stage');
  assert.equal(partidas.length, esperado);
  return partidas;
}

const vagas = ['GOL', 'LD', 'ZAG', 'ZAG', 'LE', 'VOL', 'MC', 'MC', 'PD', 'PE', 'ATA'];
const folha = (clube, ovr) => ({
  clube, cadastroConfirmadoHistoria: true, banco: [],
  titulares: vagas.map((vaga, i) => ({ vaga, jogador: { id: clube + i, posicao: vaga, ovr } }))
});
const semDisciplina = { amareloPorMinuto: 0, vermelhoPorMinuto: 0, lesaoPorMinuto: 0 };

function amostrar(confrontos, versoes) {
  const simuladas = Object.fromEntries(versoes.map(v => [v, []]));
  for (const { chave, casa, fora, favorito } of confrontos) {
    const taxas = taxasPartidaTecnico({ forca: casa }, { forca: fora }, 0);
    const inicial = iniciarSessaoPartidaHistoria(taxas, {
      semente: chave, escalacao: folha('A', casa), escalacaoAdversariaHistoria: folha('B', fora)
    });
    const piloto = decidirSessaoPartidaHistoria(inicial, { tipo: 'piloto-f3-f4', ativo: true });
    let finalizacoesV2;
    for (const versao of versoes) {
      const inicio = { ...piloto, estado: { ...piloto.estado, versaoCalibracaoF3: versao } };
      const jogo = avancarSessaoPartidaHistoria(inicio, 90, semDisciplina);
      if (versao === 2) finalizacoesV2 = jogo.finalizacoes;
      if (versao === 3 && finalizacoesV2) assert.deepEqual(jogo.finalizacoes, finalizacoesV2);
      const resumo = resumoPosseF3(jogo.estado);
      assert.ok(resumo);
      const duplas = ['pro', 'contra'].map(lado => {
        const chutes = jogo.finalizacoes.filter(f => f.lado === lado);
        assert.equal(chutes.filter(f => f.desfecho === 'gol').length, jogo[lado]);
        return { ...resumo[lado], gols: jogo[lado], chutes: chutes.length, xg: chutes.reduce((soma, f) => soma + f.xg, 0) };
      });
      simuladas[versao].push([...duplas, favorito]);
    }
  }
  return Object.fromEntries(versoes.map(v => [`pilotoV${v}`, agregar(simuladas[v])]));
}

const euro = grupos(55, 282, 36);
const copa = grupos(43, 106, 48);
const iguais = Array.from({ length: amostra }, (_, i) => ({ chave: `benchmark-passes-f3|${i}`, casa: 75, fora: 75 }));
const resultado = {
  referencia: agregar(euro.map(partidaReal)), validacao: agregar(copa.map(partidaReal)),
  ...amostrar(iguais, [2, 3, 4, 5])
};

// Diagnóstico separado. As forças são aproximações a partir de placares
// anteriores ao torneio, sem usar posse, passes ou xG para estimar o Elo.
function calcularElos(partidas, corte) {
  const elos = new Map();
  for (const [data, casa, fora, golsCasa, golsFora, , , , neutro] of partidas) {
    if (data < '2002-01-01' || data >= corte) continue;
    const a = elos.get(casa) ?? 1500;
    const b = elos.get(fora) ?? 1500;
    const mando = neutro === 'TRUE' ? 0 : 60;
    const esperado = 1 / (1 + 10 ** ((b - a - mando) / 400));
    const sinal = Math.sign(Number(golsCasa) - Number(golsFora));
    const delta = 20 * ((sinal + 1) / 2 - esperado);
    elos.set(casa, a + delta);
    elos.set(fora, b - delta);
  }
  return elos;
}

function confrontosComElo(partidas, elos) {
  const elenco = new Set(partidas.flatMap(p => [p.home_team.home_team_name, p.away_team.away_team_name]));
  const rating = time => {
    const nome = time === 'Czech Republic' && !elos.has(time) ? 'Czechia' : time;
    assert.ok(elos.has(nome), `Seleção sem histórico: ${time}`);
    return elos.get(nome);
  };
  const media = [...elenco].reduce((soma, time) => soma + rating(time), 0) / elenco.size;
  const ovr = time => Math.round(Math.min(95, Math.max(55, 75 + (rating(time) - media) / 25)));
  const comForca = partidas.map(partida => {
    const casa = ovr(partida.home_team.home_team_name), fora = ovr(partida.away_team.away_team_name);
    const favorito = casa > fora ? 0 : fora > casa ? 1 : null;
    return { partida, casa, fora, favorito };
  });
  return {
    reais: agregar(comForca.map(({ partida, favorito }) => [...partidaReal(partida), favorito])),
    simulacoes: comForca.flatMap(({ partida, casa, fora, favorito }) =>
      Array.from({ length: Math.ceil(amostra / partidas.length) }, (_, i) => ({
        chave: `benchmark-elo-f3|${partida.match_id}|${i}`, casa, fora, favorito
      })))
  };
}

if (resultadosInternacionais) {
  const partidas = readFileSync(resultadosInternacionais, 'utf8').trim().split(/\r?\n/).slice(1)
    .map(linha => [...linha.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)]
      .map(m => m[1]?.replace(/""/g, '"') ?? m[2]))
    .sort((a, b) => a[0].localeCompare(b[0]));
  for (const [chave, jogos, corte] of [['eloEuro', euro, '2024-06-14'], ['eloCopa', copa, '2022-11-20']]) {
    const { reais, simulacoes } = confrontosComElo(jogos, calcularElos(partidas, corte));
    resultado[chave] = { reais, ...amostrar(simulacoes, [4, 5]) };
  }
}

console.log(JSON.stringify(resultado, null, 2));
