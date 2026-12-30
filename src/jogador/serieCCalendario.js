// Série C no calendário do atleta: primeira fase, quadrangulares de acesso e final
// disputados rodada a rodada. Tudo é derivado dos placares registrados, então
// retomar um save nunca sorteia outra partida nem muda os classificados.
import {regulamentoSerieC,calendarioSerieCClubes,tabelaSerieC,formarGruposSerieC,classificadosSerieC,rebaixadosSerieC,
  chavesAcessoSerieC,mandanteVoltaFinalSerieC,resultadoFinalSerieC,ordemFinalSerieC} from '../simulacao/serieC.js';
import {registrarFormaDaLiga} from '../treinador/classificacoesMundoTecnico.js';
import {geradorTecnico} from '../treinador/momentosTecnico.js';

const RODADAS_QUADRANGULAR = 6;
export const FASES_SERIE_C = {quadrangular: 'Quadrangular de acesso', final: 'Final da Série C'};
const porNome = (a, b) => a.localeCompare(b, 'pt-BR');
const placar = ({casa, fora, golsCasa, golsFora, rodada, fase}) => ({casa, fora, golsCasa, golsFora, rodada, fase});

/** Grupos fixados no início do ano. Null quando a composição não atende ao regulamento (saves legados). */
export function criarSerieCCalendario(equipes, ano) {
  const clubes = equipes.filter(x => x.liga === 'serieC'), regras = regulamentoSerieC(ano);
  if (clubes.length !== regras.participantes || new Set(clubes.map(x => x.nome)).size !== clubes.length) return null;
  const grupos = regras.formato === 'dois-grupos' ? formarGruposSerieC(clubes) : [clubes];
  return {ano, grupos: grupos.map((g, i) => ({nome: 'AB'[i], clubes: g.map(x => x.nome).sort(porNome)}))};
}
export const rodadasPrimeiraFase = s => regulamentoSerieC(s.ano).rodadas;
export const totalRodadasSerieC = s => rodadasPrimeiraFase(s) + RODADAS_QUADRANGULAR + 2;

/** Situação da edição a partir dos jogos: tabelas, chaves de acesso e, no fim, a edição completa. */
function situacao(estado, jogos) {
  const s = estado.serieC, regular = rodadasPrimeiraFase(s), ultima = jogos.at(-1)?.rodada ?? 0;
  const doPeriodo = (de, ate) => jogos.filter(j => j.rodada > de && j.rodada <= ate).map(placar);
  const fase1 = doPeriodo(0, regular);
  const grupos = s.grupos.map(g => {
    const nomes = new Set(g.clubes), doGrupo = fase1.filter(j => nomes.has(j.casa));
    return {nome: g.nome, rodadas: regular, jogos: doGrupo, classificacao: tabelaSerieC(g.clubes, doGrupo)};
  });
  if (ultima < regular) return {grupos};
  const fase2 = doPeriodo(regular, regular + RODADAS_QUADRANGULAR);
  const chaves = chavesAcessoSerieC(classificadosSerieC(grupos)).map(({nome, clubes}) => {
    const doGrupo = fase2.filter(j => clubes.includes(j.casa)).map(j => ({...j, rodada: j.rodada - regular}));
    return {nome, clubes, rodadas: RODADAS_QUADRANGULAR, jogos: doGrupo, classificacao: tabelaSerieC(clubes, doGrupo)};
  });
  if (ultima < regular + RODADAS_QUADRANGULAR) return {grupos, chaves};
  const lideres = chaves.map(c => c.classificacao[0].nome), mandanteVolta = mandanteVoltaFinalSerieC(grupos, chaves);
  const finalistas = {mandanteVolta, mandanteIda: lideres.find(n => n !== mandanteVolta)};
  if (ultima < totalRodadasSerieC(s)) return {grupos, chaves, finalistas};
  const [ida, volta] = doPeriodo(regular + RODADAS_QUADRANGULAR, Infinity).map((j, i) => ({...j, fase: i ? 'volta' : 'ida'}));
  const final = resultadoFinalSerieC(ida, volta, ...lideres, geradorTecnico(`${estado.seed}|serieC|penaltis-final`));
  const regulamento = regulamentoSerieC(s.ano);
  return {grupos, chaves, finalistas, edicao: {
    liga: 'serieC', ano: s.ano, regulamento, primeiraFase: {formato: regulamento.formato, grupos},
    classificacao: grupos.length === 1 ? grupos[0].classificacao : null,
    quadrangulares: chaves.map(({clubes, ...c}) => c),
    promovidos: chaves.flatMap(c => c.classificacao.slice(0, 2).map(x => x.nome)),
    rebaixados: rebaixadosSerieC(grupos), final, campeao: final.campeao, vice: final.vice,
  }};
}

/** Todos os confrontos já conhecidos: a fase seguinte só aparece quando a anterior termina. */
function confrontosConhecidos(estado, sit) {
  const s = estado.serieC, regular = rodadasPrimeiraFase(s);
  const fixos = (clubes, idaVolta, inicio, fase) => calendarioSerieCClubes(clubes, idaVolta).flat()
    .map(j => ({...j, rodada: inicio + j.rodada, fase}));
  const lista = s.grupos.flatMap(g => fixos(g.clubes, s.grupos.length > 1, 0, 'primeira-fase'));
  for (const c of sit.chaves || []) lista.push(...fixos(c.clubes, true, regular, `quadrangular-${c.nome}`));
  if (sit.finalistas) {
    const {mandanteIda: a, mandanteVolta: b} = sit.finalistas, inicio = regular + RODADAS_QUADRANGULAR;
    lista.push({casa: a, fora: b, rodada: inicio + 1, fase: 'final-serie-c-ida'}, {casa: b, fora: a, rodada: inicio + 2, fase: 'final-serie-c-volta'});
  }
  return lista;
}

