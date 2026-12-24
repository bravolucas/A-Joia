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

/**
 * Raio-X: projeção de pontos e posição ao fim da liga. Para cada rodada restante,
 * pontos esperados pela diferença de força e mando (modelo simples e explícito).
 * Os rivais seguem o ritmo atual puxado pela metade para a média de uma liga (1,37 ponto por jogo):
 * um começo muito bom ou muito ruim não se mantém inteiro até o fim.
 */
const MEDIA_PONTOS_JOGO = 1.37;
export function pontosEsperadosJogo(diferenca, casa) {
  const d = diferenca + (casa ? 3 : -3);
  const vitoria = Math.max(0.08, Math.min(0.85, 0.42 + d * 0.022));
  const empate = Math.max(0.12, 0.28 - Math.abs(d) * 0.006);
  return Math.round((vitoria * 3 + empate) * 100) / 100;
}
export function projecaoTemporadaTecnico({forca, agenda = [], tabela = [], total = null} = {}) {
  const minha = tabela.find(x => x.meuClube);
  if (!minha || !Number.isFinite(forca)) return null;
  const restantes = agenda.filter(x => x.tipo === 'liga' && !x.adversario?.folga && Number.isFinite(x.adversario?.forca));
  const extra = restantes.reduce((s, x) => s + pontosEsperadosJogo(forca - x.adversario.forca, x.adversario.casa), 0);
  const pontos = Math.round((minha.pontos || 0) + extra);
  const jogosFinais = (minha.jogos || 0) + restantes.length;
  const finais = tabela.map(x => x.meuClube ? {nome: x.nome, pontos} : {nome: x.nome, pontos: Math.round((x.pontos || 0) + (x.jogos ? (x.pontos / x.jogos + MEDIA_PONTOS_JOGO) / 2 : MEDIA_PONTOS_JOGO) * Math.max(0, jogosFinais - (x.jogos || 0)))});
  finais.sort((a, b) => b.pontos - a.pontos);
  const posicao = finais.findIndex(x => x.nome === minha.nome) + 1;
  return {pontos, posicao, jogosRestantes: restantes.length, totalClubes: tabela.length};
}
