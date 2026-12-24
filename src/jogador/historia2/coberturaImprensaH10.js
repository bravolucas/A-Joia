// H10 — cobertura da imprensa por partida (motor História 2.0).
// Veículos fictícios, cada um com um viés, comentam as partidas do atleta a partir
// das fichas H6 já gravadas. Nada é salvo: a cobertura e a relação de cada veículo
// são derivadas do histórico, então reabrir o save gera exatamente o mesmo texto.
// Não há citações nem pessoas reais.

export const VEICULOS_H10 = Object.freeze([
  {id: 'gazeta', nome: 'Gazeta do Gramado', vies: 'tecnico', descricao: 'Análise fria: olha a nota antes do placar.'},
  {id: 'radio', nome: 'Rádio Arquibancada', vies: 'torcedor', descricao: 'Fala a língua da torcida: gol vale mais que tudo.'},
  {id: 'portal', nome: 'Portal Apito Final', vies: 'sensacionalista', descricao: 'Vive de manchete: exagera na glória e na queda.'},
  {id: 'canal', nome: 'Canal Resenha FC', vies: 'critico', descricao: 'Desconfia de todo mundo: elogio é raro.'},
]);

const RELACAO_INICIAL = 50;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const num = v => (Number.isFinite(v) ? v : null);

