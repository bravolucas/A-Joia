import {aplicarPosicaoAprendidaF5} from '../simulacao/aprendizadoPosicionalF5.js';
import {contratoAposEmprestimoHistoria,parcelasSalariaisHistoria,folhasSalariaisHistoria,opcaoAposRetornoHistoria,dividirSalarioEmprestimo} from '../treinador/emprestimoHistoria.js';
import {contratoInicialTecnicoV2,propostaRenovacaoIAV2} from '../treinador/contratosIA_V2.js';
import {planejarRenovacoesHistoria,renovacaoAntecipadaHistoria} from '../treinador/renovacoesPreventivasHistoria.js';
import {podeVenderAutomaticamenteF8} from '../treinador/protecoesMercadoF8.js';
import {aposentarAtletaHistoria} from '../treinador/transicaoAtletaHistoria.js';
import {evoluirAtributosHistoria} from '../simulacao/perfilAtletaHistoria.js';
import {creditoAplicadoValidoF2,atletaBaseCreditoF2,reconciliarOvrAnualF2} from '../simulacao/creditoPermanenteF2.js';
import {evolucaoProgressivaHistoria,usoDesenvolvimentoHistoria,utilizacoesMensaisF2} from '../simulacao/desenvolvimentoAtletaHistoria.js';
import {investirAcademiasIAHistoria} from '../treinador/investimentoAcademiaHistoria.js';
import {atualizarAcademiasV2,evoluirAtletaV2,estruturaBaseV2} from '../treinador/baseFormacaoV2.js';
import {planejarCessoesAcademiaIAHistoria} from '../treinador/emprestimosAcademiaHistoria.js';
import {prepararFinancasClubesV2,registrarMovimentoFinanceiroV2,finalizarFinancasClubesV2} from '../treinador/financasClubesV2.js';
import {planejarReforcosTreinadorIA,podeLiberarPosicaoIA} from '../treinador/planejamentoElencosIA.js';
import {adaptarPosicoesIAHistoria} from '../treinador/versatilidadeIAHistoria.js';
import {perfilInstitucionalClube} from '../treinador/perfilInstitucional.js';
import {normalizarPosicao} from '../simulacao/profundidadeElenco.js';
import {ajustarEvolucaoObservada, prepararProjetosClubes, finalizarProjetosClubes} from '../simulacao/planejamentoLigasRapidas.js';
import {SETORES_FORCA, setorJogador} from '../simulacao/forcaEquipe.js';
import {avaliarClubeNoMundo} from '../simulacao/forcaEquipe.js';
import {resolverOuReusarPlayoffsSerieB} from '../simulacao/playoffsSerieB.js';
import {progredirBrasilInferior} from '../simulacao/progressaoBrasilInferior.js';
import { MINIMOS_ELENCO, diagnosticarElenco } from '../simulacao/profundidadeElenco.js';
import {posicoesSecundariasNewgen} from '../simulacao/posicoesSecundariasNewgen.js';
import {escalarVagasAptas} from '../simulacao/escalacaoApta.js';
import { gerarNomeRegional, sortearNacionalidadeMundo } from '../simulacao/nomesRegionais.js';
import {nacionalidadeInicialLiga, nacionalidadeNovoAtletaLiga} from '../simulacao/nacionalidadesLiga.js';
import { metadadosAtletaReal, idadeAtletaReal } from '../dados/metadadosAtletasReais.js';
import {nacionalidadeVerificadaLote4} from '../dados/nacionalidadesVerificadasLote4.js';
import {nacionalidadeAtletaReal} from '../dados/nacionalidadesAtletasReais.js';
import { registrarHistoricoTemporada, registrarPremioIndividual } from '../simulacao/historicoJogadorMundo.js';
import { destinosTransferenciaIA, fatorMobilidadeVeteranoIA, duracaoContratoIA } from '../simulacao/mercadoIA.js';
import {ampliarParticipantesInternacionais,clubeInternacional} from '../competicoes/clubesInternacionais.js';
import {adversarioCopaPorFase} from '../treinador/copasEscolha.js';
import { ANO_INICIO, anoTemporadaCarreira, AFINIDADE_MERCADO, APELIDOS_TORCIDA, CARTAO_POR_POSICAO, CATEGORIAS_INFLACAO_SALARIAL, CLASSICOS, CLUBES, COMPETICOES_SELECAO, COMPS_PAIS, CONDICOES_CLIMA, CONFEDERACAO_POR_NACAO, CRITERIOS_MEMORAVEL, EMOJI_CLUBES, EMPRESARIOS, ESPECIALIDADES_LISTA, ESTADUAIS, ESTILOS_JOGO_MUNDO, ESTILOS_TECNICO, EVENTOS_CLUBE, FALTA_BONECO_POS, FALTA_GOAL, FALTA_SPOT, FALTA_ZONE_X, FASES_COPA_MUNDO, FASES_POR_COMPETICAO, FORMACAO_433, FORMACOES_TATICAS, JANELAS_BRASIL, JOGADORES_REAIS_BASE, LIGAS, LIGAS_ESPECIALISTA, MARCOS_ESPECIAIS, METAS_COMPETICAO, NACIONALIDADES, NIVEIS, NIVEIS_INSIGNIA, NOMES_MUNDO, NUM_ATTRS, OFERTAS_PATROCINIO, PAPEIS_TATICOS, PASSE_W, PEN_GOAL, PEN_SPOT, PEN_ZONE_X, PERSONALIDADES, PESO_OSTENTACAO, POSICOES, POSICOES_COM_LEGADO, posicaoNova, POSTURAS_JOGO, PREPARACOES_SEMANA, PROMESSAS_TECNICO, REGRAS_CARTAO, RIVAIS_POR_TIER, RIVAIS_PREMIO, ROTINAS_FISICAS, SOBRENOMES_TECNICO, TIERS_TORCIDA, TIPOS_LESAO, TODOS_ATTRS, TRACOS_MUNDO, TRAITS_DISPONIVEIS, multEfeitoInsignia, nomeDosTitulos, palmaresInicialDe, somaEfeitoInsignia } from "../dados/data.js";
import {VERSAO_ECONOMIA,valorMercadoEuro,salarioMensalEuro,fatorLiga} from '../simulacao/economia.js';
import {sorteioTransferencia,escolherEstavel,valorTransferenciaMundo,verbasPorClube,renovarCaixaClubes,registroCentral,podarCentral} from '../simulacao/transferenciasMundo.js';

export function potencialDaOrigem(origem, posicao) {
  const base = { velocidade: 64, finalizacao: 64, passe: 64, drible: 64, defesa: 64, fisico: 64, fintas: 3, pernaRuim: 3 };
  const bias = origem?.bias || {};
  const out = {};
  Object.keys(base).forEach((k) => {
    const isStar = k === "fintas" || k === "pernaRuim";
    out[k] = isStar ? clampR(base[k] + (bias[k] || 0), 1, 5) : clampR(base[k] + (bias[k] || 0), 55, 88);
  });
  // leve reforço no atributo-chave da posição escolhida
  const chave = { GOL: "defesa", ZAG: "defesa", LAT: "velocidade", VOL: "passe", MEI: "passe", PON: "drible", ATA: "finalizacao" }[posicao];
  if (chave) out[chave] = clampR(out[chave] + 4, 55, 92);
  return out;
}

export function pesoComPapel(pos, papelId) {
  const papel = PAPEIS_TATICOS.find((p) => p.id === papelId) || PAPEIS_TATICOS[0];
  const pesos = { ...pos.pesos };
  Object.entries(papel.bonus).forEach(([attr, mult]) => { if (pesos[attr]) pesos[attr] = pesos[attr] * mult; });
  return pesos;
}

export function aplicarEfeitoCosmetico(c, item) { if (item.efeito) item.efeito(c); }

export function gerarPromessaTecnico(c) {
  const p = pick(PROMESSAS_TECNICO);
  return { id: p.id, meta: p.meta(c) };
}

export function promessaPorId(id) { return PROMESSAS_TECNICO.find((p) => p.id === id); }

export function descreverMetaPromessa(prom, posicao) {
  const m = prom?.meta;
  if (!m) return "";
  if (m.label) return m.label;
  if (m.tipo === "gols") return `marcar ao menos ${m.alvo} gols`;
  if (m.tipo === "jogos") return `disputar ao menos ${m.alvo} jogos`;
  if (m.tipo === "nota") return `manter nota média acima de ${m.alvo}`;
  return "";
}

export function emojiClube(nome) { return EMOJI_CLUBES[nome] || "⚽"; }

export function poolRivalPorOvr(ovr) { return (RIVAIS_POR_TIER.find((t) => ovr >= t.min && ovr <= t.max) || RIVAIS_POR_TIER[0]).nomes; }

export function sortearRival(ovr, atual) {
  const pool = poolRivalPorOvr(ovr).filter((n) => n !== atual);
  return pool.length ? pick(pool) : pick(poolRivalPorOvr(ovr));
}

export function labelFaseGenerica(pendente) {
  const fases = FASES_POR_COMPETICAO[pendente.tipo];
  if (pendente.faseIdx < fases.length) return fases[pendente.faseIdx].label;
  return "Final";
}

export function calcularSucessoDecisivo(c, cardTemporada, decisaoUsuarioOk) {
  const chanceBonus = decisaoUsuarioOk ? 0.20 : -0.35;
  const forcaTime = forcaEfetivaClube(c, c.clube);
  const ovrAtual = calcOVR(c.attrs, c.posicao, c.papelTatico);
  let baseSucesso = forcaTime * 0.6 + ovrAtual * 0.4;
  if (c.abordagem === "limite") baseSucesso += 5;
  const resultadoRolagem = rand(1, 100);
  const corteSucesso = 75 - baseSucesso * 0.2 - chanceBonus * 100;
  return resultadoRolagem >= clampR(corteSucesso, 10, 95);
}

export function chanceFaseGenerica(faseIdx, forca, ovr, decisaoOk, dificuldadeBase) {
  const dificuldade = dificuldadeBase + faseIdx * 9;
  const base = clamp((forca - 48) / 45, 0.18, 0.95);
  const ajusteOvr = clamp((ovr - 76) / 45, -0.15, 0.25);
  let chance = base + ajusteOvr - dificuldade / 100;
  chance = decisaoOk ? chance + chance * 0.25 : chance - (1 - chance) * 0.55;
  return clamp(chance, 0.1, 0.95);
}

export function labelFaseCopaMundo(pendente) {
  if (!pendente) return "";
  if (pendente.faseIdx < FASES_COPA_MUNDO.length) return FASES_COPA_MUNDO[pendente.faseIdx].label;
  return pendente.ramo === "final" ? "Final" : "Disputa de 3º Lugar";
}

export function chanceFaseCopaMundo(faseIdx, forcaSelecao, ovr, decisaoOk, ramo) {
  const dificuldadePorFase = [2, 8, 16, 26, 36];
  const dificuldade = ramo === "final" ? 40 : ramo === "terceiro" ? 28 : dificuldadePorFase[faseIdx] ?? 30;
  const base = clamp((forcaSelecao - 50) / 45, 0.15, 0.95);
  const ajusteOvr = clamp((ovr - 78) / 45, -0.15, 0.25);
  let chance = base + ajusteOvr - dificuldade / 100;
  chance = decisaoOk ? chance + chance * 0.25 : chance - (1 - chance) * 0.55;
  return clamp(chance, 0.08, 0.95);
}

export function pontosCampanhaCopa(resultado) {
  if (!resultado) return 0;
  if (resultado === "CAMPEÃO DO MUNDO") return 5;
  if (resultado === "Vice-campeão do Mundo") return 3;
  if (resultado === "3º lugar na Copa do Mundo") return 2;
  if (resultado === "4º lugar na Copa do Mundo") return 1;
  return 0;
}

export function tierTorcida(v) { return TIERS_TORCIDA.find((t) => v >= t.min) || TIERS_TORCIDA[TIERS_TORCIDA.length - 1]; }

export const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

export function formatarDinheiro(k) {
  const abs = Math.abs(k);
  if (abs >= 1000) { const m = k / 1000; return `${Number.isInteger(m) ? m.toFixed(0) : m.toFixed(1)}M`; }
  return `${Math.round(k)}k`;
}

export const pick = (arr) => arr[rand(0, arr.length - 1)];

export const clampR = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export const clamp = (v, lo = 0, hi = 99) => clampR(v, lo, hi);

export function poisson(lambda) {
  lambda = Math.max(0.02, lambda);
  let g = 0, p = Math.exp(-lambda), cum = p;
  const r = Math.random();
  while (r > cum && g < 70) { g++; p = (p * lambda) / g; cum += p; }
  return g;
}

export function calcOVR(attrs, posId, papelId) {
  // tolerante a posição inválida (save antigo, dado corrompido): cai no primeiro perfil
  const pos = POSICOES_COM_LEGADO.find((p) => p.id === posId) || POSICOES[0];
  if (!attrs) attrs = {};
  const pesos = papelId && papelId !== "padrao" ? pesoComPapel(pos, papelId) : pos.pesos;
  let soma = 0, pesoTotal = 0;
  NUM_ATTRS.forEach((id) => { const w = pesos[id] || 0.5; soma += (attrs[id] || 50) * w; pesoTotal += w; });
  let ovr = soma / pesoTotal;
  const ofensiva = ["MEI", "PD", "PE", "SA", "ATA", "MC"].includes(posId);
  ovr += ((attrs.fintas || 1) - 3) * (ofensiva ? 0.9 : 0.3);
  ovr += ((attrs.pernaRuim || 1) - 3) * (ofensiva ? 0.7 : 0.25);
  return Math.round(clamp(ovr, 40, 99));
}

export function attrsIniciais(potencial) {
  const obj = {};
  TODOS_ATTRS.forEach((id) => {
    const isStar = id === "fintas" || id === "pernaRuim";
    obj[id] = isStar ? Math.max(1, potencial[id] - 2) : clampR(potencial[id] - rand(18, 30), 40, 70);
  });
  return obj;
}

/* Avalia todas as insígnias e sobe de nível quem merecer.
   Guarda como { id, nivel } — mas continua entendendo saves antigos, onde era só a string do id. */
export function atualizarTraits(c) {
  c.streaksTraits = c.streaksTraits || {};
  c.traits = (c.traits || []).map((t) => (typeof t === "string" ? { id: t, nivel: 1 } : t));
  const novas = [];

  TRAITS_DISPONIVEIS.forEach((t) => {
    const atual = c.traits.find((x) => x.id === t.id);
    const nivelAtual = atual?.nivel || 0;
    let nivelMerecido = 0;

    if (t.tipo === "atributo") {
      // conta temporadas seguidas acima de cada limiar
      const valor = c.attrs?.[t.attrId] || 0;
      const st = (c.streaksTraits[t.id] = { ...(c.streaksTraits[t.id] || {}) });
      t.limiares.forEach((lim, idx) => {
        const chave = "n" + (idx + 1);
        if (valor >= lim) st[chave] = (st[chave] || 0) + 1;
        else st[chave] = 0;
        if (st[chave] >= t.temporadas[idx]) nivelMerecido = Math.max(nivelMerecido, idx + 1);
      });
    } else if (typeof t.condicao === "function") {
      nivelMerecido = t.condicao(c) || 0;
    }

    if (nivelMerecido > nivelAtual) {
      if (atual) atual.nivel = nivelMerecido;
      else c.traits.push({ id: t.id, nivel: nivelMerecido });
      const nomeNivel = NIVEIS_INSIGNIA[nivelMerecido - 1]?.nome || "";
      novas.push({ ...t, nivel: nivelMerecido, nomeNivel });
      logHist(c, `🏅 Insígnia ${nivelAtual ? "evoluiu para" : "conquistada:"} ${t.icone} ${t.nome} ${nomeNivel}${nivelAtual ? "" : " — " + t.efeito(nivelMerecido)}`);
    }
  });
  return novas;
}

/* Nível atual de uma insígnia (0 = não conquistada) */
/* Verifica os marcos especiais e aplica as recompensas de quem foi conquistado agora */
/* Sorteia cartões de uma partida, considerando posição, postura, personalidade e clássico */
/* ===================== CONTEXTO DO LANCE =====================
   O lance decisivo deixa de acontecer no vácuo: agora ele tem minuto, placar parcial
   e uma leitura do jogo. Isso muda o que está em disputa e o texto que você lê. */
export function gerarContextoLance(c, adversario, adversarioForca) {
  const minuto = rand(28, 88);
  const forcaClube = forcaEfetivaClube(c, c.clube);
  const diferenca = (forcaClube - (adversarioForca ?? 70)) / 12;
  // placar parcial coerente com a força dos times e o minuto do jogo
  const proporcao = minuto / 90;
  const golsMeu = poisson(Math.max(0.15, (1.25 + diferenca * 0.4) * proporcao));
  const golsAdv = poisson(Math.max(0.15, (1.25 - diferenca * 0.4) * proporcao));
  const perdendo = golsAdv > golsMeu, empatando = golsAdv === golsMeu;
  const finalDeJogo = minuto >= 75;

  let situacao, peso;
  if (perdendo && finalDeJogo) { situacao = "desesperoFinal"; peso = 3; }
  else if (empatando && finalDeJogo) { situacao = "decisaoFinal"; peso = 3; }
  else if (perdendo) { situacao = "atras"; peso = 2; }
  else if (empatando) { situacao = "equilibrado"; peso = 1; }
  else { situacao = "vencendo"; peso = 1; }

  const textos = {
    desesperoFinal: `${minuto}' — vocês perdem por ${golsMeu} a ${golsAdv} e o tempo está acabando. O estádio empurra. A bola sobra pra você.`,
    decisaoFinal: `${minuto}' — ${golsMeu} a ${golsAdv} no placar, últimos minutos. Um lance decide tudo, e ele é seu.`,
    atras: `${minuto}' — o ${adversario} está na frente por ${golsAdv} a ${golsMeu}. Precisa de alguém pra puxar o time.`,
    equilibrado: `${minuto}' — jogo travado em ${golsMeu} a ${golsAdv}. Abre um espaço e a bola chega em você.`,
    vencendo: `${minuto}' — vocês vencem por ${golsMeu} a ${golsAdv}. Chance de matar o jogo de vez.`,
  };
  return { minuto, golsMeu, golsAdv, situacao, peso, texto: textos[situacao], finalDeJogo, perdendo, empatando };
}

/* A situação do jogo altera o risco e a recompensa das opções */
export function ajustesDoContexto(ctx) {
  switch (ctx?.situacao) {
    case "desesperoFinal": return { chanceMult: 0.85, famaMult: 2.2, torcidaMult: 2.2, rotulo: "Momento decisivo" };
    case "decisaoFinal":   return { chanceMult: 0.9,  famaMult: 2,   torcidaMult: 2,   rotulo: "Momento decisivo" };
    case "atras":          return { chanceMult: 0.95, famaMult: 1.4, torcidaMult: 1.5, rotulo: "Time precisa de você" };
    case "equilibrado":    return { chanceMult: 1,    famaMult: 1,   torcidaMult: 1,   rotulo: "Jogo aberto" };
    default:               return { chanceMult: 1.1,  famaMult: 0.7, torcidaMult: 0.8, rotulo: "Sem pressão" };
  }
}

/* ===================== MOTOR DE PARTIDA JOGO A JOGO =====================
   A partida deixa de ter o placar pronto: ela é resolvida em "lances"
   sucessivos, cujo resultado acumulado É o placar final. Decisões do
   jogador só existem quando o lance é dele (ataque ou defesa no seu
   setor) — o resto da disputa (meio-campo, jogadas de outros jogadores)
   resolve sozinho, do jeito que sempre resolveu. */

// Classifica a situação a partir do placar REAL da partida em andamento
// (antes isso vinha de um placar fake gerado só pro texto do lance especial).
export function situacaoAtual(golsMeu, golsAdv, minuto) {
  const perdendo = golsAdv > golsMeu, empatando = golsAdv === golsMeu, finalDeJogo = minuto >= 75;
  let situacao;
  if (perdendo && finalDeJogo) situacao = "desesperoFinal";
  else if (empatando && finalDeJogo) situacao = "decisaoFinal";
  else if (perdendo) situacao = "atras";
  else if (empatando) situacao = "equilibrado";
  else situacao = "vencendo";
  return { situacao, perdendo, empatando, finalDeJogo };
}

function amostraSemRepeticao(n, min, max) {
  const alvo = Math.min(n, Math.max(0, max - min + 1));
  const set = new Set();
  while (set.size < alvo) set.add(rand(min, max));
  return [...set];
}

// Jogo de rotina tem menos lances decisivos; clássico/mata-mata/decisão têm mais.
export function definirImportanciaPartida({ classico, ligaDecisiva, faseMataMata, final } = {}) {
  if (final || ligaDecisiva) return { tier: "decisiva", numLances: rand(7, 9) };
  if (classico || faseMataMata) return { tier: "grande-jogo", numLances: rand(5, 6) };
  return { tier: "rotina", numLances: rand(3, 4) };
}

// Monta os "slots" de lance ao longo dos 90 minutos, já classificados por
// foco (se passam pelo seu ataque, sua defesa, ou são disputa neutra),
// pesado pela sua posição — atacante vê mais bola no ataque, zagueiro na defesa.
export function gerarRoteiroPartida(numLances, posicao) {
  const minutos = amostraSemRepeticao(numLances, 3, 88).sort((a, b) => a - b);
  const pesoAtaque = { ATA: 0.55, PON: 0.5, MEI: 0.35, VOL: 0.22, LAT: 0.22, ZAG: 0.1, GOL: 0.02 }[posicao] ?? 0.3;
  const pesoDefesa = { ATA: 0.06, PON: 0.08, MEI: 0.18, VOL: 0.32, LAT: 0.38, ZAG: 0.55, GOL: 0.65 }[posicao] ?? 0.25;
  const lancesDecisao = minutos.map((minuto) => {
    const r = Math.random();
    const foco = r < pesoAtaque ? "ataque" : r < pesoAtaque + pesoDefesa ? "defesa" : "neutro";
    return { minuto, foco };
  });
  // eventos de ambiente: chutes, faltas e lances de meio-campo que dão vida
  // ao jogo (estatística, feed de eventos) sem nunca pedir decisão sua —
  // é o que faz uma partida de 90' parecer de verdade, não só 3-9 lances secos.
  const numAmbiente = rand(16, 26);
  const minutosOcupados = new Set(minutos);
  const minutosAmbiente = amostraSemRepeticao(numAmbiente * 2, 1, 90).filter((m) => !minutosOcupados.has(m)).slice(0, numAmbiente);
  const lancesAmbiente = minutosAmbiente.map((minuto) => ({ minuto, foco: "ambiente" }));
  return [...lancesDecisao, ...lancesAmbiente].sort((a, b) => a.minuto - b.minuto);
}

/* Evento de ambiente: chute, falta ou lance de meio-campo que só alimenta
   estatística e o feed — nunca pede decisão, e a chance de virar gol é bem
   menor que um lance de verdade (pra não inflar o placar). */
export function gerarEventoAmbiente(minuto, ctx) {
  const post = POSTURAS_JOGO.find((p) => p.id === ctx.postura) || POSTURAS_JOGO[1];
  const diferenca = clamp((ctx.forcaClube - (ctx.adversarioForca ?? 70)) / 100, -0.35, 0.35);
  const chanceMeuLado = clamp(0.5 + diferenca * 0.5, 0.25, 0.75);
  const meuLado = Math.random() < chanceMeuLado;
  const r = Math.random();

  if (r < 0.5) {
    const golChance = 0.025 * (meuLado ? post.golMult : 2 - post.golMult);
    if (Math.random() < golChance) {
      return { minuto, tipo: "gol", meuTime: meuLado, texto: meuLado ? `⚽ Gol do seu time aos ${minuto}'!` : `⚽ Gol do adversário aos ${minuto}'.` };
    }
    return { minuto, tipo: "chute", meuTime: meuLado, texto: meuLado ? `${minuto}' — seu time finalizou, sem perigo.` : `${minuto}' — o adversário arriscou, para fora.` };
  }
  if (r < 0.78) {
    return { minuto, tipo: "falta", meuTime: meuLado, texto: meuLado ? `${minuto}' — falta sofrida pelo seu time.` : `${minuto}' — falta cometida pelo seu time.` };
  }
  return { minuto, tipo: "lance", meuTime: meuLado, texto: `${minuto}' — troca de passes no meio-campo.` };
}

export const ACOES_ATAQUE = [
  { id: "arriscar", label: "Arriscar a jogada", icone: "🎯", chanceMult: 1.35, cartaoMult: 1, desc: "Mais chance do gol ser seu — mas se não der certo, o time perde a posse." },
  { id: "seguro", label: "Jogar simples", icone: "🔒", chanceMult: 0.85, cartaoMult: 0.9, desc: "Menos risco pro time, mas menos chance de ser você a decidir." },
  { id: "cruzar", label: "Tocar pro companheiro", icone: "🤝", chanceMult: 1.05, cartaoMult: 0.9, cruza: true, desc: "Boa chance de assistência, mas o gol não conta pra você." },
];

export const ACOES_DEFESA = [
  { id: "entrar_forte", label: "Entrar forte na disputa", icone: "💥", desarmeMult: 1.35, cartaoMult: 1.9, desc: "Mais chance de tirar a bola — mais risco de cartão." },
  { id: "posicionar", label: "Se posicionar e esperar", icone: "🧱", desarmeMult: 0.95, cartaoMult: 0.55, desc: "Mais seguro, mas dá mais liberdade pro atacante adversário." },
];

