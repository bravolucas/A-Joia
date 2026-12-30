import { ordenarTabelaBrasileira } from './desempateBrasileiro.js';

/**
 * Campeonato Brasileiro Série C.
 * 2026: 20 clubes, turno único, 8 avançam, 2 rebaixados.
 * 2027: 24 clubes, turno único, 8 avançam, 2 rebaixados.
 * 2028+: 28 clubes em dois grupos de 14, ida e volta, 6 rebaixados.
 *
 * Os quadrangulares de acesso têm dois grupos de 4, seis rodadas cada.
 * Os dois líderes de cada grupo sobem (4 acessos); os líderes disputam
 * a final em ida e volta. Os placares e a composição ficam persistíveis.
 */
export function regulamentoSerieC(ano = 2026) {
  if (ano <= 2026) return { ano, participantes: 20, formato: 'grupo-unico', rodadas: 19, descenso: 2, acesso: 4 };
  if (ano === 2027) return { ano, participantes: 24, formato: 'grupo-unico', rodadas: 23, descenso: 2, acesso: 4 };
  return { ano, participantes: 28, formato: 'dois-grupos', rodadas: 26, descenso: 6, acesso: 4 };
}

function confrontosCirculo(nomes, turnoEVolta = false) {
  const ordem = [...nomes];
  const posicaoInicial = new Map(nomes.map((nome, indice) => [nome, indice]));
  if (ordem.length % 2) ordem.push(null);
  const rodadas = [];
  for (let rodada = 0; rodada < ordem.length - 1; rodada++) {
    const confrontos = [];
    for (let i = 0; i < ordem.length / 2; i++) {
      const a = ordem[i], b = ordem[ordem.length - 1 - i];
      if (!a || !b) continue;
      // Orientação circular de todos os pares: numa liga par cada clube
      // recebe 9/10 (20 times), 11/12 (24) ou 13/13 (28 com volta) mandos.
      // Alterar o mandante pela paridade da rodada gerava 18/1 em 2026.
      const tamanhoReal = nomes.length;
      const distancia = (posicaoInicial.get(b) - posicaoInicial.get(a) + tamanhoReal) % tamanhoReal;
      const aManda = distancia < tamanhoReal / 2 ||
        (distancia === tamanhoReal / 2 && posicaoInicial.get(a) < tamanhoReal / 2);
      const casa = aManda ? a : b;
      const fora = aManda ? b : a;
      confrontos.push({ casa, fora, rodada: rodada + 1 });
    }
    rodadas.push(confrontos);
    ordem.splice(1, 0, ordem.pop());
  }
  if (!turnoEVolta) return rodadas;
  const volta = rodadas.map((jogos, i) => jogos.map(jogo => ({
    casa: jogo.fora, fora: jogo.casa, rodada: rodadas.length + i + 1,
  })));
  return [...rodadas, ...volta];
}

/**
 * Calendário público da Série C: compartilha a distribuição equilibrada de
 * mandos com o motor do campeonato e com as carreiras do Modo Treinador.
 * Recebe os nomes de um grupo já definido, sem selecionar adversários.
 */
export function calendarioSerieCClubes(nomes = [], idaVolta = false) {
  if (!Array.isArray(nomes) || nomes.length < 2 ||
      nomes.some(nome => typeof nome !== 'string' || !nome) ||
      new Set(nomes).size !== nomes.length) return [];
  return confrontosCirculo(nomes, idaVolta);
}

function poisson(media, rng) {
  let produto = 1, vezes = 0, limite = Math.exp(-Math.max(0.1, Math.min(4.5, media)));
  do {
    produto *= Math.min(0.999999999, Math.max(0.000000001, Number(rng()) || 0));
    vezes++;
  } while (produto > limite && vezes < 16);
  return vezes - 1;
}

