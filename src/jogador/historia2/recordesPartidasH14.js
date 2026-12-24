// H14 — recordes por partida e comparativo por clube, tirados das fichas H6 gravadas.
// Só partidas de clube com ficha do próprio atleta; nada novo no save.
const num = v => (Number.isFinite(v) ? v : null);

function partidas(c) {
  const out = [];
  for (const t of c?.temporadas || []) {
    const l = t?.livroH6;
    if (!Array.isArray(l?.partidas) || (c.museuId && l.atletaId && l.atletaId !== c.museuId)) continue;
    for (const p of l.partidas) {
      if (!p?.ficha?.jogou) continue;
      // Clube da partida: o trecho anterior a uma troca no meio do ano é do clube de origem.
      const clube = p.trechoH8 === 0 ? (t.trechosH8?.[0]?.clube ?? l.clube) : (l.clube ?? t.clube);
      out.push({...p, ano: t.ano, clube, adversario: p.casa === clube ? p.fora : p.casa});
    }
  }
  return out.sort((a, b) => a.ano - b.ano || (num(a.data) ?? 0) - (num(b.data) ?? 0));
}

export function recordesPartidasH14(c) {
  const ps = partidas(c);
  if (!ps.length) return null;
  const desc = p => ({ano: p.ano, clube: p.clube, adversario: p.adversario, competicao: p.competicao, nota: num(p.ficha.nota), gols: p.ficha.gols || 0, assistencias: p.ficha.assistencias || 0});
  const comNota = ps.filter(p => num(p.ficha.nota) !== null);
  const melhor = comNota.length ? comNota.reduce((a, b) => (b.ficha.nota > a.ficha.nota ? b : a)) : null;
  const maisGols = ps.reduce((a, b) => ((b.ficha.gols || 0) > (a.ficha.gols || 0) ? b : a));
  let seq = 0, maior = 0, fim = null;
  for (const p of ps) { seq = (p.ficha.gols || 0) > 0 ? seq + 1 : 0; if (seq > maior) { maior = seq; fim = p; } }
  const porAdv = new Map();
  for (const p of ps) { const g = (porAdv.get(p.adversario) || 0) + (p.ficha.gols || 0); porAdv.set(p.adversario, g); }
  const fregues = [...porAdv].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
  const porClube = new Map();
  for (const p of ps) {
    const x = porClube.get(p.clube) || {clube: p.clube, jogos: 0, gols: 0, assistencias: 0, notas: []};
    x.jogos += 1; x.gols += p.ficha.gols || 0; x.assistencias += p.ficha.assistencias || 0;
    if (num(p.ficha.nota) !== null) x.notas.push(p.ficha.nota);
    porClube.set(p.clube, x);
  }
  const clubes = [...porClube.values()].map(x => ({clube: x.clube, jogos: x.jogos, gols: x.gols, assistencias: x.assistencias,
    golsPorJogo: Math.round(x.gols / x.jogos * 100) / 100, nota: x.notas.length ? Math.round(x.notas.reduce((a, b) => a + b, 0) / x.notas.length * 100) / 100 : null}))
    .sort((a, b) => b.jogos - a.jogos);
  return {
    partidas: ps.length,
    melhorAtuacao: melhor ? desc(melhor) : null,
    maisGolsNumJogo: (maisGols.ficha.gols || 0) > 0 ? desc(maisGols) : null,
    hatTricks: ps.filter(p => (p.ficha.gols || 0) >= 3).length,
    maiorSequenciaMarcando: maior > 0 ? {jogos: maior, ate: desc(fim)} : null,
    fregues: fregues && fregues[1] > 0 ? {adversario: fregues[0], gols: fregues[1]} : null,
    clubes,
  };
}
