import {placarCampoHistoria} from './regrasPartidaHistoria.js';
import {taxasPartidaTecnico} from './motorPartidaTecnico.js';

// Hipóteses de design do A JOIA, ainda sujeitas à calibração por competição.
// O número de chances é Poisson(lambda / E[xG]); a conversão de cada chance
// usa seu próprio xG. Por thinning, os gols mantêm a distribuição Poisson(lambda)
// usada pelas probabilidades pré-jogo. Não se parte de um placar já sorteado.
// Distribuição provisória do piloto F3, com quatro faixas de qualidade da Euro 2024.
const PERFIL_PILOTO_F3=[[.50,.03],[.84,.09],[.95,.23],[1,.575]];
function mediaXg(perfil){
 let anterior=0,soma=0;
 for(const [limite,xg] of perfil){
  soma+=(limite-anterior)*xg;
  anterior=limite;
 }
 return soma;
}
const XG_MEDIO=.5*.06+.35*.16+.15*.32;
const XG_MEDIO_PILOTO_F3=mediaXg(PERFIL_PILOTO_F3);
const sorteio=rng=>Math.max(0,Math.min(1-Number.EPSILON,Number(rng())||0));
function poisson(media,rng){
 let n=0,p=1;const limite=Math.exp(-Math.max(0,media));
 do{n++;p*=sorteio(rng);}while(p>limite&&n<256);
 return n-1;
}
export function simularFinalizacoesHistoria(taxas,rng,{duracao=90,inicio=0,fator=1,calibracao=null,conversaoF3=null,versaoCalibracaoF3=0,prepararChanceF46=null}={}) {
 const finalizacoes=[];const gols={pro:0,contra:0};
 const escala=calibracao?.escalaXg??1,defesaSemGol=calibracao?.defesaSemGol??.38;
 const usarPerfilF3=versaoCalibracaoF3>=4&&!!conversaoF3;
 const xgMedio=usarPerfilF3?XG_MEDIO_PILOTO_F3:XG_MEDIO;
 for(const lado of ['pro','contra']){
  const taxa=Number.isFinite(taxas[lado])?Math.max(0,Math.min(5.5,taxas[lado])):0;
  const n=poisson(taxa*(duracao/90)*fator/(xgMedio*escala),rng);
  for(let i=0;i<n;i++){
   const minuto=inicio+1+Math.floor(sorteio(rng)*duracao);
   const qualidade=sorteio(rng);
   const nivel=usarPerfilF3?PERFIL_PILOTO_F3.find(([limite])=>qualidade<limite)[1]:(qualidade<.5?.06:qualidade<.85?.16:.32);
   const baseXg=nivel*escala;
   const multiplicador=Number.isFinite(conversaoF3?.[lado])?Math.max(.82,Math.min(1.18,conversaoF3[lado])):1;
   const xgOriginal=conversaoF3?Math.min(.99,baseXg*multiplicador):baseXg;
   const preparacao=typeof prepararChanceF46==='function'?prepararChanceF46({lado,minuto}):null;
   const ajuste=Number.isFinite(preparacao?.fator)?Math.max(.94,Math.min(1.06,preparacao.fator)):1;
   const xg=ajuste===1?xgOriginal:Math.min(.99,xgOriginal*ajuste);
   const gol=sorteio(rng)<xg;
   const desfecho=gol?'gol':sorteio(rng)<defesaSemGol?'defesa':'fora';
   if(gol)gols[lado]++;
   finalizacoes.push({lado,minuto,xg,desfecho,...(preparacao?.dados||{})});
  }
 }
 finalizacoes.sort((a,b)=>a.minuto-b.minuto);
 return {...gols,resultado:gols.pro>gols.contra?'V':gols.pro<gols.contra?'D':'E',finalizacoes};
}
export function placarFinalizacoesHistoria(a,b,mando,rng){
 return simularFinalizacoesHistoria(taxasPartidaTecnico(a,b,mando),rng);
}
export function nomearFinalizacoes(finalizacoes,pro,contra){
 return finalizacoes.map(({lado,...f})=>({...f,time:lado==='pro'?pro:contra}));
}
export function cronologiaDasFinalizacoes(jogo){
 if(!Array.isArray(jogo.finalizacoes))return null;
 const fs=jogo.finalizacoes;
 if(fs.some(f=>![jogo.casa,jogo.fora].includes(f.time)||!Number.isInteger(f.minuto)||f.minuto<1||f.minuto>120||!['gol','defesa','fora'].includes(f.desfecho)||!Number.isFinite(f.xg)||f.xg<=0||f.xg>=1))return null;
 const campo=placarCampoHistoria(jogo);
 if(fs.filter(f=>f.time===jogo.casa&&f.desfecho==='gol').length!==campo.golsCasa||fs.filter(f=>f.time===jogo.fora&&f.desfecho==='gol').length!==campo.golsFora)return null;
 let golsCasa=0,golsFora=0;
 return [...fs].sort((a,b)=>a.minuto-b.minuto).map(f=>{
  const lado=f.time===jogo.casa?'casa':'fora',gol=f.desfecho==='gol';
  if(gol){if(lado==='casa')golsCasa++;else golsFora++;}
  return {...f,lado,tipo:gol?'gol':'chute',golsCasa,golsFora,descricao:gol?'Gol':f.desfecho==='defesa'?'Finalização defendida':'Finalização para fora'};
 });
}
export function estatisticasFinalizacoes(jogo){
 if(!Array.isArray(jogo.finalizacoes))return null;
 return ['casa','fora'].map(lado=>{
  const fs=jogo.finalizacoes.filter(f=>f.time===jogo[lado]);
  return {time:jogo[lado],finalizacoes:fs.length,noAlvo:fs.filter(f=>f.desfecho!=='fora').length,xg:Math.round(fs.reduce((s,f)=>s+f.xg,0)*100)/100};
 });
}

/**
 * Pressão por período (ideia do LigaFoot): xG de cada time em blocos de 15 minutos.
 * Derivado das finalizações gravadas; nada novo entra no save.
 */
export function pressaoPorPeriodoHistoria(jogo){
 if(!Array.isArray(jogo?.finalizacoes)||!jogo.finalizacoes.length)return null;
 const faixas=[[1,15],[16,30],[31,45],[46,60],[61,75],[76,90]];
 const extra=Math.max(0,...jogo.finalizacoes.map(f=>Number(f.minuto)||0));
 if(extra>90)faixas.push([91,extra]);
 const blocos=faixas.map(([inicio,fim])=>{
  const fs=jogo.finalizacoes.filter(f=>f.minuto>=inicio&&f.minuto<=fim);
  const xg=lado=>Math.round(fs.filter(f=>f.time===jogo[lado]).reduce((n,f)=>n+(f.xg||0),0)*100)/100;
  const casa=xg('casa'),fora=xg('fora'),total=casa+fora;
  return {inicio,fim,casa,fora,partCasa:total?casa/total:.5};
 });
 return blocos;
}

// Substituições e disciplina são resolvidas antes das finalizações do minuto.
export function ordenarEventosHistoria(eventos){
 const ordem={substituicao:0,amarelo:1,vermelho:2,lesao:2,recomposicao:2};
 let golsCasa=0,golsFora=0;
 return [...eventos].sort((a,b)=>a.minuto-b.minuto||(ordem[a.tipo]??3)-(ordem[b.tipo]??3)).map(e=>{
  if(e.tipo==='gol'){if(e.lado==='casa')golsCasa++;else golsFora++;}
  return {...e,golsCasa,golsFora};
 });
}
