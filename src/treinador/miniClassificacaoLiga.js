/** Never project or infer standings from one fixture: use the current saved table. */
export function miniClassificacaoLiga(tabela=[],clube){
 const linhas=[...tabela].filter(x=>x?.nome&&Number.isFinite(x.posicao)).sort((a,b)=>a.posicao-b.posicao);
 const indice=linhas.findIndex(x=>x.nome===clube||x.meuClube);
 if(indice<0)return null;
 const minha=linhas[indice];
 const inicio=Math.max(0,Math.min(indice-1,linhas.length-3));
 return {minha,linhas:linhas.slice(inicio,inicio+3)};
}
