import LZString from 'lz-string';
// One compressed archive per competition. IDs rather than names survive transfers.
export const chaveLances=j=>JSON.stringify([j.casa,j.fora,j.golsCasa,j.golsFora,j.rodada||j.fase||'']);
export function compactarLances(registros){return LZString.compressToUTF16(JSON.stringify(registros));}
export function indexarLances(edicao){
 if(!edicao?.lancesAtletas)return null;
 const mapa=new Map();
 const registros=JSON.parse(LZString.decompressFromUTF16(edicao.lancesAtletas)||'[]');
 for(const [chave,lados] of registros){if(!mapa.has(chave))mapa.set(chave,[]);mapa.get(chave).push(lados);}
 return mapa;
}
export function retirarLances(mapa,jogo){return mapa?.get(chaveLances(jogo))?.shift()||null;}
export function atuacaoDoAtleta(ficha,id){
 if(!ficha?.ids.includes(String(id)))return null;
 return {gols:ficha.gols.filter(g=>g[0]===String(id)).length,assistencias:ficha.gols.filter(g=>g[1]===String(id)).length,defesas:ficha.goleiro?.[0]===String(id)?ficha.goleiro[1]:null,cleanSheets:ficha.goleiro?.[0]===String(id)?ficha.goleiro[2]:null,nota:ficha.notas?.[ficha.ids.indexOf(String(id))]??null,minutos:ficha.minutos?.[ficha.ids.indexOf(String(id))]??null};
}

/** Derive additional detail with an independent RNG; never change the score. */
export function intervalosDaFicha(ficha,ids){
 const map=new Map();
 for(let i=0;i<(ficha?.minutos?.length||0);i+=2){
  const id=String(ficha.minutos[i]),n=ficha.minutos[i+1];
  if(!Number.isFinite(n)||n<=0)continue;
  const titular=i<2*(ficha.titulares??ficha.minutos.length/2);
  map.set(id,titular?[1,Math.min(90,n)]:[Math.max(1,91-n),90]);
 }
 return new Map(ids.map(id=>[id,map.get(id)||[1,90]]));
}
export function completarDetalhesLances(d,ficha,gols,sofridos,rng){
 const intervalos=intervalosDaFicha(ficha,d.ids);
 d.gols=d.gols.map(([autor,assist,minuto])=>{
  if(Number.isInteger(minuto))return [autor,assist,minuto];
  const a=intervalos.get(autor),b=assist?intervalos.get(assist):a;
  const ini=a&&b?Math.max(a[0],b[0]):null,fim=a&&b?Math.min(a[1],b[1]):null;
  return [autor,assist,ini!=null&&fim>=ini?ini+Math.floor(rng()*(fim-ini+1)):null];
 }).sort((a,b)=>(a[2]??Infinity)-(b[2]??Infinity));
 d.minutos=d.ids.map(id=>ficha?.minutos?.some((v,i)=>i%2===0&&String(v)===id)?(()=>{const [a,b]=intervalos.get(id);return b-a+1;})():null);
 d.notas=d.ids.map(id=>{
  const g=d.gols.filter(x=>x[0]===id).length,a=d.gols.filter(x=>x[1]===id).length;
  const def=d.goleiro?.[0]===id?d.goleiro[1]:0,sg=d.goleiro?.[0]===id?d.goleiro[2]:0;
  return Math.round(Math.max(3,Math.min(10,6.3+Math.sign(gols-sofridos)*.24+(rng()-.5)*.8+g*1.05+a*.7+def*.12+sg*.35))*10)/10;
 });
 return d;
}
export function melhorEmCampo(jogo){
 return (jogo.lancesAtletas||[]).flatMap((f,lado)=>f?f.ids.flatMap((id,i)=>Number.isFinite(f.notas?.[i])?[{id,lado,nota:f.notas[i],gols:f.gols.filter(g=>g[0]===id).length,assistencias:f.gols.filter(g=>g[1]===id).length}]:[]):[]).sort((a,b)=>b.nota-a.nota||b.gols-a.gols||b.assistencias-a.assistencias||a.id.localeCompare(b.id))[0]||null;
}
