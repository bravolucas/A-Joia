// H11 — identificação do atleta com cada clube (motor História 2.0).
// Derivada do histórico já gravado: temporadas, jogos, gols, títulos, capitania e torcida.
// Nada novo no save; a consequência entra na janela H8 (sair ou ficar).

const NIVEIS = Object.freeze([
  {id: 'lenda', rotulo: 'Lenda', minimo: 80},
  {id: 'idolo', rotulo: 'Ídolo', minimo: 55},
  {id: 'querido', rotulo: 'Querido', minimo: 30},
  {id: 'visitante', rotulo: 'De passagem', minimo: 0},
]);
const num = v => (Number.isFinite(v) ? v : 0);

export function nivelIdentificacaoH11(pontos) {
  return NIVEIS.find(n => pontos >= n.minimo);
}

/** Pontos de identificação (0–100) e nível por clube; o atual vem primeiro. */
export function identificacaoClubesH11(c) {
  if (!c) return [];
  const porClube = new Map();
  const dados = nome => {
    if (!porClube.has(nome)) porClube.set(nome, {clube: nome, temporadas: 0, jogos: 0, gols: 0, titulos: 0});
    return porClube.get(nome);
  };
  for (const t of c.temporadas || []) {
    if (!t?.clube) continue;
    const d = dados(t.clube);
    d.temporadas += 1; d.jogos += num(t.jogos); d.gols += num(t.gols);
    d.titulos += (t.titulos || []).filter(x => !['bolaOuro', 'botaOuro'].includes(x?.tipo)).length;
  }
  const atual = c.emprestimo?.destino || c.clubeNome;
  if (atual) dados(atual);
  const capitao = c.jornada?.capitao?.clube || null;
  return [...porClube.values()].map(d => {
    const torcida = Number.isFinite(c.torcida?.[d.clube]) ? c.torcida[d.clube] : 30;
    const pontos = Math.round(Math.min(100,
      Math.min(30, d.temporadas * 6) + Math.min(15, d.jogos / 12) + Math.min(15, d.gols / 6) +
      Math.min(20, d.titulos * 5) + (capitao === d.clube ? 10 : 0) + Math.max(0, torcida - 40) / 3));
    const nivel = nivelIdentificacaoH11(pontos);
    return {...d, torcida: Math.round(torcida), capitao: capitao === d.clube, pontos, nivel: nivel.id, rotulo: nivel.rotulo, atual: d.clube === atual};
  }).sort((a, b) => Number(b.atual) - Number(a.atual) || b.pontos - a.pontos);
}

/** Efeito na torcida do clube atual ao decidir a janela: sair custa, recusar por amor rende. */
export function efeitoJanelaIdentificacaoH11(c, acao) {
  const atual = identificacaoClubesH11(c).find(x => x.atual);
  if (!atual || !['idolo', 'lenda'].includes(atual.nivel)) return null;
  if (acao === 'recusar') return {clube: atual.clube, torcida: atual.nivel === 'lenda' ? 4 : 3, texto: `Recusou propostas para seguir no ${atual.clube}: a torcida não esquece.`};
  if (acao === 'sair') return {clube: atual.clube, torcida: atual.nivel === 'lenda' ? -12 : -8, texto: `A saída no meio da temporada magoou a torcida do ${atual.clube}.`};
  return null;
}
