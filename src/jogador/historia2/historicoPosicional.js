// H14: projeção somente de leitura das fichas posicionais já gravadas.
import {resumirPosicionalH6,validarPosicionalH6} from './estatisticasPosicionais.js';
const int=x=>Number.isSafeInteger(x)&&x>=0;
const txt=x=>typeof x==='string'&&x.trim().length>0;
const arredondar=(x,casas)=>Math.round(x*10**casas)/10**casas;
// Denominadores correspondem às mesmas fichas dos numeradores, nunca ao total legado.
function taxasDaAmostra(ps,resumo){
 const validas=ps.filter(j=>j.ficha?.jogou&&j.ficha.posicional);
 const minutos=validas.reduce((s,j)=>s+j.ficha.minutos,0);
 const alvos=validas.reduce((s,j)=>s+(j.ficha.posicional.goleiro?.chutesNoAlvo??0),0);
 const t=resumo.totais;
 return {minutosAmostra:validas.length?minutos:null,
  acertoPasses:t.passesTentados>0?arredondar(100*t.passesCertos/t.passesTentados,1):null,
  desarmes90:minutos>0?arredondar(t.desarmes*90/minutos,2):null,
  interceptacoes90:minutos>0?arredondar(t.interceptacoes*90/minutos,2):null,
  chutesNoAlvoRegistrados:resumo.fichasGoleiro?alvos:null,
  percentualDefesas:alvos>0?arredondar(100*resumo.defesasRegistradas/alvos,1):null};
}
export function projetarPosicionalTemporadaH14(t,atletaId){
 const h=t?.livroH6,p=h?.perfilProducao;
 if(!txt(atletaId)||h?.versao!==1||h.conflito||h.atletaId!==atletaId||h.ano!==t.ano||h.clube!==t.clube||p?.modo!=='ativo'||p.posicional!==1||p.atletaId!==atletaId||p.ano!==t.ano||p.clube!==t.clube||p.posicao!==t.posicao||!Array.isArray(h.partidas)||!h.partidas.length)return null;
 const ids=new Set(),grupos=new Map(),ps=[];
 for(const j of h.partidas){
  if(!j||!txt(j.id)||ids.has(j.id)||!txt(j.competicao)||j.casa===j.fora||![j.casa,j.fora].includes(t.clube)||![90,120].includes(j.duracao)||!int(j.golsCasa)||!int(j.golsFora))return null;
  ids.add(j.id);
  const f=j.ficha;
  if(f&&(!int(f.minutos)||f.minutos>j.duracao||typeof f.jogou!=='boolean'||f.jogou!==(f.minutos>0)||!int(f.gols)||!int(f.assistencias)||f.gols+f.assistencias>(j.casa===t.clube?j.golsCasa:j.golsFora)||(!f.jogou&&f.gols+f.assistencias!==0)))return null;
  const pos=f?.jogou?validarPosicionalH6(f.posicional):null;
  // Não aceitar atribuição ao goleiro se o próprio registro a contradiz.
  if(pos?.goleiro&&(t.posicao!=='GOL'||f.titular!==true||f.minutos!==j.duracao||pos.goleiro.golsSofridos!==(j.casa===t.clube?j.golsFora:j.golsCasa)))pos.goleiro=null;
  const jogo={...j,ficha:f?{...f,posicional:pos}:null};
  ps.push(jogo);if(!grupos.has(j.competicao))grupos.set(j.competicao,[]);grupos.get(j.competicao).push(jogo);
 }
 const resumo=resumirPosicionalH6(ps);
 const a=t.conciliacaoEstatisticasH6;
 const partidasConciliadas=a?.versao===1&&a.aplicado===true&&a.partidas===ps.length&&Array.isArray(a.problemas)&&!a.problemas.length&&a.totais?.jogos===resumo.participacoes&&a.totais?.minutos===ps.reduce((s,j)=>s+(j.ficha?.minutos??0),0)&&a.totais?.gols===ps.reduce((s,j)=>s+(j.ficha?.gols??0),0)&&a.totais?.assist===ps.reduce((s,j)=>s+(j.ficha?.assistencias??0),0);
 const temporadaCompleta=partidasConciliadas&&resumo.completa;
 const competicoes=[...grupos].map(([id,jogos])=>{
  const r=resumirPosicionalH6(jogos);
  return {id,nome:id==='liga'?(t.ligaNome||'Liga nacional'):id,partidas:jogos.length,...r,taxas:taxasDaAmostra(jogos,r)};
 });
 return {...resumo,partidas:ps.length,temporadaCompleta,taxas:taxasDaAmostra(ps,resumo),goleiroCompleto:t.posicao==='GOL'&&temporadaCompleta&&resumo.participacoes>0&&resumo.fichasGoleiro===resumo.participacoes,competicoes,escopo:'Clube; ações posicionais simuladas. Defesas somente de finalizações registradas.'};
}
