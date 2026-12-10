// Mede eventos comprovados; placar 0–3 sozinho nunca é evidência de W.O.
import {jogosDaEdicao} from './mundoVivo.js';
export function auditarEmergenciaEdicaoHistoria(edicao){
 const r={jogos:0,comEvidencia:0,semEvidencia:0,woInicial:0,woBilateral:0,interrompidos:0,equipeReduzida:0,violacoes:[],porClube:{}};
 for(const j of jogosDaEdicao(edicao)){
  r.jogos++;
  const e=j.dinamicaHistoria?.encerramento,fs=j.sumula||[],wo=fs.map(f=>!!f?.woInicialHistoria);
  const inicial=e?.antesDoInicio===true||wo.some(Boolean);
  const numeros=j.dinamicaHistoria?.periodos?.[0]?.jogadores;
  const nPro=j.escalacao?.cadastroConfirmadoHistoria?j.escalacao.titulares.filter(x=>x.jogador?.id!=null).length:null;
  const nContra=j.dinamicaHistoria?.adversarioConfirmadoHistoria?j.dinamicaHistoria.numeroInicialAdversarioHistoria:null;
  const ns=[...fs.map(f=>Number.isInteger(f?.titulares)?f.titulares:null),nPro,nContra].filter(Number.isInteger);
  const evidencia=inicial||!!e||ns.length>0||!!numeros;
  if(evidencia)r.comEvidencia++;else r.semEvidencia++;
  if(inicial){
   r.woInicial++;
   const lados=e?.antesDoInicio?e.lados||[]:wo.flatMap((v,i)=>v?[i===0?'casa':'fora']:[]);
   if(lados.length===2)r.woBilateral++;
   const clubes=e?.antesDoInicio?lados.map(l=>j.dinamicaHistoria?.[l]).filter(Boolean):lados.map(l=>j[l]);
   for(const nome of clubes)r.porClube[nome]=(r.porClube[nome]||0)+1;
   const correto=lados.length===2?j.golsCasa===0&&j.golsFora===0:(j.golsCasa===0&&j.golsFora===3)||(j.golsCasa===3&&j.golsFora===0);
   if(!correto||j.finalizacoes?.length||j.participantesHistoria?.length||fs.some(f=>f?.minutos?.length)||j.lancesAtletas?.some(f=>f?.ids?.length||f?.gols?.length))r.violacoes.push({casa:j.casa,fora:j.fora,rodada:j.rodada,motivo:'W.O. inicial com placar ou participação incompatível'});
   if(e?.antesDoInicio&&lados.some(l=>Number.isInteger(e.jogadores?.[l])&&e.jogadores[l]>=7)||wo.some((v,i)=>v&&Number.isInteger(fs[i]?.titulares)&&fs[i].titulares>=7))r.violacoes.push({casa:j.casa,fora:j.fora,rodada:j.rodada,motivo:'W.O. com sete ou mais elegíveis'});
  }else{
   if(e)r.interrompidos++;
   if(ns.some(n=>n>=7&&n<11))r.equipeReduzida++;
   if(ns.some(n=>n<7))r.violacoes.push({casa:j.casa,fora:j.fora,rodada:j.rodada,motivo:'Partida iniciada com cadastro confirmado inferior a sete'});
  }
 }
 return r;
}
export function auditarEmergenciaAnoHistoria(universo,ano){
 const total={jogos:0,comEvidencia:0,semEvidencia:0,woInicial:0,woBilateral:0,interrompidos:0,equipeReduzida:0,violacoes:[],porClube:{},competicoes:[]};
 for(const e of universo?.edicoes||[]){
  if(e.ano!==ano||!e.jogos)continue;
  const r=auditarEmergenciaEdicaoHistoria(e);
  for(const k of ['jogos','comEvidencia','semEvidencia','woInicial','woBilateral','interrompidos','equipeReduzida'])total[k]+=r[k];
  for(const [nome,n] of Object.entries(r.porClube))total.porClube[nome]=(total.porClube[nome]||0)+n;
  total.violacoes.push(...r.violacoes.map(v=>({...v,competicao:e.nome})));
  total.competicoes.push({nome:e.nome,jogos:r.jogos,comEvidencia:r.comEvidencia,woInicial:r.woInicial,equipeReduzida:r.equipeReduzida});
 }
 return total;
}