/* Resolve um lance do roteiro contra o estado atual da partida.
   estado: { golsMeu, golsAdv, cartoes: {amarelo,vermelho}, fadiga (0-1) }
   ctx: { posicao, postura, forcaClube, adversarioForca, adversario, classico }
   decisaoId: id da ação escolhida (só relevante quando foco !== "neutro").
   Se o lance exige decisão e nenhuma foi passada, devolve precisaDecisao:true
   com as opções — quem chama decide como perguntar (ou escolhe automático). */
/* Sorteia a condição de campo/clima uma vez no início da partida. */
export function sortearClima() {
  const r = Math.random();
  let acc = 0;
  for (const c of CONDICOES_CLIMA) { acc += c.chance; if (r < acc) return c; }
  return CONDICOES_CLIMA[0];
}

/* Sorteia a formação tática pra clássicos/finais — decisão do técnico, não sua. */
/* Checa se dois clubes têm rivalidade de clássico de verdade (lista
   pesquisada), não uma aproximação por estado ou força parecida. */
export function ehClassicoReal(nomeA, nomeB) {
  if (!nomeA || !nomeB) return false;
  return CLASSICOS.some(([a, b]) => (a === nomeA && b === nomeB) || (a === nomeB && b === nomeA));
}

/* Gera as especialidades iniciais: cada uma parte de uma base típica pra
   posição (um zagueiro já nasce com mais jeito pra recuperação de bola,
   por exemplo), com uma variação aleatória por cima — ninguém é clonado. */
export function especialidadesIniciais(posId) {
  const obj = {};
  ESPECIALIDADES_LISTA.forEach((e) => {
    const base = e.posBase[posId] ?? 30;
    obj[e.id] = clampR(Math.round(base + rand(-12, 12)), 5, 70);
  });
  return obj;
}

/* Bônus de OVR pelas especialidades — modesto de propósito (até +4), pra
   não virar um segundo sistema de atributo que infla o OVR sem controle. */
export function bonusEspecialidades(especialidades) {
  if (!especialidades) return 0;
  const soma = Object.values(especialidades).reduce((s, v) => s + Math.max(0, v - 50), 0);
  return clampR(Math.round(soma * 0.012), 0, 4);
}

export function sortearFormacao() {
  return pick(FORMACOES_TATICAS);
}

export function resolverLance(estado, slot, ctx, decisaoId) {
  const { minuto, foco } = slot;
  const { situacao, finalDeJogo } = situacaoAtual(estado.golsMeu, estado.golsAdv, minuto);
  const ajuste = ajustesDoContexto({ situacao });
  const post = POSTURAS_JOGO.find((p) => p.id === ctx.postura) || POSTURAS_JOGO[1];
  const diferenca = clamp((ctx.forcaClube - (ctx.adversarioForca ?? 70)) / 100, -0.35, 0.35);
  const fadigaPenal = 1 - (estado.fadiga || 0) * 0.22;
  const climaMult = ctx.climaMult ?? 1;
  const formacaoMult = ctx.formacaoFavorece == null ? 1 : ctx.formacaoFavorece ? 1.08 : 0.94;
  // Especialidades: ofensivas (finalização de fora/área, cabeceio, drible,
  // lançamento, primeiro toque) reforçam suas próprias chances de gol;
  // defensivas (recuperação de bola, jogo aéreo defensivo) reduzem a do adversário.
  const esp = ctx.especialidades || {};
  const mediaOfensiva = ((esp.finalizacaoFora || 30) + (esp.finalizacaoArea || 30) + (esp.cabeceio || 30) + (esp.drible || 30) + (esp.lancamento || 30) + (esp.primeiroToque || 30)) / 6;
  const especOfensivo = clamp(mediaOfensiva / 50, 0.85, 1.3);
  const mediaDefensiva = ((esp.recuperacao || 30) + (esp.jogoAereoDefensivo || 30)) / 2;
  const especDefensivo = clamp(mediaDefensiva / 50, 0.85, 1.2);

  if (foco === "neutro") {
    const chanceGolMeu = clamp(0.085 + diferenca * 0.45, 0.02, 0.32) * post.golMult * ajuste.chanceMult * fadigaPenal * climaMult * formacaoMult * especOfensivo;
    const chanceGolAdv = clamp(0.085 - diferenca * 0.45, 0.02, 0.32) * (2 - post.golMult) * climaMult / especDefensivo;
    const r = Math.random();
    if (r < chanceGolMeu) return { estado: { ...estado, golsMeu: estado.golsMeu + 1 }, evento: { minuto, tipo: "gol", meuTime: true, texto: `⚽ Gol do seu time aos ${minuto}'!` } };
    if (r < chanceGolMeu + chanceGolAdv) return { estado: { ...estado, golsAdv: estado.golsAdv + 1 }, evento: { minuto, tipo: "gol", meuTime: false, texto: `⚽ Gol do ${ctx.adversario} aos ${minuto}'.` } };
    return { estado, evento: { minuto, tipo: "chance", texto: `${minuto}' — lance de perigo no jogo, sem gol.` } };
  }

  if (foco === "ataque") {
    if (!decisaoId) return { estado, precisaDecisao: true, opcoes: ACOES_ATAQUE, minuto, situacao, finalDeJogo, texto: `${minuto}' — a bola sobra em boa posição de ataque.` };
    const acao = ACOES_ATAQUE.find((a) => a.id === decisaoId) || ACOES_ATAQUE[1];
    const chanceGol = clamp(0.22 + diferenca * 0.4, 0.06, 0.55) * post.golMult * ajuste.chanceMult * acao.chanceMult * fadigaPenal * climaMult * formacaoMult * especOfensivo;
    if (Math.random() < chanceGol) {
      const souEu = !acao.cruza;
      const souAssist = !!acao.cruza && Math.random() < 0.7;
      return {
        estado: { ...estado, golsMeu: estado.golsMeu + 1 },
        evento: { minuto, tipo: "gol", meuTime: true, meu: souEu, assist: souAssist,
          texto: souEu ? `⚽ GOL SEU aos ${minuto}'!` : souAssist ? `⚽ Gol do time aos ${minuto}' — assistência sua!` : `⚽ Gol do seu time aos ${minuto}'.` },
      };
    }
    return { estado, evento: { minuto, tipo: "chance", meu: true, texto: `${minuto}' — você teve a chance (${acao.label.toLowerCase()}), mas não saiu gol.` } };
  }

  // foco === "defesa"
  if (!decisaoId) return { estado, precisaDecisao: true, opcoes: ACOES_DEFESA, minuto, situacao, finalDeJogo, texto: `${minuto}' — o adversário ataca pelo seu lado.` };
  const acao = ACOES_DEFESA.find((a) => a.id === decisaoId) || ACOES_DEFESA[1];
  const chanceGolAdv = clamp(0.2 - diferenca * 0.4, 0.05, 0.5) * (2 - post.golMult) / acao.desarmeMult;
  const jaTinhaAmarelo = !!estado.cartoes?.amarelo;
  const chanceCartao = 0.05 * acao.cartaoMult * (ctx.classico ? 1.4 : 1) * post.cartaoMult;
  // vermelho direto é raro; com amarelo no bolso, a disputa forte pode custar o segundo
  const vermelhoDireto = Math.random() < clamp(chanceCartao * 0.1, 0, 0.045);
  const segundoAmarelo = !vermelhoDireto && jaTinhaAmarelo && Math.random() < clamp(chanceCartao * 1.8, 0, 0.4);
  const amareloNovo = !vermelhoDireto && !segundoAmarelo && !jaTinhaAmarelo && Math.random() < chanceCartao;
  const vermelho = vermelhoDireto || segundoAmarelo;
  const levouCartao = amareloNovo || vermelho;
  const novoEstado = levouCartao
    ? { ...estado, cartoes: { amarelo: (estado.cartoes?.amarelo || amareloNovo) && !vermelho, vermelho } }
    : estado;
  const textoCartao = vermelhoDireto
    ? `🟥 Cartão vermelho direto aos ${minuto}' (${acao.label.toLowerCase()}).`
    : segundoAmarelo
    ? `🟥 Segundo amarelo aos ${minuto}' — expulso (${acao.label.toLowerCase()}).`
    : `🟨 Cartão amarelo aos ${minuto}' (${acao.label.toLowerCase()}).`;
  if (Math.random() < chanceGolAdv) {
    return { estado: { ...novoEstado, golsAdv: novoEstado.golsAdv + 1 },
      evento: { minuto, tipo: "gol", meuTime: false, cartao: levouCartao, vermelho, segundoAmarelo,
        texto: `⚽ Gol do ${ctx.adversario} aos ${minuto}' — passou pelo seu setor.${levouCartao ? " " + textoCartao : ""}` } };
  }
  return { estado: novoEstado, evento: { minuto, tipo: levouCartao ? "cartao" : "defesa", meu: true, cartao: levouCartao, vermelho, segundoAmarelo,
    texto: levouCartao ? textoCartao : `${minuto}' — você segurou bem na defesa (${acao.label.toLowerCase()}).` } };
}

/* Nem todo jogo vira coletiva — só os marcantes. A pergunta nasce do que
   realmente aconteceu (placar, cartão, clássico), não é genérica. Se mais
   de um critério bate, o primeiro da lista (o mais dramático) vence. */
export function gerarColetivaPosJogo(r) {
  if (!r) return null;
  if (r.vermelho) return { tipo: "expulsao", icone: "🟥",
    pergunta: `Expulso contra o ${r.adversario} — o que rolou naquele lance, e o time sente sua falta em campo?` };
  if ((r.golsMinha || 0) >= 3) return { tipo: "hattrick", icone: "🎩",
    pergunta: `Três gols seus contra o ${r.adversario}. Dá pra descrever essa atuação?` };
  if (r.classico && r.resultado === "V" && (r.golsMinha || 0) > 0) return { tipo: "heroiClassico", icone: "⚔️",
    pergunta: `Você decidiu o clássico contra o ${r.adversario}. Como foi sentir esse peso?` };
  if (r.classico && r.resultado === "D") return { tipo: "derrotaClassico", icone: "😞",
    pergunta: `Derrota no clássico pro ${r.adversario}. Como o grupo lida com essa cobrança agora?` };
  if (r.resultado === "D" && (r.golsAdv - r.golsMeu) >= 3) return { tipo: "goleada", icone: "📉",
    pergunta: `Goleada sofrida pro ${r.adversario} (${r.golsMeu} a ${r.golsAdv}). O que faltou hoje?` };
  return null;
}

/* Compara a nota média REAL da temporada com a nota esperada pro OVR do
   jogador (mesma base da fórmula de nota, só que sem gols/assist/sorte) —
   a diferença vira um fator moderado (±25% no crescimento, ±40% no freio
   de declínio) que entra em evoluirAtributos. Deliberadamente contido:
   é a média da temporada toda puxando o ponteiro, não um jogo isolado. */
export function fatorDesempenhoTemporada(notaMediaReal, ovr) {
  const notaEsperada = 6.3 + (ovr - 78) * 0.035;
  const idx = clamp((notaMediaReal - notaEsperada) / 1.2, -1, 1);
  return { idx, fatorCrescimento: 1 + idx * 0.25, fatorDeclinioReducao: clampR(1 - idx * 0.3, 0.6, 1.4) };
}

export function sortearCartoes(c, { postura, classico, adversarioForca, forcaClube }) {
  const post = POSTURAS_JOGO.find((p) => p.id === postura) || POSTURAS_JOGO[1];
  const base = CARTAO_POR_POSICAO[c.posicao] ?? 0.1;
  const persona = PERSONALIDADES.find((p) => p.id === c.personalidade);
  let chance = base * post.cartaoMult;
  if (classico) chance *= 1.45;                                   // clássico esquenta
  if ((adversarioForca ?? 70) > (forcaClube ?? 70) + 6) chance *= 1.2; // sufoco gera falta
  if (persona?.risco) chance *= 0.9 + persona.risco * 0.15;       // temperamento
  const amarelo = Math.random() < clamp(chance, 0.01, 0.65);
  // vermelho direto é raro; segundo amarelo também vira vermelho
  const vermelhoDireto = Math.random() < clamp(chance * 0.07, 0, 0.05);
  const segundoAmarelo = amarelo && Math.random() < clamp(chance * 0.12, 0, 0.08);
  return { amarelo: amarelo && !segundoAmarelo, vermelho: vermelhoDireto || segundoAmarelo, segundoAmarelo };
}

/* Aplica o cartão na ficha disciplinar e devolve a suspensão gerada, se houver */
export function aplicarCartao(c, { amarelo, vermelho }) {
  c.cartoes = c.cartoes || { amarelos: 0, vermelhos: 0, amarelosAcumulados: 0, suspensoesRestantes: 0, historico: [] };
  let suspendeu = 0, motivo = null;
  if (amarelo) {
    c.cartoes.amarelos += 1;
    c.cartoes.amarelosAcumulados += 1;
    if (c.cartoes.amarelosAcumulados >= REGRAS_CARTAO.amarelosParaSuspender) {
      c.cartoes.amarelosAcumulados = 0;
      suspendeu = 1; motivo = "3º amarelo";
    }
  }
  if (vermelho) {
    c.cartoes.vermelhos += 1;
    c.cartoes.amarelosAcumulados = 0;
    suspendeu = rand(REGRAS_CARTAO.jogosPorVermelho[0], REGRAS_CARTAO.jogosPorVermelho[1]);
    motivo = "cartão vermelho";
  }
  if (suspendeu) c.cartoes.suspensoesRestantes = (c.cartoes.suspensoesRestantes || 0) + suspendeu;
  return { suspendeu, motivo };
}

/* ===================== MEMÓRIA DE CONFRONTOS =====================
   O jogo passa a lembrar de cada adversário: quantas vezes você enfrentou,
   como se saiu e quantos gols fez. É o que dá peso ao clássico. */
/* Sorteia as metas da diretoria pra temporada, dosadas pelo porte do clube */
export function gerarMetasCompeticao(c) {
  const forca = c.clube?.forca ?? 70;
  // clube grande é cobrado por título; clube pequeno, por sobreviver
  const nivel = forca >= 86 ? 3 : forca >= 78 ? 2 : 1;
  // as listas vão da meta mais dura pra mais branda — pega a mais dura que o clube
  // pode ser cobrado de alcançar
  const escolher = (lista) => {
    const possiveis = lista.filter((m) => m.dificuldade <= nivel);
    return possiveis.length ? possiveis[0] : lista[lista.length - 1];
  };
  const metas = [{ comp: "liga", ...escolher(METAS_COMPETICAO.liga) }];
  if (Math.random() < 0.7) metas.push({ comp: "copa", ...escolher(METAS_COMPETICAO.copa) });
  if (LIGAS[c.clube?.liga]?.continental && Math.random() < 0.6) metas.push({ comp: "continental", ...escolher(METAS_COMPETICAO.continental) });
  return metas;
}

/* Avalia as metas ao fim da temporada e devolve o saldo com a diretoria */
export function avaliarMetasCompeticao(c, card) {
  const metas = c.metasCompeticao || [];
  if (!metas.length) return { resultados: [], cumpridas: 0, total: 0, deltaDiretoria: 0, premio: 0 };
  const resultados = metas.map((m) => {
    let ok = false;
    try { ok = !!m.checa(card); } catch { ok = false; }
    return { ...m, cumprida: ok };
  });
  const cumpridas = resultados.filter((r) => r.cumprida).length;
  const premio = resultados.filter((r) => r.cumprida).reduce((a, r) => a + (r.bonus || 0), 0);
  // cumprir agrada, falhar irrita — e falhar tudo irrita muito
  const deltaDiretoria = resultados.reduce((a, r) => a + (r.cumprida ? 5 + r.dificuldade * 2 : -(4 + r.dificuldade * 2)), 0);
  return { resultados, cumpridas, total: resultados.length, deltaDiretoria, premio };
}

/* Aplica a preparação da semana ao próximo jogo */
export function aplicarPreparacaoSemana(c, prepId) {
  const prep = PREPARACOES_SEMANA.find((p) => p.id === prepId);
  if (!prep) return null;
  c.energia = clampR((c.energia ?? 100) + (prep.energia || 0), 0, c.energiaMax ?? 100);
  c.desgaste = Math.max(0, (c.desgaste || 0) + (prep.desgaste || 0));
  if (prep.fama) c.fama = clamp(c.fama + prep.fama, 0, 100);
  if (prep.dinheiro) {
    const ganho = Math.round((c.fama ?? 20) * rand(1, 3));
    c.cofre += ganho;
    c.extrato = [...(c.extrato || []), { idade: c.idade, tipo: "Ação de patrocinador", valor: ganho }];
    prep._ganho = ganho;
  }
  if (prep.ganhoFisico && Math.random() < 0.35) {
    c.attrs = { ...c.attrs, fisico: clamp(c.attrs.fisico + 1, 1, 99) };
    prep._subiuFisico = true;
  }
  return prep;
}

export function registrarConfrontos(c, jogos) {
  c.confrontos = c.confrontos || {};
  (jogos || []).forEach((j) => {
    if (!j || !j.adversario || j.suspenso) return;
    const at = c.confrontos[j.adversario] || { jogos: 0, v: 0, e: 0, d: 0, gols: 0, assist: 0, somaNota: 0, classicos: 0 };
    at.jogos += 1;
    if (j.resultado === "V") at.v += 1; else if (j.resultado === "E") at.e += 1; else at.d += 1;
    at.gols += j.golsMinha || 0;
    at.assist += j.assistMinha || 0;
    at.somaNota += j.nota || 0;
    if (j.classico) at.classicos += 1;
    c.confrontos[j.adversario] = at;
  });
}
export function resumoConfronto(c, adversario) {
  const x = c?.confrontos?.[adversario];
  if (!x || !x.jogos) return null;
  return { ...x, notaMedia: +(x.somaNota / x.jogos).toFixed(2), aproveitamento: Math.round(((x.v * 3 + x.e) / (x.jogos * 3)) * 100) };
}
/* Quem é sua "freguesia" e quem é seu carrasco */
export function melhoresEPioresConfrontos(c, min = 3) {
  const lista = Object.entries(c?.confrontos || {})
    .filter(([, x]) => x.jogos >= min)
    .map(([nome, x]) => ({ nome, ...x, notaMedia: +(x.somaNota / x.jogos).toFixed(2), aproveitamento: Math.round(((x.v * 3 + x.e) / (x.jogos * 3)) * 100) }));
  const porAprov = [...lista].sort((a, b) => b.aproveitamento - a.aproveitamento || b.gols - a.gols);
  return { freguesia: porAprov.slice(0, 3), carrascos: porAprov.slice(-3).reverse(), todos: lista.sort((a, b) => b.jogos - a.jogos) };
}

/* ===================== JOGOS MEMORÁVEIS ===================== */
export function detectarJogosMemoraveis(c, jogos, contexto) {
  c.jogosMemoraveis = c.jogosMemoraveis || [];
  const novos = [];
  (jogos || []).forEach((j) => {
    if (!j || j.suspenso) return;
    const criterios = CRITERIOS_MEMORAVEL.filter((cr) => { try { return cr.teste(j); } catch { return false; } });
    if (!criterios.length) return;
    const peso = criterios.reduce((a, cr) => a + cr.peso, 0);
    if (peso < 2) return; // precisa de algo realmente notável
    const registro = {
      id: `${contexto.temporadaLabel}_${j.numero}`,
      temporadaLabel: contexto.temporadaLabel, idade: contexto.idade, clube: contexto.clube,
      adversario: j.adversario, golsMeu: j.golsMeu, golsAdv: j.golsAdv, casa: j.casa,
      golsMinha: j.golsMinha || 0, assistMinha: j.assistMinha || 0, nota: j.nota,
      classico: !!j.classico, criterios: criterios.map((cr) => ({ id: cr.id, label: cr.label, icone: cr.icone })), peso,
    };
    c.jogosMemoraveis.push(registro);
    novos.push(registro);
  });
  // guarda só os melhores, pra lista não virar um catálogo
  c.jogosMemoraveis = c.jogosMemoraveis.sort((a, b) => b.peso - a.peso || (b.nota || 0) - (a.nota || 0)).slice(0, 25);
  return novos;
}

/* ===================== APELIDO DA TORCIDA ===================== */
export function avaliarApelido(c, temporadas) {
  // só depois de firmar no clube — apelido não se ganha em três meses
  const st = (c.statsPorClube || {})[c.clube?.nome];
  if (!st || (st.temporadas || 0) < 2) return null;
  const jogosTot = Math.max(1, st.jogos || 1);
  const stats = { golsPorJogo: (st.gols || 0) / jogosTot, assistPorJogo: (st.assist || 0) / jogosTot };
  const candidatos = APELIDOS_TORCIDA.filter((a) => { try { return a.cond(c, stats); } catch { return false; } });
  if (!candidatos.length) return null;
  // mantém o apelido atual se ele ainda faz sentido
  if (c.apelido && candidatos.some((a) => a.id === c.apelido.id)) return null;
  const escolhido = pick(candidatos);
  return { id: escolhido.id, nome: escolhido.nome, icone: escolhido.icone, clube: c.clube.nome, desde: c.idade };
}
export function canticoDoApelido(c, nome) {
  if (!c?.apelido) return null;
  const def = APELIDOS_TORCIDA.find((a) => a.id === c.apelido.id);
  if (!def) return null;
  const primeiro = (nome || "").split(" ")[0] || nome;
  return def.cantico(primeiro);
}

export function checarMarcosEspeciais(c, card, ctx) {
  c.marcosEspeciais = c.marcosEspeciais || [];
  const novos = [];
  MARCOS_ESPECIAIS.forEach((m) => {
    if (c.marcosEspeciais.includes(m.id)) return;
    let bateu = false;
    try { bateu = !!m.condicao(c, card, ctx); } catch { bateu = false; }
    if (!bateu) return;
    c.marcosEspeciais.push(m.id);
    if (m.recompensa) { try { m.recompensa(c); } catch {} }
    registrarMarco(c, m.tipo, `${m.nome}: ${m.texto(c)}`, m.recompensaTxt);
    logHist(c, `${m.icone} ${m.nome} — ${m.texto(c)}${m.recompensaTxt ? ` (${m.recompensaTxt})` : ""}`);
    novos.push(m);
  });
  return novos;
}

export function nivelDaInsignia(c, id) {
  const t = (c?.traits || []).find((x) => (typeof x === "string" ? x : x.id) === id);
  if (!t) return 0;
  return typeof t === "string" ? 1 : (t.nivel || 1);
}

export function bonusTraitsMataMata(c) {
  return somaEfeitoInsignia(c, "mataMata");
}


export function evoluirAtributos(atual, potencial, idade, persona, bonusFoco, reducaoDeclinio = 1, fatorDesempenho = 1, fatorTitulos = 1) {
  // Personalidade inválida (save antigo, dado corrompido) derrubava o jogo inteiro aqui.
  // Agora cai num perfil padrão em vez de quebrar a tela.
  if (!persona || persona.picoFim == null) persona = PERSONALIDADES.find((p) => p.id === "ascensao") || PERSONALIDADES[0];
  const novo = { ...atual };
  if (!potencial) potencial = { ...atual };
  TODOS_ATTRS.forEach((id) => {
    const isStar = id === "fintas" || id === "pernaRuim";
    const min = isStar ? 1 : 40, max = isStar ? 5 : 99;
    const focoMult = bonusFoco === id ? 1.5 : 1;
    if (idade < persona.picoFim) {
      const gap = potencial[id] - novo[id];
      if (gap > 0) {
        // Taxa proporcional mais forte, e um piso mínimo — sem isso, a evolução
        // desacelera tanto perto do potencial que na prática nunca chega lá
        // (é a causa do "travado nos 70 e poucos" que os jogadores sentiam).
        const passoProporcional = gap * 0.28 * persona.taxaCresc * focoMult * fatorDesempenho * fatorTitulos;
        const passo = Math.max(passoProporcional, Math.min(gap, isStar ? 0.3 : 1));
        novo[id] = clampR(Math.round(novo[id] + passo), min, max);
      }
    } else if (idade >= persona.declinioApartir) {
      // Velocidade e físico caem 40% mais rápido que passe/finalização — curva de envelhecimento real
      const pesoFisico = ["velocidade", "fisico"].includes(id) ? 1.4 : 0.9;
      const queda = persona.declinioTaxa * pesoFisico * (isStar ? 0.1 : 1) * (1 + (idade - persona.declinioApartir) * 0.15) * reducaoDeclinio;
      novo[id] = clampR(Math.round(novo[id] - queda), min, max);
    }
  });
  return novo;
}

/* Quantos títulos essa temporada rendeu — usado como bônus extra de evolução
   (títulos funcionam como recompensa: quem ganha campeonato evolui um pouco
   mais rápido naquele ano, além do fator de desempenho por nota). */
export function fatorTitulosTemporada(card) {
  const titulos = [card.campeaoLiga, card.copaNacional?.titulo, card.estadual?.titulo, card.copinhaCarreira?.titulo, card.continental?.titulo, card.mundial?.titulo, card.copaResultado?.titulo, card.continentalSelecaoResultado?.titulo].filter(Boolean).length;
  return clampR(1 + titulos * 0.07, 1, 1.35);
}