/** Classificação de um grupo da Série C a partir dos placares registrados. */
export function tabelaSerieC(nomes, jogos) {
  const tabela = new Map(nomes.map(nome => [nome, {
    nome, jogos: 0, pontos: 0, vitorias: 0, empates: 0, derrotas: 0,
    golsPro: 0, golsContra: 0, saldoGols: 0,
  }]));
  for (const jogo of jogos) {
    const casa = tabela.get(jogo.casa), fora = tabela.get(jogo.fora);
    if (!casa || !fora) throw new Error('Partida com clube fora da tabela da Série C');
    casa.jogos++; fora.jogos++;
    casa.golsPro += jogo.golsCasa; casa.golsContra += jogo.golsFora;
    fora.golsPro += jogo.golsFora; fora.golsContra += jogo.golsCasa;
    if (jogo.golsCasa > jogo.golsFora) { casa.vitorias++; fora.derrotas++; casa.pontos += 3; }
    else if (jogo.golsCasa < jogo.golsFora) { fora.vitorias++; casa.derrotas++; fora.pontos += 3; }
    else { casa.empates++; fora.empates++; casa.pontos++; fora.pontos++; }
  }
  for (const linha of tabela.values()) linha.saldoGols = linha.golsPro - linha.golsContra;
  return ordenarTabelaBrasileira([...tabela.values()], jogos)
    .map((linha, i) => ({ ...linha, posicao: i + 1 }));
}

function jogarTabela(clubes, idaVolta, rng, fase) {
  const forcas = Object.fromEntries(clubes.map(c => [c.nome, Number(c.elenco ?? c.forca) || 55]));
  const rodadas = confrontosCirculo(clubes.map(c => c.nome), idaVolta);
  const jogos = rodadas.flat().map(jogo => {
    const diferenca = (forcas[jogo.casa] - forcas[jogo.fora]) * .03;
    return {
      ...jogo, fase,
      golsCasa: poisson(1.45 + diferenca, rng),
      golsFora: poisson(1.05 - diferenca, rng),
    };
  });
  return { rodadas: rodadas.length, jogos, classificacao: tabelaSerieC(clubes.map(c => c.nome), jogos) };
}

/**
 * Preserva a fase regular efetivamente disputada pelo treinador. Exige a
 * composição inteira do grupo e a quantidade de jogos concluída por clube;
 * saves parciais não sobrescrevem uma classificação de temporada completa.
 */
function faseDisputadaValida(fase, clubes, totalRodadas) {
  const linhas = fase?.classificacao;
  if (!Array.isArray(linhas) || linhas.length !== clubes.length) return null;
  const nomes = new Set(clubes.map(c => c.nome));
  if (new Set(linhas.map(l => l.nome)).size !== nomes.size ||
      !linhas.every(l => nomes.has(l.nome) && l.jogos === totalRodadas &&
        Number.isFinite(l.pontos) && Number.isFinite(l.golsPro) &&
        Number.isFinite(l.golsContra))) return null;
  const partidas = Array.isArray(fase.jogos) ? fase.jogos : [];
  const classificacao = ordenarTabelaBrasileira(linhas, partidas)
    .map((linha, indice) => ({ ...linha, posicao: indice + 1 }));
  return { rodadas: totalRodadas, classificacao, jogos: partidas };
}

export function chavesAcessoSerieC(classificados) {
  // CBF 2026/2027: grupo B = 1º, 4º, 5º, 8º; grupo C = 2º, 3º, 6º, 7º.
  return [
    { nome: 'B', clubes: [0, 3, 4, 7].map(i => classificados[i].nome) },
    { nome: 'C', clubes: [1, 2, 5, 6].map(i => classificados[i].nome) },
  ];
}

/** Os oito que avançam: G8 da tabela única ou os quatro primeiros de cada grupo, intercalados. */
export function classificadosSerieC(grupos) {
  return grupos.length === 1 ? grupos[0].classificacao.slice(0, 8)
    : [0, 1, 2, 3].flatMap(i => grupos.map(g => g.classificacao[i]));
}

export function rebaixadosSerieC(grupos) {
  return grupos.flatMap(g => g.classificacao.slice(grupos.length === 1 ? -2 : -3)).map(x => x.nome);
}

