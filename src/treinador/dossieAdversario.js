// Dossiê do próximo adversário de liga (Treinador). Só lê o que o calendário já tem:
// força dos dois clubes, tabela (posição, pontos, gols) e confrontos anteriores na temporada.
// A sugestão usa as mesmas três instruções do jogo (manter, atacar, proteger).
const num = v => (Number.isFinite(v) ? v : null);
const media = (gols, jogos) => (jogos > 0 && Number.isFinite(gols) ? Math.round(gols / jogos * 100) / 100 : null);

export function dossieAdversarioTecnico({clube, forca, adversario, tabela = [], recentes = []} = {}) {
  if (!adversario?.nome || adversario.folga) return null;
  const linha = tabela.find(x => x.nome === adversario.nome || x.clube === adversario.nome) || null;
  const minha = tabela.find(x => x.meuClube) || null;
  const jogos = num(linha?.jogos) ?? 0;
  const ataque = media(linha?.golsPro, jogos), defesa = media(linha?.golsContra, jogos);
  const diferenca = Number.isFinite(forca) && Number.isFinite(adversario.forca) ? Math.round(forca - adversario.forca) : null;
  const equilibrio = diferenca === null ? 'desconhecido' : diferenca >= 4 ? 'favoravel' : diferenca <= -4 ? 'desfavoravel' : 'equilibrado';
  const leituras = [];
  if (defesa !== null && jogos >= 3 && defesa >= 1.6) leituras.push(`A defesa deles sofre ${defesa.toFixed(1)} gols por jogo.`);
  if (ataque !== null && jogos >= 3 && ataque >= 1.7) leituras.push(`O ataque deles marca ${ataque.toFixed(1)} por jogo: cuidado com a transição.`);
  if (linha?.posicao && minha?.posicao) leituras.push(`Eles estão em ${linha.posicao}º, você em ${minha.posicao}º.`);
  if (!adversario.casa) leituras.push('Jogo fora de casa.');
  let sugestao = 'manter', motivo = 'Jogo equilibrado: mantenha o plano.';
  if ((equilibrio === 'favoravel' && adversario.casa !== false) || (defesa !== null && jogos >= 3 && defesa >= 1.6 && equilibrio !== 'desfavoravel')) { sugestao = 'atacar'; motivo = equilibrio === 'favoravel' ? 'Seu time é mais forte: dá para pressionar.' : 'A defesa deles é frágil: vale ir para cima.'; }
  else if (equilibrio === 'desfavoravel' || (ataque !== null && jogos >= 3 && ataque >= 1.7 && !adversario.casa)) { sugestao = 'proteger'; motivo = equilibrio === 'desfavoravel' ? 'Eles são mais fortes: feche os espaços e explore os contra-ataques.' : 'O ataque deles é perigoso e o jogo é fora: segure o resultado.'; }
  const confrontos = recentes.filter(r => (r.casa === adversario.nome || r.fora === adversario.nome) && Number.isInteger(r.golsCasa) && Number.isInteger(r.golsFora))
    .map(r => ({rodada: r.rodada, placar: r.casa === clube ? `${r.golsCasa}-${r.golsFora}` : `${r.golsFora}-${r.golsCasa}`, mando: r.casa === clube ? 'casa' : 'fora'}));
  return {adversario: adversario.nome, casa: adversario.casa !== false, forca: num(adversario.forca), minhaForca: num(forca), diferenca, equilibrio,
    tabela: linha ? {posicao: num(linha.posicao), pontos: num(linha.pontos), jogos, golsPorJogo: ataque, sofridosPorJogo: defesa} : null,
    leituras, sugestao, motivo, confrontos};
}
