// Política da IA, não restrição ao treinador humano. Não impede retorno obrigatório,
// aposentadoria ou vencimento; protege somente decisões voluntárias do mercado.
export const MINIMO_VENDA_AUTOMATICA_F8=11;
export function podeVenderAutomaticamenteF8(clube,ocupacao,clubeControlado=null){
 if(!clube)return true;
 if(clube===clubeControlado)return false;
 const n=ocupacao?.get(clube);
 return Number.isInteger(n)&&n>MINIMO_VENDA_AUTOMATICA_F8;
}

// Evitar saída voluntária de atleta necessário quando o elenco já está abaixo
// da referência profissional. A exceção não altera contratos ou folha salarial.
export function podeVenderPosicionalmenteF8(clube,ocupacao,clubeControlado,podeLiberar){
 if(!podeVenderAutomaticamenteF8(clube,ocupacao,clubeControlado))return false;
 if(!clube)return true;
 return (ocupacao.get(clube)>=22)||podeLiberar===true;
}