/** Dois grupos equilibrados por nível técnico (2028+). */
export function formarGruposSerieC(clubes) {
  const porNivel = [...clubes].sort((a, b) =>
    (Number(b.elenco ?? b.forca) || 55) - (Number(a.elenco ?? a.forca) || 55) ||
    a.nome.localeCompare(b.nome, 'pt-BR'));
  const a = [], b = [];
  porNivel.forEach((c, i) => ((i % 4 === 0 || i % 4 === 3) ? a : b).push(c));
  return [a, b];
}

/** A volta da final cabe ao clube de melhor campanha nas duas fases. */
export function mandanteVoltaFinalSerieC(grupos, chaves) {
  const campanha = nome => {
    const regular = grupos.flatMap(g => g.classificacao).find(x => x.nome === nome);
    const quadrangular = chaves.flatMap(g => g.classificacao).find(x => x.nome === nome);
    return [regular, quadrangular].reduce((soma, linha) => ({
      pontos: soma.pontos + (linha?.pontos || 0),
      vitorias: soma.vitorias + (linha?.vitorias || 0),
      saldo: soma.saldo + (linha?.saldoGols || 0),
      gols: soma.gols + (linha?.golsPro || 0),
    }), { pontos: 0, vitorias: 0, saldo: 0, gols: 0 });
  };
  const liderB = chaves[0].classificacao[0].nome, liderC = chaves[1].classificacao[0].nome;
  const b = campanha(liderB), c = campanha(liderC);
  const melhorCampanhaB = b.pontos !== c.pontos ? b.pontos > c.pontos
    : b.vitorias !== c.vitorias ? b.vitorias > c.vitorias
    : b.saldo !== c.saldo ? b.saldo > c.saldo
    : b.gols !== c.gols ? b.gols > c.gols
    : liderB.localeCompare(liderC, 'pt-BR') < 0;
  return melhorCampanhaB ? liderB : liderC;
}

/** Fecha a final com os dois placares já registrados; o sorteio só decide pênaltis. */
export function resultadoFinalSerieC(ida, volta, liderB, liderC, rng) {
  const golsB = (ida.casa === liderB ? ida.golsCasa : ida.golsFora) +
    (volta.casa === liderB ? volta.golsCasa : volta.golsFora);
  const golsC = (ida.casa === liderC ? ida.golsCasa : ida.golsFora) +
    (volta.casa === liderC ? volta.golsCasa : volta.golsFora);
  const empate = golsB === golsC;
  const campeao = empate ? (rng() < .5 ? liderB : liderC) : golsB > golsC ? liderB : liderC;
  return {
    jogos: [ida, volta], mandanteVolta: volta.casa, agregado: { [liderB]: golsB, [liderC]: golsC },
    campeao, vice: campeao === liderB ? liderC : liderB,
    criterio: empate ? 'penaltis' : 'saldo-agregado',
  };
}

/**
 * Colocação final: finalistas, demais promovidos, eliminados nos quadrangulares,
 * eliminados na primeira fase e, por último, os rebaixados.
 */
export function ordemFinalSerieC(edicao) {
  if (!edicao?.final?.campeao) return null;
  const porCampanha = linhas => [...linhas].sort((a, b) => b.pontos - a.pontos || b.vitorias - a.vitorias ||
    b.saldoGols - a.saldoGols || b.golsPro - a.golsPro || a.nome.localeCompare(b.nome, 'pt-BR')).map(x => x.nome);
  const naPosicao = i => porCampanha(edicao.quadrangulares.map(g => g.classificacao[i]));
  const regular = porCampanha(edicao.primeiraFase.grupos.flatMap(g => g.classificacao));
  const caem = new Set(edicao.rebaixados);
  return [...new Set([edicao.final.campeao, edicao.final.vice, ...naPosicao(1), ...naPosicao(2), ...naPosicao(3),
    ...regular.filter(n => !caem.has(n)), ...regular])];
}