function hash(texto) {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) { h ^= texto.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** Desempenho de uma partida, de -2 (péssima) a +2 (brilhante), só com o que a ficha registrou. */
export function desempenhoH10(ficha) {
  if (!ficha?.jogou) return null;
  const nota = num(ficha.nota), gols = num(ficha.gols) ?? 0, ass = num(ficha.assistencias) ?? 0;
  if (nota === null) return gols + ass > 0 ? 1 : 0;
  let d = nota >= 8.3 ? 2 : nota >= 7.3 ? 1 : nota <= 5.2 ? -2 : nota <= 6.1 ? -1 : 0;
  if (gols + ass >= 1 && d === 0) d = 1;
  if (gols >= 2 && d < 2) d += 1;
  return d;
}

/** Quanto a relação do veículo muda com uma partida, conforme o viés. */
export function efeitoRelacaoH10(vies, ficha) {
  const d = desempenhoH10(ficha);
  if (d === null) return 0;
  const gols = num(ficha.gols) ?? 0;
  if (vies === 'tecnico') return d * 1.5;
  if (vies === 'torcedor') return d + gols * 0.75;
  if (vies === 'sensacionalista') return d * 2.5;
  if (vies === 'critico') return d > 0 ? d * 0.5 : d * 1.5;
  return d;
}

// Cada jogo puxa a relação 3% de volta ao neutro: a fase recente pesa mais que a antiga.
function passoRelacaoH10(r, vies, ficha) {
  return clamp(RELACAO_INICIAL + (r - RELACAO_INICIAL) * 0.97 + efeitoRelacaoH10(vies, ficha), 0, 100);
}
export function rotuloRelacaoH10(r) {
  return r >= 80 ? 'Aliado' : r >= 62 ? 'Simpático' : r > 38 ? 'Neutro' : r > 20 ? 'Crítico' : 'Desafeto';
}

// Coletiva entre temporadas: o tom da resposta mexe na relação com cada veículo.
// Quem fez a pergunta sente 1,5×. Valores por tom e viés (técnico, torcedor, sensacionalista, crítico).
const EFEITO_COLETIVA_H10 = Object.freeze({
  calmo: {tecnico: 3, torcedor: 0, sensacionalista: -2, critico: 1},
  agressivo: {tecnico: -3, torcedor: 4, sensacionalista: 8, critico: -8},
  humilde: {tecnico: 4, torcedor: 2, sensacionalista: -2, critico: 3},
  cobrarReforcos: {tecnico: -2, torcedor: 5, sensacionalista: 3, critico: 2},
  defenderTecnico: {tecnico: 4, torcedor: -1, sensacionalista: -2, critico: -3},
  assumirCulpa: {tecnico: 2, torcedor: 2, sensacionalista: -4, critico: 6},
});
/** Veículo que faz a pergunta da coletiva do ano (determinístico). */
export function veiculoColetivaH10(codigo, ano) {
  return VEICULOS_H10[hash(`${codigo}|${ano}|coletiva`) % VEICULOS_H10.length];
}
/** Ajustes de relação de uma resposta de coletiva (um por veículo). */
export function ajustesColetivaH10(tom, veiculoId) {
  const ef = EFEITO_COLETIVA_H10[tom];
  if (!ef) return [];
  return VEICULOS_H10.map(v => ({veiculoId: v.id, delta: Math.round((ef[v.vies] ?? 0) * (v.id === veiculoId ? 1.5 : 1))})).filter(x => x.delta);
}
/** Registra no atleta (c.imprensaH10) os ajustes de uma coletiva; devolve o novo atleta. */
export function registrarColetivaH10(c, {ano, tom, veiculoId, origem = 'coletiva'}) {
  const ajustes = ajustesColetivaH10(tom, veiculoId).map(x => ({...x, ano, tom, ...(origem !== 'coletiva' ? {origem} : {})}));
  if (!ajustes.length) return c;
  const antes = c.imprensaH10?.versao === 1 ? c.imprensaH10.ajustes : [];
  return {...c, imprensaH10: {versao: 1, ajustes: [...antes.filter(x => !(x.ano === ano && (x.origem || 'coletiva') === origem)), ...ajustes]}};
}

function partidasDoAtleta(c, card) {
  const livros = [];
  for (const t of c?.temporadas || []) if (Array.isArray(t?.livroH6?.partidas)) livros.push(t.livroH6);
  if (Array.isArray(card?.livroH6?.partidas) && !livros.some(l => l.ano === card.livroH6.ano)) livros.push(card.livroH6);
  const atleta = c?.museuId;
  return livros.filter(l => !atleta || !l.atletaId || l.atletaId === atleta)
    .sort((a, b) => (a.ano ?? 0) - (b.ano ?? 0))
    .flatMap(l => l.partidas.filter(p => p?.ficha?.jogou).map(p => ({...p, ano: l.ano, clube: l.clube})));
}

/** Relação atual de cada veículo com o atleta, acumulada partida a partida. */
// Ajustes de coletiva valem depois das partidas do ano em que foram dados.
function aplicarAjustesAte(c, rel, ateAno, feitos) {
  for (const a of c?.imprensaH10?.versao === 1 ? c.imprensaH10.ajustes : []) {
    const k = `${a.ano}|${a.origem || 'coletiva'}|${a.veiculoId}`;
    if (a.ano < ateAno && !feitos.has(k) && a.veiculoId in rel) { feitos.add(k); rel[a.veiculoId] = clamp(rel[a.veiculoId] + a.delta, 0, 100); }
  }
}
export function relacoesImprensaH10(c, card) {
  const rel = Object.fromEntries(VEICULOS_H10.map(v => [v.id, RELACAO_INICIAL])), feitos = new Set();
  for (const p of partidasDoAtleta(c, card)) {
    aplicarAjustesAte(c, rel, p.ano, feitos);
    for (const v of VEICULOS_H10) rel[v.id] = passoRelacaoH10(rel[v.id], v.vies, p.ficha);
  }
  aplicarAjustesAte(c, rel, Infinity, feitos);
  return VEICULOS_H10.map(v => ({...v, relacao: Math.round(rel[v.id]), rotulo: rotuloRelacaoH10(rel[v.id])}));
}

const MODELOS = {
  2: ['{n} decide e {c} sai de campo em festa contra o {a}', 'Noite de gala: {n} comanda {c} diante do {a}', '{n} brilha e vira o assunto da rodada'],
  1: ['{n} vai bem e ajuda {c} contra o {a}', 'Boa atuação de {n} no duelo com o {a}', '{n} cumpre o papel e agrada contra o {a}'],
  0: ['{n} passa sem brilho no jogo contra o {a}', 'Atuação discreta de {n} diante do {a}', '{n} fica na média contra o {a}'],
  '-1': ['{n} decepciona contra o {a}', 'Jogo para esquecer de {n} diante do {a}', '{n} abaixo do esperado contra o {a}'],
  '-2': ['{n} tem noite ruim e vira alvo depois do jogo com o {a}', 'Pior atuação da temporada: {n} sofre contra o {a}', '{n} some em campo diante do {a}'],
};
const TOM_VIES = {
  tecnico: d => d,
  torcedor: d => d,
  sensacionalista: d => (d > 0 ? 2 : d < 0 ? -2 : 0),
  critico: d => (d >= 2 ? 1 : d > 0 ? 0 : d),
};

/**
 * Manchetes das partidas mais recentes (mais novas primeiro). Cada partida é comentada
 * por um veículo escolhido de forma determinística; o tom segue o viés dele.
 */
export function coberturaPartidasH10(c, card, {limite = 12} = {}) {
  const nome = (c?.apelido || c?.nome || 'O atleta').split(' ')[0];
  const rel = Object.fromEntries(VEICULOS_H10.map(v => [v.id, RELACAO_INICIAL])), feitos = new Set();
  const saida = [];
  for (const p of partidasDoAtleta(c, card)) {
    aplicarAjustesAte(c, rel, p.ano, feitos);
    const d = desempenhoH10(p.ficha);
    const v = VEICULOS_H10[hash(`${p.id}|veiculo`) % VEICULOS_H10.length];
    // A relação de antes do jogo dá o tom: quem é desafeto pesa a mão, quem é aliado alivia.
    const r = rel[v.id];
    let tom = TOM_VIES[v.vies](d);
    if (r <= 20 && tom > -2) tom -= 1;
    else if (r >= 80 && tom < 2) tom += 1;
    tom = clamp(tom, -2, 2);
    const adversario = p.casa === p.clube ? p.fora : p.casa;
    const modelos = MODELOS[tom];
    const titulo = modelos[hash(`${p.id}|${v.id}|texto`) % modelos.length]
      .replace('{n}', nome).replace('{c}', p.clube || 'o time').replace('{a}', adversario || 'adversário');
    const placar = p.casa === p.clube ? `${p.golsCasa}-${p.golsFora}` : `${p.golsFora}-${p.golsCasa}`;
    saida.push({id: `h10:${p.id}`, ano: p.ano, clube: p.clube, veiculo: v.nome, veiculoId: v.id, vies: v.vies,
      relacao: rotuloRelacaoH10(r), tom, titulo,
      detalhe: `${placar} contra o ${adversario}${num(p.ficha.nota) !== null ? ` · nota ${p.ficha.nota.toFixed(1)}` : ''}${p.ficha.gols ? ` · ${p.ficha.gols} gol(s)` : ''}`});
    for (const x of VEICULOS_H10) rel[x.id] = passoRelacaoH10(rel[x.id], x.vies, p.ficha);
  }
  return saida.reverse().slice(0, limite);
}
