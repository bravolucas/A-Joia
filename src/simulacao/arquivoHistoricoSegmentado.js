// F0.2-B: codec experimental, sem ligação com o IndexedDB ou os saves ativos.
// Contrato: snapshots JSON imutáveis, como o universo do mundoVivo.
import {codificarArquivoHistorico,decodificarArquivoHistorico} from './arquivoHistoricoGzip.js';
export const FORMATO_SEGMENTADO_HISTORIA='ajoia-universo-segmentado-v1';
const erro=m=>{throw new Error('Arquivo histórico segmentado: '+m);};
const anoValido=n=>Number.isSafeInteger(n);
const iguais=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const chaveAno=ano=>'ano:'+ano;
export function planejarArquivoSegmentadoHistoria(universo,anterior=null){
 if(!universo?.versao||!Array.isArray(universo.edicoes))erro('universo inválido');
 const chaves=Object.keys(universo),restante=Object.fromEntries(Object.entries(universo).filter(([k])=>k!=='edicoes'));
 const grupos=new Map(),ordem=[];
 for(const edicao of universo.edicoes){
  if(!edicao||!anoValido(edicao.ano))erro('edição sem ano válido');
  const ano=edicao.ano,grupo=grupos.get(ano)||[];
  if(!grupos.has(ano))grupos.set(ano,grupo);
  ordem.push([ano,grupo.length]);grupo.push(edicao);
 }
 const segmentos=new Map(),alterados=[];
 for(const [ano,edicoes] of grupos){
  const velho=anterior?.segmentos?.get(ano);
  // Só reutiliza quando o snapshot anterior tem exatamente as mesmas
  // referências, na mesma ordem. Nenhuma comparação probabilística de hash.
  const reutilizado=velho?.ano===ano&&Array.isArray(velho.edicoes)&&iguais(velho.edicoes,edicoes);
  const segmento=reutilizado?velho:{versao:1,tipo:'edicoes-ano',ano,edicoes};
  segmentos.set(ano,segmento);
  if(!reutilizado)alterados.push(ano);
 }
 const removidos=[...(anterior?.segmentos?.keys()||[])].filter(ano=>!grupos.has(ano));
 const manifesto={versao:1,formato:FORMATO_SEGMENTADO_HISTORIA,chaves,ordem,anos:[...grupos].map(([ano,edicoes])=>({ano,chave:chaveAno(ano),quantidade:edicoes.length}))};
 return {manifesto,restante,segmentos,alterados,removidos};
}
function validarManifesto(m){
 if(m?.versao!==1||m.formato!==FORMATO_SEGMENTADO_HISTORIA||!Array.isArray(m.chaves)||!Array.isArray(m.ordem)||!Array.isArray(m.anos))erro('manifesto inválido');
 if(m.chaves.some(k=>typeof k!=='string')||new Set(m.chaves).size!==m.chaves.length||!m.chaves.includes('edicoes')||!m.chaves.includes('versao'))erro('campos inválidos');
 const mapa=new Map();
 for(const d of m.anos){
  if(!d||!anoValido(d.ano)||d.chave!==chaveAno(d.ano)||!Number.isSafeInteger(d.quantidade)||d.quantidade<1||mapa.has(d.ano))erro('descritor anual inválido');
  mapa.set(d.ano,d);
 }
 const vistos=new Map();
 for(const p of m.ordem){
  if(!Array.isArray(p)||p.length!==2)erro('ordem inválida');
  const [ano,i]=p,d=mapa.get(ano);
  if(!d||!Number.isSafeInteger(i)||i<0||i>=d.quantidade)erro('índice inválido');
  const indices=vistos.get(ano)||new Set();
  if(indices.has(i))erro('índice duplicado');
  indices.add(i);vistos.set(ano,indices);
 }
 for(const [ano,d] of mapa)if(vistos.get(ano)?.size!==d.quantidade)erro('ordem incompleta');
 return mapa;
}
function validarSegmento(s,d){
 if(s?.versao!==1||s.tipo!=='edicoes-ano'||s.ano!==d.ano||!Array.isArray(s.edicoes)||s.edicoes.length!==d.quantidade||s.edicoes.some(e=>!e||e.ano!==d.ano))erro('segmento inválido ou ausente: '+d.ano);
 return s;
}
export function recomporArquivoSegmentadoHistoria(manifesto,restante,segmentos){
 const mapa=validarManifesto(manifesto);
 if(!restante?.versao||Object.hasOwn(restante,'edicoes')||!(segmentos instanceof Map))erro('estado principal inválido');
 const chaves=manifesto.chaves.filter(k=>k!=='edicoes');
 if(chaves.length!==Object.keys(restante).length||chaves.some(k=>!Object.hasOwn(restante,k)))erro('campos principais divergentes');
 if(segmentos.size!==mapa.size)erro('conjunto de segmentos divergente');
 for(const [ano,d] of mapa)validarSegmento(segmentos.get(ano),d);
 const edicoes=manifesto.ordem.map(([ano,i])=>segmentos.get(ano).edicoes[i]);
 return Object.fromEntries(manifesto.chaves.map(k=>[k,k==='edicoes'?edicoes:restante[k]]));
}
// O envelope de cada ano usa o codec sem perdas já testado. O restante
// permanece separado, sem alteração da representação lógica.
export async function codificarSegmentoAnoHistoria(segmento,opcoes={}){
 validarSegmento(segmento,{ano:segmento?.ano,quantidade:segmento?.edicoes?.length});
 if(!anoValido(segmento.ano)||!segmento.edicoes.length)erro('ano vazio ou inválido');
 return codificarArquivoHistorico(segmento,{compressaoDireta:true,...opcoes});
}
export async function lerSegmentoAnoHistoria(manifesto,ano,carregar){
 const mapa=validarManifesto(manifesto),d=mapa.get(ano);
 if(!d)return null;
 const s=await decodificarArquivoHistorico(await carregar(d.chave));
 return validarSegmento(s,d);
}
export async function decodificarArquivoSegmentadoHistoria(manifesto,restante,carregar){
 const mapa=validarManifesto(manifesto),segmentos=new Map();
 for(const [ano,d] of mapa)segmentos.set(ano,validarSegmento(await decodificarArquivoHistorico(await carregar(d.chave)),d));
 return recomporArquivoSegmentadoHistoria(manifesto,restante,segmentos);
}
