// F8: termos de contraproposta em milhares de euros. A viabilidade é
// verificada no mercado canônico antes do sorteio e novamente na venda.
export function termosContrapropostaF8(oferta,pedido,{historia=false,listado=false}={}){
 const original=oferta?.valor;
 if(!Number.isSafeInteger(original)||original<1||oferta.tipo!=='definitiva'||oferta.contraproposta)return null;
 const penalidade=listado?.15:0;
 if(pedido&&typeof pedido==='object'){
  if(!historia||!Number.isSafeInteger(pedido.valor)||pedido.valor<=original)return null;
  const fator=pedido.valor/original;
  // Mesmos pontos de referência dos botões de 15% e 30%, com
  // chance decrescente. Parâmetro de design; não é dado do futebol real.
  const chance=Math.max(.01,Math.min(.9,.9-(fator-1)*2)-penalidade);
  return {valor:pedido.valor,chance,chave:'personalizada'};
 }
 if(!Number.isFinite(pedido)||pedido<1.15)return null;
 const fator=pedido>=1.3?1.3:1.15,valor=Math.max(original+1,Math.round(original*fator));
 if(!Number.isSafeInteger(valor)||valor<=original)return null;
 return {valor,chance:(fator>=1.3?.3:.6)-penalidade,chave:fator};
}
