import {normalizarPosicao} from '../simulacao/profundidadeElenco.js';
// Política da IA, não restrição ao treinador humano. Não impede retorno obrigatório,
// aposentadoria ou vencimento; protege somente decisões voluntárias do mercado.
export const MINIMO_VENDA_AUTOMATICA_F8=11;
export function podeVenderAutomaticamenteF8(clube,ocupacao,clubeControlado=null){
 if(!clube)return true;
 if(clube===clubeControlado)return false;
 const n=ocupacao?.get(clube);
 return Number.isInteger(n)&&n>MINIMO_VENDA_AUTOMATICA_F8;
}

// Piloto de cobertura essencial: não é a meta de 22 nem garantia de XI apto.
// Apenas saídas voluntárias da IA, por posição principal registrada.
export function podeCederCoberturaEssencialF8(p,contagem){
 if(!p?.clubeNome)return true;
 const pos=normalizarPosicao(p.posicao);
 if(!pos)return true; // dado desconhecido não vira uma posição inventada
 const n=contagem?.[pos];
 return Number.isInteger(n)&&n>(pos==='ZAG'?2:1);
}
