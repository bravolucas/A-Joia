/**
 * Formato dos mata-matas por competição (jogo único ou ida e volta), seguindo os
 * regulamentos atuais. `tamanho` é o número de clubes ainda vivos na fase
 * (2 = final, 4 = semifinal, 8 = quartas...).
 *
 * - Libertadores, Sul-Americana, Champions, Europa League, Conference, Concacaf e
 *   Champions Asiática: ida e volta em todas as fases eliminatórias; final em jogo único.
 * - Fases preliminares continentais (pré-Libertadores, playoffs): ida e volta.
 * - Copa do Brasil desde 2026: quinta fase (32) até semifinal em ida e volta; final única.
 * - Coppa Italia: semifinal em ida e volta.
 * - Champions Asiática Elite: quartas em diante em jogo único.
 * - Sem ano: preserva o comportamento de saves legados.
 * - Copa do Rei: semifinal em dois jogos; demais fases em jogo único.
 * - Estaduais: final em dois jogos.
 * - Copas nacionais europeias, Mundial de Clubes e torneios de seleções: jogo único.
 */
const CONTINENTAIS = /libertadores|sul-americana|sudamericana|champions league|liga dos campe|europa league|conference|concacaf|champions asi/i;

export function idaEVolta({ nome = '', tipo = '', tamanho = 0, preliminar = false, ano } = {}) {
  if (tipo === 'mundial' || tipo === 'copaMundo' || tipo === 'continentalSelecao' || /mundial|intercontinental/i.test(nome)) return false;
  if (ano >= 2026 && /champions asi|afc champions/i.test(nome)) return !preliminar && tamanho > 8;
  if (ano >= 2026 && /coppa italia|copa da it[aá]lia/i.test(nome)) return tamanho === 4;
  if (CONTINENTAIS.test(nome)) return preliminar || tamanho > 2;
  if (/copa do brasil/i.test(nome)) return tamanho > (ano>=2026?2:0) && tamanho <= 32;
  if (/copa del rey|copa do rei/i.test(nome)) return tamanho === 4;
  if (tipo === 'estadual') return tamanho === 2;
  return false;
}

/** Formato equivalente para a simulação automática antiga (flags por competição inteira). */
export function formatoEliminatoriaAntigo(nome = '', tipo = '') {
  if (CONTINENTAIS.test(nome)) return { mataMataIdaVolta: true, finalIdaVolta: false };
  if (/copa do brasil/i.test(nome)) return { mataMataIdaVolta: true, finalIdaVolta: true };
  return {};
}
