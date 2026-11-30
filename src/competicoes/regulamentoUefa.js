/** UEFA 2026/27 art. 18: final league-phase tie-breaks. Disciplinary totals and
 * official coefficients can be supplied; the existing game uses approximations
 * when the underlying data is absent. */
export function ordenarLigaUefa(tabela,jogos,coeficientes={}){
 const porNome=new Map(tabela.map(t=>[t.nome,{...t,golsFora:0,vitoriasFora:0,pontosAdversarios:0,saldoAdversarios:0,golsAdversarios:0}]));
 for(const j of jogos){
  const a=porNome.get(j.casa),b=porNome.get(j.fora);if(!a||!b)continue;
  b.golsFora+=j.golsFora;b.vitoriasFora+=Number(j.golsFora>j.golsCasa);
  for(const [x,y] of [[a,b],[b,a]]){x.pontosAdversarios+=y.pontos;x.saldoAdversarios+=y.saldoGols;x.golsAdversarios+=y.golsPro;}
 }
 return [...porNome.values()].sort((a,b)=>b.pontos-a.pontos||b.saldoGols-a.saldoGols||b.golsPro-a.golsPro||b.golsFora-a.golsFora||b.vitorias-a.vitorias||b.vitoriasFora-a.vitoriasFora||b.pontosAdversarios-a.pontosAdversarios||b.saldoAdversarios-a.saldoAdversarios||b.golsAdversarios-a.golsAdversarios||(a.disciplina??0)-(b.disciplina??0)||(coeficientes[b.nome]??0)-(coeficientes[a.nome]??0)||a.nome.localeCompare(b.nome)).map((t,i)=>({...t,posicao:i+1}));
}
export function herdarSementeUefa(c,jogos,fase){
 if(!c.regulamentoUefa||!['Oitavas de final','Quartas de final','Semifinal'].includes(fase))return;
 c.sementesHerdadas??=Object.fromEntries((c.ranqueGeral||[]).map((n,i)=>[n,i]));
 for(const j of jogos){
  if(!j.vencedor)continue;
  c.sementesHerdadas[j.vencedor]=Math.min(c.sementesHerdadas[j.casa]??Infinity,c.sementesHerdadas[j.fora]??Infinity);
 }
}
