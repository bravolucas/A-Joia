// Ranking consultivo do universo simulado, não ranking FIFA nem força do elenco.
const pesos={copaMundo:3,continentalSelecao:2,eliminatorias:1.5,amistoso:1};
const placar=n=>Number.isSafeInteger(n)&&n>=0;
const ler=e=>Array.isArray(e.jogos)?e.jogos:Array.isArray(e.jogos?.partidas)&&Array.isArray(e.jogos?.nomes)?e.jogos.partidas.filter(Array.isArray).map(p=>({casa:e.jogos.nomes[p[0]],fora:e.jogos.nomes[p[1]],golsCasa:p[2],golsFora:p[3],rodada:p[4]})):[];
export function rankingResultadosF12(arquivo,catalogo){
 const porNome=new Map(),repetidos=new Set();
 for(const n of catalogo||[]){if(!n?.nome||!n.nac)continue;if(porNome.has(n.nome))repetidos.add(n.nome);else porNome.set(n.nome,n);}
 for(const nome of repetidos)porNome.delete(nome);
 const edicoes=new Map(),conflitos=new Set();
 for(const e of arquivo?.edicoes||[]){
  if(!Object.hasOwn(pesos,e?.tipo)||!Number.isSafeInteger(e.ano)||!e.nome||e.historicoIncompleto)continue;
  const jogos=ler(e).filter(j=>j&&!j.agregado&&j.casa!==j.fora&&porNome.has(j.casa)&&porNome.has(j.fora)&&placar(j.golsCasa)&&placar(j.golsFora));
  if(!jogos.length)continue;
  const k=JSON.stringify([e.ano,e.tipo,e.nome]),assinatura=JSON.stringify(jogos.map(j=>JSON.stringify([j.casa,j.fora,j.golsCasa,j.golsFora])).sort());
  if(edicoes.has(k)){if(edicoes.get(k).assinatura!==assinatura)conflitos.add(k);continue;}
  edicoes.set(k,{ano:e.ano,tipo:e.tipo,jogos,assinatura});
 }
 const validas=[...edicoes].filter(([k])=>!conflitos.has(k)).map(([,e])=>e);
 const anos=[...new Set(validas.map(e=>e.ano))].sort((a,b)=>a-b);
 const historico=anos.map(ano=>{
  const dados=new Map();
  const contar=(nome,gp,gc,peso)=>{
   const n=porNome.get(nome),a=dados.get(n.nac)||{nac:n.nac,nome:n.nome,jogos:0,vitorias:0,empates:0,derrotas:0,golsPro:0,golsContra:0,pontos:0,peso:0};
   a.jogos++;a.golsPro+=gp;a.golsContra+=gc;a.peso+=peso;
   if(gp>gc){a.vitorias++;a.pontos+=3*peso;}else if(gp===gc){a.empates++;a.pontos+=peso;}else a.derrotas++;
   dados.set(n.nac,a);
  };
  for(const e of validas)if(e.ano>=ano-3&&e.ano<=ano)for(const j of e.jogos){contar(j.casa,j.golsCasa,j.golsFora,pesos[e.tipo]);contar(j.fora,j.golsFora,j.golsCasa,pesos[e.tipo]);}
  const ranking=[...dados.values()].filter(a=>a.jogos>=3).sort((a,b)=>b.pontos/b.peso-a.pontos/a.peso||(b.golsPro-b.golsContra)/b.jogos-(a.golsPro-a.golsContra)/a.jogos||b.jogos-a.jogos||a.nac.localeCompare(b.nac)).map((a,i)=>({...a,posicao:i+1,indice:Math.round(10000*a.pontos/(3*a.peso))/100}));
  return {ano,ranking,semAmostra:[...dados.values()].filter(a=>a.jogos<3).length};
 });
 return {historico,divergentes:conflitos.size};
}
