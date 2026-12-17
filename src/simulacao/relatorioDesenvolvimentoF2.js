import {lerHistoricoTemporadas} from './historicoJogadorMundo.js';
import {perfilDesenvolvimentoF2} from './desenvolvimentoAtletaHistoria.js';
import {potencialObservadoHistoria} from './perfilAtletaHistoria.js';
const ovr=n=>Number.isInteger(n)&&n>=1&&n<=99;
const contagem=n=>Number.isInteger(n)&&n>=0?n:null;
export function relatorioDesenvolvimentoF2(p){
 if(!p||(p.mundoId??p.id)==null)return null;
 const anos=new Map(),conflitos=new Set();
 for(const a of lerHistoricoTemporadas(p)){
  if(!Number.isInteger(a.ano)||!Number.isInteger(a.temporada)||!ovr(a.ovrInicial)||!ovr(a.ovrFinal)||conflitos.has(a.temporada))continue;
  const r={temporada:a.temporada,ano:a.ano,clube:a.clube,ovrInicial:a.ovrInicial,ovrFinal:a.ovrFinal,variacao:a.ovrFinal-a.ovrInicial,jogos:contagem(a.jogos)};
  if(anos.has(a.temporada)&&JSON.stringify(anos.get(a.temporada))!==JSON.stringify(r)){anos.delete(a.temporada);conflitos.add(a.temporada);continue;}
  anos.set(a.temporada,r);
 }
 const linhas=[...anos.values()].sort((a,b)=>a.temporada-b.temporada).slice(-5);
 const continua=linhas.every((a,i)=>i===0||a.temporada===linhas[i-1].temporada+1&&a.ovrInicial===linhas[i-1].ovrFinal);
 return {perfil:perfilDesenvolvimentoF2(p),potencialObservado:potencialObservadoHistoria(p),linhas,variacaoRegistrada:linhas.length?linhas.reduce((s,a)=>s+a.variacao,0):null,continua:!!linhas.length&&continua,conflitos:conflitos.size};
}
