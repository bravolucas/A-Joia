// F14.3 — métricas individuais por 90 minutos a partir das súmulas arquivadas
// (lancesAtletas). Só contam jogos em que o atleta tem minutos registrados;
// partidas sem minutos entram apenas na cobertura, nunca na divisão.
import {indexarLances,atuacaoDoAtleta} from './lancesMundo.js';

export const MINUTOS_MINIMOS_POR90=270;
const vazio=()=>({jogos:0,jogosComMinutos:0,minutos:0,gols:0,assistencias:0,amarelos:0,vermelhos:0,defesas:0,golsSofridos:0,minutosSofridos:0,notas:0,somaNotas:0,goleiro:0});
const por90=(n,min)=>min>0?Math.round(n/min*90*100)/100:null;

/** Lê sob demanda as edições do universo; não grava nada no save. */
export function metricasPor90Atleta(c={},id,{ano=null}={}){
 const u=c?.tecnico?.universo||c?.universo||{},alvo=String(id),porAno=new Map();
 for(const edicao of u.edicoes||[]){
  if(ano!=null&&edicao?.ano!==ano)continue;
  let mapa=null;
  try{mapa=indexarLances(edicao);}catch{mapa=null;}
  if(!mapa)continue;
  for(const lista of mapa.values())for(const lados of lista)for(const ficha of lados||[]){
   const a=ficha?atuacaoDoAtleta(ficha,alvo):null;
   if(!a)continue;
   const r=porAno.get(edicao.ano)||vazio();
   r.jogos++;
   if(Number.isFinite(a.minutos)&&a.minutos>0){
    r.jogosComMinutos++;r.minutos+=a.minutos;r.gols+=a.gols||0;r.assistencias+=a.assistencias||0;
    r.amarelos+=a.amarelos||0;r.vermelhos+=a.vermelhos||0;
    if(Number.isFinite(a.defesas)){r.goleiro++;r.defesas+=a.defesas;}
    if(Number.isFinite(a.golsSofridos)){r.golsSofridos+=a.golsSofridos;r.minutosSofridos+=a.minutos;}
    if(Number.isFinite(a.nota)){r.notas++;r.somaNotas+=a.nota;}
   }
   porAno.set(edicao.ano,r);
  }
 }
 const total=vazio();
 for(const r of porAno.values())for(const k of Object.keys(total))total[k]+=r[k];
 const resumo=r=>({jogos:r.jogos,jogosComMinutos:r.jogosComMinutos,minutos:r.minutos,cobertura:r.jogos?r.jogosComMinutos/r.jogos:0,
  amostraSuficiente:r.minutos>=MINUTOS_MINIMOS_POR90,
  golsPor90:por90(r.gols,r.minutos),assistenciasPor90:por90(r.assistencias,r.minutos),participacoesPor90:por90(r.gols+r.assistencias,r.minutos),
  cartoesPor90:por90(r.amarelos+r.vermelhos,r.minutos),minutosPorGol:r.gols?Math.round(r.minutos/r.gols):null,
  defesasPor90:r.goleiro?por90(r.defesas,r.minutos):null,sofridosPor90:por90(r.golsSofridos,r.minutosSofridos),
  notaMedia:r.notas?Math.round(r.somaNotas/r.notas*100)/100:null,
  totais:{gols:r.gols,assistencias:r.assistencias,amarelos:r.amarelos,vermelhos:r.vermelhos}});
 return {...resumo(total),temporadas:[...porAno.entries()].sort((a,b)=>a[0]-b[0]).map(([a,r])=>({ano:a,...resumo(r)}))};
}
