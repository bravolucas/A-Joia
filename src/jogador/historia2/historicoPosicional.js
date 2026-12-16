// H14: projeção somente de leitura das fichas posicionais já gravadas.
import {resumirPosicionalH6,validarPosicionalH6} from './estatisticasPosicionais.js';
const int=x=>Number.isSafeInteger(x)&&x>=0;
const txt=x=>typeof x==='string'&&x.trim().length>0;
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
 const competicoes=[...grupos].map(([id,jogos])=>({id,nome:id==='liga'?(t.ligaNome||'Liga nacional'):id,partidas:jogos.length,...resumirPosicionalH6(jogos)}));
 return {...resumo,partidas:ps.length,temporadaCompleta,competicoes,escopo:'Clube; ações posicionais simuladas. Defesas somente de finalizações registradas.'};
}
