// H9 — dilemas com consequência duradoura (motor História 2.0).
// O primeiro dilema nasce do campo: promessa de papel (H5) descumprida na temporada
// anterior. As escolhas ficam em c.dilemasH9 e pesam depois em sistemas existentes:
// confiança do clube (titularidade H5), imprensa (H10) e janela de transferências (H8).
import {avaliarPromessaH5} from './conversaTecnicoH5.js';

/** Promessa descumprida na última temporada, no clube atual, ainda sem dilema respondido. */
export function promessaQuebradaH9(c) {
  const t = c?.temporadas?.at(-1);
  if (!t || t.clube !== c.clubeNome || c.emprestimo) return null;
  if ((c.dilemasH9 || []).some(d => d.id === 'promessa' && d.ano === c.ano)) return null;
  const p = avaliarPromessaH5(c, t);
  return p?.situacao === 'descumprida' ? {...p, clube: t.clube, ano: t.ano} : null;
}

export const ESCOLHAS_PROMESSA_H9 = Object.freeze({
  conversar: {confianca: 12, moral: 2},
  imprensa: {confianca: -8, torcida: 3},
  sair: {confianca: -6, janela: 8},
});

export function registrarDilemaH9(c, escolha) {
  if (!ESCOLHAS_PROMESSA_H9[escolha]) return c;
  return {...c, dilemasH9: [...(c.dilemasH9 || []).filter(d => !(d.id === 'promessa' && d.ano === c.ano)), {versao: 1, id: 'promessa', ano: c.ano, clube: c.clubeNome, escolha}]};
}

/** Bônus na mesa da janela H8 no ano em que o atleta pediu para ser negociado. */
export function bonusJanelaDilemaH9(c, ano, clube) {
  return (c?.dilemasH9 || []).some(d => d.id === 'promessa' && d.escolha === 'sair' && d.ano === ano && d.clube === clube) ? ESCOLHAS_PROMESSA_H9.sair.janela : 0;
}
