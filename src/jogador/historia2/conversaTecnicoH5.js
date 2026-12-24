// H5 — conversa com o técnico e promessa de papel (motor História 2.0).
// Tudo derivado das fichas de liga já gravadas (H6) e do contrato: nada novo no save.
// O técnico explica a situação do atleta; a promessa de papel do contrato é conferida
// contra a titularidade real da temporada.

const SHARE_PAPEL = Object.freeze({reserva: 0.32, rotacao: 0.6, titular: 0.86, intocavel: 0.97});
const ROTULO_PAPEL = Object.freeze({reserva: 'Reserva', rotacao: 'Rotação', titular: 'Titular', intocavel: 'Intocável'});
const MINIMO_RODADAS = 6;
const num = v => (Number.isFinite(v) ? v : null);

function fichasDeLiga(card) {
  const l = card?.livroH6;
  if (!Array.isArray(l?.partidas)) return [];
  return l.partidas.filter(p => p?.competicao === 'liga' && p.ficha && p.trechoH8 !== 0);
}

/**
 * Papel prometido × papel real na temporada em curso. Só avalia depois de seis rodadas
 * com ficha no clube atual. Ausência por lesão não conta contra o técnico.
 */
export function avaliarPromessaH5(c, card) {
  const papel = c?.contrato?.clube === card?.clube ? c.contrato.papel : null;
  // "Reserva" é o papel padrão de quem ainda não conquistou espaço: não é promessa de minutos.
  const alvo = papel === 'reserva' ? null : SHARE_PAPEL[papel];
  if (!alvo) return null;
  const fichas = fichasDeLiga(card).filter(p => p.ficha.motivoAusencia !== 'lesao-h7');
  if (fichas.length < MINIMO_RODADAS) return {papel, rotulo: ROTULO_PAPEL[papel], alvo, rodadas: fichas.length, situacao: 'cedo'};
  const titular = fichas.filter(p => p.ficha.titular === true).length;
  const jogou = fichas.filter(p => p.ficha.jogou).length;
  // Titular vale 1. Entrar do banco vale meia participação para quem tem promessa de
  // rotação, e só um quarto para quem tem promessa de titular ou intocável.
  const pesoBanco = papel === 'rotacao' ? 0.5 : 0.25;
  const real = (titular + (jogou - titular) * pesoBanco) / fichas.length;
  const falta = alvo - real;
  const situacao = falta <= 0.08 ? 'cumprida' : falta <= 0.25 ? 'em-risco' : 'descumprida';
  return {papel, rotulo: ROTULO_PAPEL[papel], alvo, real: Math.round(real * 100) / 100, rodadas: fichas.length, titular, situacao};
}

/** Retorno do técnico sobre as últimas cinco rodadas de liga. */
export function conversaTecnicoH5(c, card, {treinador = null, concorrentes = []} = {}) {
  const ultimas = fichasDeLiga(card).slice(-5);
  if (ultimas.length < 3) return null;
  const nome = treinador?.nome || 'O técnico';
  const lesao = ultimas.at(-1).ficha.motivoAusencia === 'lesao-h7';
  const jogadas = ultimas.filter(p => p.ficha.jogou);
  const titular = ultimas.filter(p => p.ficha.titular === true).length;
  const notas = jogadas.map(p => num(p.ficha.nota)).filter(n => n !== null);
  const media = notas.length ? Math.round(notas.reduce((a, b) => a + b, 0) / notas.length * 10) / 10 : null;
  const gols = jogadas.reduce((s, p) => s + (p.ficha.gols || 0), 0);
  const rival = concorrentes.find(x => x.disponivel !== false && Number.isFinite(x.ovr)) || null;
  let situacao, fala;
  if (lesao) { situacao = 'lesao'; fala = 'Primeiro recuperar. Quando voltar, vai ganhando minutos aos poucos.'; }
  else if (titular >= 4 && (media === null || media >= 6.8)) { situacao = 'firme'; fala = `Está no time. Mantendo nota perto de ${Math.max(6.8, media ?? 6.8).toFixed(1)}, a vaga é sua.`; }
  else if (titular >= 4) { situacao = 'cobrado'; fala = `Está jogando, mas a média de ${media.toFixed(1)} preocupa. Preciso de mais nos próximos jogos${rival ? `, o ${rival.nome} está pronto` : ''}.`; }
  else if (titular >= 2) { situacao = 'disputa'; fala = `Você está na disputa. Rendendo nota acima de 7.0 quando entrar, ganha sequência${rival ? ` à frente do ${rival.nome}` : ''}.`; }
  else if (jogadas.length) { situacao = 'banco'; fala = `Hoje você começa no banco${rival ? `: o ${rival.nome} está à frente` : ''}. Os minutos que entrar vão decidir.`; }
  else { situacao = 'fora'; fala = `Você está fora dos meus planos neste momento${rival ? `; a vaga é do ${rival.nome}` : ''}. Treine forte ou converse com seu empresário.`; }
  return {tecnico: nome, situacao, fala, rodadas: ultimas.length, titular, media, gols};
}

/** Bônus na mesa da janela H8 quando a promessa foi descumprida (o clube sabe que o atleta quer sair). */
export function bonusJanelaPromessaH5(promessa) {
  return promessa?.situacao === 'descumprida' ? 10 : promessa?.situacao === 'em-risco' ? 4 : 0;
}
