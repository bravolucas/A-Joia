// Downloads only reusable, attributed raster images, never executable SVG.
import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {ARQUIVOS_LOGOS_LIGAS,fonteLogoLiga,LOGOS_EXTERNOS_VERIFICADOS} from '../src/competicoes/logosLigas.js';
const dir=new URL('../arte/ligas/logos/',import.meta.url);
await mkdir(dir,{recursive:true});
const registro=new URL('fontes.json',dir);
let fontes={};
try{fontes=JSON.parse(await readFile(registro,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
const headers={'User-Agent':'A-Joia league asset sync (https://github.com/bravolucas/A-Joia)'};
const hash=b=>createHash('sha256').update(b).digest('hex');
const clean=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
async function obter(url,max){
 const r=await fetch(url,{headers,signal:AbortSignal.timeout(25000)});
 if(!r.ok)throw Error('HTTP '+r.status);
 const host=new URL(r.url).hostname;
 if(!['commons.wikimedia.org','upload.wikimedia.org','thumb.wikimedia.org'].includes(host))throw Error('host inesperado');
 const reader=r.body.getReader(),partes=[];let total=0;
 for(;;){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>max){await reader.cancel();throw Error('arquivo excede limite');}partes.push(Buffer.from(value));}
 return Buffer.concat(partes);
}
function pngValido(b){
 return b.length>=45&&b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&b.toString('ascii',12,16)==='IHDR'&&b.readUInt32BE(16)>0&&b.readUInt32BE(16)<=2048&&b.readUInt32BE(20)>0&&b.readUInt32BE(20)<=2048&&b.subarray(-8,-4).toString('ascii')==='IEND';
}
const permitida=s=>/^(public domain|cc0(?: 1\.0)?|cc by(?:-sa)?(?: [0-9.]+)?)$/i.test(s);
for(const [id,nome] of Object.entries(ARQUIVOS_LOGOS_LIGAS).filter(([id])=>!LOGOS_EXTERNOS_VERIFICADOS[id])){
 const arquivo=new URL(id+'.png',dir);
 try{const b=await readFile(arquivo);if(pngValido(b)&&fontes[id]?.sha256===hash(b)&&fontes[id]?.nome===nome){console.log(id+': preservado');continue;}}catch(e){if(e.code!=='ENOENT')throw e;}
 try{
  const q=new URLSearchParams({action:'query',format:'json',formatversion:'2',titles:'File:'+nome,prop:'imageinfo',iiprop:'url|mime|extmetadata',iiurlwidth:'330',redirects:'1',iiextmetadatafilter:'Artist|LicenseShortName|LicenseUrl|Credit'});
  const resposta=JSON.parse(await obter('https://commons.wikimedia.org/w/api.php?'+q,2_000_000));
  const info=resposta.query?.pages?.[0]?.imageinfo?.[0],meta=info?.extmetadata||{};
  const licenca=clean(meta.LicenseShortName?.value),autor=clean(meta.Artist?.value),licencaUrl=clean(meta.LicenseUrl?.value);
  if(!info||!permitida(licenca)||!autor||(/^cc by/i.test(licenca)&&!licencaUrl))throw Error('licença ou crédito não verificável');
  const url=info.thumburl||(info.mime==='image/png'?info.url:null);
  if(!url||!['upload.wikimedia.org','thumb.wikimedia.org'].includes(new URL(url).hostname)||!url.startsWith('https:'))throw Error('miniatura indisponível');
  const b=await obter(url,1_000_000);
  if(!pngValido(b))throw Error('resposta não é PNG válido no tamanho esperado');
  const tmp=new URL(id+'.tmp',dir);await writeFile(tmp,b);await rename(tmp,arquivo);
  fontes[id]={nome,fonte:fonteLogoLiga(id),autor,licenca,licencaUrl,credito:clean(meta.Credit?.value),transformacao:'Miniatura PNG de até 330 px de largura fornecida pelo Wikimedia Commons',sha256:hash(b)};
  console.log(id+': OK');
 }catch(e){console.warn(id+': '+e.message+'; mantendo fallback local.');}
 await new Promise(r=>setTimeout(r,1000));
}
await writeFile(registro,JSON.stringify(fontes,null,2)+'\n');
const faltantes=[];
for(const [id,nome] of Object.entries(ARQUIVOS_LOGOS_LIGAS).filter(([id])=>!LOGOS_EXTERNOS_VERIFICADOS[id])){
 try{const b=await readFile(new URL(id+'.png',dir));if(!pngValido(b)||fontes[id]?.nome!==nome||fontes[id]?.sha256!==hash(b))faltantes.push(id);}
 catch{faltantes.push(id);}
}
console.log('Com créditos: '+(Object.keys(ARQUIVOS_LOGOS_LIGAS).filter(id=>!LOGOS_EXTERNOS_VERIFICADOS[id]).length-faltantes.length)+'/'+Object.keys(ARQUIVOS_LOGOS_LIGAS).filter(id=>!LOGOS_EXTERNOS_VERIFICADOS[id]).length+'; pendentes: '+faltantes.join(', '));
if(faltantes.length)process.exitCode=1;
