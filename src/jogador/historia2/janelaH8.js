// H8 — janela de transferências do meio da temporada (motor História 2.0).
// Somente regras puras: elegibilidade, datas e modo da mudança. A execução
// (propostas, contrato e troca de clube no calendário) fica em rapido.js.

// Datas no relógio do calendário (meses decimais do ano da edição):
// ligas europeias abrem a janela de inverno em janeiro; as demais, em julho.
export const DATA_JANELA_H8 = Object.freeze({europa: 1, outras: 7});
const FIM_LIGA = Object.freeze({europa: 5.8, outras: 12.05});
// Mudança imediata só quando o clube de destino ainda tem um trecho real da liga.
const MESES_MINIMOS_RESTANTES = 1.5;

export function janelaH8Ativa(c) {
  const h = c?.historia2;
  return h?.versao === 1 && h.ativo === true && h.motorLiga === 1 && h.motorEstatisticas === 1 &&
    h.motorMercado === 1 && !c.tecnico && !c.aposentado && !c.emprestimo && Number.isInteger(c.ano);
}

export function dataJanelaH8(europa) {
  return europa ? DATA_JANELA_H8.europa : DATA_JANELA_H8.outras;
}

export function eventoJanelaH8(europa) {
  return {id: 'janela-h8', tipo: 'janelaH8', data: dataJanelaH8(europa), titulo: 'Janela de transferências do meio da temporada'};
}

/**
 * 'imediata': o atleta se apresenta e termina a temporada no clube novo.
 * 'fim-temporada': o acordo fica assinado e a mudança acontece no fechamento
 * (ex.: do Brasil para a Europa em julho, quando a edição europeia já acabou).
 */
export function modoTransferenciaH8({dataJanela, destinoEuropa, destinoNoCalendario = true}) {
  if (!Number.isFinite(dataJanela) || !destinoNoCalendario) return 'fim-temporada';
  const fim = destinoEuropa ? FIM_LIGA.europa : FIM_LIGA.outras;
  return fim - dataJanela >= MESES_MINIMOS_RESTANTES ? 'imediata' : 'fim-temporada';
}

// Pré-contrato: no último ano de contrato o atleta pode assinar de graça com
// outro clube, com mudança no fechamento da temporada.
export function preContratoH8(c) {
  const r = c?.contrato?.restantes;
  return Number.isInteger(r) && r <= 1;
}

// Negociação: uma única rodada por proposta, com desfecho determinístico.
export function chanceNegociacaoH8({forcaDestino, forcaAtual, ovr}) {
  const interesse = Number.isFinite(ovr) && Number.isFinite(forcaDestino) ? ovr - forcaDestino : 0;
  const subida = Number.isFinite(forcaDestino) && Number.isFinite(forcaAtual) ? forcaDestino - forcaAtual : 0;
  return Math.max(20, Math.min(80, Math.round(50 + interesse * 3 - Math.max(0, subida) * 1.5)));
}
