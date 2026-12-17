/** Derive eight third-placed clubs from the actual same-year group tables. */
export function terceirosLibertadores(t,ano){
 if(!t||t.ano!=null&&t.ano!==ano||!/libertadores/i.test(t.nome||'')||t.grupos?.length!==8)return [];
 const todos=t.grupos.flatMap(g=>g.classificacao||[]);
 if(todos.length!==32||new Set(todos.map(x=>x.nome)).size!==32||t.grupos.some(g=>g.classificacao?.length!==4||g.classificacao.some(x=>x.jogos!==6)))return [];
 const terceiros=t.grupos.map(g=>g.classificacao.find(x=>x.posicao===3)?.nome);
 return terceiros.every(Boolean)&&new Set(terceiros).size===8?terceiros:[];
}
export const inscritosLibertadores=t=>new Set((t?.grupos||[]).flatMap(g=>(g.classificacao||[]).map(x=>x.nome)));


/** Prova mais forte para a repescagem interativa História: oito grupos
 * completos, doze partidas distintas por grupo e tabela consistente. */
export function provaTerceirosLibertadoresHistoria(t,ano){
 if(t?.ano!==ano)return [];
 const terceiros=terceirosLibertadores(t,ano);
 if(terceiros.length!==8)return [];
 for(const g of t.grupos){
  const linhas=g.classificacao,nomes=new Set(linhas.map(x=>x.nome)),partidas=g.jogos;
  if(nomes.size!==4||[...nomes].some(n=>typeof n!=='string'||!n)||new Set(linhas.map(x=>x.posicao)).size!==4||linhas.some(x=>!Number.isInteger(x.posicao)||x.posicao<1||x.posicao>4)||!Array.isArray(partidas)||partidas.length!==12)return [];
  const pares=new Set(),tab=new Map([...nomes].map(n=>[n,{jogos:0,pontos:0,golsPro:0,golsContra:0,vitorias:0,empates:0,derrotas:0}]));
  for(const j of partidas){
   if(!nomes.has(j.casa)||!nomes.has(j.fora)||j.casa===j.fora||![j.golsCasa,j.golsFora].every(x=>Number.isInteger(x)&&x>=0)||j.finalPendente)return [];
   const k=JSON.stringify([j.casa,j.fora]);if(pares.has(k))return [];pares.add(k);
   const a=tab.get(j.casa),b=tab.get(j.fora);
   a.jogos++;b.jogos++;a.golsPro+=j.golsCasa;b.golsPro+=j.golsFora;a.golsContra+=j.golsFora;b.golsContra+=j.golsCasa;
   if(j.golsCasa===j.golsFora){a.empates++;b.empates++;a.pontos++;b.pontos++;}
   else{const v=j.golsCasa>j.golsFora?a:b,d=v===a?b:a;v.vitorias++;v.pontos+=3;d.derrotas++;}
  }
  if(linhas.some(x=>Object.entries(tab.get(x.nome)).some(([k,v])=>x[k]!==v)))return [];
  const ordem=[...linhas].sort((a,b)=>b.pontos-a.pontos||(b.golsPro-b.golsContra)-(a.golsPro-a.golsContra)||b.golsPro-a.golsPro||b.vitorias-a.vitorias||a.nome.localeCompare(b.nome));
  if(ordem.some((x,i)=>x.posicao!==i+1))return [];
 }
 return terceiros;
}

// Participação comprovada, não o pool de candidatos ao sorteio.
export function inscritosEdicao(t){
 return new Set([t?.campeao,t?.vice,...(t?.grupos||[]).flatMap(g=>(g.classificacao||[]).map(x=>x.nome)),
 ...(t?.classificacao||[]).map(x=>x.nome),...(t?.gruposSorteados||[]).flatMap(g=>g.times||[]),
 ...(t?.fases||[]).flatMap(f=>(f.jogos||[]).flatMap(j=>[j.casa,j.fora])),
 ...(t?.jogosLiga||[]).flatMap(j=>[j.casa,j.fora]),...(t?.jogosUsuario||[]).flatMap(j=>[j.casa,j.fora]),
 ...(t?.classificadosRepescagem||[])].filter(n=>typeof n==='string'&&n));
}