export function forcaEfetivaClube(c, clube, opcoes = {}) {
  const proprio = clube.nome === (c.clube?.nome || c.emprestimo?.destino || c.clubeNome);
  const usuario = proprio && c.attrs ? {nome:c.nome,posicao:c.posicao,ovr:calcOVR(c.attrs,c.posicao,c.papelTatico),forma:c.forma||0} : undefined;
  return avaliarClubeNoMundo(c, clube, {
    ...(proprio && c.elenco?.length ? {elenco:c.elenco,completo:true}:{}),
    usuario, participacao:proprio ? clamp((c.titularidade??85)/100,0,1) : 0,
    bonus:(c.investimentosClube||{})[clube.nome]||0, ...opcoes,
  }).forca;
}

export function multiplicadorInflacao(c) {
  const salarioRef = c.contrato?.salario || salarioClube(c.clube, calcOVR(c.attrs, c.posicao));
  return clampR(1 + salarioRef / 4000, 1, 5);
}

export function multiplicadorInflacaoFixa(c) {
  return clampR(1 + ((c.idade ?? 16) - 16) * 0.025, 1, 1.6);
}

export function precoAjustado(item, c) {
  const m = CATEGORIAS_INFLACAO_SALARIAL.includes(item.categoria) ? multiplicadorInflacao(c) : multiplicadorInflacaoFixa(c);
  return { custo: Math.round(item.custo * m), manutencao: Math.round((item.manutencao || 0) * m) };
}

export function ligaMultEfetivo(clube, liga) {
  const ajusteForca = clamp((clube.forca - 65) / 100, -0.15, 0.15);
  return clampR(liga.mult + ajusteForca, 0.4, 1.05);
}

export function empresarioEspecialista(ligaId) {
  const nomeLiga = LIGAS[ligaId]?.nome || ligaId;
  return {
    id: `especialista_${ligaId}`, nome: `Especialista na ${nomeLiga}`, icone: "🗝️", cor: "#D8B44A",
    custo: 175, comissao: 0.08, temporadas: 3, ligaFoco: ligaId,
    desc: `Tem trânsito livre nos clubes da ${nomeLiga}. Abre portas ali que ninguém mais abre — em troca, ignora o resto do mundo.`,
    nOfertas: 3, alcance: 12, salarioMult: 1.05, anosBonus: 0, multaMult: 1,
    resumo: `3 propostas · quase sempre da ${nomeLiga}`,
  };
}

export function todosEmpresarios() { return [...EMPRESARIOS, ...LIGAS_ESPECIALISTA.map(empresarioEspecialista)]; }

export function empresarioPorId(id) { return todosEmpresarios().find((e) => e.id === id) || EMPRESARIOS[0]; }

export function afinidadeMercado(nacionalidade, ligaId) {
  return (AFINIDADE_MERCADO[nacionalidade] || {})[ligaId] ?? 1;
}

export function scoreInteresseClube(c, clube, ultimaTemporada, emp) {
  const ovr = calcOVR(c.attrs, c.posicao, c.papelTatico);
  const alcance = emp?.alcance ?? 10;
  // 1) Encaixe de nível: clube muito acima não te quer; muito abaixo não te atrai (curva, não corte)
  const gap = clube.forca - ovr;
  const encaixe = gap > alcance ? 0 : Math.exp(-Math.pow(gap / (alcance * 0.75), 2));
  if (encaixe <= 0.02) return 0;
  // 2) Desempenho da última temporada conta muito
  let desempenho = 1;
  if (ultimaTemporada) {
    const t = ultimaTemporada;
    desempenho = clamp(0.55 + (t.nota - 6.6) * 0.55 + ((t.gols + t.assist) / Math.max(1, t.jogos)) * 0.7, 0.4, 2.1);
    if (t.campeaoLiga || t.continental?.titulo) desempenho *= 1.15;
  }
  // 3) Afinidade de mercado por nacionalidade
  const afinidade = afinidadeMercado(c.nacionalidade, clube.liga);
  // 4) Fama abre portas em clube grande
  const famaFator = 1 + ((c.fama ?? 20) / 100) * (clube.forca >= 82 ? 0.45 : 0.15);
  // 5) Idade: clube grande evita veterano; clube médio valoriza experiência
  const idade = c.idade ?? 20;
  const idadeFator = clube.forca >= 82
    ? clamp(1.15 - Math.max(0, idade - 29) * 0.09, 0.25, 1.15)
    : clamp(1 - Math.max(0, idade - 33) * 0.07, 0.4, 1.05);
  // 6) Clube que já te observava tem prioridade
  const observando = (c.clubesInteresse || []).some((n) => n === clube.nome || n?.nome === clube.nome) ? 1.35 : 1;
  // 7) Empresário especialista puxa a liga dele
  const foco = emp?.ligaFoco ? (clube.liga === emp.ligaFoco ? 2.2 : 0.35) : 1;
  return encaixe * desempenho * afinidade * famaFator * idadeFator * observando * foco;
}

export function sortearPorInteresse(cands, n) {
  const pool = cands.filter((x) => x.score > 0);
  const out = [];
  while (out.length < n && pool.length) {
    const total = pool.reduce((a, b) => a + b.score, 0);
    let r = Math.random() * total, idx = 0;
    for (let i = 0; i < pool.length; i++) { r -= pool[i].score; if (r <= 0) { idx = i; break; } }
    out.push(pool.splice(idx, 1)[0]);
  }
  return out;
}

export function valorDeMercado(c, ovr, ultimaTemporada) {
  const idade = c.idade ?? 22;
  // 1) base exponencial no OVR — a diferença entre 85 e 90 vale muito mais que entre 60 e 65
  let v = Math.pow(Math.max(0, ovr - 45) / 10, 3.05) * 26;
  // 2) curva de idade: pico de valor entre 23 e 27, despenca depois dos 31
  const fatorIdade = idade <= 18 ? 1.22 : idade <= 21 ? 1.32 : idade <= 24 ? 1.28 : idade <= 27 ? 1.12
    : idade <= 29 ? 0.92 : idade <= 31 ? 0.7 : idade <= 33 ? 0.44 : idade <= 35 ? 0.24 : 0.1;
  v *= fatorIdade;
  // 3) potencial ainda não atingido valoriza jovem promessa
  const teto = calcOVR(c.potencial || c.attrs, c.posicao, c.papelTatico);
  if (idade <= 25) v *= 1 + clamp((teto - ovr) / 100, 0, 0.35);
  // 4) forma da última temporada
  if (ultimaTemporada) {
    v *= clamp(0.72 + (ultimaTemporada.nota - 6.6) * 0.42, 0.6, 1.45);
    const contrib = (ultimaTemporada.gols + ultimaTemporada.assist) / Math.max(1, ultimaTemporada.jogos);
    v *= clamp(1 + contrib * 0.35, 0.9, 1.4);
  }
  // 5) liga onde joga (vitrine)
  v *= 0.72 + (LIGAS[c.clube?.liga]?.mult ?? 0.8) * 0.5;
  // 6) contrato: pouco tempo restante derruba o preço
  const restantes = c.contrato?.restantes ?? 2;
  v *= restantes >= 4 ? 1.12 : restantes === 3 ? 1.05 : restantes === 2 ? 1 : restantes === 1 ? 0.72 : 0.45;
  // 7) apelo comercial
  v *= 1 + ((c.fama ?? 20) / 100) * 0.28;
  v *= multEfeitoInsignia(c, "valorMult"); // Artilheiro Nato valoriza o passe
  // 8) corpo castigado assusta comprador
  v *= 1 - clamp((c.sequela || 0) * 0.45, 0, 0.4);
  return Math.max(1, Math.round(v));
}

export function faixaValor(v) {
  if (v >= 4500) return { label: "Ativo global", cor: "#EC4899" };
  if (v >= 2500) return { label: "Estrela de mercado", cor: "#D8B44A" };
  if (v >= 1200) return { label: "Alto valor", cor: "#12A876" };
  if (v >= 500) return { label: "Valorizado", cor: "#3b82f6" };
  if (v >= 150) return { label: "Em construção", cor: "#a1a1aa" };
  return { label: "Baixo valor de mercado", cor: "#71717a" };
}

export function valorMundo(j) {
  let v = Math.pow(Math.max(0, j.ovr - 45) / 10, 3.05) * 26;
  const f = j.idade <= 21 ? 1.32 : j.idade <= 24 ? 1.28 : j.idade <= 27 ? 1.12 : j.idade <= 29 ? 0.92 : j.idade <= 31 ? 0.7 : j.idade <= 33 ? 0.44 : 0.2;
  v *= f * (0.72 + (LIGAS[j.liga]?.mult ?? 0.8) * 0.5);
  return Math.max(1, Math.round(v));
}

export function salarioClube(clube, ovr) {
  const base = (clube.forca * 0.9 + ovr * 1.1) * LIGAS[clube.liga].mult;
  return Math.round(base * 7);
}

export function gerarMetaIndividual(c) {
  const pos = POSICOES_COM_LEGADO.find((p) => p.id === c.posicao);
  const ovr = calcOVR(c.attrs, c.posicao, c.papelTatico);
  const nivel = Math.pow(Math.max(0.3, (ovr - 55) / 35), 1.3);
  const jogos = 28;
  const gols = c.posicao === "GOL" ? 0 : Math.max(2, Math.round(pos.golBase * nivel * jogos));
  const assist = Math.max(1, Math.round(pos.assistBase * nivel * jogos));
  const cleanSheets = c.posicao === "GOL" ? Math.max(4, Math.round(jogos * clamp((ovr - 55) / 60, 0.1, 0.5))) : 0;
  return { jogos, gols, assist, cleanSheets, nivelNegociacao: 0 };
}

export function ajustarMeta(meta, delta) {
  const mult = 1 + delta * 0.35;
  return {
    ...meta, nivelNegociacao: meta.nivelNegociacao + delta,
    gols: Math.max(1, Math.round(meta.gols * mult)), assist: Math.max(1, Math.round(meta.assist * mult)),
    cleanSheets: Math.max(2, Math.round(meta.cleanSheets * mult)),
  };
}

export function avaliarMetaIndividual(meta, card, posicao) {
  const score = posicao === "GOL"
    ? card.cleanSheets / Math.max(1, meta.cleanSheets)
    : (card.gols / Math.max(1, meta.gols)) * 0.55 + (card.assist / Math.max(1, meta.assist)) * 0.3 + (card.jogos / Math.max(1, meta.jogos)) * 0.15;
  return score >= 0.85;
}

export function statusNoTime(confianca) {
  if (confianca < 10) return { label: "Não relacionado", cor: "#6b7280" };
  if (confianca < 50) return { label: "Reserva", cor: "#a1a1aa" };
  if (confianca < 60) return { label: "Rodízio", cor: "#3b82f6" };
  if (confianca < 70) return { label: "Disputando posição", cor: "#22c55e" };
  if (confianca < 80) return { label: "Titular", cor: "#12A876" };
  return { label: "Titular incontestável", cor: "#D8B44A" };
}

export function sortearLesao(c) {
  const hist = c.lesoesHistorico || [];
  const idade = c.idade ?? 20;
  const desgaste = c.desgaste ?? 0;
  const pesos = TIPOS_LESAO.map((t) => {
    let p = 5 - t.gravidade; // leves são mais comuns
    if (idade >= 30) p *= 1 + (t.gravidade - 1) * 0.25; // veterano se machuca mais feio
    if (desgaste > 2) p *= 1 + t.gravidade * 0.15;
    const recaidas = hist.filter((h) => h.regiao === t.regiao).length;
    if (recaidas) p *= 1 + recaidas * 0.85; // região já lesionada puxa muito
    return Math.max(0.1, p);
  });
  const total = pesos.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < TIPOS_LESAO.length; i++) { r -= pesos[i]; if (r <= 0) return TIPOS_LESAO[i]; }
  return TIPOS_LESAO[0];
}

export function aplicarLesao(c, tipo) {
  const jogosFora = rand(tipo.jogosFora[0], tipo.jogosFora[1]);
  const recaida = (c.lesoesHistorico || []).some((h) => h.regiao === tipo.regiao);
  const perda = tipo.gravidade >= 3 ? rand(1, 3) : tipo.gravidade === 2 ? rand(0, 1) : 0;
  if (perda > 0 && c.attrs[tipo.atributo] != null) {
    c.attrs = { ...c.attrs, [tipo.atributo]: clamp(c.attrs[tipo.atributo] - perda, 1, 99) };
  }
  c.lesoesHistorico = [...(c.lesoesHistorico || []), {
    idade: c.idade, nome: tipo.nome, regiao: tipo.regiao, gravidade: tipo.gravidade,
    jogosFora, recaida, perdaAtributo: perda, atributo: tipo.atributo,
  }];
  c.sequela = clamp((c.sequela || 0) + tipo.sequela, 0, 0.9);
  c.desgaste = (c.desgaste || 0) + tipo.gravidade * 0.35;
  return { jogosFora, recaida, perda };
}

export function nivelFragilidade(c) {
  const s = c.sequela || 0;
  if (s >= 0.5) return { label: "Muito frágil", cor: "#D6483F", desc: "Corpo bastante castigado — risco alto de recair." };
  if (s >= 0.28) return { label: "Frágil", cor: "#f59e0b", desc: "Histórico pesado começa a cobrar seu preço." };
  if (s >= 0.12) return { label: "Alguns desgastes", cor: "#D8B44A", desc: "Marcas de lesões antigas, nada grave ainda." };
  return { label: "Íntegro", cor: "#12A876", desc: "Corpo sem histórico relevante de lesão." };
}

export function registrarMarco(c, tipo, texto, detalhe) {
  c.marcos = [...(c.marcos || []), { idade: c.idade, tipo, texto, detalhe: detalhe || null, clube: c.clube?.nome }];
}

export function gerarRecordeClube(clube) {
  const base = Math.round(clube.forca * 2.2);
  return {
    gols: base + rand(-15, 35),
    nome: pick(["Ademir", "Túlio", "Roberto Dinamite", "Zico", "Pelé", "Romário", "Careca", "Nunes"].map((n) => n)) + " (histórico)",
  };
}

export function statsNoClube(c, clubeNome) {
  return (c.statsPorClube || {})[clubeNome] || { gols: 0, assist: 0, jogos: 0, temporadas: 0, titulos: 0 };
}

export function marcasDeGolAtingidas(antes, depois) {
  const marcas = [25, 50, 100, 150, 200, 250, 300, 400, 500];
  return marcas.filter((m) => antes < m && depois >= m);
}

export function calcularOstentacao(c) {
  const dosBens = (c.posses || []).reduce((s, p) => s + (PESO_OSTENTACAO[p.categoria] ?? 0) * (1 + (p.custo || 0) / 90), 0);
  const dasAcoes = (c.acoesSociaisFeitas || 0) * -4;
  return clampR(Math.round(dosBens + dasAcoes), 0, 100);
}

export function efeitosOstentacao(c) {
  const o = calcularOstentacao(c);
  const clubeGrande = (c.clube?.forca ?? 70) >= 82;
  const tolerancia = clubeGrande ? 55 : 35; // acima disso começa a incomodar
  const excesso = Math.max(0, o - tolerancia);
  return {
    nivel: o,
    // patrocinadores de luxo adoram quem tem imagem de estrela
    patrocinio: clampR(Math.round(o * 0.35), 0, 30),
    // vestiário e torcida estranham o exagero
    elenco: -Math.round(excesso * 0.22),
    torcida: -Math.round(excesso * 0.18),
    // vida noturna e agenda cheia cobram no corpo
    desgaste: +(excesso * 0.012).toFixed(2),
    label: o >= 70 ? "Astro global" : o >= 45 ? "Vida de craque" : o >= 22 ? "Confortável" : "Pé no chão",
    cor: o >= 70 ? "#EC4899" : o >= 45 ? "#D8B44A" : o >= 22 ? "#3b82f6" : "#12A876",
    alerta: excesso > 18 ? (clubeGrande
      ? "O vestiário comenta seu padrão de vida — num clube desse porte ainda passa, mas incomoda."
      : "Num clube desse tamanho, seu padrão de vida destoa: torcida e elenco cobram postura.") : null,
  };
}

export function gerarJogadorElenco(clube, posId, idBase) {
  const nac = nacionalidadeInicialLiga(clube.liga, Math.random);
  const idade = rand(18, 34);
  const variacao = idade < 21 ? rand(-14, -4) : idade > 31 ? rand(-8, 2) : rand(-7, 6);
  return {
    id: `e${idBase}`, nome: nomeMundo(nac), nac, posicao: posId, idade,
    ovr: clampR(clube.forca + variacao, 45, 95),
    forma: 0, doMundo: false,
  };
}

/* Monta o elenco do clube: puxa quem já existe no mundo naquele time e completa
   até virar um plantel de verdade — titular e reserva em cada posição, mais opções no banco. */
export function gerarElenco(clube, mundo, posicaoJogador) {
  const doMundo = (mundo?.jogadores || [])
    .filter((j) => !j.aposentado && j.clubeNome === clube.nome)
    .map((j) => ({ id: `m${j.id}`, nome: j.nome, nac: j.nac, posicao: j.posicao, idade: j.idade, ovr: j.ovr, forma: 0, doMundo: true, ...(j.posicoesSecundarias?.length?{posicoesSecundarias:j.posicoesSecundarias}:{}) }));
  const elenco = [...doMundo];
  let idBase = 1;

  // 1) titulares e reservas podem ser cobertos por atletas secundários aptos,
  // sem duplicá-los. Não cria reservas fictícios se já houver cobertura real.
  const vagasBase=[...new Set(FORMACAO_433)].flatMap(posId=>{
    const naFormacao=FORMACAO_433.filter(x=>x===posId).length;
    const desejado=Math.max(0,naFormacao+1-(posId===posicaoJogador?1:0));
    return Array.from({length:desejado},()=>posId);
  });
  const preenchidas=escalarVagasAptas(elenco,vagasBase);
  for(let i=0;i<vagasBase.length;i++){
    if(!preenchidas[i])elenco.push(gerarJogadorElenco(clube,vagasBase[i],idBase++));
  }

  // 2) goleiro sempre com três, como todo clube de verdade
  const goleiros = elenco.filter((e) => e.posicao === "GOL").length;
  for (let i = goleiros; i < (posicaoJogador === "GOL" ? 2 : 3); i++) elenco.push(gerarJogadorElenco(clube, "GOL", idBase++));

  // 3) jovens da base pra dar profundidade e renovação
  const jovens = rand(2, 4);
  for (let i = 0; i < jovens; i++) {
    const j = gerarJogadorElenco(clube, pick(FORMACAO_433), idBase++);
    elenco.push({ ...j, idade: rand(17, 20), ovr: clampR(j.ovr - rand(6, 14), 40, 80), daBase: true });
  }

  // 4) completa até um plantel realista (24 a 26 jogadores)
  const alvo = rand(24, 26);
  while (elenco.length < alvo) elenco.push(gerarJogadorElenco(clube, pick(FORMACAO_433), idBase++));

  return elenco;
}

/** Regras de disponibilidade compartilhadas com a força coletiva.
 * Lesão e suspensão retiram o atleta apenas da partida, nunca do cadastro. */
function disponivelParaEscalacao(j) {
  return !!j && !j.aposentado && !j.indisponivel && !j.suspenso
    && !(typeof j.lesao === 'object' && j.lesao?.jogosRestantes > 0);
}
export function escalacaoProvavel(elenco, jogador) {
  const disponiveis = (elenco || []).filter(disponivelParaEscalacao);
  const eu = jogador ? { id: "EU", nome: jogador.nome, posicao: jogador.posicao, idade: jogador.idade, ovr: jogador.ovr, voce: true, titularidade: jogador.titularidade, suspenso: jogador.suspenso, indisponivel: jogador.indisponivel, lesao: jogador.lesao } : null;
  if (eu && disponivelParaEscalacao(eu)) disponiveis.push(eu);
  // Alocação global evita usar o mesmo polivalente em duas posições;
  // improviso só ocorre quando não há cobertura qualificada.
  const escalados=escalarVagasAptas(disponiveis,FORMACAO_433,{improvisar:true})
    .filter(Boolean).map(j=>({...j,peso:(Number(j.ovr)||0)+(j.voce?((j.titularidade??100)-70)*0.25:0)}));
  const usados = new Set(escalados.map(j=>j.id));
  const banco = disponiveis.filter((j) => !usados.has(j.id)).sort((a, b) => b.ovr - a.ovr);
  return { titulares: escalados, banco, voceTitular: escalados.some((j) => j.voce) };
}

export function evoluirElenco(elenco, clube, mundo) {
  const ativos=mundo?new Map(mundo.jogadores.filter(j=>!j.aposentado&&j.clubeNome===clube.nome).map(j=>[`m${j.id}`,j])):null;
  const evoluido=(elenco || []).filter(j=>!ativos||!j.doMundo||ativos.has(j.id)).map((j) => {
    const idade = j.idade + 1;
    let ovr = j.ovr;
    if (idade <= 27) ovr = clampR(ovr + rand(0, 2), 40, 96);
    else if (idade >= 31) ovr = clampR(ovr - rand(0, 2), 40, 96);
    return { ...j, idade, ovr };
  }).filter((j) => j.idade < 38);
  if(ativos){
    const presentes=new Set(evoluido.map(j=>j.id));
    for(const [id,j]of ativos){const existente=evoluido.find(p=>p.id===id);if(existente){existente.ovr=j.ovr;existente.idade=j.idade;existente.posicao=j.posicao;if(j.posicoesSecundarias?.length)existente.posicoesSecundarias=j.posicoesSecundarias;else delete existente.posicoesSecundarias;}else if(!presentes.has(id))evoluido.push({id,nome:j.nome,nac:j.nac,posicao:j.posicao,idade:j.idade,ovr:j.ovr,forma:0,doMundo:true,...(j.posicoesSecundarias?.length?{posicoesSecundarias:j.posicoesSecundarias}:{})});}
  }
  return evoluido;
}

export function gerarTecnico(clube) {
  const estilo = pick(ESTILOS_TECNICO);
  const exigente = Math.random() < 0.35;
  return {
    nome: `${pick(["Cléber", "Vanderlei", "Marcelo", "Diego", "Roberto", "Ariel", "Paulo", "Fernando", "Jorge", "Tiago"])} ${pick(SOBRENOMES_TECNICO)}`,
    estilo: estilo.id, exigente, temporadas: 0,
    prestigio: clampR(Math.round((clube?.forca ?? 70) + rand(-10, 8)), 40, 95),
  };
}

export function estiloTecnico(id) { return ESTILOS_TECNICO.find((e) => e.id === id) || ESTILOS_TECNICO[4]; }

/* "Vida no clube" — os primeiros momentos depois de uma troca de clube.
   Não é só mais uma linha de histórico: three beats de narrativa (apresentação,
   primeiro treino, vestiário) calibrados pelo tamanho da sua chegada (contratação
   badalada vs mais um reforço discreto), com pequenos efeitos sutis de moral/torcida. */
export function gerarChegadaClube(c, tipoTransfer) {
  const ovr = calcOVR(c.attrs, c.posicao, c.papelTatico);
  const gap = ovr - c.clube.forca;
  const famaAlta = (c.fama ?? 20) >= 50;
  const grandeChegada = gap >= 8 || (famaAlta && gap >= -3);

  const apresentacao = grandeChegada
    ? `A diretoria do ${c.clube.nome} fez questão de uma coletiva cheia pra anunciar sua chegada — expectativa alta em cima de você desde o primeiro dia.`
    : gap <= -10
    ? `Sua chegada passou quase despercebida pela imprensa — mais um nome no elenco, ninguém esperando muito ainda.`
    : `Apresentação de praxe: fotos com a camisa nova, algumas perguntas da imprensa local, e o convite pra já começar a treinar.`;

  const encaixe = encaixeNoEstilo(c);
  const primeiroTreino = encaixe >= 60
    ? `${c.tecnico.nome} gostou do que viu no primeiro treino — seu perfil conversa bem com o estilo que ele quer implantar.`
    : `O primeiro treino foi de reconhecimento mútuo — ${c.tecnico.nome} ainda está te estudando pra decidir onde você encaixa melhor.`;

  const vestiario = tipoTransfer === "emprestimo"
    ? `O grupo recebeu bem, mas sabe que sua passagem é só por empréstimo — ninguém trata como definitivo ainda.`
    : grandeChegada
    ? `Alguns veteranos do elenco sentiram o tamanho da expectativa em cima de você — um clima sutil de "vamos ver do que ele é feito" no vestiário.`
    : `O vestiário recebeu bem, sem drama — mais um rosto novo se apresentando aos poucos.`;

  return { apresentacao, primeiroTreino, vestiario, grandeChegada, clubeNome: c.clube.nome };
}

export function encaixeNoEstilo(c) {
  const est = estiloTecnico(c.tecnico?.estilo);
  const media = NUM_ATTRS.reduce((s, a) => s + c.attrs[a], 0) / NUM_ATTRS.length;
  const meus = est.valoriza.reduce((s, a) => s + (c.attrs[a] ?? media), 0) / est.valoriza.length;
  return +(meus - media).toFixed(1); // positivo = você é a cara do que ele quer
}

