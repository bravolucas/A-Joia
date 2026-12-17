// F15: marcos pessoais exclusivamente de campanhas arquivadas.
// Não inferir totais ausentes, nem incluir temporada parcial em recordes.
export function marcosCarreiraF15(t){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2)return null;
 const unicos=new Map();
 for(const a of t.temporadas||[]){
  if(!Number.isInteger(a?.ano)||typeof a.clube!=='string'||!a.clube||a.avaliacaoDiretoria?.pendente)continue;
  unicos.set(JSON.stringify([a.ano,a.clube]),a);
 }
 const campanhas=[...unicos.values()];
 const valido=n=>Number.isInteger(n)&&n>=0;
 const registros=campanhas.flatMap(a=>{
  const contadores=[a.vitorias,a.empates,a.derrotas];
  const jogos=valido(a.jogos)?a.jogos:contadores.every(valido)?contadores.reduce((x,y)=>x+y,0):null;
  return jogos>0&&valido(a.vitorias)&&a.vitorias<=jogos?[{ano:a.ano,clube:a.clube,jogos,vitorias:a.vitorias,aproveitamentoVitorias:a.vitorias/jogos}]:[];
 });
 const maximo=(campo)=>[...registros].sort((a,b)=>b[campo]-a[campo]||b.ano-a.ano||a.clube.localeCompare(b.clube,'pt-BR'))[0]??null;
 return {campanhas:campanhas.length,comResultados:registros.length,maisVitorias:maximo('vitorias'),maiorTaxaVitorias:maximo('aproveitamentoVitorias')};
}
