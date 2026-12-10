// F13.4: rivalidade construída pelos resultados registrados no save.
// Somente leitura: usa partidas reais (frequência, equilíbrio, jogos
// decisivos e temporadas distintas). Sem partidas suficientes, não há rótulo.
const decisivo=j=>typeof j?.fase==='string'||typeof j?.rodada==='string'||!!j?.penaltis;
export function rivalidadesF13(partidas,clube,{minimoJogos=4,minimoTemporadas=2}={}){
 const mapa=new Map();
 if(!clube||!Array.isArray(partidas))return mapa;
 for(const j of partidas){
  if(j?.casa!==clube&&j?.fora!==clube)continue;
  if(!Number.isFinite(j.golsCasa)||!Number.isFinite(j.golsFora))continue;
  const rival=j.casa===clube?j.fora:j.casa,a=j.casa===clube?j.golsCasa:j.golsFora,b=j.casa===clube?j.golsFora:j.golsCasa;
  const x=mapa.get(rival)||{rival,jogos:0,V:0,E:0,D:0,decisivos:0,anos:new Set()};
  x.jogos++;x[a>b?'V':a<b?'D':'E']++;if(decisivo(j))x.decisivos++;if(Number.isFinite(j.ano))x.anos.add(j.ano);
  mapa.set(rival,x);
 }
 const r=new Map();
 for(const [rival,x] of mapa){
  const temporadas=x.anos.size,equilibrio=1-Math.abs(x.V-x.D)/x.jogos;
  const elegivel=x.jogos>=minimoJogos&&temporadas>=minimoTemporadas;
  const intensidade=elegivel?Math.min(100,Math.round(4*x.jogos*equilibrio+12*x.decisivos+4*temporadas)):null;
  r.set(rival,{rival,jogos:x.jogos,V:x.V,E:x.E,D:x.D,decisivos:x.decisivos,temporadas,equilibrio:+equilibrio.toFixed(2),intensidade,
   nivel:intensidade==null?null:intensidade>=60?'alta':intensidade>=35?'media':null});
 }
 return r;
}