export function avaliarPermanenciaTecnico(c, card, bateuMeta) {
  const t = c.tecnico;
  if (!t) return null;
  const temporadas = (t.temporadas || 0) + 1;
  const foiBem = !!card.campeaoLiga || !!card.continental?.titulo || bateuMeta;
  const foiMal = (card.posLiga ?? 10) >= 15 || (!bateuMeta && (card.nota ?? 7) < 6.6);
  let chanceSaida = 0.12;
  if (foiMal) chanceSaida += 0.45;
  if (foiBem) chanceSaida -= 0.08;
  if (temporadas >= 4) chanceSaida += 0.2; // ciclos se esgotam
  // técnico que vai muito bem pode ser levado por um clube maior
  const assediado = foiBem && Math.random() < 0.25;
  if (Math.random() < clamp(chanceSaida, 0.03, 0.9) || assediado) {
    return { saiu: true, motivo: assediado ? "assediado" : foiMal ? "demitido" : "fim de ciclo" };
  }
  return { saiu: false, temporadas };
}

export function estadoInicialClubes() {
  const st = {};
  CLUBES.forEach((c) => { st[c.nome] = { liga: c.liga, forca: c.forca, palmares: palmaresInicialDe(c), ...(c.estado?{historicoEstadualVersao:1}:{}) }; });
  return st;
}

/* Soma um título ao palmarés de um clube no estado do mundo */
export function creditarTitulo(estado, clubeNome, tipo, qtd = 1) {
  if (!estado || !clubeNome) return estado;
  const atual = estado[clubeNome];
  if (!atual) return estado;
  const clube = CLUBES.find((c) => c.nome === clubeNome);
  const inicial = palmaresInicialDe(clube || { forca: 60 });
  const base = { ...inicial, ...atual.palmares };
  if(clube?.estado&&!atual.historicoEstadualVersao)base.estadual=(inicial.estadual||0)+(atual.palmares?.estadual||0);
  return { ...estado, [clubeNome]: { ...atual, ...(clube?.estado?{historicoEstadualVersao:1}:{}), palmares: { ...base, [tipo]: (base[tipo] || 0) + qtd } } };
}

/* Ao fim de cada temporada, decide os campeões das ligas onde VOCÊ NÃO joga.
   É o que faz o mundo ter história própria: o Real vai somando Champions mesmo
   que você jogue no Brasil a carreira inteira. */
export function distribuirTitulosDoMundo(estado, ligaDoJogador, jaCreditado = {}) {
  // jaCreditado = { liga, copa, continental, mundial } -> true quando o SEU clube já levou aquela taça
  // (evita creditar duas vezes, mas garante que alguém sempre é campeão)
  let novo = { ...estado };
  const campeoes = [];
  const ligasPrincipais = ["brasileirao", "inglaterra", "espanha", "italia", "alemanha", "franca", "portugal"];
  ligasPrincipais.forEach((ligaId) => {
    const doGrupo = Object.entries(novo).filter(([, v]) => v.liga === ligaId);
    if (doGrupo.length < 4) return;
    const naSuaLiga = ligaId === ligaDoJogador;
    // campeão = força + sorte; times fortes ganham mais, mas há zebra
    const ordenado = doGrupo.map(([n, v]) => ({ n, pts: v.forca + rand(-8, 8) })).sort((a, b) => b.pts - a.pts);
    // se você já foi campeão da sua liga, ninguém mais leva; senão, alguém leva
    if (!(naSuaLiga && jaCreditado.liga)) {
      const campeaoLiga = ordenado[0].n;
      novo = creditarTitulo(novo, campeaoLiga, "liga");
      campeoes.push({ liga: ligaId, tipo: "liga", clube: campeaoLiga });
    }
    // copa nacional: costuma dar zebra, sorteia entre os 8 melhores
    if (!(naSuaLiga && jaCreditado.copa)) {
      const campeaoCopa = pick(ordenado.slice(0, Math.min(8, ordenado.length))).n;
      novo = creditarTitulo(novo, campeaoCopa, "copa");
      campeoes.push({ liga: ligaId, tipo: "copa", clube: campeaoCopa });
    }
  });
  // continentais: Champions entre os europeus, Libertadores entre os brasileiros
  const europeus = Object.entries(novo).filter(([, v]) => ["inglaterra", "espanha", "italia", "alemanha", "franca", "portugal"].includes(v.liga));
  const jogadorNaEuropa = ["inglaterra", "espanha", "italia", "alemanha", "franca", "portugal"].includes(ligaDoJogador);
  if (europeus.length > 8 && !(jogadorNaEuropa && jaCreditado.continental)) {
    const top = europeus.map(([n, v]) => ({ n, pts: v.forca + rand(-6, 10) })).sort((a, b) => b.pts - a.pts);
    novo = creditarTitulo(novo, top[0].n, "continental");
    campeoes.push({ tipo: "continental", clube: top[0].n, nome: "Champions League" });
  }
  const brasileiros = Object.entries(novo).filter(([, v]) => v.liga === "brasileirao");
  if (brasileiros.length > 6 && !(ligaDoJogador === "brasileirao" && jaCreditado.continental)) {
    const top = brasileiros.map(([n, v]) => ({ n, pts: v.forca + rand(-8, 10) })).sort((a, b) => b.pts - a.pts);
    novo = creditarTitulo(novo, top[0].n, "continental");
    campeoes.push({ tipo: "continental", clube: top[0].n, nome: "Libertadores" });
  }
  return { estado: novo, campeoes };
}

/* Palmarés atual de um clube, já com o que foi conquistado durante a carreira */
export function palmaresDoClube(estado, clubeNome) {
  const st = estado?.[clubeNome];
  if (st?.palmares) {const cl=CLUBES.find(c=>c.nome===clubeNome);return cl?.estado&&!st.historicoEstadualVersao?{...st.palmares,estadual:(palmaresInicialDe(cl).estadual||0)+(st.palmares.estadual||0)}:st.palmares;}
  const cl = CLUBES.find((c) => c.nome === clubeNome);
  return cl ? palmaresInicialDe(cl) : { liga: 0, copa: 0, continental: 0, mundial: 0 };
}

export function clubeAtual(estado, nome) {
  const base = CLUBES.find((c) => c.nome === nome) || clubeInternacional(nome);
  if (!base) return null;
  const mod = estado?.[nome];
  return mod ? { ...base, liga: mod.liga, forca: mod.forca } : base;
}

/* Sistema de divisões: cada liga principal tem uma segunda divisão associada,
   com o número real de rebaixados de cada país. */
export const PIRAMIDE_LIGAS = [
  { elite: "brasileirao", acesso: "serieB", vagas: 4, nome: "Brasil" },
  { elite: "inglaterra", acesso: "inglaterra2", vagas: 3, nome: "Inglaterra" },
  { elite: "espanha", acesso: "espanha2", vagas: 3, nome: "Espanha" },
  { elite: "italia", acesso: "italia2", vagas: 3, nome: "Itália" },
  { elite: "alemanha", acesso: "alemanha2", vagas: 2, nome: "Alemanha" },
  { elite: "franca", acesso: "franca2", vagas: 2, nome: "França" },
  { elite: "portugal", acesso: "portugal2", vagas: 2, nome: "Portugal" },
];

export function girarLigas(estado, forcarClube = null, classificacoesMundo = null) {
  const novo = { ...estado };
  // 1) oscilação de força: clubes sobem e caem de patamar com o tempo
  Object.keys(novo).forEach((nome) => {
    const base = CLUBES.find((c) => c.nome === nome) || clubeInternacional(nome);
    if (!base) return;
    const cur = novo[nome];
    const drift = rand(-2, 2) + (Math.random() < 0.08 ? rand(-5, 5) : 0); // choques ocasionais
    // puxa levemente de volta pro patamar histórico, pra não desandar em 20 anos
    const retorno = (base.forca - cur.forca) * 0.12;
    novo[nome] = { ...cur, forca: clampR(Math.round(cur.forca + drift + retorno), 40, 96) };
  });

  // 2) acesso e rebaixamento — agora em TODAS as ligas que têm segunda divisão.
  // O clube do jogador (se informado em forcarClube) NÃO entra no sorteio por
  // força — o destino dele já foi decidido pela posição real na tabela da
  // temporada, então ele é excluído do embaralhamento e encaixado à parte.
  const ordenar = (arr) => arr.map(([n, v]) => ({ n, v, pts: v.forca + rand(-9, 9) })).sort((a, b) => b.pts - a.pts);
  const rebaixadosTodos = [], promovidosTodos = [], porPais = [];
  let playoffsSerieB = null;

  PIRAMIDE_LIGAS.forEach((div) => {
    const naElite = Object.entries(novo).filter(([, v]) => v.liga === div.elite);
    const naAcesso = Object.entries(novo).filter(([, v]) => v.liga === div.acesso);
    if (naElite.length < 6 || naAcesso.length < div.vagas) return;

    const ehForcadoNaElite = forcarClube && forcarClube.liga === div.elite;
    const ehForcadoNoAcesso = forcarClube && forcarClube.liga === div.acesso;
    const eliteSemForcado = ehForcadoNaElite ? naElite.filter(([n]) => n !== forcarClube.nome) : naElite;
    const acessoSemForcado = ehForcadoNoAcesso ? naAcesso.filter(([n]) => n !== forcarClube.nome) : naAcesso;

    const E = ordenar(eliteSemForcado), A = ordenar(acessoSemForcado);
    const vagasCaem = div.vagas - (ehForcadoNaElite && forcarClube.desceu ? 1 : 0);
    const vagasSobem = div.vagas - (ehForcadoNoAcesso && forcarClube.subiu ? 1 : 0);
    const cima=classificacoesMundo?.[div.elite]?.classificacao,baixo=classificacoesMundo?.[div.acesso]?.classificacao;
    const valida=(t,times,liga)=>Array.isArray(t)&&t.length===times.length&&new Set(t.map(x=>x.nome)).size===times.length&&t.every(x=>novo[x.nome]?.liga===liga);
    const cimaReal=valida(cima,naElite,div.elite),baixoReal=valida(baixo,naAcesso,div.acesso);
    const caem = cimaReal?cima.slice(-div.vagas).map(t=>t.nome):E.slice(-vagasCaem).map((x) => x.n);
    let sobem = baixoReal ? baixo.slice(0, div.vagas).map(t => t.nome) : A.slice(0, vagasSobem).map(x => x.n);
    // Série B 2026: somente líder/vice sobem direto; 3º a 6º disputam dois jogos.
    if (div.elite === 'brasileirao' && div.acesso === 'serieB') {
      const tabelaB = baixoReal ? baixo : ordenar(naAcesso).map(x => ({ nome: x.n }));
      const forcasB = Object.fromEntries(naAcesso.map(([nome, clube]) => [nome, clube.forca]));
      playoffsSerieB = resolverOuReusarPlayoffsSerieB(tabelaB, forcasB, Math.random, classificacoesMundo?.serieB?.playoffs);
      if (playoffsSerieB) sobem = playoffsSerieB.promovidos;
    }
    if (!cimaReal && ehForcadoNaElite && forcarClube.desceu) caem.push(forcarClube.nome);
    if (!playoffsSerieB && !baixoReal && ehForcadoNoAcesso && forcarClube.subiu) sobem.push(forcarClube.nome);

    caem.forEach((n) => { novo[n] = { ...novo[n], liga: div.acesso, forca: clampR(novo[n].forca - rand(1, 4), 40, 96) }; });
    sobem.forEach((n) => { novo[n] = { ...novo[n], liga: div.elite, forca: clampR(novo[n].forca + rand(1, 4), 40, 96) }; });
    rebaixadosTodos.push(...caem);
    promovidosTodos.push(...sobem);
    porPais.push({ pais: div.nome, sobem, caem, ...(playoffsSerieB && div.acesso === 'serieB' ? { playoffs: playoffsSerieB } : {}) });
  });

  const edicaoC = classificacoesMundo?.serieC?.edicaoSerieC;
  const progressoBrasilInferior = progredirBrasilInferior({
    ligasAtuais: Object.fromEntries(Object.entries(estado).filter(([, c]) => c?.liga).map(([nome, c]) => [nome, c.liga])),
    edicaoSerieC: edicaoC,
    classificacaoB: classificacoesMundo?.serieB?.classificacao,
    forcas: Object.fromEntries(Object.entries(estado).map(([nome, c]) => [nome, c?.forca ?? 50])),
    ano: edicaoC?.ano,
    rng: Math.random,
  });
  if (progressoBrasilInferior.validado) {
    for (const movimento of progressoBrasilInferior.movimentos) {
      const anterior = novo[movimento.clube];
      if (!anterior) continue;
      novo[movimento.clube] = { ...anterior, liga: movimento.para };
      if (movimento.tipo === 'acesso') promovidosTodos.push(movimento.clube);
      else rebaixadosTodos.push(movimento.clube);
    }
    porPais.push({
      pais: 'Brasil — Séries B, C e D',
      sobem: [...progressoBrasilInferior.promovidosSerieC, ...progressoBrasilInferior.promovidosSerieD],
      caem: [...progressoBrasilInferior.rebaixadosSerieB, ...progressoBrasilInferior.rebaixadosSerieC],
      edicaoSerieC: edicaoC,
    });
  }
  return { estado: novo, rebaixados: rebaixadosTodos, promovidos: promovidosTodos, porPais, playoffsSerieB, progressoBrasilInferior };
}

export function continentalDaSelecao(nac) {
  return ({CONMEBOL:'Copa América',UEFA:'Eurocopa',CAF:'Copa Africana de Nações',AFC:'Copa da Ásia',CONCACAF:'Copa Ouro',OFC:'Copa das Nações da Oceania'})[CONFEDERACAO_POR_NACAO[nac]]||'Eurocopa';
}

export function competicaoSelecaoDoAno(anosDesdeCopa, nac) {
  if (anosDesdeCopa >= 4) return { ...COMPETICOES_SELECAO.copa };
  if (anosDesdeCopa === 2) return { ...COMPETICOES_SELECAO.continental, nome: continentalDaSelecao(nac) };
  if (anosDesdeCopa === 3 || anosDesdeCopa === 1) return { ...COMPETICOES_SELECAO.eliminatorias };
  return { ...COMPETICOES_SELECAO.amistosos };
}

export function concorrentesSelecao(mundo, nac, posicao, meuOvr, meuNome) {
  const lista = (mundo?.jogadores || [])
    .filter((j) => !j.aposentado && j.nac === nac && j.posicao === posicao && j.idade <= 35)
    .map((j) => ({ nome: j.nome, clube: j.clubeNome, ovr: j.ovr, idade: j.idade, voce: false }));
  lista.push({ nome: meuNome, clube: null, ovr: meuOvr, voce: true });
  return lista.sort((a, b) => b.ovr - a.ovr).map((x, i) => ({ ...x, pos: i + 1 }));
}

export function avaliarConvocacao(c, mundo, ultimaTemporada, meuOvr, meuNome) {
  const fila = concorrentesSelecao(mundo, c.nacionalidade, c.posicao, meuOvr, meuNome);
  const minhaPos = fila.find((x) => x.voce)?.pos ?? 99;
  // quantos da posição costumam ser levados
  const vagas = c.posicao === "GOL" ? 3 : ["ZAG", "MEI", "MC"].includes(c.posicao) ? 4 : 3;
  let chance = minhaPos <= vagas ? 0.92 : minhaPos <= vagas + 2 ? 0.45 : minhaPos <= vagas + 5 ? 0.12 : 0.02;
  // forma recente pesa
  if (ultimaTemporada) {
    if (ultimaTemporada.nota >= 7.4) chance += 0.12;
    if (ultimaTemporada.nota < 6.5) chance -= 0.15;
    if (ultimaTemporada.campeaoLiga || ultimaTemporada.continental?.titulo) chance += 0.08;
  }
  // jogar em liga fraca atrapalha, liga forte ajuda
  const ligaMult = LIGAS[c.clube.liga]?.mult ?? 0.8;
  chance += (ligaMult - 0.85) * 0.35;
  // idade
  if (c.idade < 19) chance -= 0.25;
  if (c.idade > 33) chance -= 0.2;
  // já ser figura da seleção ajuda a se manter
  if ((c.selecao?.jogos || 0) > 25) chance += 0.1;
  return { convocado: Math.random() < clamp(chance, 0.01, 0.97), fila, minhaPos, vagas };
}

export function simularSelecao(c, comp, meuOvr, titular) {
  const nacInfo = nacDe(c.nacionalidade);
  const forcaSel = (nacInfo?.forcaSelecao ?? 80) + (meuOvr - 80) * 0.12;
  const pos = POSICOES_COM_LEGADO.find((p) => p.id === c.posicao) || POSICOES[0];
  let campanha = null, titulo = false, jogos = comp.jogosBase;
  if (comp.id === "copa" || comp.id === "continental") {
    const r = forcaSel + (Math.random() - 0.5) * 22;
    if (r >= 93) { campanha = `CAMPEÃO — ${comp.nome}`; titulo = true; }
    else if (r >= 88) campanha = `Vice-campeão — ${comp.nome}`;
    else if (r >= 84) campanha = `Semifinalista — ${comp.nome}`;
    else if (r >= 78) campanha = `Eliminado nas quartas — ${comp.nome}`;
    else if (r >= 71) campanha = `Eliminado nas oitavas — ${comp.nome}`;
    else { campanha = `Eliminado na fase de grupos — ${comp.nome}`; jogos = 3; }
    if (!titulo && !campanha.includes("grupos")) jogos = campanha.includes("Semi") || campanha.includes("Vice") ? 6 : 5;
    if (titulo) jogos = comp.jogosBase;
  } else if (comp.id === "eliminatorias") {
    campanha = `${comp.nome} — ${Math.random() < 0.8 ? "classificação encaminhada" : "campanha irregular"}`;
  } else {
    campanha = "Amistosos de preparação";
  }
  if (!titular) jogos = Math.max(1, Math.round(jogos * 0.45));
  const nivel = clamp((meuOvr - 68) / 30, 0.15, 1);
  const gols = c.posicao === "GOL" ? 0 : poisson(pos.golBase * jogos * nivel * 0.9);
  const assist = poisson(pos.assistBase * jogos * nivel * (c.posicao === "GOL" ? 0.1 : 0.9));
  const cleanSheets = c.posicao === "GOL" ? poisson(jogos * clamp((meuOvr - 60) / 75, 0.1, 0.5)) : 0;
  return { comp: comp.id, nomeComp: comp.nome, icone: comp.icone, cor: comp.cor, campanha, titulo, jogos, gols, assist, cleanSheets, titular,
    nota: +clamp(6.3 + (meuOvr - 78) * 0.035 + ((gols + assist) / Math.max(1, jogos)) * 1.3 + (Math.random() - 0.5) * 0.5, 5.2, 9.7).toFixed(2) };
}

export function gerarTecnicoSelecao(nac) {
  const t = gerarTecnico({ forca: nacDe(nac)?.forcaSelecao ?? 80 });
  return { ...t, temporadas: 0 };
}