function finalSerieC(liderB, liderC, clubes, rng, mandanteVolta = liderC) {
  const porNome = new Map(clubes.map(c => [c.nome, Number(c.elenco ?? c.forca) || 55]));
  const placar = (casa, fora, fase) => {
    const diff = (porNome.get(casa) - porNome.get(fora)) * .03;
    return {
      casa, fora, fase, golsCasa: poisson(1.45 + diff, rng),
      golsFora: poisson(1.05 - diff, rng),
    };
  };
  const mandanteIda = mandanteVolta === liderB ? liderC : liderB;
  const ida = placar(mandanteIda, mandanteVolta, 'ida');
  const volta = placar(mandanteVolta, mandanteIda, 'volta');
  return resultadoFinalSerieC(ida, volta, liderB, liderC, rng);
}

/**
 * Executa um torneio inteiro; não altera os clubes recebidos nem as divisões.
 * Para temporadas 2028+, a composição dos grupos usa distribuição técnica por
 * nível (substituível por sorteio/regionalização oficiais quando disponíveis).
 */
export function simularSerieC({ clubes = [], ano = 2026, rng = Math.random, faseJogada = null } = {}) {
  const regras = regulamentoSerieC(ano);
  if (clubes.length !== regras.participantes || new Set(clubes.map(c => c?.nome)).size !== regras.participantes ||
    clubes.some(c => typeof c?.nome !== 'string' || !c.nome)) {
    throw new Error(`Série C ${ano} exige ${regras.participantes} clubes distintos.`);
  }
  let primeiraFase, classificacao;
  const times = clubes;
  if (regras.formato === 'grupo-unico') {
    const unico = faseDisputadaValida(faseJogada, times, regras.rodadas) ||
      jogarTabela(times, false, rng, 'primeira-fase');
    primeiraFase = { formato: regras.formato, grupos: [{ nome: 'A', ...unico }] };
    classificacao = unico.classificacao;
  } else {
    // Competição nacional de 2028: 2 grupos com 14 e ida/volta.
    const [a, b] = formarGruposSerieC(times);
    // Em carreira de treinador, o grupo que o usuário disputou prevalece:
    // seu calendário não pode ser refeito para gerar novos classificados.
    const nomesDisputados = faseJogada?.classificacao?.map(linha => linha?.nome) || [];
    const nomesUnicos = new Set(nomesDisputados);
    if (nomesDisputados.length === 14 && nomesUnicos.size === 14 &&
        nomesDisputados.every(nome => times.some(clube => clube.nome === nome))) {
      a.splice(0, a.length, ...times.filter(clube => nomesUnicos.has(clube.nome)));
      b.splice(0, b.length, ...times.filter(clube => !nomesUnicos.has(clube.nome)));
    }
    const ga = faseDisputadaValida(faseJogada, a, regras.rodadas) ||
      jogarTabela(a, true, rng, 'primeira-fase-A');
    const gb = jogarTabela(b, true, rng, 'primeira-fase-B');
    primeiraFase = { formato: regras.formato, grupos: [{ nome: 'A', ...ga }, { nome: 'B', ...gb }] };
  }
  const porNome = new Map(times.map(c => [c.nome, c]));
  const chaves = chavesAcessoSerieC(classificadosSerieC(primeiraFase.grupos)).map(chave => ({
    nome: chave.nome,
    ...jogarTabela(chave.clubes.map(nome => porNome.get(nome)), true, rng, 'quadrangular-' + chave.nome),
  }));
  const promovidos = chaves.flatMap(chave => chave.classificacao.slice(0, 2).map(x => x.nome));
  const liderB = chaves[0].classificacao[0].nome, liderC = chaves[1].classificacao[0].nome;
  const final = finalSerieC(liderB, liderC, times, rng, mandanteVoltaFinalSerieC(primeiraFase.grupos, chaves));
  return {
    liga: 'serieC', ano, regulamento: regras, primeiraFase,
    classificacao: classificacao ?? null,
    quadrangulares: chaves, promovidos, rebaixados: rebaixadosSerieC(primeiraFase.grupos), final,
    campeao: final.campeao, vice: final.vice,
  };
}
