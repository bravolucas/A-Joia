// H15 — reconhecimento na aposentadoria (motor História 2.0): homenagens dos clubes,
// conforme a identificação H11, e Halls da Fama pelo legado já calculado.
// Derivado do atleta aposentado; nada novo no save.
import {identificacaoClubesH11} from './identificacaoH11.js';

const num = v => (Number.isFinite(v) ? v : 0);

export function reconhecimentoH15(c) {
  if (!c?.aposentado) return null;
  const numero = Number.isInteger(c.numero) ? c.numero : null;
  // Ídolo e Lenda sempre; dos clubes onde foi "Querido", só os três de maior identificação.
  const clubes = identificacaoClubesH11(c).filter(x => x.nivel !== 'visitante').sort((a, b) => b.pontos - a.pontos);
  const queridos = clubes.filter(x => x.nivel === 'querido').slice(0, 3);
  const homenagens = clubes.filter(x => x.nivel !== 'querido' || queridos.includes(x)).map(x => ({
    clube: x.clube, nivel: x.nivel, rotulo: x.rotulo,
    homenagem: x.nivel === 'lenda'
      ? `O ${x.clube} marca um jogo de despedida${numero ? ` e aposenta a camisa ${numero}` : ''}.`
      : x.nivel === 'idolo' ? `O ${x.clube} faz um jogo de despedida com a torcida.` : `O ${x.clube} presta uma homenagem antes de um jogo.`,
  }));
  const pontos = num(c.legado?.pontos);
  const bolas = (c.temporadas || []).filter(t => t?.bola?.pos === 1).length;
  const podios = (c.temporadas || []).filter(t => Number.isInteger(t?.bola?.pos) && t.bola.pos <= 3).length;
  const halls = [];
  for (const h of homenagens.filter(x => x.nivel === 'lenda')) halls.push({id: `clube:${h.clube}`, nome: `Hall da Fama do ${h.clube}`});
  if (pontos >= 400 || podios >= 1) halls.push({id: 'nacional', nome: 'Hall da Fama do futebol do seu país'});
  if (pontos >= 640 || bolas >= 1) halls.push({id: 'mundial', nome: 'Hall da Fama do futebol mundial'});
  return {homenagens, halls, criterios: {pontos, bolas, podios}};
}