export function noticia(tipo, titulo, corpo, prioridade = 1) {
  return { tipo, titulo, corpo, prioridade, lida: false, id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}` };
}

export function gerarNoticias(c, reg, mundo, nome) {
  const n = [];
  const clube = c.clube.nome;
  // --- seus feitos ---
  (reg.titulosLista || []).forEach((t) => n.push(noticia("titulo", t, `Mais uma taça na sua galeria com a camisa do ${clube}.`, 3)));
  (reg.premios || []).filter((p) => p.doJogador).forEach((p) => n.push(noticia("premio", p.nome, `Você foi eleito. Seu nome circula entre os melhores do mundo.`, 3)));
  if (reg.postoBO && reg.postoBO <= 10) {
    n.push(noticia("destaque", `${reg.postoBO}º na disputa da Bola de Ouro`, reg.postoBO === 1 ? "Você é o melhor jogador do mundo nesta temporada." : `Entre os dez melhores do planeta nesta temporada.`, reg.postoBO <= 3 ? 3 : 2));
  }
  if (reg.jogadorArtilheiro) n.push(noticia("destaque", `Artilheiro d${reg.ligaNome === "Premier League" ? "a" : "o"} ${reg.ligaNome}`, `${reg.gols} gols — ninguém marcou mais que você.`, 3));
  // --- crítica e cobrança ---
  if ((reg.nota ?? 7) < 6.4) n.push(noticia("critica", "Imprensa cobra reação", `Sua média de ${reg.nota} na temporada virou assunto. A torcida do ${clube} espera mais.`, 2));
  if (reg.bateuMeta === false) n.push(noticia("tecnico", "Meta da temporada não cumprida", `A diretoria esperava mais do seu desempenho. A cobrança aumenta pro ano que vem.`, 2));
  // --- técnico ---
  if (reg.trocaTecnico) {
    const m = reg.trocaTecnico.motivo === "demitido" ? "foi demitido" : reg.trocaTecnico.motivo === "assediado" ? "aceitou proposta de um clube maior" : "encerrou seu ciclo";
    n.push(noticia("tecnico", `${reg.trocaTecnico.novo} é o novo técnico`, `${reg.trocaTecnico.antigo} ${m}. Você recomeça do zero com a nova comissão — o estilo dele é ${estiloTecnico(reg.trocaTecnico.estiloNovo).nome.toLowerCase()}.`, 3));
  }
  if (reg.resultadoPromessa) {
    n.push(noticia("tecnico", `Pacto com o técnico: ${reg.resultadoPromessa.cumpriu ? "cumprido" : "quebrado"}`, reg.resultadoPromessa.texto, reg.resultadoPromessa.culpaDoTecnico ? 3 : 2));
  }
  // --- lesão ---
  if (reg.lesaoTipo) n.push(noticia("lesao", reg.lesaoTipo.nome, `Você passou boa parte da temporada em recuperação. ${reg.lesaoTipo.gravidade >= 3 ? "Uma lesão dessas deixa marcas." : "Nada que o tempo não resolva."}`, reg.lesaoTipo.gravidade >= 3 ? 3 : 1));
  // --- clube ---
  if (reg.movimentoLigas?.promovidos?.length) {
    const meuSubiu = reg.movimentoLigas.promovidos.includes(clube);
    const meuCaiu = reg.movimentoLigas.rebaixados.includes(clube);
    if (meuSubiu) n.push(noticia("clube", `${clube} está de volta à elite!`, "O acesso foi conquistado. Outro patamar de adversários pela frente.", 3));
    else if (meuCaiu) n.push(noticia("clube", `${clube} é rebaixado`, "A queda para a segunda divisão muda tudo: vitrine menor, salários menores, decisão difícil pela frente.", 3));
    else n.push(noticia("mundo", "Acesso e rebaixamento definidos", `Sobem: ${reg.movimentoLigas.promovidos.join(", ")}. Caem: ${reg.movimentoLigas.rebaixados.join(", ")}.`, 0));
  }
  // --- mercado ---
  if (reg.valorMercado && reg.valorAnterior) {
    const dif = Math.round(((reg.valorMercado - reg.valorAnterior) / Math.max(1, reg.valorAnterior)) * 100);
    if (dif >= 30) n.push(noticia("mercado", `Seu valor de mercado disparou ${dif}%`, `Avaliado agora em $${formatarDinheiro(reg.valorMercado)}. Os grandes clubes notaram.`, 2));
    else if (dif <= -25) n.push(noticia("mercado", `Seu valor de mercado caiu ${Math.abs(dif)}%`, `Avaliado agora em $${formatarDinheiro(reg.valorMercado)}. Uma temporada assim cobra caro.`, 2));
  }
  if (c.contrato && c.contrato.restantes === 1) n.push(noticia("mercado", "Seu contrato acaba na próxima temporada", "Sem renovação, seu valor despenca e a diretoria pode aceitar qualquer proposta. Hora de sentar e negociar.", 3));
  // --- seleção ---
  if (reg.selecaoTemporada) {
    const s = reg.selecaoTemporada;
    n.push(noticia("selecao", s.titulo ? `CAMPEÃO — ${s.nomeComp || "seleção"}` : `${s.campanha}`, `${s.jogos} jogos e ${s.gols} gols defendendo a seleção nesta temporada.`, s.titulo ? 3 : 1));
  } else if (reg.copaResultado?.resultado === "Não convocado") {
    n.push(noticia("selecao", "Fora da lista da seleção", "O técnico optou por outros nomes na sua posição. Vai ter que render mais pra voltar.", 2));
  }
  // --- recordes ---
  const st = (c.statsPorClube || {})[clube];
  const rec = (c.recordesClube || {})[clube];
  if (st && rec && !rec.quebrado) {
    const faltam = rec.gols - st.gols + 1;
    if (faltam > 0 && faltam <= 12) n.push(noticia("recorde", `Faltam ${faltam} gols pro recorde do ${clube}`, `O recorde histórico do clube é de ${rec.gols} gols. Você já tem ${st.gols}.`, 2));
  }
  if (rec?.quebrado && rec.idadeQuebra === c.idade) {
    n.push(noticia("recorde", `MAIOR ARTILHEIRO DA HISTÓRIA DO ${clube.toUpperCase()}`, `Com ${st?.gols} gols, você entrou definitivamente na história do clube.`, 3));
  }
  // --- o mundo lá fora ---
  if (mundo) {
    const campeaoBO = (reg.rankingBO || [])[0];
    if (campeaoBO && !campeaoBO.voce) n.push(noticia("mundo", `${campeaoBO.nome} leva a Bola de Ouro`, `${campeaoBO.gols} gols e ${campeaoBO.assist} assistências pelo ${campeaoBO.clube}. O prêmio ficou com ele desta vez.`, 1));
    const rival = mundo.jogadores.find((j) => j.nome === c.rivalPosicao && !j.aposentado);
    if (rival && rival.gols >= 20) n.push(noticia("mundo", `${rival.nome} vive grande fase`, `Seu rival de geração fez ${rival.gols} gols pelo ${rival.clubeNome} nesta temporada. A comparação é inevitável.`, 1));
    const lenda = mundo.jogadores.find((j) => j.aposentado && j.carreira.gols > 200 && j.idade <= 40);
    if (lenda && Math.random() < 0.25) n.push(noticia("mundo", `${lenda.nome} pendura as chuteiras`, `Encerrou a carreira com ${lenda.carreira.gols} gols em ${lenda.carreira.jogos} jogos. Uma era acabou.`, 0));
  }
  return n.sort((a, b) => b.prioridade - a.prioridade);
}

export function gerarRelacoesVestiario(elenco, posicao, idade) {
  if (!elenco || elenco.length < 6) return {};
  const rel = {};
  const usados = new Set();
  const escolher = (filtro) => {
    const pool = elenco.filter((j) => !usados.has(j.id) && filtro(j));
    if (!pool.length) return null;
    const e = pick(pool); usados.add(e.id); return e;
  };
  // parceiro: alguém do setor ofensivo (ou do seu setor, se você for defensor)
  const ofensivos = ["PD", "PE", "MEI", "SA", "ATA", "MC"];
  const p = escolher((j) => (ofensivos.includes(posicao) ? ofensivos.includes(j.posicao) : true) && j.idade >= 20);
  if (p) rel.parceiro = { id: p.id, nome: p.nome, sintonia: rand(15, 40) };
  // pupilo: só se você já tiver alguma estrada
  if (idade >= 24) {
    const jovem = escolher((j) => j.idade <= 20);
    if (jovem) rel.pupilo = { id: jovem.id, nome: jovem.nome, ovrInicial: jovem.ovr, temporadas: 0 };
  }
  // desafeto: nem sempre existe
  if (Math.random() < 0.45) {
    const d = escolher((j) => j.idade >= 22);
    if (d) rel.desafeto = { id: d.id, nome: d.nome, atrito: rand(30, 55) };
  }
  return rel;
}

export function aplicarEfeitosVestiario(c, card, elenco) {
  const rel = c.relacoes || {};
  const eventos = [];
  // PARCEIRO: a sintonia cresce jogando junto e vira assistências extras
  if (rel.parceiro) {
    const ainda = (elenco || []).find((j) => j.id === rel.parceiro.id);
    if (!ainda) {
      eventos.push({ tipo: "parceiro", texto: `${rel.parceiro.nome} deixou o clube. A parceria que vocês tinham em campo acabou.` });
      delete c.relacoes.parceiro;
    } else {
      const ganho = rand(6, 14) + (card.nota > 7.2 ? 5 : 0);
      rel.parceiro.sintonia = clampR(rel.parceiro.sintonia + ganho, 0, 100);
      if (rel.parceiro.sintonia >= 75 && !rel.parceiro.consolidada) {
        rel.parceiro.consolidada = true;
        eventos.push({ tipo: "parceiro", texto: `A dupla que você forma com ${rel.parceiro.nome} virou assunto — vocês se entendem de olhos fechados.` });
      }
    }
  }
  // PUPILO: cresce mais rápido sob sua asa, e o que ele vira conta pra você
  if (rel.pupilo) {
    const j = (elenco || []).find((x) => x.id === rel.pupilo.id);
    if (!j) {
      eventos.push({ tipo: "pupilo", texto: `${rel.pupilo.nome}, o garoto que você apadrinhou, saiu do clube. Levou junto o que aprendeu com você.` });
      delete c.relacoes.pupilo;
    } else {
      rel.pupilo.temporadas = (rel.pupilo.temporadas || 0) + 1;
      j.ovr = clampR(j.ovr + rand(1, 3), 40, 96); // cresce acelerado
      const evolucao = j.ovr - rel.pupilo.ovrInicial;
      if (evolucao >= 15 && !rel.pupilo.formado) {
        rel.pupilo.formado = true;
        c.fama = clamp(c.fama + 5, 0, 100);
        eventos.push({ tipo: "pupilo", texto: `${rel.pupilo.nome} virou jogador de verdade (OVR ${j.ovr}) — e todo mundo sabe quem cuidou dele.` });
      }
    }
  }
  // DESAFETO: envenena o ambiente
  if (rel.desafeto) {
    const j = (elenco || []).find((x) => x.id === rel.desafeto.id);
    if (!j) {
      eventos.push({ tipo: "desafeto", texto: `${rel.desafeto.nome} foi embora. O vestiário respira melhor sem aquele atrito.` });
      c.elencoMoral = clampR((c.elencoMoral ?? 60) + 8, 0, 100);
      delete c.relacoes.desafeto;
    } else {
      rel.desafeto.atrito = clampR(rel.desafeto.atrito + rand(-6, 10), 0, 100);
      c.elencoMoral = clampR((c.elencoMoral ?? 60) - Math.round(rel.desafeto.atrito * 0.07), 0, 100);
      if (rel.desafeto.atrito >= 80 && Math.random() < 0.4) {
        c.calorMidia = clampR((c.calorMidia ?? 20) + 15, 0, 100);
        c.elencoMoral = clampR((c.elencoMoral ?? 60) - 8, 0, 100);
        eventos.push({ tipo: "desafeto", texto: `Bate-boca com ${rel.desafeto.nome} vazou pra imprensa. O clima no vestiário azedou de vez.` });
      }
    }
  }
  return eventos;
}

export function bonusParceria(c) {
  const s = c.relacoes?.parceiro?.sintonia || 0;
  return { assist: Math.round(s / 28), gols: Math.round(s / 45) };
}

export function riscoLesao(desgaste) {
  const d = desgaste ?? 0;
  if (d >= 2.5) return { label: "Crítico", cor: "#D6483F" };
  if (d >= 1.5) return { label: "Alto", cor: "#f59e0b" };
  if (d >= 0.7) return { label: "Moderado", cor: "#eab308" };
  return { label: "Baixo", cor: "#12A876" };
}

export function statusSelecao(ovr, idade, anosDesdeCopa) {
  if (idade < 18) return { label: "Fora dos radares", cor: "#6b7280" };
  if (ovr >= 85) return { label: "Titular absoluto", cor: "#D8B44A" };
  if (ovr >= 80) return { label: "Convocado com regularidade", cor: "#12A876" };
  if (ovr >= 74) return { label: "Na mira do técnico", cor: "#3b82f6" };
  if (ovr >= 68) return { label: "Cotado pra base/lista extra", cor: "#a1a1aa" };
  return { label: "Fora dos planos por enquanto", cor: "#6b7280" };
}

export function sortearAdversario(c, competicao, faseIdx = null) {
  const escolherClube = pool => faseIdx == null ? pick(pool) : adversarioCopaPorFase(pool, FASES_POR_COMPETICAO[competicao]?.[faseIdx]?.label || 'Final', Math.random);
  if (competicao === "estadual") {
    const pool = CLUBES.filter((x) => x.estado === c.clube.estado && x.nome !== c.clube.nome);
    return pool.length ? escolherClube(pool).nome : "rival estadual";
  }
  if (competicao === "copaNacional" || competicao === "copinha") {
    const brasil = c.clube.liga === "brasileirao" || c.clube.liga === "serieB";
    const ligasPais = brasil ? ["brasileirao", "serieB"] : [c.clube.liga];
    const pool = CLUBES.filter((x) => ligasPais.includes(x.liga) && x.nome !== c.clube.nome);
    return pool.length ? escolherClube(pool).nome : "adversário nacional";
  }
  if (competicao === "continental") {
    // Continental de verdade cruza países dentro do mesmo grupo continental
    // (Champions League = Espanha/Inglaterra/Itália/Alemanha/França/Portugal
    // todos entre si) — antes só sorteava dentro da própria liga, o que nem
    // de longe é como a Champions/Libertadores funcionam.
    const meuGrupo = LIGAS[c.clube.liga]?.continental;
    const ligasDoGrupo = Object.keys(LIGAS).filter((l) => LIGAS[l].continental === meuGrupo);
    const base = CLUBES.filter((x) => ligasDoGrupo.includes(x.liga) && x.nome !== c.clube.nome);
    const comp = /Libertadores/i.test(meuGrupo)?'libertadores':/Champions League/i.test(meuGrupo)?'champions':null;
    const pool = ampliarParticipantesInternacionais(base,comp,c.ano??(anoTemporadaCarreira(c)),CLUBES);
    return pool.length ? escolherClube(pool).nome : "adversário continental";
  }
  if (competicao === "copaDoMundo") {
    const outras = NACIONALIDADES.filter((n) => n.id !== c.nacionalidade);
    return outras.length ? pick(outras).label : "seleção rival";
  }
  if (competicao === "eliminatorias") {
    const minhaConfederacao = CONFEDERACAO_POR_NACAO[c.nacionalidade];
    const pool = NACIONALIDADES.filter((n) => n.id !== c.nacionalidade && CONFEDERACAO_POR_NACAO[n.id] === minhaConfederacao);
    return pool.length ? pick(pool).label : "seleção rival continental";
  }
  if (competicao === "classico") {
    const pool = CLUBES.filter((x) => x.liga === c.clube.liga && x.nome !== c.clube.nome);
    return pool.length ? pick(pool).nome : "rival";
  }
  const poolGeral = CLUBES.filter((x) => x.nome !== c.clube.nome);
  return poolGeral.length ? pick(poolGeral).nome : "rival";
}

export function gerarPlacar(venceu) {
  if (venceu) { const adv = rand(0, 2); const meu = adv + rand(1, 2); return `${meu}x${adv}`; }
  const meu = rand(0, 2); const adv = meu + rand(1, 2); return `${meu}x${adv}`;
}

export function sortearConcorrente(clube, elenco, posicao) {
  // se houver elenco, o concorrente é um companheiro real que joga na sua posição
  if (elenco && posicao) {
    const mesmaPos = elenco.filter((j) => j.posicao === posicao).sort((a, b) => b.ovr - a.ovr);
    if (mesmaPos.length) return { nome: mesmaPos[0].nome, forca: mesmaPos[0].ovr, doElenco: true };
  }
  return { nome: pick(RIVAIS_PREMIO), forca: clampR(clube.forca + rand(-6, 6), 40, 96) };
}

export function distribuirInteiro(total, pesos) {
  const soma = pesos.reduce((a, b) => a + b, 0);
  if (soma <= 0 || total <= 0) return pesos.map(() => 0);
  const exatos = pesos.map((p) => (total * p) / soma);
  const base = exatos.map((e) => Math.floor(e));
  const resto = total - base.reduce((a, b) => a + b, 0);
  const ordem = exatos.map((e, i) => ({ i, frac: e - Math.floor(e) })).sort((a, b) => b.frac - a.frac);
  for (let k = 0; k < resto; k++) base[ordem[k % ordem.length].i] += 1;
  return base;
}

export function competicoesDaTemporada(c, card) {
  const brasil = c.clube.liga === "brasileirao" || c.clube.liga === "serieB";
  const comps = [];
  if (brasil) {
    if (c.idade <= 18) comps.push({ id: "copinha", nome: "Copa São Paulo", icone: "🌟", cor: "#8b5cf6", peso: 5, dificuldade: 1.35 });
    if (c.clube.estado) comps.push({ id: "estadual", nome: ESTADUAIS[c.clube.estado] || "Estadual", icone: "🗺️", cor: "#3b82f6", peso: 13, dificuldade: 1.25 });
    comps.push({ id: "liga", nome: LIGAS[c.clube.liga].nome, icone: "⚽", cor: "#12A876", peso: 38, dificuldade: 1, principal: true });
    comps.push({ id: "copaNacional", nome: "Copa do Brasil", icone: "🏆", cor: "#D8B44A", peso: 8, dificuldade: 0.95 });
  } else {
    comps.push({ id: "liga", nome: LIGAS[c.clube.liga].nome, icone: "⚽", cor: "#12A876", peso: 38, dificuldade: 1, principal: true });
    comps.push({ id: "copaNacional", nome: (COMPS_PAIS[c.clube.liga] || {}).copa || "Copa Nacional", icone: "🏆", cor: "#D8B44A", peso: 7, dificuldade: 1.05 });
  }
  if (card.continental || card.continentalPendente) {
    const nome = card.continental?.nome || card.continentalPendente?.nome || LIGAS[c.clube.liga].continental;
    comps.push({ id: "continental", nome, icone: "🌍", cor: "#f59e0b", peso: 9, dificuldade: 0.8 });
  }
  if (card.mundial) comps.push({ id: "mundial", nome: "Mundial de Clubes", icone: "🌐", cor: "#ec4899", peso: 5, dificuldade: 0.75 });
  return comps;
}

export function dividirPorCompeticao(c, card) {
  const comps = competicoesDaTemporada(c, card);
  if (!comps.length) return [];
  if (card.porCompeticaoReal) {
    return comps.flatMap(k => {
      const real = card.porCompeticaoReal[k.id];
      return real?.jogos ? [{id:k.id,nome:k.nome,icone:k.icone,cor:k.cor,...real,nota:real.nota ?? card.nota,origem:'partidas'}] : [];
    });
  }
  // jogos: proporcional ao tamanho típico de cada competição
  const jogosPorComp = distribuirInteiro(card.jogos, comps.map((k) => k.peso));
  // gols/assistências: proporcional a (jogos × facilidade de pontuar naquela competição)
  const pesoOfensivo = comps.map((k, i) => jogosPorComp[i] * k.dificuldade);
  const golsPorComp = distribuirInteiro(card.gols, pesoOfensivo);
  const assistPorComp = distribuirInteiro(card.assist, pesoOfensivo);
  const defesasPorComp = distribuirInteiro(card.defesas || 0, jogosPorComp);
  const csPorComp = distribuirInteiro(card.cleanSheets || 0, comps.map((k, i) => jogosPorComp[i] * (2 - k.dificuldade)));
  const mecPorComp = distribuirInteiro(card.melhorEmCampo || 0, pesoOfensivo);
  return comps.map((k, i) => ({
    id: k.id, nome: k.nome, icone: k.icone, cor: k.cor,
    jogos: jogosPorComp[i], gols: golsPorComp[i], assist: assistPorComp[i],
    ...(Number.isFinite(card.defesas)?{defesas:defesasPorComp[i]}:{}),cleanSheets: csPorComp[i], melhorEmCampo: mecPorComp[i],
    // nota levemente ajustada pela dificuldade da competição, ancorada na nota do ano
    nota: +clamp(card.nota + (k.dificuldade - 1) * 0.6 + (Math.random() - 0.5) * 0.18, 5.2, 9.9).toFixed(2),
  })).filter((k) => k.jogos > 0);
}

export function agregarPorCompeticao(temporadas) {
  const mapa = {};
  const somar = (k) => {
    if (!k || !k.jogos) return;
    if (!mapa[k.nome]) mapa[k.nome] = { nome: k.nome, icone: k.icone, cor: k.cor, jogos: 0, gols: 0, assist: 0, cleanSheets: 0, melhorEmCampo: 0, somaNota: 0, temporadas: 0, selecao: k.id === "selecao" };
    const m = mapa[k.nome];
    m.jogos += k.jogos; m.gols += k.gols; m.assist += k.assist;
    m.cleanSheets += k.cleanSheets || 0; m.melhorEmCampo += k.melhorEmCampo || 0;
    m.somaNota += (k.nota || 0) * k.jogos; m.temporadas += 1;
  };
  temporadas.forEach((t) => {
    (t.porCompeticao || []).forEach(somar);
    somar(t.selecaoTemporada);
  });
  return Object.values(mapa)
    .map((m) => ({ ...m, notaMedia: m.jogos ? +(m.somaNota / m.jogos).toFixed(2) : 0 }))
    .sort((a, b) => (a.selecao === b.selecao ? b.jogos - a.jogos : a.selecao ? 1 : -1));
}

export function statsSelecao(c, card) {
  const r = card.copaResultado;
  if (!r || r.resultado === "Não convocado") return null;
  const res = r.resultado || "";
  const jogos = r.titulo ? 7 : res.includes("Vice") ? 7 : res.includes("3º") || res.includes("4º") ? 7 : res.includes("semi") ? 6 : res.includes("quartas") ? 5 : res.includes("oitavas") ? 4 : 3;
  const pos = POSICOES_COM_LEGADO.find((p) => p.id === c.posicao);
  const nivel = clamp((card.ovr - 70) / 30, 0.15, 1);
  const gols = c.posicao === "GOL" ? 0 : poisson(pos.golBase * jogos * nivel * 0.85);
  const assist = poisson(pos.assistBase * jogos * nivel * (c.posicao === "GOL" ? 0.1 : 0.9));
  const cleanSheets = c.posicao === "GOL" ? poisson(jogos * clamp((card.ovr - 60) / 70, 0.1, 0.5)) : 0;
  return {
    id: "selecao", nome: `Seleção ${NACIONALIDADES.find((n) => n.id === c.nacionalidade)?.label || ""}`.trim(),
    icone: "🌎", cor: "#22D3EE", jogos, gols, assist, cleanSheets, melhorEmCampo: 0,
    nota: +clamp(card.nota + (Math.random() - 0.5) * 0.4, 5.2, 9.9).toFixed(2),
    campanha: r.resultado, titulo: !!r.titulo,
  };
}

export function simularTemporada(c) {
  const pos = POSICOES_COM_LEGADO.find((p) => p.id === c.posicao);
  const ovr = clamp(calcOVR(c.attrs, c.posicao, c.papelTatico) + c.forma, 40, 99);
  const liga = LIGAS[c.clube.liga];

  const energiaFator = clamp((c.energia ?? 100) / 100, 0.55, 1);
  const confiancaFator = clamp((c.tecnicoConfianca ?? 60) / 100, 0.45, 1);
  const titularidadeFator = clamp((c.titularidade ?? 100) / 100, 0.55, 1);
  let jogos = c.abordagem === "limite" ? rand(38, 46) : c.abordagem === "dedicado" ? rand(28, 38) : rand(30, 44);
  jogos = Math.round(jogos * (0.75 + 0.25 * confiancaFator) * titularidadeFator);
  const persona = PERSONALIDADES.find((p) => p.id === c.personalidade);
  const rotina = ROTINAS_FISICAS.find((r) => r.id === c.rotinaFisica) || ROTINAS_FISICAS[1];
  let lesaoBase = (c.idade >= 31 ? 0.2 : 0.11) * (persona?.risco || 1) * (1 + (c.desgaste || 0) * 0.15) * (c.staff?.personalTrainer ? 0.75 : 1);
  lesaoBase *= (1 + (c.sequela || 0)); // corpo já castigado se machuca mais
  lesaoBase *= rotina.riscoMult * multEfeitoInsignia(c, "riscoLesao"); // Fenômeno Físico protege
  if (c.abordagem === "limite") lesaoBase *= 1.45;
  if (c.abordagem === "dedicado") lesaoBase *= 0.7;
  lesaoBase *= (2 - energiaFator);
  const lesao = Math.random() < clamp(lesaoBase, 0, 0.65);
  const lesaoTipo = lesao ? sortearLesao(c) : null;
  if (lesao) jogos -= rand(lesaoTipo.jogosFora[0], lesaoTipo.jogosFora[1]);
  jogos = Math.max(6, jogos);

  const ligaMult = ligaMultEfetivo(c.clube, liga);
  const dificuldade = 1.25 - ligaMult * 0.45;
  const entrosamentoFator = 0.9 + clamp(c.entrosamento ?? 20, 0, 100) / 500;
  const nivelFator = Math.pow(Math.max(0.25, (ovr - 55) / 35), 1.6) * dificuldade * (0.85 + energiaFator * 0.15) * entrosamentoFator;
  const bonusFin = c.focoTreino === "finalizacao" ? 1.12 : 1;
  // goleiros raramente marcam, mas os com bom "Reflexos" (finalização) batendo pênalti/falta têm uma chance mínima
  const chanceGolGoleiro = c.posicao === "GOL" ? clamp((c.attrs.finalizacao - 60) / 900, 0, 0.05) : 0;
  const parc = bonusParceria(c);
  const multGols = multEfeitoInsignia(c, "golsMult");     // insígnias ofensivas
  const multAssist = multEfeitoInsignia(c, "assistMult");
  const gols = (c.posicao === "GOL" ? poisson(chanceGolGoleiro * jogos) : poisson(pos.golBase * nivelFator * jogos * bonusFin * multGols)) + (c.posicao === "GOL" ? 0 : parc.gols);
  const xG = c.posicao === "GOL" ? +(chanceGolGoleiro * jogos).toFixed(1) : +(pos.golBase * nivelFator * jogos * bonusFin).toFixed(1);
  const assist = poisson(pos.assistBase * nivelFator * jogos * multAssist * (c.posicao === "GOL" ? 0.1 : c.focoTreino === "passe" ? 1.12 : 1)) + (c.posicao === "GOL" ? 0 : parc.assist);
  const cleanSheets = c.posicao === "GOL" ? poisson(jogos * clamp((ovr - 55) / 60, 0.1, 0.55)) : 0;

  const taxaConversao = clamp(0.14 + (c.attrs.finalizacao - 50) * 0.003, 0.08, 0.32);
  const chutes = c.posicao === "GOL" ? 0 : Math.max(gols, Math.round(gols / taxaConversao));
  const forcaClubeEfetiva = forcaEfetivaClube(c, c.clube);
  const posseMedia = Math.round(clamp(45 + (ligaMult - 0.85) * 30 + (forcaClubeEfetiva - 75) * 0.35 + rand(-5, 5), 32, 72));
  const passeCerto = Math.round(clamp(58 + (c.attrs.passe - 50) * 0.55, 38, 96));
  const passesTentados = Math.round(jogos * (35 + c.attrs.passe * 0.4));
  const passesCompletos = Math.round(passesTentados * (passeCerto / 100));
  const desarmesTentados = c.posicao === "GOL" ? 0 : Math.round(jogos * (2.5 + c.attrs.defesa * 0.05));
  const desarmesCerteiros = Math.round(desarmesTentados * clamp(0.55 + c.attrs.velocidade * 0.002, 0.4, 0.9));

  let nota = 6.1 + (ovr - 70) * 0.045 + ((gols + assist) / jogos) * 1.4 + (Math.random() - 0.5) * 0.5;
  if (c.posicao === "GOL") nota = 6.1 + (ovr - 70) * 0.05 + (cleanSheets / jogos) * 2.2 + (Math.random() - 0.5) * 0.5;
  // Ajuste fino pela ficha técnica real (passes e desarmes), acima/abaixo de uma média razoável
  if (passesTentados > 0) nota += ((passesCompletos / passesTentados) - 0.78) * 1.2;
  if (desarmesTentados > 0) nota += ((desarmesCerteiros / desarmesTentados) - 0.6) * 0.8;
  nota = clamp(nota, 5.4, 9.8);
  const melhorEmCampo = poisson(jogos * clamp((nota - 7.1) / 6, 0, 0.3));
  const notaMediaPosicao = +(6.35 + (dificuldade - 0.85) * 0.3).toFixed(2);

  const forcaTotal = forcaClubeEfetiva + (Math.random() - 0.5) * 8;
  const teto = c.clube.liga === "espanha" || c.clube.liga === "inglaterra" ? 96 : 88;
  let posLiga;
  if (forcaTotal >= teto - 3) posLiga = rand(1, 2);
  else if (forcaTotal >= teto - 9) posLiga = rand(1, 4);
  else if (forcaTotal >= teto - 15) posLiga = rand(3, 8);
  else posLiga = rand(6, 16);
  const campeaoLiga = posLiga === 1;

  let continental = null, continentalPendente = null;
  if (liga.continental && (posLiga <= 6 || Math.random() < 0.45)) {
    const formato = liga.continental === "Champions League" ? "liga" : "grupo";
    continentalPendente = { nome: liga.continental, formato };
  }

  let copaNacional = null, copaNacionalPendente = null;
  { const r = forcaTotal + (Math.random() - 0.5) * 14; copaNacionalPendente = { forcaBase: r, adversario: sortearAdversario(c, "copaNacional") }; }

  // Mundial de Clubes — só disputa quem se classificou (campeão de liga ou continental na temporada anterior)
  let mundial = null;
  if (c.elegivelMundial) {
    const r = forcaTotal + (Math.random() - 0.5) * 10;
    let resultado, titulo = false;
    if (r >= 90) { resultado = "CAMPEÃO DO MUNDIAL DE CLUBES"; titulo = true; }
    else if (r >= 84) resultado = "Vice-campeão do Mundial de Clubes";
    else if (r >= 78) resultado = "Semifinalista do Mundial de Clubes";
    else if (r >= 70) resultado = "Eliminado nas quartas do Mundial de Clubes";
    else resultado = "Eliminado na fase de grupos do Mundial de Clubes";
    mundial = { resultado, titulo };
  }

  // título de liga em disputa acirrada (rodada final decisiva)
  const ligaDecisiva = posLiga <= 2;

  // artilheiro fictício da liga (comparado ao próprio jogador)
  const golsRivalLiga = rand(14, 30) + Math.round((1 - liga.mult) * -6);
  const jogadorArtilheiro = gols > golsRivalLiga && gols > 0;
  const artilheiro = jogadorArtilheiro ? { nome: "Você", gols } : { nome: pick(RIVAIS_PREMIO), gols: golsRivalLiga };

  return { ovr, jogos, gols, xG, assist, cleanSheets, melhorEmCampo, nota: +nota.toFixed(2), notaMediaPosicao, chutes, posseMedia, passeCerto, passesTentados, passesCompletos, desarmesTentados, desarmesCerteiros, posLiga, campeaoLiga, continental, continentalPendente, copaNacional, copaNacionalPendente, mundial, ligaDecisiva, lesao, lesaoTipo, ligaNome: liga.nome, ligaMult: liga.mult, forcaTotal, artilheiro, jogadorArtilheiro };
}

export function nomeMundo(nac) {
  return gerarNomeRegional(nac);
}

/* Composição realista de um elenco (~24 jogadores): posição -> quantidade.
   Clubes maiores têm elenco um pouco mais fundo (bancos de reserva maiores). */
const COMPOSICAO_ELENCO = Object.entries(MINIMOS_ELENCO);

/**
 * Reposição de emergência da base: mantém a cobertura por posição sem
 * apagar atletas existentes, inclusive em elencos reais incompletos.
 * Usa o RNG recebido pelo motor para permitir reprodução dos testes.
 */
export function completarCarenciasMundo(jogadores, clubes = CLUBES, rng = Math.random) {
  const novos = [...jogadores];
  // IDs podem ser numéricos ou strings em saves antigos; evitar colisões
  // também na comparação textual usada pelo mercado unificado.
  const idsExistentes = new Set(novos.filter(Boolean).map(j => String(j.id)));
  let id = novos.reduce((maior, j) => {
    const valor = Number(j?.id);
    return Number.isSafeInteger(valor) && valor >= 0 ? Math.max(maior, valor) : maior;
  }, 0) + 1;
  const proximoId = () => {
    while (idsExistentes.has(String(id))) id++;
    const novoId = id++;
    idsExistentes.add(String(novoId));
    return novoId;
  };
  const nacionalidade = clube => nacionalidadeNovoAtletaLiga(clube.liga, rng);
  // Índice de jogadores por clube: evita varrer todo o mundo para cada elenco.
  const porClube = new Map();
  for (const atleta of novos) {
    if (!atleta || atleta.aposentado || !atleta.clubeNome) continue;
    if (!porClube.has(atleta.clubeNome)) porClube.set(atleta.clubeNome, []);
    porClube.get(atleta.clubeNome).push(atleta);
  }
  for (const clube of clubes) {
    const atletasDoClube = porClube.get(clube.nome) || [];
    const carencias = diagnosticarElenco(atletasDoClube,{contarSecundarias:true}).faltantes;
    for (const [posicao, qtd] of Object.entries(carencias)) {
      for (let n = 0; n < qtd; n++) {
        const nac = nacionalidade(clube);
        const escolha = lista => lista[Math.min(lista.length - 1, Math.floor(rng() * lista.length))];
        const teto = clampR(Math.round(clube.forca + Math.floor(rng()*21) - 8), 50, 98);
        const ovr = clampR(teto - (5 + Math.floor(rng()*16)), 38, 90);
        const novoAtleta={
          id:proximoId(), nome:gerarNomeRegional(nac,rng), nac, posicao,
          idade:16 + Math.floor(rng()*5), ovr, potencial:Math.max(teto,ovr),
          picoIdade:26 + Math.floor(rng()*5), clubeNome:clube.nome,
          clubeOrigem:clube.nome, liga:clube.liga, daBase:true,
          traco:escolha(TRACOS_MUNDO).id, estilo:escolha(ESTILOS_JOGO_MUNDO).id,
          gols:0, assist:0, jogos:0, nota:0,
          carreira:{gols:0,assist:0,jogos:0,titulos:0,bolasDeOuro:0,premios:0,temporadas:0},
          aposentado:false, contrato:3,
        };
        // Economia em euros (€ mil), a mesma usada pela gestão do treinador.
        novoAtleta.salario=salarioMensalEuro(novoAtleta);
        novoAtleta.valor=valorMercadoEuro(novoAtleta);
        novoAtleta.economia=VERSAO_ECONOMIA;
        const alternativas=posicoesSecundariasNewgen(novoAtleta);
        if(alternativas.length)novoAtleta.posicoesSecundarias=alternativas;
        novos.push(novoAtleta);
      }
    }
  }
  return novos;
}

export function gerarMundoJogadores(rng = Math.random) {

  const rand=(a,b)=>Math.floor(rng()*(b-a+1))+a;
  const pick=lista=>lista[Math.min(lista.length-1,Math.floor(rng()*lista.length))];
  const nomeMundo=nac=>gerarNomeRegional(nac,rng);
  const jogadores = [];
  let id = 1;
  const nomeParaNac = (clube) => nacionalidadeInicialLiga(clube.liga, rng);
  // A base real é percorrida uma vez; manter a ordem original preserva IDs e seeds.
  const atletasReaisPorClube=new Map();
  for(const jogador of JOGADORES_REAIS_BASE){
    if(!atletasReaisPorClube.has(jogador.time))atletasReaisPorClube.set(jogador.time,[]);
    atletasReaisPorClube.get(jogador.time).push(jogador);
  }

  CLUBES.forEach((clube) => {
    // clube coberto pela base real (planilha) — usa nome/posição/OVR de verdade em vez de sortear
    const elencoReal=atletasReaisPorClube.get(clube.nome);
    if (elencoReal) {
      elencoReal.forEach((jr) => {
        // Mantém as chamadas antigas ao RNG para não deslocar as seeds de
        // todos os outros atletas quando um registro passa a ser verificado.
        const idadeSorteada = rand(18, 33);
        const metadados = metadadosAtletaReal(jr.nome, clube.nome);
        const idade = idadeAtletaReal(metadados?.nascimento, ANO_INICIO) ?? idadeSorteada;
        const teto = clampR(jr.ovr + rand(0, idade < 23 ? 12 : 4), 58, 99);
        const nacSorteada = jr.nac ? null : nomeParaNac(clube);
        const auditada=nacionalidadeAtletaReal(jr.nome,clube.nome);
        const verificada=auditada??(nacionalidadeVerificadaLote4(jr.nome,clube.nome)||metadados?.nac);
        const nac = auditada!==undefined ? auditada : verificada || jr.nac || nacSorteada;
        jogadores.push({
          id: id++, nome: jr.nome, nac, nacOrigem:nac==null?'provisoria':verificada?'verificada':jr.nac?'catalogo':'provisoria', posicao: jr.posicao,
          idade, ovr: jr.ovr, potencial: teto, picoIdade: rand(26, 30), clubeNome: clube.nome, clubeOrigem: clube.nome, liga: clube.liga,
          traco: pick(TRACOS_MUNDO).id, estilo: pick(ESTILOS_JOGO_MUNDO).id,
          gols: 0, assist: 0, jogos: 0, nota: 0,
          carreira: { gols: 0, assist: 0, jogos: 0, titulos: 0, bolasDeOuro: 0, premios: 0, temporadas: 0 },
          aposentado: false,
        });
      });
      return;
    }
    // clube sem base real — elenco gerado proceduralmente, como já era
    const extra = clube.forca >= 85 ? 2 : clube.forca >= 78 ? 1 : 0;
    COMPOSICAO_ELENCO.forEach(([posId, qtd]) => {
      for (let i = 0; i < qtd + (extra > 0 && rng() < 0.4 ? 1 : 0); i++) {
        const idade = rand(18, 33);
        const teto = clampR(Math.round(clube.forca + rand(-6, 9)), 58, 96);
        const ovr = idade < 24 ? clampR(teto - rand(4, 14), 52, 92) : clampR(teto - rand(0, 4), 55, 95);
        const nac = nomeParaNac(clube);
        jogadores.push({
          id: id++, nome: nomeMundo(nac), nac, posicao: posId,
          idade, ovr, potencial: Math.max(ovr, teto), picoIdade: rand(26, 30), clubeNome: clube.nome, clubeOrigem: clube.nome, liga: clube.liga,
          traco: pick(TRACOS_MUNDO).id, estilo: pick(ESTILOS_JOGO_MUNDO).id,
          gols: 0, assist: 0, jogos: 0, nota: 0,
          carreira: { gols: 0, assist: 0, jogos: 0, titulos: 0, bolasDeOuro: 0, premios: 0, temporadas: 0 },
          aposentado: false,
        });
      }
    });
  });
  return { jogadores: completarCarenciasMundo(jogadores, CLUBES, rng), elencosCompletos:true, temporada: 0, historicoBolaDeOuro: [], calibracaoFortalezaElenco:'2026-v2' };
}

export function simularTemporadaMundo(mundo, rng = Math.random, {clubes = CLUBES, perfis = {}, clubeControlado = null, treinoClube = 0, ano = mundo.anoCalendario, registrarPremio = true, participacaoRapida = null, mercadoTreinadorV2 = false, temporadaFinanceira = null, gestaoFinanceira = null, desenvolvimentoHistoria = null} = {}) {

  // Também cobre a entrada direta no motor sem passagem pela interface de gestão.
  if(mercadoTreinadorV2)mundo={...mundo,jogadores:mundo.jogadores.map(p=>Number.isInteger(p.contrato)?p:{...p,contrato:contratoInicialTecnicoV2(p)})};
  const rand=(a,b)=>Math.floor(rng()*(b-a+1))+a;
  const pick=lista=>lista[Math.min(lista.length-1,Math.floor(rng()*lista.length))];
  const nomeMundo=nac=>gerarNomeRegional(nac,rng);
  const poisson=media=>{let p=1,n=0;const limite=Math.exp(-Math.max(0,media));do{n++;p*=rng();}while(p>limite&&n<300);return n-1;};
  const ocupacao=new Map();for(const p of mundo.jogadores)if(!p.aposentado)ocupacao.set(p.clubeNome,(ocupacao.get(p.clubeNome)||0)+1);
  // Mercado da IA: cada clube tem caixa (€ mil) renovado a cada temporada; todo negócio
  // entra na central de transferências e no histórico do atleta.
  const temporadaNova=(mundo.temporada||0)+1;
  const forcasInstitucionais=mercadoTreinadorV2?new Map(CLUBES.map(c=>[c.nome,c.forca])):null;
  const preparoFinanceiro=mercadoTreinadorV2?prepararFinancasClubesV2({mundo,clubes:clubes.map(c=>({...c,forcaInstitucional:forcasInstitucionais.get(c.nome)??c.forcaInstitucional??c.forca})),ano,temporada:temporadaFinanceira,clubeControlado,gestaoAtual:gestaoFinanceira,historia:!!desenvolvimentoHistoria}):null;
  const caixa=preparoFinanceiro?.caixa||renovarCaixaClubes(mundo.caixaClubes,verbasPorClube(mundo.jogadores));
  const projetos=participacaoRapida||mercadoTreinadorV2?prepararProjetosClubes(mundo,clubes,perfis,ano,caixa,mercadoTreinadorV2?clubeControlado:participacaoRapida.clubeDoAtleta):null;
  const folhasIniciais=mercadoTreinadorV2?folhasSalariaisHistoria(mundo.jogadores,p=>p.salario??salarioMensalEuro(p)):null;
  if(mercadoTreinadorV2)for(const [nome,projeto] of Object.entries(projetos||{}))projeto.folha=folhasIniciais.get(nome)||0;
  const posicoesIA=new Map();
  const ajustarPosicao=(nome,p,delta)=>{if(!mercadoTreinadorV2||!nome)return;const pos=normalizarPosicao(p.posicao);if(!pos)return;let cont=posicoesIA.get(nome);if(!cont){cont={};posicoesIA.set(nome,cont);}cont[pos]=(cont[pos]||0)+delta;};
  if(mercadoTreinadorV2)for(const p of mundo.jogadores)if(!p.aposentado)ajustarPosicao(p.clubeNome,p,1);
  if(mercadoTreinadorV2)for(const [nome,projeto] of Object.entries(projetos||{})){const perfil=perfilInstitucionalClube(nome);projeto.instituicao=perfil.id;if(preparoFinanceiro?.balancos[nome])projeto.teto=preparoFinanceiro.balancos[nome].tetoSalarial;if(perfil.id==='formador'&&projeto.objetivo==='competitividade')projeto.objetivo='formação';}
  const podeSair=p=>!mercadoTreinadorV2||podeLiberarPosicaoIA(p,posicoesIA.get(p.clubeNome));
  const salarioDestino=(p,d)=>salarioMensalEuro({...p,liga:d.liga});
  const cabeNaFolha=(p,d)=>!projetos?.[d.nome]||projetos[d.nome].folha+salarioDestino(p,d)<=projetos[d.nome].teto;
  const atendeProjeto=(p,d)=>{
    const projeto=projetos?.[d.nome];
    if(!projeto)return true;
    if(mercadoTreinadorV2){const pos=normalizarPosicao(p.posicao),perfil=perfilInstitucionalClube(d.nome);if((ocupacao.get(d.nome)||0)>=30)return false;if(pos&&(posicoesIA.get(d.nome)?.[pos]||0)<MINIMOS_ELENCO[pos])return true;if(perfil.id==='formador'&&p.idade>25)return false;}
    const setor=setorJogador(p);
    if(projeto.setores[setor]<SETORES_FORCA[setor]*2)return true;
    if(projeto.objetivo==='formação')return p.idade<=22;
    if(projeto.objetivo==='permanência')return p.idade>=23&&p.ovr>=d.forca;
    if(projeto.objetivo==='recuperação')return p.ovr>=d.forca&&salarioDestino(p,d)<projeto.teto*.08;
    return p.ovr>=d.forca-2;
  };
  const central=Array.isArray(mundo.transferencias)?[...mundo.transferencias]:[];
  // Um clube não compromete mais de 60% do caixa num único atleta.
  // Clube sem elenco registrado no mundo recebe a verba estimada pela força e liga.
  const caixaDe=d=>caixa[d.nome]??=Math.round(valorMercadoEuro({ovr:d.forca??65,idade:26,liga:d.liga,contrato:3})*25*0.2);
  const podePagar=(d,valor)=>desenvolvimentoHistoria?Number.isFinite(caixa[d.nome])&&caixa[d.nome]>=0&&caixa[d.nome]*.6>=valor:caixaDe(d)*0.6>=valor;
  const mover=(p,d,{tipo='transferencia',valor=null,manterContrato=false}={})=>{
    const anterior=p.clubeNome??null;
    ocupacao.set(anterior,(ocupacao.get(anterior)||1)-1);
    ocupacao.set(d.nome,(ocupacao.get(d.nome)||0)+1);
    ajustarPosicao(anterior,p,-1);ajustarPosicao(d.nome,p,1);
    // Toda carreira mantém registro de transferências, inclusive o mundo
    // gerado antes da migração para o cadastro unificado do treinador.
    p.movimentos=[...(Array.isArray(p.movimentos)?p.movimentos:[]),{
      ano, temporada:temporadaNova, tipo,
      de:anterior, para:d.nome, valor, ...(valor!==null?{moeda:'EUR'}:{}),
    }].slice(-30);
    if(valor>0){caixa[d.nome]=caixaDe(d)-valor;if(anterior)caixa[anterior]=(caixa[anterior]??0)+valor;if(preparoFinanceiro)registrarMovimentoFinanceiroV2(preparoFinanceiro.balancos,anterior,d.nome,valor);}
    central.push(registroCentral({ano,temporada:temporadaNova,p,de:anterior,para:d.nome,valor,tipo}));
    if(projetos&&(tipo!=='emprestimo'||mercadoTreinadorV2)){
      const setor=setorJogador(p), origem=projetos[anterior], destino=projetos[d.nome];
      if(origem){origem.folha=Math.max(0,origem.folha-(p.salario??salarioMensalEuro(p)));origem.setores[setor]--;if(valor>0)origem.vendas++;}
      p.salario=tipo==='retornoEmprestimo'||tipo==='emprestimo'?(p.salario??salarioMensalEuro(p)):salarioDestino(p,d);
      if(destino){destino.folha+=p.salario;destino.setores[setor]++;if(valor>0)destino.compras++;}
    }
    p.clubeNome=d.nome;p.liga=d.liga;
    if(!manterContrato&&Number.isInteger(p.contrato))p.contrato=duracaoContratoIA(p.idade,p.posicao);
  };
  const cederHistoria=(p,d,{percentual=100,temporada=temporadaNova}={})=>{
    const dono=p.clubeNome,total=p.salario??salarioMensalEuro(p);
    const {proprietario}=dividirSalarioEmprestimo(total,percentual);
    mover(p,d,{tipo:'emprestimo',valor:0,manterContrato:true});
    p.emprestimo={dono,ateTemporada:temporada+1,historiaV1:true,percentual};
    if(projetos?.[dono])projetos[dono].folha+=proprietario;
    if(projetos?.[d.nome])projetos[d.nome].folha-=proprietario;
    if(p.movimentos?.length)p.movimentos.at(-1).percentualSalario=percentual;
    if(central.length)central.at(-1).percentualSalario=percentual;
  };
  const clubesPorNome = new Map(clubes.map(clube => [clube.nome, clube]));
  // F13.1 (História V2): no mercado da IA, um clube abaixo do seu patamar
  // institucional ainda atrai e retém atletas a meio caminho desse patamar (70% medido sem ganho).
  // Só puxa para cima; não altera a força usada nas partidas nem eleva quem já
  // está acima. Sem isso, toda queda se reabastece no nível rebaixado.
  const ancoraMercadoHistoria=!!(desenvolvimentoHistoria&&mercadoTreinadorV2&&forcasInstitucionais);
  const clubesMercado=ancoraMercadoHistoria?clubes.map(cl=>{const inst=forcasInstitucionais.get(cl.nome);return Number.isFinite(inst)&&Number.isFinite(cl.forca)&&inst>cl.forca?{...cl,forca:Math.round((cl.forca+inst)/2*10)/10}:cl;}):clubes;
  const mercadoPorNome=new Map(clubesMercado.map(cl=>[cl.nome,cl]));
  const forcaMercadoDe=nome=>mercadoPorNome.get(nome)?.forca??clubesPorNome.get(nome)?.forca;
  const planoRenovacoes=desenvolvimentoHistoria&&mercadoTreinadorV2?planejarRenovacoesHistoria({jogadores:mundo.jogadores,clubes:clubesMercado,clubeControlado,participacao:desenvolvimentoHistoria.participacao}):new Map();
  const comissaoFutura=nome=>(mundo.gestoesClubes?.[nome]?.comissao||[]).filter(p=>p.ano===ano+1).reduce((s,p)=>s+(Number.isFinite(p.salario)?p.salario:0),0);
  const jogadores = mundo.jogadores.map((j) => {
    if (j.aposentado) return { ...j, idade: j.idade + 1 };
    const creditoF2=desenvolvimentoHistoria&&mercadoTreinadorV2?creditoAplicadoValidoF2(j,{ano,temporada:(mundo.temporada||0)+1}):null;
    const baseF2=atletaBaseCreditoF2(j,creditoF2);
    const p = { ...j, ligaTemporada:j.liga };
    if(desenvolvimentoHistoria&&mercadoTreinadorV2)delete p.creditoMensalAplicadoF2;
    delete p.porClubeTemporada;
    delete p.chegadaIntermediariaHistoria;
    const clubeTemporada = p.clubeNome;
    const ligaTemporada = p.liga;
    const idadeInicial = p.idade;
    const ovrInicial = creditoF2?baseF2.ovr:p.ovr;
    const clube = clubesPorNome.get(p.clubeNome) || { forca: 70, liga: p.liga };
    const liga = LIGAS[clube.liga] || { mult: 0.8 };
    const pos = POSICOES_COM_LEGADO.find((x) => x.id === p.posicao) || POSICOES[0];
    if(!p.clubeNome){
      p.idade++;p.jogos=0;p.gols=0;p.assist=0;p.defesas=0;p.cleanSheets=0;p.clubeTemporada=null;p.porCompeticao=[];p.nota=0;p.temporadaEstatisticas=(mundo.temporada||0)+1;
      if(desenvolvimentoHistoria&&mercadoTreinadorV2?aposentarAtletaHistoria(p,{ano,seed:desenvolvimentoHistoria.seed,utilizacao:0}):p.idade>=41){p.aposentado=true;if(desenvolvimentoHistoria&&mercadoTreinadorV2)p.aposentadoriaHistoria={ano,clube:null};}
      else if(rng()<.35){const destinos=destinosTransferenciaIA(p,clubesMercado,ocupacao,perfis,{clubeControlado,limiteElenco:24,toleranciaOvr:10});const viaveis=destinos.filter(d=>cabeNaFolha(p,d)&&atendeProjeto(p,d));if(viaveis.length){mover(p,pick(viaveis),{tipo:'livre',valor:0});p.contrato=duracaoContratoIA(p.idade,p.posicao);}}
      return p;
    }
    // A longevidade traz gestão de minutos: veteranos de linha disputam
    // menos partidas, enquanto goleiros preservam disponibilidade por mais
    // tempo. A redução parte da idade no início da temporada e não cria
    // campos novos nos saves.
    const anosVeterano = Math.max(0, (Number.isFinite(idadeInicial) ? idadeInicial : 32) - 32);
    const fatorDisponibilidade = p.posicao === 'GOL'
      ? Math.max(0.78, 1 - anosVeterano * 0.025)
      : Math.max(0.68, 1 - anosVeterano * 0.04);
    // rendimento da temporada
    const jogos = clampR(Math.round(rand(24, 40) * clamp(p.ovr / 80, 0.7, 1.1) * fatorDisponibilidade), 8, 46);
    const nivel = Math.pow(Math.max(0.25, (p.ovr - 55) / 35), 1.55) * (1.25 - liga.mult * 0.45);
    const gols = p.posicao === "GOL" ? 0 : poisson(pos.golBase * nivel * jogos);
    const assist = poisson(pos.assistBase * nivel * jogos * (p.posicao === "GOL" ? 0.1 : 1));
    const nota = +clamp(6.1 + (p.ovr - 70) * 0.045 + ((gols + assist) / Math.max(1, jogos)) * 1.4 + (rng() - 0.5) * 0.5, 5.3, 9.6).toFixed(2);
    p.jogos = jogos; p.gols = gols; p.assist = assist; p.nota = nota;
    p.clubeTemporada = p.clubeNome;
    p.temporadaEstatisticas=(mundo.temporada||0)+1;
    if(p.posicao==='GOL'){
      p.defesas=Array.from({length:jogos},()=>rand(1,7)).reduce((a,b)=>a+b,0);
      p.cleanSheets=Math.min(jogos,Math.round(jogos*clamp(.2+(p.ovr-clube.forca)*.005,.08,.5)));
    }
    p.carreira = { ...p.carreira, gols: p.carreira.gols + gols, assist: p.carreira.assist + assist, jogos: p.carreira.jogos + jogos, temporadas: p.carreira.temporadas + 1 };
    // evolução / declínio
    p.idade += 1;
    const variacao = p.idade <= p.picoIdade
      ? Math.max(0, Math.round((p.potencial - p.ovr) * 0.28)) + rand(0, 1)
      : -rand(0, 2) - Math.max(0, Math.round((p.idade - p.picoIdade - 2) * 0.6));
    const jogosObservados=participacaoRapida?.jogosPorClube.get(p.clubeNome);
    const minutosObservados=participacaoRapida?.atletas.get(p.id);
    const contextoDesenvolvimento=desenvolvimentoHistoria&&mercadoTreinadorV2?{ano,seed:desenvolvimentoHistoria.seed,...usoDesenvolvimentoHistoria(j,desenvolvimentoHistoria.participacao?.get(p.clubeNome)),utilizacoesMensais:utilizacoesMensaisF2(j,desenvolvimentoHistoria.participacao?.get(p.clubeNome)),estrutura:mundo.academiasV2?.[p.clubeNome]?.estrutura??estruturaBaseV2({...clube,forcaInstitucional:forcasInstitucionais?.get(clube.nome)}).estrutura,treino:p.clubeNome===clubeControlado?treinoClube:0,focoIndividual:p.clubeNome===clubeControlado?desenvolvimentoHistoria.focosIndividuais?.get(String(j.mundoId??j.id)):null,variacao}:null;
    p.ovr=contextoDesenvolvimento?reconciliarOvrAnualF2(p,baseF2,creditoF2,contextoDesenvolvimento):mercadoTreinadorV2?evoluirAtletaV2(p,{variacao,utilizacao:jogosObservados?Math.min(1,(minutosObservados?.minutos??0)/(90*jogosObservados)):Math.min(1,jogos/40),estrutura:mundo.academiasV2?.[p.clubeNome]?.estrutura??estruturaBaseV2({...clube,forcaInstitucional:forcasInstitucionais?.get(clube.nome)}).estrutura,treino:p.clubeNome===clubeControlado?treinoClube:0}):clampR(p.ovr+ajustarEvolucaoObservada(p,variacao,minutosObservados,jogosObservados),40,99);
    if(contextoDesenvolvimento){const atributos=evoluirAtributosHistoria(baseF2,p,contextoDesenvolvimento);if(atributos)p.atributosHistoria=atributos;}
    if(!mercadoTreinadorV2&&p.clubeNome===clubeControlado&&treinoClube&&p.idade<30)p.ovr=Math.min(99,Math.max(p.ovr,Math.min(p.potencial??99,p.ovr+Math.max(0,Math.min(1,treinoClube)))));
    // O retrato sazonal é registrado antes de eventuais transferências ou
    // aposentadoria, preservando o clube no qual os números foram obtidos.
    p.historicoTemporadas = registrarHistoricoTemporada(p, {
      temporada: (mundo.temporada || 0) + 1, ano,
      clube: clubeTemporada, liga: ligaTemporada, idadeInicial, ovrInicial,
    });
    // aposentadoria
    if (contextoDesenvolvimento?aposentarAtletaHistoria(p,contextoDesenvolvimento):(p.idade >= 34 && (p.idade >= 41 || rng() < Math.min(0.8, 0.04 + (p.idade - 34) ** 2 * 0.018)))) {
      if(mercadoTreinadorV2)for(const [nome,valor] of parcelasSalariaisHistoria(p,p.salario??salarioMensalEuro(p)))if(projetos?.[nome])projetos[nome].folha=Math.max(0,projetos[nome].folha-valor);
      p.aposentado = true;
      if(contextoDesenvolvimento)p.aposentadoriaHistoria={ano,clube:clubeTemporada};
      ajustarPosicao(p.clubeNome,p,-1);
      const projeto=projetos?.[p.clubeNome];
      if(projeto){
        if(!mercadoTreinadorV2)projeto.folha=Math.max(0,projeto.folha-(p.salario??salarioMensalEuro(p)));
        projeto.setores[setorJogador(p)]--;
        ocupacao.set(p.clubeNome,Math.max(0,(ocupacao.get(p.clubeNome)||0)-1));
      }
      return p;
    }
    if(contextoDesenvolvimento&&p.clubeNome===clubeControlado){const novaPosicao=desenvolvimentoHistoria.posicoesAprendidas?.get(String(j.mundoId??j.id));if(novaPosicao){const aprendido=aplicarPosicaoAprendidaF5(j,novaPosicao);if(aprendido!==j)p.posicoesSecundarias=aprendido.posicoesSecundarias;}}
    // Fim do empréstimo: o atleta volta ao clube dono depois da temporada cedida.
    if(p.emprestimo){
      if((p.emprestimo.ateTemporada??0)<=temporadaNova){
        const dono=clubesPorNome.get(p.emprestimo.dono);if(mercadoTreinadorV2&&dono){const opcao=opcaoAposRetornoHistoria(p,temporadaNova);if(opcao)p.opcaoCompraHistoria=opcao;p.contrato=contratoAposEmprestimoHistoria(p);if(p.emprestimo.historiaV1===true){const total=p.salario??salarioMensalEuro(p);for(const [nome,valor] of parcelasSalariaisHistoria(p,total))if(projetos?.[nome])projetos[nome].folha=Math.max(0,projetos[nome].folha-valor);if(projetos?.[p.clubeNome])projetos[p.clubeNome].folha+=total;}}delete p.emprestimo;
        if(dono)mover(p,dono,{tipo:'retornoEmprestimo',valor:0,manterContrato:true});
      }
      return p;
    }
    if(Number.isInteger(p.contrato)){
      const plano=planoRenovacoes.get(String(p.id));
      const projetoPrev=projetos?.[p.clubeNome];
      if(plano?.tipo==='antecipada'&&p.contrato===2&&p.clubeNome!==clubeControlado&&projetoPrev){
        const r=renovacaoAntecipadaHistoria(p,{folha:projetoPrev.folha+comissaoFutura(p.clubeNome),teto:projetoPrev.teto});
        if(r){p.salario=r.salario;p.contrato=r.contrato;projetoPrev.renovacoes++;p.movimentos=[...(p.movimentos||[]),{ano,temporada:temporadaNova,tipo:'renovacao',de:p.clubeNome,para:p.clubeNome,antecipada:true,contrato:r.contrato,salario:r.salario}].slice(-30);return p;}
      }
      p.contrato=Math.max(0,p.contrato-1);
      if(!p.contrato){
        if(p.clubeNome===clubeControlado){ajustarPosicao(p.clubeNome,p,-1);if(mercadoTreinadorV2)ocupacao.set(p.clubeNome,Math.max(0,(ocupacao.get(p.clubeNome)||0)-1));p.movimentos=[...(p.movimentos||[]),{ano,tipo:'fim-contrato',de:p.clubeNome,para:null,valor:0}];p.clubeNome=null;return p;}
        const projeto=projetos?.[p.clubeNome];
        if(projeto){
          const atual=p.salario??salarioMensalEuro(p);
          const titular=!!jogosObservados&&(minutosObservados?.minutos??0)>=36*jogosObservados||plano?.titular===true;
          const necessario=mercadoTreinadorV2&&(!podeSair(p)||plano?.tipo==='prioritaria');
          const renovacao=mercadoTreinadorV2?propostaRenovacaoIAV2(p,{folha:projeto.folha+(desenvolvimentoHistoria?comissaoFutura(p.clubeNome):0),teto:projeto.teto,necessario,titular,forca:clube.forca}):null;
          const proposta=renovacao?.salario??Math.max(atual,salarioMensalEuro(p));
          if(renovacao?renovacao.aceita:((titular||p.idade<=23||p.ovr>=clube.forca)&&projeto.folha-atual+proposta<=projeto.teto)){
            projeto.folha+=proposta-atual;projeto.renovacoes++;
            p.salario=proposta;p.contrato=duracaoContratoIA(p.idade,p.posicao);
            p.movimentos=[...(p.movimentos||[]),{ano,temporada:temporadaNova,tipo:'renovacao',de:p.clubeNome,para:p.clubeNome,...(plano?.tipo==='prioritaria'?{preventiva:true,contrato:p.contrato,salario:p.salario}:{})}].slice(-30);
            if(plano?.tipo==='prioritaria')return p;
          }else{
            const origem=p.clubeNome;
            ajustarPosicao(origem,p,-1);
            projeto.folha=Math.max(0,projeto.folha-atual);projeto.setores[setorJogador(p)]--;
            ocupacao.set(origem,Math.max(0,(ocupacao.get(origem)||0)-1));
            p.movimentos=[...(p.movimentos||[]),{ano,temporada:temporadaNova,tipo:'fim-contrato',de:origem,para:null,valor:0}].slice(-30);
            p.clubeNome=null;p.salario=0;
            return p;
          }
        }else{
          // Parte dos atletas em fim de contrato assina com outro clube sem custos.
          if(p.idade<33&&sorteioTransferencia(ano,p.id,'fim-contrato')<0.15){
            const destinos=destinosTransferenciaIA(p,clubesMercado,ocupacao,perfis,{clubeControlado,toleranciaOvr:6,limiteElenco:28});
            const d=escolherEstavel(destinos,ano,p.id,'livre');
            if(d){mover(p,d,{tipo:'livre',valor:0});return p;}
          }
          p.contrato=duracaoContratoIA(p.idade,p.posicao);
        }
      }
    }
    if(p.clubeNome===clubeControlado||(!desenvolvimentoHistoria&&!podeSair(p)))return p;
    // História: não provocar nova insuficiência numérica por venda ou cessão voluntária.
    // Aposentadoria, fim de contrato e retorno obrigatório já foram tratados acima.
    if(desenvolvimentoHistoria&&mercadoTreinadorV2&&!podeVenderAutomaticamenteF8(p.clubeNome,ocupacao,clubeControlado))return p;
    // transferência: quem cresceu muito acima do clube tende a sair — traço de personalidade ajusta a chance e o destino
    const traco = TRACOS_MUNDO.find((t) => t.id === p.traco);
    const multTransf = (traco?.chanceTransferenciaMult ?? 1) * fatorMobilidadeVeteranoIA(p.idade,p.posicao)*(desenvolvimentoHistoria&&!podeSair(p)?.25:1);
    const forcaOrigem = ancoraMercadoHistoria ? (forcaMercadoDe(p.clubeNome) ?? clube.forca) : clube.forca;
    const gap = p.ovr - forcaOrigem;
    // nostálgico: depois dos 27, pode voltar pro clube que o revelou, mesmo sem gap de força
    if (traco?.voltaParaClubeOrigem && p.idade >= 27 && p.clubeNome !== p.clubeOrigem && rng() < 0.08) {
      const origem = clubes.find((x) => x.nome === p.clubeOrigem);
      if (origem && origem.nome !== clubeControlado) {
        const valor=valorTransferenciaMundo(p,origem,ano);
        if(podePagar(origem,valor)&&cabeNaFolha(p,origem)&&atendeProjeto(p,origem)){ mover(p,origem,{valor}); return p; }
      }
    }
    // Compras exigem caixa: o valor parte do valor de mercado no clube de origem.
    const comValor=lista=>lista.map(d=>({d,valor:valorTransferenciaMundo(p,d,ano)})).filter(x=>podePagar(x.d,x.valor)&&cabeNaFolha(p,x.d)&&atendeProjeto(p,x.d));
    if (gap > 5 && rng() < 0.35 * multTransf) {
      // Antes dos 29, o atleta valorizado não troca uma liga forte por outra bem mais fraca.
      let destinos = comValor(destinosTransferenciaIA(p,clubesMercado,ocupacao,perfis,{clubeControlado,toleranciaOvr:6,forcaMinima:forcaOrigem+1,apenasPrimeiraDivisao:true}).filter(d=>p.idade>=29||fatorLiga(d.liga)>=fatorLiga(clube.liga)*0.8));
      if (traco?.prefereMesmoPais) { const mesmaLiga = destinos.filter((x) => x.d.liga === p.liga); if (mesmaLiga.length) destinos = mesmaLiga; }
      if (destinos.length) {
        const x = traco?.prefereClubeMaior ? destinos.reduce((a, b) => (b.d.forca > a.d.forca ? b : a)) : pick(destinos);
        mover(p,x.d,{valor:x.valor});
      }
    } else if (gap < -10 && rng() < 0.3 * multTransf) {
      const destinos = comValor(destinosTransferenciaIA(p,clubesMercado,ocupacao,perfis,{clubeControlado,toleranciaOvr:7}));
      if (destinos.length) { const x = pick(destinos); mover(p,x.d,{valor:x.valor}); }
    }
    // Jovens sem espaço em clubes grandes saem emprestados por uma temporada.
    if((!desenvolvimentoHistoria||Number.isInteger(p.contrato)&&p.contrato>=2)&&p.clubeNome===clubeTemporada&&p.idade<=21&&clube.forca>=74&&p.ovr<=clube.forca-9&&sorteioTransferencia(ano,p.id,'emprestimo')<0.3){
      const destinos=destinosTransferenciaIA(p,clubesMercado,ocupacao,perfis,{clubeControlado,toleranciaOvr:5,limiteElenco:28}).filter(d=>d.forca<=clube.forca-4);
      const d=escolherEstavel(mercadoTreinadorV2?destinos.filter(d=>atendeProjeto(p,d)&&cabeNaFolha(p,d)):destinos,ano,p.id,'destino-emprestimo');
      if(d){if(desenvolvimentoHistoria)cederHistoria(p,d);else{const dono=p.clubeNome;mover(p,d,{tipo:'emprestimo',valor:0,manterContrato:true});p.emprestimo={dono,ateTemporada:temporadaNova+1};}}
    }
    return p;
  });
  // repõe os aposentados com jovens promessas, mantendo a população estável
  const aposentadosAgora = jogadores.filter((j) => j.aposentado).length - mundo.jogadores.filter((j) => j.aposentado).length;
  // A reposição por aposentadoria também respeita IDs de saves legados
  // armazenados como texto, inclusive os numéricos.
  const idsMundo = new Set(jogadores.map(j => String(j.id)));
  let proxId = jogadores.reduce((maior, j) => {
    const valor = Number(j.id);
    return Number.isSafeInteger(valor) && valor >= 0 ? Math.max(maior, valor) : maior;
  }, 0) + 1;
  const proximoIdAposentadoria = () => {
    while (idsMundo.has(String(proxId))) proxId++;
    const novo = proxId++;
    idsMundo.add(String(novo));
    return novo;
  };
  const idsAposentados=new Set(mundo.jogadores.filter(j=>j.aposentado).map(j=>j.id));
  const novasAposentadorias=jogadores.filter(j=>j.aposentado&&!idsAposentados.has(j.id));
  // No cadastro unificado, completarCarenciasMundo já promove jovens somente
  // onde houver déficit real. Não substituir aposentados de elencos superlotados.
  const reposicoesPorAposentadoria = mundo.cadastroElencos||mercadoTreinadorV2 ? 0 : Math.max(0, aposentadosAgora);
  for (let i = 0; i < reposicoesPorAposentadoria; i++) {
    const aposentado=novasAposentadorias[i];
    const clube = clubesPorNome.get(aposentado?.clubeNome)||pick(mundo.cadastroElencos?clubes.filter(cl=>cl.nome!==clubeControlado&&(ocupacao.get(cl.nome)||0)<24):clubes)||{nome:null,forca:60,liga:null};
    // As revelações usam a origem linguística da liga e permitem estrangeiros.
    const nac = nacionalidadeNovoAtletaLiga(clube.liga, rng);
    const teto = clampR(Math.round(clube.forca + rand(-4, 12)), 60, 96);
    const novoAtleta={
      id: proximoIdAposentadoria(), nome: nomeMundo(nac), nac, posicao: posicaoNova(aposentado?.posicao)||pick(POSICOES).id,
      idade: rand(16, 19), ovr: clampR(teto - rand(10, 20), 48, 74), potencial: teto, picoIdade: rand(26, 30),
      clubeNome: clube.nome, clubeOrigem: clube.nome, liga: clube.liga,
      traco: pick(TRACOS_MUNDO).id, estilo: pick(ESTILOS_JOGO_MUNDO).id,
      gols: 0, assist: 0, jogos: 0, nota: 0,
      carreira: { gols: 0, assist: 0, jogos: 0, titulos: 0, bolasDeOuro: 0, premios: 0, temporadas: 0 }, aposentado: false,
    };
    const alternativas=posicoesSecundariasNewgen(novoAtleta);
    if(alternativas.length)novoAtleta.posicoesSecundarias=alternativas;
    jogadores.push(novoAtleta);
  }
  if(mundo.cadastroElencos)for(const p of jogadores)if(!Number.isInteger(p.contrato)){p.contrato=p.clubeNome?duracaoContratoIA(p.idade,p.posicao):0;p.salario=salarioMensalEuro(p);p.valor=valorMercadoEuro(p);p.economia=VERSAO_ECONOMIA;}
  if(mercadoTreinadorV2&&projetos){
    // Atualizar folha e setores após aposentadorias e contratos, antes das compras direcionadas.
    for(const projeto of Object.values(projetos)){projeto.folha=0;for(const setor of Object.keys(projeto.setores))projeto.setores[setor]=0;}
    const folhasAtuais=folhasSalariaisHistoria(jogadores,p=>p.salario??salarioMensalEuro(p));
    for(const [nome,projeto] of Object.entries(projetos))projeto.folha=folhasAtuais.get(nome)||0;
    for(const p of jogadores){const projeto=projetos[p.clubeNome];if(!p.aposentado&&projeto)projeto.setores[setorJogador(p)]++;}
    planejarReforcosTreinadorIA({jogadores,clubes,caixa,projetos,clubeControlado,ano,temporada:temporadaNova,mover,historia:!!desenvolvimentoHistoria,ceder:desenvolvimentoHistoria?cederHistoria:null});
  }
  const ativosArquivados=jogadores.filter(j=>!j.aposentado||j.idade<=45);
  const baseV2=mercadoTreinadorV2?atualizarAcademiasV2({jogadores:ativosArquivados,clubes:clubes.map(c=>({...c,forcaInstitucional:forcasInstitucionais.get(c.nome)??c.forcaInstitucional??c.forca})),academias:mundo.academiasV2,ano:ano+1,historia:!!desenvolvimentoHistoria,promocaoAutomatica:!desenvolvimentoHistoria,promocaoMeritoIA:desenvolvimentoHistoria&&preparoFinanceiro?{clubeControlado,caixa,tetos:Object.fromEntries(Object.entries(preparoFinanceiro.balancos).map(([nome,b])=>[nome,b.tetoSalarial])),comissoes:Object.fromEntries(Object.entries(mundo.gestoesClubes||{}).map(([nome,g])=>[nome,(g.comissao||[]).filter(p=>p.ano===ano+1).reduce((n,p)=>n+(p.salario||0),0)]))}:null}):null;
  // Piloto F8: jovens da academia entram no profissional por cessão real,
  // após as promoções por mérito, sem duplicar IDs nem gerar novos atletas.
  if(desenvolvimentoHistoria&&baseV2&&preparoFinanceiro){
    const cessao=planejarCessoesAcademiaIAHistoria({jogadores:baseV2.jogadores,academias:baseV2.academias,clubes,ano,temporada:temporadaNova,clubeControlado,caixa,tetos:Object.fromEntries(Object.entries(preparoFinanceiro.balancos).map(([nome,b])=>[nome,b.tetoSalarial])),comissoes:Object.fromEntries(Object.entries(mundo.gestoesClubes||{}).map(([nome,g])=>[nome,(g.comissao||[]).filter(p=>p.ano===ano+1).reduce((n,p)=>n+(p.salario||0),0)]))});
    baseV2.jogadores=cessao.jogadores;baseV2.academias=cessao.academias;central.push(...cessao.negocios);
  }
  // Depois de mercado, promoções e cessões: a IA adapta quem já tem às posições curtas.
  if(desenvolvimentoHistoria&&baseV2)baseV2.jogadores=adaptarPosicoesIAHistoria({jogadores:baseV2.jogadores,clubes,clubeControlado});
  const jogadoresLimpos=baseV2?.jogadores||completarCarenciasMundo(ativosArquivados,clubes,rng);
  if(desenvolvimentoHistoria&&baseV2&&preparoFinanceiro){
    const obras=investirAcademiasIAHistoria({clubes,academias:baseV2.academias,caixa,balancos:preparoFinanceiro.balancos,folhas:folhasSalariaisHistoria(jogadoresLimpos,p=>p.salario??salarioMensalEuro(p)),ano:ano+1,clubeControlado,seed:desenvolvimentoHistoria.seed});
    baseV2.academias=obras.academias;
    for(const [nome,custo] of Object.entries(obras.investimentos)){caixa[nome]-=custo;preparoFinanceiro.balancos[nome].investimentoAcademiaIA=custo;}
  }
  // Hall da fama: registra quem ficou no topo do ranking mundial nessa
  // temporada — histórico existia declarado, mas nunca era preenchido.
  const candidatos = jogadoresLimpos.filter((j) => !j.aposentado && j.jogos > 0);
  let historicoBolaDeOuro = mundo.historicoBolaDeOuro || [];
  if (registrarPremio && candidatos.length) {
    const vencedor = candidatos.reduce((a, b) => (scoreJogadorMundo(b) > scoreJogadorMundo(a) ? b : a));
    historicoBolaDeOuro = [...historicoBolaDeOuro, { temporada: (mundo.temporada || 0) + 1, id: vencedor.id, nome: vencedor.nome, clube: vencedor.clubeTemporada ?? vencedor.clubeNome, ovr: vencedor.ovr, gols: vencedor.gols, assist: vencedor.assist }].slice(-30);
    vencedor.carreira.bolasDeOuro = (vencedor.carreira.bolasDeOuro || 0) + 1;
    vencedor.premiacoesIndividuais = registrarPremioIndividual(vencedor, {
      temporada: (mundo.temporada || 0) + 1, ano,
      tipo: 'bola-de-ouro',
      clube: vencedor.clubeTemporada ?? vencedor.clubeNome,
    });
  }
  return { ...mundo,...(Number.isFinite(ano)?{anoCalendario:ano+1}:{}), jogadores: jogadoresLimpos, temporada: temporadaNova, historicoBolaDeOuro, transferencias: podarCentral(central,temporadaNova), caixaClubes: caixa, ...(baseV2?{academiasV2:baseV2.academias}:{}), ...(preparoFinanceiro?finalizarFinancasClubesV2(mundo,preparoFinanceiro,jogadoresLimpos):{}), ...(projetos?{projetosClubes:finalizarProjetosClubes(projetos,caixa,ano,jogadoresLimpos)}:{}) };
}

/** Peso da conquista esportiva (não soma todos os títulos como iguais). */
export const PESOS_TITULOS_BOLA_DE_OURO = Object.freeze({
  copaMundo:3, continentalSelecao:2, continental:2, mundial:1.5,
  liga:1, copa:0.8, estadual:0.2, segunda:0.1,
});
export function pesoTitulosBolaDeOuro(titulos = []) {
  if (!Array.isArray(titulos)) return 0;
  return titulos.reduce((total, t) => {
    const tipo = typeof t === 'string' ? t : Array.isArray(t) ? t[2] : t?.tipo;
    if (!tipo || ['bolaOuro', 'botaOuro', 'premio'].includes(tipo)) return total;
    return total + (PESOS_TITULOS_BOLA_DE_OURO[tipo] ?? 1);
  }, 0);
}

/** Mesma régua para o usuário, rivais e todos os jogadores do mundo. */
export function scoreBolaDeOuro({ ovr = 0, gols = 0, assist = 0, nota = 7, ligaMult = 1, titulos = 0,
  posicao = null, jogos = 0, defesas = 0, cleanSheets = 0 } = {}) {
  const n = (v, padrao = 0) => Number.isFinite(Number(v)) ? Number(v) : padrao;
  const avaliacao = n(nota, 7), partidas = Math.max(0, n(jogos));
  const liga = Math.max(0.1, n(ligaMult, 1));
  // O goleiro pode disputar o prêmio por defesas e jogos sem sofrer gols.
  const contribuicaoGoleiro = posicao === 'GOL'
    ? Math.min(32, Math.max(0, n(defesas)) * 0.085 + Math.max(0, n(cleanSheets)) * 1.3)
    : 0;
  // Defensores não precisam fazer 30 gols para serem considerados.
  const contribuicaoDefensiva = ['ZAG', 'LD', 'LE', 'VOL', 'ALE', 'ALD'].includes(posicao)
    ? Math.max(0, avaliacao - 6.7) * Math.min(partidas, 48) * 0.45
    : 0;
  const contribuicaoMeia = ['MC', 'MEI'].includes(posicao)
    ? Math.max(0, avaliacao - 7) * Math.min(partidas, 48) * 0.2
    : 0;
  return n(ovr) * liga + (n(gols) + n(assist)) * liga * 0.6
    + (avaliacao - 7) * 10 + n(titulos) * 9
    + (contribuicaoGoleiro + contribuicaoDefensiva + contribuicaoMeia) * liga;
}

export function scoreJogadorMundo(j, temporada = j.temporadaEstatisticas ?? j.historicoTemporadas?.at(-1)?.[0]) {
  const liga = LIGAS[j.ligaTemporada || j.liga] || { mult: 0.8 };
  const conquistas = (j.titulosConquistados || [])
    .filter(t => Array.isArray(t) && t[0] === temporada)
    .map(t => ({ tipo: t[2] }));
  return scoreBolaDeOuro({
    ovr:j.ovr, gols:j.gols, assist:j.assist, nota:j.nota,
    ligaMult:liga.mult, posicao:j.posicao, jogos:j.jogos,
    defesas:j.defesas, cleanSheets:j.cleanSheets,
    titulos:pesoTitulosBolaDeOuro(conquistas),
  });
}

export function rankingBolaDeOuro(mundo, meuCard, meuNome, titulosMeus) {
  if (!mundo) return [];
  const lista = mundo.jogadores.filter(j => j.jogos >= 10 &&
    (!j.aposentado || j.temporadaEstatisticas === mundo.temporada)).map(j => ({
    id:j.id, nome:j.nome, clube:j.clubeTemporada || j.clubeNome, posicao:j.posicao,
    ovr:j.ovr, gols:j.gols, assist:j.assist, nota:j.nota,
    score:scoreJogadorMundo(j, mundo.temporada), voce:false,
  }));
  if (meuCard && (meuCard.jogos == null || meuCard.jogos >= 10)) lista.push({
    nome:meuNome, clube:meuCard.clube, posicao:meuCard.posicao, ovr:meuCard.ovr,
    gols:meuCard.gols, assist:meuCard.assist, nota:meuCard.nota,
    score:scoreBolaDeOuro({
      ovr:meuCard.ovr, gols:meuCard.gols, assist:meuCard.assist, nota:meuCard.nota,
      ligaMult:meuCard.ligaMult, titulos:titulosMeus || 0,
      posicao:meuCard.posicao, jogos:meuCard.jogos,
      defesas:meuCard.defesas, cleanSheets:meuCard.cleanSheets,
    }), voce:true,
  });
  return lista.sort((a, b) => b.score - a.score).map((x, i) => ({ ...x, pos:i + 1 }));
}

export function artilhariaLiga(mundo, ligaId, meuCard, meuNome) {
  if (!mundo) return [];
  const nomeLiga=LIGAS[ligaId]?.nome;
  const lista=mundo.jogadores.flatMap(j=>{
    const atual=j.temporadaEstatisticas?j.temporadaEstatisticas===mundo.temporada:!j.aposentado;
    if(!atual)return [];
    const linha=j.porCompeticao?.find(t=>t.nome===nomeLiga);
    if(j.porCompeticao&&!linha)return [];
    if(!linha&&(j.ligaTemporada||j.liga)!==ligaId)return [];
    const gols=linha?.gols??j.gols,assist=linha?.assist??j.assist;
    return gols>0?[{nome:j.nome,clube:j.clubeTemporada||j.clubeNome,gols,assist,voce:false}]:[];
  });
  const usuario=meuCard?.porCompeticao?.find(t=>t.nome===nomeLiga)||meuCard;
  if(usuario?.gols>0)lista.push({nome:meuNome,clube:meuCard.clube,gols:usuario.gols,assist:usuario.assist,voce:true});
  return lista.sort((a, b) => b.gols - a.gols || b.assist - a.assist).map((x, i) => ({ ...x, pos: i + 1 }));
}

export function rankingPorPosicao(mundo, posicao, meuOvr, meuNome, meuClube) {
  if (!mundo) return [];
  const lista = mundo.jogadores.filter((j) => !j.aposentado && j.posicao === posicao)
    .map((j) => ({ nome: j.nome, clube: j.clubeNome, ovr: j.ovr, idade: j.idade, voce: false }));
  if (meuOvr) lista.push({ nome: meuNome, clube: meuClube, ovr: meuOvr, voce: true });
  return lista.sort((a, b) => b.ovr - a.ovr).map((x, i) => ({ ...x, pos: i + 1 }));
}

export function escolherRivalDoMundo(mundo, meuOvr, idAtual) {
  if (!mundo) return null;
  const cands = mundo.jogadores.filter((j) => !j.aposentado && j.id !== idAtual && Math.abs(j.ovr - meuOvr) <= 7 && j.idade <= 32);
  if (!cands.length) return null;
  return pick(cands);
}

export function avaliarPremios(card, posicao, copaTitulo, nomeJogador, nomeRival, postoBolaDeOuro) {
  const premios = [];
  const valor = (card.gols + card.assist) * card.ligaMult;
  const grandeTitulo = card.campeaoLiga || card.continental?.titulo || copaTitulo;
  const score = card.ovr * card.ligaMult + valor * 0.6 + (grandeTitulo ? 9 : 0) + (card.nota - 7) * 10;
  const rival = nomeRival || pick(RIVAIS_PREMIO);

  if (card.nota >= 7.2) {
    const venceu = card.nota >= 7.6 && Math.random() < 0.6;
    premios.push({ nome: `Melhor jogador d${card.ligaNome === "Premier League" ? "a" : "o"} ${card.ligaNome}`, vencedor: venceu ? nomeJogador : pick(RIVAIS_PREMIO), doJogador: venceu });
  }
  if (card.nota >= 7.4 && Math.random() < 0.5) {
    const venceu = Math.random() < 0.5;
    premios.push({ nome: `Melhor ${POSICOES_COM_LEGADO.find((p) => p.id === posicao).label} do ano`, vencedor: venceu ? nomeJogador : rival, doJogador: venceu });
  }
  if (posicao === "GOL" && card.nota >= 7.4 && grandeTitulo && card.ligaMult >= 0.85 && Math.random() < 0.5) premios.push({ nome: "Luva de Ouro", vencedor: nomeJogador, doJogador: true });
  if (card.gols * card.ligaMult >= 26 && Math.random() < 0.7) premios.push({ nome: "Chuteira de Ouro", vencedor: nomeJogador, doJogador: true });
  // Com o mundo vivo, a Bola de Ouro é decidida pela COLOCAÇÃO REAL no ranking, não por sorteio
  if (postoBolaDeOuro != null) {
    if (postoBolaDeOuro === 1) {
      premios.push({ nome: "BOLA DE OURO", vencedor: nomeJogador, doJogador: true, bolaDeOuro: true, rivalConcorrente: rival, posicaoRanking: 1 });
      premios.push({ nome: "The Best FIFA", vencedor: Math.random() < 0.75 ? nomeJogador : rival, doJogador: Math.random() < 0.75 });
    } else if (postoBolaDeOuro <= 3) {
      premios.push({ nome: `Bola de Prata (${postoBolaDeOuro}º do mundo)`, vencedor: nomeJogador, doJogador: true, posicaoRanking: postoBolaDeOuro });
      premios.push({ nome: "BOLA DE OURO", vencedor: rival, doJogador: false, rivalConcorrente: rival });
    } else if (postoBolaDeOuro <= 10) {
      premios.push({ nome: `Top 10 da Bola de Ouro (${postoBolaDeOuro}º)`, vencedor: nomeJogador, doJogador: true, posicaoRanking: postoBolaDeOuro });
    }
  } else if (score >= 112 && card.ligaMult >= 0.88) {
    const venceu = Math.random() < 0.5;
    premios.push({ nome: "BOLA DE OURO", vencedor: venceu ? nomeJogador : rival, doJogador: venceu, bolaDeOuro: venceu, rivalConcorrente: rival });
    const venceuBest = venceu ? Math.random() < 0.7 : Math.random() < 0.3;
    premios.push({ nome: "The Best FIFA", vencedor: venceuBest ? nomeJogador : pick(RIVAIS_PREMIO), doJogador: venceuBest });
  } else if (score >= 102 && card.ligaMult >= 0.82) {
    premios.push({ nome: "Bola de Prata (Top 3 mundial)", vencedor: nomeJogador, doJogador: true });
  }
  if (card.nota >= 7.5 && Math.random() < 0.5) premios.push({ nome: "Seleção do Ano (FIFA FIFPro)", vencedor: nomeJogador, doJogador: true });
  return premios;
}

export function veredito(c, temporadas) {
  const s = {
    titulos: c.titulos, bolasDeOuro: c.bolasDeOuro, copas: c.copasDoMundo, premios: c.premiosIndividuais, pico: c.picoOvr,
    pontosCopa: c.pontosCopa || 0,
    melhorTemporada: Math.max(0, ...temporadas.map((t) => t.gols)),
    jogouElite: temporadas.some((t) => t.ligaMult >= 0.95),
  };
  let n = 1;
  if (s.melhorTemporada >= 15 || s.titulos >= 1) n = 2;
  if (s.titulos >= 3 && s.pico >= 82) n = 3;
  if (s.titulos >= 5 && s.pico >= 85 && s.jogouElite) n = 4;
  if (s.titulos >= 7 && s.pico >= 87 && (s.premios >= 2 || s.pontosCopa >= 2)) n = 5;
  if (s.titulos >= 9 && s.pico >= 89 && (s.premios >= 4 || s.pontosCopa >= 3)) n = 6;
  if (s.bolasDeOuro >= 1 && s.titulos >= 10 && s.pontosCopa >= 1) n = 7;
  if (s.bolasDeOuro >= 2 && s.titulos >= 12 && s.pontosCopa >= 2) n = 8;
  if (s.bolasDeOuro >= 3 && s.titulos >= 14 && (s.copas >= 1 || s.pontosCopa >= 5)) n = 9;
  if (s.bolasDeOuro >= 5 && s.titulos >= 16 && (s.copas >= 1 || s.pontosCopa >= 8)) n = 10;
  if (s.bolasDeOuro >= 7 && s.titulos >= 20 && (s.copas >= 2 || s.pontosCopa >= 13)) n = 11;
  return NIVEIS.find((x) => x.n === n);
}

export function logHist(c, txt) { c.historico = [...(c.historico || []), { idade: c.idade, txt }]; }

export function rodarEventoClube(c) {
  if (Math.random() >= 0.3) return null;
  const ev = pick(EVENTOS_CLUBE);
  const clubeKey = c.clube.nome;
  c.investimentosClube = { ...(c.investimentosClube || {}), [clubeKey]: clampR(((c.investimentosClube || {})[clubeKey] || 0) + ev.delta, -15, 20) };
  logHist(c, `📰 ${ev.txt} (${ev.delta > 0 ? "+" : ""}${ev.delta} de força pro ${c.clube.nome}).`);
  return ev;
}

export function categorizarEvento(txt) {
  const t = txt.toLowerCase();
  if (/x .+: (vitória|derrota) por/.test(t)) return "confrontos";
  if (t.includes("campeão") || t.includes("campeã") || t.includes("bola de ouro") || t.includes("3º lugar na copa") || t.includes("4º lugar na copa")) return "titulos";
  if (t.includes("🩹") || t.includes("🤕") || t.includes("💪") || t.includes("🩺") || t.includes("lesão") || t.includes("lesao")) return "lesoes";
  if (t.includes("transferido") || t.includes("emprestado") || t.includes("passou a vestir a camisa") || t.includes("compra definitiva") || t.includes("pediu para sair") || t.includes("assinou contrato") || t.includes("contrato com o") || t.includes("negociação de contrato")) return "transferencias";
  if (t.includes("📱") || t.includes("🔥 provocou") || t.includes("🕊️ elogiou") || t.includes("seguir") || t.includes("coletiva de imprensa")) return "social";
  if (t.includes("📰") || t.includes("investiu no clube") || t.includes("retirou investimento") || t.includes("reunião com a diretoria") || t.includes("trabalho com a base") || t.includes("capitania") || t.includes("meta individual") || t.includes("comprou:") || t.includes("contratou:") || t.includes("vendeu:") || t.includes("equipou") || t.includes("novo item desbloqueado")) return "clube";
  return "outros";
}

export function imagemPost(txt) {
  const t = txt.toLowerCase();
  if (t.includes("bola de ouro")) return { emoji: "🏆", bg: "linear-gradient(135deg,#D8B44A,#8a6d1a)" };
  if (t.includes("campeão") || t.includes("campeã")) return { emoji: "🏆", bg: "linear-gradient(135deg,#12A876,#0a5c40)" };
  if (t.includes("transferido") || t.includes("emprestado") || t.includes("compra definitiva")) return { emoji: "✈️", bg: "linear-gradient(135deg,#3b82f6,#1e3a8a)" };
  if (t.includes("assinou contrato") || t.includes("negociação de contrato") || t.includes("contrato com o")) return { emoji: "✍️", bg: "linear-gradient(135deg,#8b5cf6,#4c1d95)" };
  if (t.includes("lesão") || t.includes("lesao") || t.includes("🩹") || t.includes("🤕")) return { emoji: "🩹", bg: "linear-gradient(135deg,#ef4444,#7f1d1d)" };
  if (t.includes("patrocínio") || t.includes("patrocinio")) return { emoji: "💰", bg: "linear-gradient(135deg,#f59e0b,#78350f)" };
  if (t.includes("capitania") || t.includes("braçadeira")) return { emoji: "🎖️", bg: "linear-gradient(135deg,#D8B44A,#78350f)" };
  if (t.includes("investiu no clube") || t.includes("estrutura") || t.includes("centro de treinamento")) return { emoji: "🏟️", bg: "linear-gradient(135deg,#0ea5e9,#0c4a6e)" };
  if (t.includes("caridade") || t.includes("abrigo") || t.includes("hospital") || t.includes("fundação") || t.includes("social")) return { emoji: "❤️", bg: "linear-gradient(135deg,#ec4899,#831843)" };
  if (t.includes("noitada") || t.includes("night")) return { emoji: "🎉", bg: "linear-gradient(135deg,#a855f7,#581c87)" };
  if (t.includes("família") || t.includes("familia") || t.includes("folga")) return { emoji: "👨‍👩‍👧", bg: "linear-gradient(135deg,#22c55e,#14532d)" };
  if (t.includes("gols") || t.includes("hat-trick") || t.includes("marcou")) return { emoji: "⚽", bg: "linear-gradient(135deg,#10b981,#064e3b)" };
  if (t.includes("desbloqueado") || t.includes("chuteira") || t.includes("luvas")) return { emoji: "✨", bg: "linear-gradient(135deg,#f472b6,#831843)" };
  if (t.includes("escândalo") || t.includes("escandalo")) return { emoji: "🔥", bg: "linear-gradient(135deg,#dc2626,#450a0a)" };
  if (t.includes("provocou") || t.includes("elogiou") || t.includes("rival")) return { emoji: "🎙️", bg: "linear-gradient(135deg,#f97316,#7c2d12)" };
  if (t.includes("base do clube")) return { emoji: "🌱", bg: "linear-gradient(135deg,#84cc16,#365314)" };
  if (t.includes("diretoria") || t.includes("reunião")) return { emoji: "🏛️", bg: "linear-gradient(135deg,#64748b,#1e293b)" };
  return { emoji: "📸", bg: "linear-gradient(135deg,#3f3f46,#18181b)" };
}

export function tierDoTeste(totalAcertos) {
  if (totalAcertos >= 10) return { min: 74, max: 86, label: "Times fortes de olho em você" };
  if (totalAcertos >= 7) return { min: 65, max: 78, label: "Bons times" };
  if (totalAcertos >= 4) return { min: 57, max: 68, label: "Times medianos" };
  return { min: 52, max: 60, label: "Só times da Série B te dão uma chance" };
}

export function patrocinadoresDisponiveis(c) {
  const o = c.ostentacao ?? 0;
  const calor = c.calorMidia ?? 20;
  return OFERTAS_PATROCINIO.filter((p) => {
    if (p.minOstentacao != null && o < p.minOstentacao) return false;
    if (p.maxOstentacao != null && o > p.maxOstentacao) return false;
    if (p.maxCalorMidia != null && calor > p.maxCalorMidia) return false;
    return true;
  });
}

export function seguidoresBase(ovr) {
  if (ovr < 65) return 10000 + ((ovr - 45) / 20) * 30000;
  if (ovr < 70) return 50000 + ((ovr - 65) / 5) * 50000;
  if (ovr < 75) return 100000 + ((ovr - 70) / 5) * 400000;
  if (ovr < 80) return 500000 + ((ovr - 75) / 5) * 300000;
  if (ovr < 85) return 800000 + ((ovr - 80) / 5) * 4200000;
  return Math.min(500000000, 5000000 + (ovr - 85) * 35000000);
}

export function nacDe(id) { return NACIONALIDADES.find((n) => n.id === id); }

export function ligasOrdenadas() { return Object.entries(LIGAS).filter(([k]) => k !== "arabia" && k !== "mls"); }

export function temporadaLabel(idade, anoInicio) { const t = idade - 16; return `${anoInicio + t}/${anoInicio + t + 1}`; }

export function tierInfo(ovr) {
  if (ovr >= 93) return { cor: "#D8B44A", label: "Lendária" };
  if (ovr >= 85) return { cor: "#12A876", label: "Joia rara" };
  if (ovr >= 75) return { cor: "#3b82f6", label: "Lapidada" };
  return { cor: "#6B5B3F", label: "Pedra bruta" };
}

export function ovrHexGradiente(ovr) {
  if (ovr >= 93) return "linear-gradient(160deg,#FFE9A8,#D8B44A 55%,#8a6a1f)";
  if (ovr >= 85) return "linear-gradient(160deg,#7CFFC4,#12A876 55%,#0a5c40)";
  if (ovr >= 75) return "linear-gradient(160deg,#7ec8ff,#3b82f6 55%,#1e3a8a)";
  return "linear-gradient(160deg,#8a7860,#6B5B3F 55%,#3d3222)";
}

export function estimarRodadasLiga(ligaId) {
  let n = CLUBES.filter((x) => x.liga === ligaId).length;
  if (n % 2 !== 0) n += 1;
  return 2 * (n - 1);
}

export function penAlvoBola(resultado) {
  if (!resultado) return { x: PEN_SPOT.x, y: 196, scale: 2.75 };
  const x = PEN_ZONE_X[resultado.zona];
  if (resultado.gol) return { x, y: PEN_GOAL.y + PEN_GOAL.h * 0.6, scale: 0.95 };
  if (resultado.tipo === "Defesa") return { x, y: PEN_GOAL.y + PEN_GOAL.h * 0.85, scale: 1.05 };
  if (resultado.tipo === "Trave") return { x, y: PEN_GOAL.y - 4, scale: 0.95 };
  const foraX = x + (x < PEN_GOAL.x + PEN_GOAL.w / 2 ? -34 : 34);
  return { x: foraX, y: -46, scale: 0.32 };
}

export function faltaAlvoBola(resultado) {
  if (!resultado) return { x: FALTA_SPOT.x, y: FALTA_SPOT.y, scale: 1.5 };
  const x = FALTA_ZONE_X[resultado.zona];
  if (resultado.gol) {
    const y = resultado.zona === "porCima" ? FALTA_GOAL.y + FALTA_GOAL.h * 0.2 : FALTA_GOAL.y + FALTA_GOAL.h * 0.62;
    return { x, y, scale: 0.55 };
  }
  if (resultado.tipo === "Barreira") return { x: FALTA_BONECO_POS.x, y: FALTA_BONECO_POS.y - 10, scale: 0.62 };
  if (resultado.tipo === "Defesa") return { x, y: FALTA_GOAL.y + FALTA_GOAL.h * 0.8, scale: 0.6 };
  if (resultado.tipo === "Trave") return { x, y: FALTA_GOAL.y - 2, scale: 0.55 };
  const foraX = x + (x < FALTA_GOAL.x + FALTA_GOAL.w / 2 ? -20 : 20);
  return { x: foraX, y: FALTA_GOAL.y - 22, scale: 0.4 };
}

export function calcularSucessoFalta(atributoFinalizacao, atributoDrible) {
  const chuteBase = (atributoFinalizacao ?? 50) * 0.65 + (atributoDrible ?? 50) * 0.35;
  return Math.random() < clamp(chuteBase / 145 + 0.18, 0.15, 0.72);
}

export function tipoResultadoFalta(gol, zona) {
  if (gol) return "Gol";
  const r = Math.random();
  if (zona === "porCima") return r < 0.35 ? "Barreira" : r < 0.65 ? "Defesa" : r < 0.85 ? "Trave" : "Pra fora";
  return r < 0.45 ? "Defesa" : r < 0.7 ? "Trave" : "Pra fora";
}

export function gerarCenaPasse() {
  const nCompanheiros = rand(2, 4);
  const nAdversarios = rand(2, 4);
  // Corredores distintos e duas linhas de profundidade: ninguém nasce
  // sobre outro atleta, e a leitura visual coincide com o cálculo do passe.
  const companheiros = Array.from({ length: nCompanheiros }, (_, i) => ({
    id: `c${i}`, x: 34 + (i + .5) * (PASSE_W - 68) / nCompanheiros, y: 48 + Math.random() * 48,
  }));
  const adversarios = Array.from({ length: nAdversarios }, (_, i) => ({
    id: `a${i}`, x: 40 + i * (PASSE_W - 80) / (nAdversarios - 1), y: 136 + Math.random() * 16,
  }));
  return { companheiros, adversarios };
}

export function distanciaPontoSegmento(px, py, qx, qy, rx, ry) {
  const dx = qx - px, dy = qy - py;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((rx - px) * dx + (ry - py) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return { d: Math.hypot(rx - (px + t * dx), ry - (py + t * dy)), t, cx: px + t * dx, cy: py + t * dy };
}

export function calcularSucessoPasse(atributoPasse, origem, alvo, adversarios) {
  const infos = adversarios.map((a) => ({ ...distanciaPontoSegmento(origem.x, origem.y, alvo.x, alvo.y, a.x, a.y), adv: a }));
  const maisPerto = infos.reduce((m, i) => (i.d < m.d ? i : m), infos[0]);
  const risco = clamp(1 - maisPerto.d / 40, 0, 0.55);
  const base = clamp((atributoPasse ?? 50) / 130 + 0.35, 0.35, 0.92);
  const chance = clamp(base - risco, 0.12, 0.95);
  return { gol: Math.random() < chance, ponto: maisPerto, adversarioCulpado: maisPerto.adv };
}

export function labelAtributoGoleiro(label, posicao) {
  if (posicao !== "GOL") return label;
  const mapa = { FIN: "REF", DRI: "ELA", DEF: "POS" };
  return mapa[label] || label;
}

export function diasNoMes(ano, mes) { return new Date(ano, mes + 1, 0).getDate(); }

export function primeiroDiaSemanaMes(ano, mes) { return new Date(ano, mes, 1).getDay(); }

export function janelasEuropaPais(ligaId) {
  const c = COMPS_PAIS[ligaId] || COMPS_PAIS.inglaterra;
  const mls = ligaId === "mls"; // MLS roda no ano civil (fev–dez), diferente da Europa
  if (mls) return [
    { comp: "Pré-temporada", icone: "🤝", cor: "#6b7280", inicioMes: 0, inicioDia: 10, fimMes: 1, fimDia: 20 },
    { comp: c.liga, icone: "⚽", cor: "#12A876", inicioMes: 1, inicioDia: 21, fimMes: 11, fimDia: 8, ligaPrincipal: true },
    { comp: c.copa, icone: "🏆", cor: "#D8B44A", inicioMes: 4, inicioDia: 1, fimMes: 8, fimDia: 30 },
    { comp: c.continental, icone: "🌎", cor: "#f59e0b", inicioMes: 1, inicioDia: 25, fimMes: 4, fimDia: 31 },
    { comp: "Mundial de Clubes", icone: "🌐", cor: "#ec4899", inicioMes: 5, inicioDia: 14, fimMes: 6, fimDia: 13, seElegivel: true },
  ];
  return [
    { comp: "Amistosos de pré-temporada", icone: "🤝", cor: "#6b7280", inicioMes: 6, inicioDia: 12, fimMes: 7, fimDia: 14 },
    { comp: c.superCopa, icone: "🛡️", cor: "#a855f7", inicioMes: 7, inicioDia: 10, fimMes: 7, fimDia: 16 },
    { comp: c.liga, icone: "⚽", cor: "#12A876", inicioMes: 7, inicioDia: 17, fimMes: 4, fimDia: 24, ligaPrincipal: true },
    { comp: c.copa, icone: "🏆", cor: "#D8B44A", inicioMes: 7, inicioDia: 29, fimMes: 4, fimDia: 16 },
    { comp: c.continental, icone: "🌍", cor: "#f59e0b", inicioMes: 8, inicioDia: 16, fimMes: 4, fimDia: 30 },
    { comp: "Mundial de Clubes", icone: "🌐", cor: "#ec4899", inicioMes: 5, inicioDia: 14, fimMes: 6, fimDia: 13, seElegivel: true },
  ];
}

export function janelasPorLiga(ligaId) { return (ligaId === "brasileirao" || ligaId === "serieB") ? JANELAS_BRASIL : janelasEuropaPais(ligaId); }

/* Datas da seleção — as janelas mudam conforme o ano do ciclo (Copa, continental, eliminatórias).
   Aparecem no calendário junto com os compromissos de clube. */
export function janelasSelecao(c) {
  if (!c) return [];
  const comp = competicaoSelecaoDoAno(c.anosDesdeCopa ?? 0, c.nacionalidade);
  const convocado = (c.selecaoMinhaPos ?? 99) <= 6;
  const base = { comp: comp.nome, icone: comp.icone, cor: comp.cor, selecao: true, seConvocado: true };
  if (comp.id === "copa") return [{ ...base, inicioMes: 5, inicioDia: 11, fimMes: 6, fimDia: 13 }];
  if (comp.id === "continental") return [{ ...base, inicioMes: 5, inicioDia: 14, fimMes: 6, fimDia: 14 }];
  if (comp.id === "eliminatorias") return [
    { ...base, inicioMes: 2, inicioDia: 20, fimMes: 2, fimDia: 28 },
    { ...base, inicioMes: 5, inicioDia: 5, fimMes: 5, fimDia: 15 },
    { ...base, inicioMes: 8, inicioDia: 4, fimMes: 8, fimDia: 12 },
    { ...base, inicioMes: 10, inicioDia: 10, fimMes: 10, fimDia: 20 },
  ];
  return [
    { ...base, inicioMes: 2, inicioDia: 22, fimMes: 2, fimDia: 27 },
    { ...base, inicioMes: 8, inicioDia: 5, fimMes: 8, fimDia: 10 },
  ];
}

export function diaNaJanela(mes, dia, j) {
  const inicio = j.inicioMes * 100 + j.inicioDia, fim = j.fimMes * 100 + j.fimDia, alvo = mes * 100 + dia;
  if (inicio <= fim) return alvo >= inicio && alvo <= fim;
  return alvo >= inicio || alvo <= fim;
}

export function distribuirRodadasNaJanela(n, j, ano) {
  const diaDoAno = (mes, dia) => { let acc = 0; for (let m = 0; m < mes; m++) acc += diasNoMes(ano, m); return acc + dia; };
  let inicioAbs = diaDoAno(j.inicioMes, j.inicioDia);
  let fimAbs = diaDoAno(j.fimMes, j.fimDia);
  if (fimAbs < inicioAbs) fimAbs += 365;
  const total = fimAbs - inicioAbs;
  const datas = [];
  for (let i = 0; i < n; i++) {
    const off = n > 1 ? Math.round((i * total) / (n - 1)) : 0;
    let abs = (inicioAbs + off) % 365;
    let mes = 0, dia = abs;
    while (dia >= diasNoMes(ano, mes)) { dia -= diasNoMes(ano, mes); mes++; if (mes > 11) { mes = 0; } }
    datas.push({ mes, dia: dia + 1 });
  }
  return datas;
}

