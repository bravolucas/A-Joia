// H5/H7 — política experimental de participação na liga.
// Não altera o placar, o elenco de IA, a saúde ou o fechamento anual.
import {diagnosticarTitularidadeH5} from './titularidade.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const num=x=>Number.isFinite(x)?x:null;
export function prepararEscalacaoH(c,card,ovr){
 if(c?.historia2?.versao!==1||c.historia2.ativo!==true||c.historia2.motorLiga!==1||c.tecnico||c.aposentado||card?.livroH6?.atletaId!==c.museuId||card.ano!==c.ano||Object.hasOwn(card,'escalacaoH'))return card;
 const d=diagnosticarTitularidadeH5(c,ovr);if(!d||d.clube!==card.clube)return card;
 // A concorrência é um retrato do início da edição, não disponibilidade ao vivo.
 const rival=d.concorrentes.find(p=>p.disponivel);
 return {...card,escalacaoH:{versao:1,atletaId:c.museuId,ano:card.ano,clube:card.clube,ovr,
  rivalOvr:num(rival?.ovr),rivalNome:rival?.nome??null,confianca:num(d.confiancaProjeto),treinador:d.treinador?.nome??null}};
}
export function contextoEscalacaoH(card,rodada){
 const e=card?.escalacaoH,h=card?.livroH6,l=card?.ligaPropria;
 if(e?.versao!==1||h?.versao!==1||h.conflito||e.atletaId!==h.atletaId||e.clube!==card.clube||e.ano!==card.ano||!Array.isArray(h.partidas)||!Array.isArray(l?.rodadas)||!Number.isInteger(l.indice)||l.rodadas[l.indice]?.rodada!==rodada?.rodada||!Number.isFinite(rodada?.data)||!Number.isFinite(e.ovr))return null;
 const anteriores=l.rodadas.slice(0,l.indice),ids=new Map(h.partidas.filter(p=>p.competicao==='liga').map(p=>[p.id,p]));
 const fichas=anteriores.map(r=>{
  const p=ids.get(JSON.stringify([card.ano,'liga','liga|'+l.liga+'|'+r.rodada]));
  const f=p?.ficha;
  return p?.data===r.data&&p.casa===(r.casa?card.clube:r.adversario)&&p.fora===(r.casa?r.adversario:card.clube)&&f&&[f.minutos,f.gols,f.assistencias].every(v=>Number.isSafeInteger(v)&&v>=0)&&f.minutos<=90?f:null;
 });
 const recentes=fichas.slice(-5),validas=recentes.filter(Boolean);
 const janela=anteriores.map((r,i)=>({r,f:fichas[i]})).filter(x=>x.r.data>rodada.data-7/30&&x.r.data<=rodada.data);
 const minutos=janela.every(x=>x.f)?janela.reduce((n,x)=>n+x.f.minutos,0):null;
 const dias=anteriores.length?Math.max(0,(rodada.data-anteriores.at(-1).data)*30):null;
 const producao=validas.length>=3&&validas.length===recentes.length?validas.reduce((n,f)=>n+f.gols+f.assistencias,0)/validas.length:null;
 // Índice de carga de liga, não diagnóstico médico. Copas e seleção ainda
 // não entram; carga desconhecida não é tratada como descanso.
 const carga=minutos===null?null:clamp(minutos/180,0,1);
 const base=clamp(num(card.share)??.7,.05,.95);
 const disputa=e.rivalOvr===null?0:clamp((e.ovr-e.rivalOvr)*.018,-.22,.22);
 const confianca=e.confianca===null?0:clamp((e.confianca-50)*.002,-.1,.1);
 const forma=producao===null?0:clamp((producao-.35)*.08,-.04,.10);
 const desgaste=carga===null?0:carga*.20;
 return {titular:clamp(base+disputa+confianca+forma-desgaste,.08,.94),entrada:clamp(base+.18+disputa*.5-desgaste*.4,.15,.98),
  minutosRecentes:minutos,diasDesdeLiga:dias,carga,producao,treinador:e.treinador,rivalNome:e.rivalNome,escopo:'liga; concorrência inicial e carga parcial'};
}
export function decidirParticipacaoH(ctx,rng,{duracao=90}={}){
 if(!ctx||typeof rng!=='function'||!Number.isFinite(ctx.titular)||!Number.isFinite(ctx.entrada)||duracao!==90)return null;
 const titular=rng()<ctx.titular;
 if(!titular&&rng()>=ctx.entrada)return {jogou:false,titular:false,minutos:0,entrada:null,saida:null};
 if(titular){
  const troca=ctx.carga!==null&&ctx.carga>=.45&&rng()<ctx.carga*.65;
  const minutos=troca?60+Math.floor(rng()*21):90;
  return {jogou:true,titular:true,minutos,entrada:null,saida:troca?minutos:null};
 }
 const minutos=15+Math.floor(rng()*31);
 return {jogou:true,titular:false,minutos,entrada:91-minutos,saida:null};
}
