import {TOTAL_MINIMO_ELENCO} from '../simulacao/profundidadeElenco.js';
// Política da IA, não restrição ao treinador humano. Não impede retorno obrigatório,
// aposentadoria ou vencimento; protege somente decisões voluntárias do mercado.
export const MINIMO_VENDA_AUTOMATICA_F8=11;
export function podeVenderAutomaticamenteF8(clube,ocupacao,clubeControlado=null){
 if(!clube)return true;
 if(clube===clubeControlado)return false;
 const n=ocupacao?.get(clube);
 return Number.isInteger(n)&&n>MINIMO_VENDA_AUTOMATICA_F8;
}
// Reforço de um clube da IA não pode esvaziar outro: quem está no tamanho mínimo do
// elenco não cede. É limite de quantidade, nunca de posição; não vale para o humano.
export const MINIMO_CESSAO_REFORCO_F8=TOTAL_MINIMO_ELENCO;
export function podeCederParaReforcoF8(clube,ocupacao,clubeControlado=null){
 return podeVenderAutomaticamenteF8(clube,ocupacao,clubeControlado)&&(!clube||ocupacao.get(clube)>MINIMO_CESSAO_REFORCO_F8);
}
