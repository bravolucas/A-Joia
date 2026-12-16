// Indicadores de experiência e resultados, não notas de habilidade nem bônus.
// Cada denominador é explícito; ausência de registro não equivale a fracasso.
export function evidenciasProfissionaisF11(campanhas){
 const xs=Array.isArray(campanhas)?campanhas:[];
 const resumir=linhas=>{
  const completas=linhas.filter(a=>!a.avaliacaoPendente&&!a.interrompida);
  const metas=completas.filter(a=>typeof a.objetivoCumprido==='boolean');
  const validas=linhas.filter(a=>Number.isSafeInteger(a.jogos)&&a.jogos>0&&[a.vitorias,a.empates,a.derrotas].every(n=>Number.isSafeInteger(n)&&n>=0)&&a.vitorias+a.empates+a.derrotas===a.jogos);
  const jogos=validas.reduce((n,a)=>n+a.jogos,0),pontos=validas.reduce((n,a)=>n+3*a.vitorias+a.empates,0);
  const comTitulos=linhas.filter(a=>Array.isArray(a.titulos));
  return {campanhas:linhas.length,metasAvaliadas:metas.length,metasCumpridas:metas.filter(a=>a.objetivoCumprido).length,jogosAvaliados:jogos,campanhasComResultados:validas.length,aproveitamento:jogos?Math.round(100*pontos/(3*jogos)):null,acessos:completas.filter(a=>a.promovido).length,rebaixamentos:completas.filter(a=>a.rebaixado).length,titulos:comTitulos.length===linhas.length&&linhas.length?comTitulos.reduce((n,a)=>n+a.titulos.length,0):null,demissoes:linhas.filter(a=>a.situacao==='demissao').length};
 };
 const mercados=new Map();
 for(const a of xs)if(typeof a.mercado==='string'&&a.mercado){if(!mercados.has(a.mercado))mercados.set(a.mercado,[]);mercados.get(a.mercado).push(a);}
 return {geral:resumir(xs),porMercado:[...mercados].map(([mercado,linhas])=>({mercado,...resumir(linhas)})).sort((a,b)=>b.campanhas-a.campanhas||a.mercado.localeCompare(b.mercado,'pt-BR'))};
}
