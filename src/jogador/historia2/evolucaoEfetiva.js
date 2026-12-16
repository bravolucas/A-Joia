// H4 — nível experimental de liga e reconciliação única no fechamento.
// Não acrescenta crescimento mensal por cima da curva natural anual integral.
import {projetarCicloH} from './cicloTemporada.js';
import {calcOVR} from '../../comum/lib.js';
const attrs=['velocidade','finalizacao','passe','drible','defesa','fisico'];
const faixa=v=>Number.isFinite(v)&&v>=1&&v<=99;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const arred=v=>Math.round(v*1000)/1000;
const teto=p=>p>85?Math.round(85+(p-85)*.55):p;
export function iniciarEvolucaoH4(c,card){
 if(c?.historia2?.versao!==1||c.historia2.ativo!==true||c.historia2.motorLiga!==1||c.historia2.motorEvolucao!==1||c.tecnico||c.aposentado||card?.escalacaoH?.atletaId!==c.museuId||card.baseH4?.id!==c.museuId||card.ano!==c.ano||card.baseH4.ano!==card.ano||Object.hasOwn(card,'evolucaoH4'))return card;
 if(!attrs.every(a=>faixa(c.attrs?.[a])&&faixa(c.potencial?.[a])))return card;
 return {...card,evolucaoH4:{versao:1,atletaId:c.museuId,ano:c.ano,clube:card.clube,posicao:c.posicao,base:{...card.baseH4.base},tetos:Object.fromEntries(attrs.map(a=>[a,teto(c.potencial[a])]))}};
}
function estado(card){
 const e=card?.evolucaoH4,h=card?.livroH6,b=card?.baseH4;
 if(e?.versao!==1||h?.versao!==1||h.conflito||e.atletaId!==h.atletaId||e.atletaId!==b?.id||e.ano!==card.ano||e.ano!==b.ano||e.clube!==card.clube||e.posicao!==b.posicao||!attrs.every(a=>faixa(e.base?.[a])&&e.base[a]===b.base?.[a]&&faixa(e.tetos?.[a])))return null;
 const ciclo=projetarCicloH(card),p=ciclo?.projecao;
 if(!p||!Number.isInteger(p.mesesObservados)||p.mesesObservados<1||p.mesesObservados>12||!attrs.every(a=>Number.isFinite(p.saldo?.[a])))return null;
 return {e,p,ciclo};
}
function limitarDelta(base,delta,teto){
 // Não penalizar nível já superior ao teto por mudança de regra.
 return clamp(base+delta,Math.min(base,40),Math.max(base,teto))-base;
}
export function nivelMensalH4(card){
 const s=estado(card);if(!s)return null;
 const {e,p}=s;
 const saldo=Object.fromEntries(attrs.map(a=>[a,arred(limitarDelta(e.base[a],p.saldo[a],e.tetos[a]))]));
 const atributos=Object.fromEntries(attrs.map(a=>[a,Math.round(e.base[a]+saldo[a])]));
 const calcular=a=>calcOVR({...a,fintas:3,pernaRuim:3},e.posicao);
 const deltaOvr=calcular(atributos)-calcular(e.base);
 if(!Number.isFinite(deltaOvr))return null;
 return {meses:p.mesesObservados,saldo,atributos,deltaOvr,escopo:'nível efetivo experimental na disputa de liga'};
}
export function reconciliarEvolucaoH4(c,card,novos,potEfetivo){
 const s=estado(card),v=c?.historia2;
 if(!s||v?.versao!==1||v.ativo!==true||v.motorEvolucao!==1||v.motorLiga!==1||c.museuId!==s.e.atletaId||c.ano!==s.e.ano||c.posicao!==s.e.posicao||c.tecnico||c.aposentado||!card.ligaPropria?.concluida||Object.hasOwn(card,'conciliacaoH4'))return null;
 const {p,ciclo}=s,meses=p.mesesObservados;
 // A parcela anual sem evidência continua com a curva legada. Meses
 // projetados já têm taxa mensal /12: nunca multiplicar seu saldo por 12.
 if(ciclo.janelas.some(j=>j.estado==='aberta')||!attrs.every(a=>faixa(c.attrs?.[a])&&faixa(novos?.[a])&&faixa(potEfetivo?.[a])))return null;
 const fracao=meses/12,atributos={},deltaMensal={},deltaAnualRestante={};
 for(const a of attrs){
  const base=c.attrs[a],limite=Math.max(base,potEfetivo[a]);
  const mensal=limitarDelta(base,p.saldo[a],potEfetivo[a]),restante=(novos[a]-base)*(1-fracao);
  atributos[a]=Math.round(clamp(base+mensal+restante,Math.min(base,40),limite));
  deltaMensal[a]=arred(mensal);deltaAnualRestante[a]=arred(restante);
 }
 return {versao:1,meses,fracaoAnualSubstituida:fracao,atributos,deltaMensal,deltaAnualRestante,aplicado:true,metodo:'saldo-mensal-mais-curva-anual-proporcional'};
}
