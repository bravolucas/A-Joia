/** FIFA 2026 art. 13: head-to-head first, reapply to remaining tied sides. */
export function desempatarGrupoCopa48(tabela,jogos,ranking={}){
 const comparar=(a,b)=>b.saldoGols-a.saldoGols||b.golsPro-a.golsPro||(b.conduta??0)-(a.conduta??0)||(ranking[b.nome]??0)-(ranking[a.nome]??0)||a.nome.localeCompare(b.nome);
 const blocos=(lista,chave)=>{const m=new Map();for(const t of lista){const k=chave(t);if(!m.has(k))m.set(k,[]);m.get(k).push(t);}return [...m.values()];};
 const resolver=lista=>{
  if(lista.length<2)return lista;
  const mini=new Map(lista.map(t=>[t.nome,{p:0,s:0,g:0}]));
  for(const j of jogos){const a=mini.get(j.casa),b=mini.get(j.fora);if(!a||!b)continue;a.p+=j.golsCasa>j.golsFora?3:j.golsCasa===j.golsFora?1:0;b.p+=j.golsFora>j.golsCasa?3:j.golsFora===j.golsCasa?1:0;a.s+=j.golsCasa-j.golsFora;b.s+=j.golsFora-j.golsCasa;a.g+=j.golsCasa;b.g+=j.golsFora;}
  const ordenada=[...lista].sort((a,b)=>{const x=mini.get(a.nome),y=mini.get(b.nome);return y.p-x.p||y.s-x.s||y.g-x.g;});
  const grupos=blocos(ordenada,t=>{const x=mini.get(t.nome);return [x.p,x.s,x.g].join('|');});
  return grupos.length===1?[...lista].sort(comparar):grupos.flatMap(resolver);
 };
 return blocos([...tabela].sort((a,b)=>b.pontos-a.pontos),t=>t.pontos).flatMap(resolver).map((t,i)=>({...t,posicao:i+1}));
}
