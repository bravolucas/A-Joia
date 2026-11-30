// Paulistão A1, REC FPF 2026 arts. 4–16 and REC 2027 arts. 4–16.
// https://futebolpaulista.com.br/Noticias/Detalhe.aspx?Noticia=30546
// https://futebolpaulista.com.br/Noticias/Detalhe.aspx?Noticia=33619
export const POTES_PAULISTA={
 2026:[['Corinthians','Palmeiras','São Paulo','Santos'],['São Bernardo','Novorizontino','Bragantino','Mirassol'],['Ponte Preta','Guarani','Velo Clube','Portuguesa'],['Botafogo-SP','Noroeste','Capivariano','Primavera']],
 2027:[['Palmeiras','São Paulo','Corinthians','Santos'],['Novorizontino','Portuguesa','Bragantino','Capivariano'],['Guarani','Botafogo-SP','Mirassol','Primavera'],['São Bernardo','Noroeste','Juventus-SP','Ferroviária']]
};
export const paulistaoA1=c=>c?.tipo==='estadual'&&c?.regulamento==='paulista-a1';
const shuffle=(a,rng)=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
export function potesPaulista(pool,usuario,ano,rng,anterior=[]){
 const map=new Map(pool.filter(x=>x.estado==='SP'||x.nome===usuario).map(x=>[x.nome,x]));
 const oficial=POTES_PAULISTA[ano]||POTES_PAULISTA[2027];
 // Historic editions are seeded with the official participants. For fictional
 // seasons use the prior ranking when available; keep a playable user's club.
 const ordemAnterior=anterior.filter(x=>map.has(x.nome)).map(x=>x.nome);
 const nomesOficiais=oficial.flat();
 const cabeças=oficial[0].filter(n=>map.has(n));
 const restantes=[...new Set([...((ano>2027&&ordemAnterior.length)?ordemAnterior:nomesOficiais),...nomesOficiais,...map.keys()])].filter(n=>map.has(n)&&!cabeças.includes(n));
 const nomes=[...cabeças,...restantes].slice(0,16);
 if(!nomes.includes(usuario)&&map.has(usuario))nomes[nomes.length-1]=usuario;
 if(nomes.length!==16)throw Error('Paulistão A1 exige 16 clubes paulistas.');
 return Array.from({length:4},(_,i)=>shuffle(nomes.slice(i*4,i*4+4).map(n=>map.get(n)),rng));
}
// Three rounds inside each pot, plus two opponents in each adjacent pot
// and one in the opposite pot. Every round is a perfect matching.
export function calendarioPaulista(potes,rng){
 const nomes=potes.map(p=>p.map(x=>x.nome)),r=[];
 for(const pairs of [[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]])
  r.push(nomes.flatMap(p=>pairs.map(([a,b])=>({casa:p[a],fora:p[b]}))));
 for(const [pares,n] of [[[[0,1],[2,3]],2],[[[0,2],[1,3]],2],[[[0,3],[1,2]],1]]){
  const desloc=pares.map(()=>Math.floor(rng()*4));
  for(let k=0;k<n;k++)r.push(pares.flatMap(([a,b],i)=>nomes[a].map((nome,j)=>({casa:nome,fora:nomes[b][(j+desloc[i]+k)%4]}))));
 }
 // Orient each Euler circuit in the even-degree fixture graph to guarantee
 // four home and four away matches, without changing the drawn opponents.
 const adj=new Map(nomes.flat().map(n=>[n,[]]));
 r.flat().forEach(e=>{adj.get(e.casa).push(e);adj.get(e.fora).push(e);});
 const usados=new Set();
 for(const inicio of adj.keys()){
  let atual=inicio;
  while(true){const e=adj.get(atual).find(x=>!usados.has(x));if(!e)break;
   usados.add(e);const proximo=e.casa===atual?e.fora:e.casa;e.casa=atual;e.fora=proximo;atual=proximo;
  }
 }
 return shuffle(r,rng);
}
export function ordenarPaulista(linhas,seed=''){
 const hash=n=>[...seed+'|'+n].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);
 return [...linhas].sort((a,b)=>b.pontos-a.pontos||b.vitorias-a.vitorias||b.saldoGols-a.saldoGols||b.golsPro-a.golsPro||(a.vermelhos||0)-(b.vermelhos||0)||(a.amarelos||0)-(b.amarelos||0)||hash(a.nome)-hash(b.nome)).map((x,i)=>({...x,posicao:i+1}));
}
export const paresPaulista=ordem=>ordem.slice(0,ordem.length/2).flatMap((n,i)=>[n,ordem[ordem.length-1-i]]);