/** Compromissos já definidos do clube, com a data de cada rodada. */
export function rodadasDoClubeSerieC(estado, clube, jogos = []) {
  const total = totalRodadasSerieC(estado.serieC), regular = rodadasPrimeiraFase(estado.serieC);
  const {inicio, fim} = estado.periodos?.serieC ?? {inicio: 1.5, fim: 12.05};
  return confrontosConhecidos(estado, situacao(estado, jogos))
    .filter(j => j.casa === clube || j.fora === clube).sort((a, b) => a.rodada - b.rodada)
    .map(j => {
      const quadrangular = j.fase.startsWith('quadrangular'), final = j.fase.startsWith('final');
      return {rodada: j.rodada, data: j.rodada === total ? fim : inicio + (j.rodada / total) * (fim - inicio),
        casa: j.casa === clube, adversario: j.casa === clube ? j.fora : j.casa,
        ...(quadrangular ? {fase: `${FASES_SERIE_C.quadrangular} · jogo ${j.rodada - regular} de ${RODADAS_QUADRANGULAR}`}
          : final ? {fase: `${FASES_SERIE_C.final} · ${j.fase.endsWith('ida') ? 'ida' : 'volta'}`} : {})};
    });
}

/** Avança a Série C até a fração informada da temporada, sem refazer rodadas registradas. */
export function avancarSerieCCalendario(estado, progresso, jogosAnteriores, disputarPartida, iniciarRodada) {
  const s = estado.serieC, total = totalRodadasSerieC(s), regular = rodadasPrimeiraFase(s);
  const ate = Math.floor(total * progresso + 1e-9), jogos = [...jogosAnteriores], forma = new Map();
  const nomes = s.grupos.flatMap(g => g.clubes), equipes = new Map(estado.equipes.map(x => [x.nome, x]));
  const clubes = nomes.map(n => equipes.get(n));
  for (const j of jogos) registrarFormaDaLiga(forma, j);
  let sit = situacao(estado, jogos);
  let confrontos = confrontosConhecidos(estado, sit);
  for (let rodada = (jogos.at(-1)?.rodada ?? 0) + 1; rodada <= ate; rodada++) {
    const sorteio = geradorTecnico(`${estado.seed}|serieC|${rodada}`);
    // Troca de técnicos e empréstimos da IA valem na primeira fase, com todos os clubes ativos.
    if (rodada <= regular) iniciarRodada?.('serieC', clubes, rodada, total, new Map(tabelaSerieC(nomes, jogos).map(x => [x.nome, x])));
    for (const {casa, fora, fase} of confrontos.filter(j => j.rodada === rodada)) {
      const jogo = {rodada, casa, fora, fase, ...disputarPartida(equipes.get(casa), equipes.get(fora), rodada, forma.get(casa), forma.get(fora), sorteio)};
      jogos.push(jogo);
      registrarFormaDaLiga(forma, jogo);
    }
    if (rodada === regular || rodada === regular + RODADAS_QUADRANGULAR) confrontos = confrontosConhecidos(estado, situacao(estado, jogos));
  }
  sit = situacao(estado, jogos);
  return {liga: 'serieC', origem: 'serie-c-calendario', jogos,
    classificacao: sit.grupos.length === 1 ? sit.grupos[0].classificacao
      : sit.grupos.flatMap(g => g.classificacao.map(x => ({...x, grupo: g.nome}))),
    ...(sit.chaves ? {quadrangulares: sit.chaves.map(({nome, classificacao}) => ({nome, classificacao}))} : {}),
    ...(sit.edicao ? {edicaoSerieC: sit.edicao} : {})};
}

/** Tabela que interessa ao clube agora: o quadrangular em andamento ou o grupo da primeira fase. */
export function tabelaClubeSerieC(ed, clube) {
  const chave = ed?.quadrangulares?.find(g => g.classificacao.some(x => x.nome === clube) && g.classificacao.some(x => x.jogos > 0));
  if (chave) return {fase: `quadrangular-${chave.nome}`, classificacao: chave.classificacao};
  const linhas = ed?.classificacao || [], grupo = linhas.find(x => x.nome === clube)?.grupo;
  return {fase: 'primeira-fase', classificacao: grupo ? linhas.filter(x => x.grupo === grupo) : linhas};
}

/** Colocação definitiva do atleta, só depois da final (a liderança da primeira fase não vale título). */
export function aplicarResultadoFinalSerieC(card) {
  const ordem = card?.ligaPropria?.liga === 'serieC' && ordemFinalSerieC(card.classificacoesMundo?.serieC?.edicaoSerieC);
  if (!ordem) return card;
  const posLiga = ordem.indexOf(card.clube) + 1;
  return {...card, posLiga: posLiga || card.posLiga, totalLiga: ordem.length, tabelaLiga: ordem, vencedorLiga: ordem[0], campeaoLiga: posLiga === 1};
}
