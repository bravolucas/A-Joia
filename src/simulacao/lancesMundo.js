import LZString from 'lz-string';
import {deflateSync,inflateSync,strFromU8,strToU8} from 'fflate';
import {multiplicadorAutoriaHistoria} from './atributosAutoriaHistoria.js';
// One compressed archive per competition. IDs rather than names survive transfers.
export const chaveLances=j=>JSON.stringify([j.casa,j.fora,j.golsCasa,j.golsFora,j.rodada||j.fase||'']);
export function compactarLances(registros){return compactarTexto(JSON.stringify(registros));}
// Textos novos usam deflate em base64, com prefixo; os saves antigos continuam em LZ e
// são lidos como estão. O arquivo do save passa por gzip depois, e o LZ em UTF-16
// quase não encolhia nessa segunda compactação.
const PREFIXO_DEFLATE='z1:';
export function compactarTexto(texto){return PREFIXO_DEFLATE+btoa(strFromU8(deflateSync(strToU8(texto),{level:6}),true));}
function abrirTexto(b){
 return b.startsWith(PREFIXO_DEFLATE)?strFromU8(inflateSync(strToU8(atob(b.slice(PREFIXO_DEFLATE.length)),true))):LZString.decompressFromUTF16(b);
}
// Arquivos compactados: um texto LZ (formato histórico) ou, durante a temporada em
// andamento, uma lista de blocos anexados a cada avanço do calendário. Os blocos não
// mudam depois de criados; o texto descompactado de cada um fica num cache limitado,
// para não repetir a descompactação a cada passo. Só blocos entram no cache.
const cacheBlocosLZ=new Map();let caracteresCacheLZ=0;const LIMITE_CACHE_LZ=24e6;
function descompactarBloco(b){
 let v=cacheBlocosLZ.get(b);
 if(v!==undefined)return v;
 v=abrirTexto(b)||'[]';
 if(v.length<LIMITE_CACHE_LZ/4){
  while(caracteresCacheLZ+v.length>LIMITE_CACHE_LZ&&cacheBlocosLZ.size){const [k,x]=cacheBlocosLZ.entries().next().value;cacheBlocosLZ.delete(k);caracteresCacheLZ-=x.length;}
  cacheBlocosLZ.set(b,v);caracteresCacheLZ+=v.length;
 }
 return v;
}
export function lerArquivoLZ(arquivo){
 if(Array.isArray(arquivo))return arquivo.flatMap(b=>typeof b==='string'?JSON.parse(descompactarBloco(b)):[]);
 return typeof arquivo==='string'?JSON.parse(abrirTexto(arquivo)||'null'):null;
}
export function anexarArquivoLZ(anterior,dados){
 const bloco=compactarTexto(JSON.stringify(dados));
 return [...(Array.isArray(anterior)?anterior:typeof anterior==='string'?[anterior]:[]),bloco];
}
export function indexarLances(edicao){
 const arquivo=edicao?.lancesAtletas||edicao?.jogos?.lancesAtletas;
 if(!arquivo)return null;
 const mapa=new Map();
 const registros=lerArquivoLZ(arquivo)||[];
 for(const [chave,lados] of registros){if(!mapa.has(chave))mapa.set(chave,[]);mapa.get(chave).push(lados);}
 return mapa;
}
export function retirarLances(mapa,jogo){return mapa?.get(chaveLances(jogo))?.shift()||null;}
export function goleirosDaFicha(ficha){return ficha?.goleiros??(ficha?.goleiro?[ficha.goleiro]:[]);}
export function atuacaoDoAtleta(ficha,id){
 if(!ficha?.ids.includes(String(id)))return null;
 const gk=goleirosDaFicha(ficha).find(g=>g[0]===String(id));
 return {...(ficha.cartoes?{amarelos:ficha.cartoes.amarelos.filter(k=>k===String(id)).length,vermelhos:ficha.cartoes.vermelhos.filter(k=>k===String(id)).length}:{}),gols:ficha.gols.filter(g=>g[0]===String(id)).length,assistencias:ficha.gols.filter(g=>g[1]===String(id)).length,defesas:gk?.[1]??null,cleanSheets:gk?.[2]??null,...(Number.isFinite(gk?.[3])?{golsSofridos:gk[3]}:{}),nota:ficha.notas?.[ficha.ids.indexOf(String(id))]??null,minutos:ficha.minutos?.[ficha.ids.indexOf(String(id))]??null};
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
  const gk=goleirosDaFicha(d).find(g=>g[0]===id),def=gk?.[1]??0,sg=gk?.[2]??0;
  return Math.round(Math.max(3,Math.min(10,6.3+Math.sign(gols-sofridos)*.24+(rng()-.5)*.8+g*1.05+a*.7+def*.12+sg*.35))*10)/10;
 });
 return d;
}
export function melhorEmCampo(jogo){
 return (jogo.lancesAtletas||[]).flatMap((f,lado)=>f?f.ids.flatMap((id,i)=>Number.isFinite(f.notas?.[i])?[{id,lado,nota:f.notas[i],gols:f.gols.filter(g=>g[0]===id).length,assistencias:f.gols.filter(g=>g[1]===id).length}]:[]):[]).sort((a,b)=>b.nota-a.nota||b.gols-a.gols||b.assistencias-a.assistencias||a.id.localeCompare(b.id))[0]||null;
}

const sortear=(lista,rng,peso)=>{
 let n=rng()*lista.reduce((s,p)=>s+peso(p),0);
 return lista.find(p=>(n-=peso(p))<0)||lista.at(-1);
};
/** Generated once, when an AI fixture is played. Choose the minute first,
 * then only footballers on the pitch. Existing scores are authoritative. */
export function gerarLancesAoJogar(ficha,elenco,gols,sofridos,rng){
 if(!ficha?.minutos?.length||!Number.isInteger(gols)||gols<0)return null;
 const porId=new Map(elenco.map(p=>[String(p.id),p]));
 const ids=ficha.minutos.filter((_,i)=>i%2===0).map(String).filter(id=>porId.has(id));
 if(!ids.length)return null;
 const campo=ids.map(id=>porId.get(id)).filter(p=>p.setor!=='GOL');
 if(gols&&!campo.length)return null;
 const d={ids,gols:[],goleiro:null};
 const intervalos=intervalosDaFicha(ficha,ids);
 const peso=(p,assist)=>Math.max(1,(p.ovr??50)-30)*((assist?{ATA:3,MEI:6,DEF:2}:{ATA:7,MEI:3,DEF:1})[p.setor]||1)*multiplicadorAutoriaHistoria(p,assist);
 const gk=ids.map(id=>porId.get(id)).find(p=>p.setor==='GOL');
 if(gk)d.goleiro=[String(gk.id),Math.floor(1+rng()*6),sofridos===0?1:0];
 for(let i=0;i<gols;i++){
  const minuto=1+Math.floor(rng()*90);
  const emCampo=campo.filter(p=>{const [a,b]=intervalos.get(String(p.id));return minuto>=a&&minuto<=b;});
  if(!emCampo.length)return null;
  const autor=sortear(emCampo,rng,p=>peso(p,false)),parceiros=emCampo.filter(p=>p.id!==autor.id);
  const assist=parceiros.length&&rng()<.72?sortear(parceiros,rng,p=>peso(p,true)):null;
  d.gols.push([String(autor.id),assist?String(assist.id):null,minuto]);
 }
 return completarDetalhesLances(d,ficha,gols,sofridos,rng);
}
