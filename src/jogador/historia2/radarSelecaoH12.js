// H12 — radar do técnico da seleção (motor História 2.0). Só orientação: não muda a
// convocação. Usa o corte do caminho da seleção, os rivais de posição do último elenco
// e a forma recente na liga (fichas H6). Nada novo no save.
const num = v => (Number.isFinite(v) ? v : null);

function formaRecente(card) {
  const fichas = (card?.livroH6?.partidas || []).filter(p => p?.competicao === 'liga' && p.ficha?.jogou && num(p.ficha.nota) !== null).slice(-10);
  if (fichas.length < 4) return null;
  return Math.round(fichas.reduce((s, p) => s + p.ficha.nota, 0) / fichas.length * 10) / 10;
}

export function radarSelecaoH12({ovr, corte, elegivel = true, idade = null, rivais = [], card = null} = {}) {
  if (!Number.isFinite(ovr) || !Number.isFinite(corte)) return null;
  if (!elegivel) return {situacao: 'inelegivel', fala: idade !== null && idade < 18 ? 'A seleção principal chama a partir dos 18 anos.' : 'No momento você não está elegível para a seleção.', faltam: null, posicaoFila: null, forma: formaRecente(card)};
  const forma = formaRecente(card);
  const acima = rivais.filter(r => Number.isFinite(r.ovr) && r.ovr > ovr).length;
  const posicaoFila = acima + 1;
  const margem = ovr - corte;
  const embalo = forma !== null && forma >= 7.3, baixa = forma !== null && forma <= 6.0;
  let situacao, fala;
  if (margem >= 3 && posicaoFila <= 1) { situacao = 'titular'; fala = 'É peça do time titular. A vaga só escapa com lesão ou queda forte de rendimento.'; }
  else if (margem >= 0 && posicaoFila <= 3) { situacao = 'convocavel'; fala = `Está na lista. Hoje é a ${posicaoFila}ª opção da posição${embalo ? ', e a boa fase ajuda a subir' : ''}.`; }
  else if (margem >= -3) { situacao = 'observado'; fala = `A comissão observa. Faltam cerca de ${Math.max(1, Math.ceil(-margem + (posicaoFila > 3 ? 1 : 0)))} pontos de nível para entrar na lista${baixa ? '; a fase ruim no clube não ajuda' : ''}.`; }
  else { situacao = 'distante'; fala = `Ainda longe: o corte está em ${Math.round(corte)} e o seu nível é ${Math.round(ovr)}.`; }
  return {situacao, fala, faltam: margem >= 0 ? 0 : Math.ceil(-margem), posicaoFila, forma, rivaisAcima: rivais.filter(r => Number.isFinite(r.ovr) && r.ovr > ovr).slice(0, 3).map(r => r.nome)};
}

/** Legado internacional somado das campanhas já registradas. */
export function legadoInternacionalH12(campanhas = []) {
  const conv = campanhas.filter(x => x.convocado);
  return {convocacoes: conv.length, jogos: conv.reduce((s, x) => s + (x.jogos || 0), 0), gols: conv.reduce((s, x) => s + (x.gols || 0), 0),
    copas: conv.filter(x => x.tipo === 'copaMundo').length, continentais: conv.filter(x => x.tipo === 'continentalSelecao').length};
}
