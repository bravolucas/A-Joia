/** Derive eight third-placed clubs from the actual same-year group tables. */
export function terceirosLibertadores(t,ano){
 if(!t||t.ano!=null&&t.ano!==ano||!/libertadores/i.test(t.nome||'')||t.grupos?.length!==8)return [];
 const todos=t.grupos.flatMap(g=>g.classificacao||[]);
 if(todos.length!==32||new Set(todos.map(x=>x.nome)).size!==32||t.grupos.some(g=>g.classificacao?.length!==4||g.classificacao.some(x=>x.jogos!==6)))return [];
 const terceiros=t.grupos.map(g=>g.classificacao.find(x=>x.posicao===3)?.nome);
 return terceiros.every(Boolean)&&new Set(terceiros).size===8?terceiros:[];
}
export const inscritosLibertadores=t=>new Set((t?.grupos||[]).flatMap(g=>(g.classificacao||[]).map(x=>x.nome)));
