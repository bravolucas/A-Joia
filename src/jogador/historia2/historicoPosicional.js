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
  if(!j||!txt(j.id)||ids.has(j.id)||!txt(j.competicao)||!txt(j.casa)||!txt(j.fora)||j.casa===j.fora||![j.casa,j.fora].includes(t.clube)||![90,120].includes(j.duracao)||!int(j.golsCasa)||!int(j.golsFora))return null;
  ids.add(j.id);
  const f=j.ficha;
  if(f!=null&&(typeof f!=='object'||Array.isArray(f)))return null;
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

// H14/H15: acumulados das amostras, sem transformar temporadas ausentes em zeros.
export function acumularPosicionalH14(temporadas,duplicados=[]){
 if(!Array.isArray(temporadas))return null;
 const contagem=new Map();
 for(const t of temporadas)if(Number.isInteger(t?.ano))contagem.set(t.ano,(contagem.get(t.ano)||0)+1);
 const excluidos=new Set([...duplicados,...[...contagem].filter(([,n])=>n>1).map(([ano])=>ano)]);
 const unicas=temporadas.filter(t=>Number.isInteger(t?.ano)&&!excluidos.has(t.ano));
 const amostras=unicas.filter(t=>t.posicional?.fichasSimuladas>0);
 if(!amostras.length)return null;
 const soma=(ts,fn)=>{const ns=ts.map(fn).filter(int);return ns.length?ns.reduce((a,b)=>a+b,0):null;};
 const calcular=ts=>{
  const totais=Object.fromEntries(['passesTentados','passesCertos','desarmes','interceptacoes'].map(k=>[k,soma(ts,t=>t.posicional.totais[k])]));
  const minutos=soma(ts,t=>t.posicional.taxas.minutosAmostra),alvos=soma(ts,t=>t.posicional.taxas.chutesNoAlvoRegistrados),defesas=soma(ts,t=>t.posicional.defesasRegistradas);
  return {temporadas:ts.length,temporadasCompletas:ts.filter(t=>t.posicional.temporadaCompleta).length,fichas:soma(ts,t=>t.posicional.fichasSimuladas),fichasGoleiro:soma(ts,t=>t.posicional.fichasGoleiro),totais,defesasRegistradas:defesas,golsSofridosRegistrados:soma(ts,t=>t.posicional.golsSofridosRegistrados),
   taxas:{minutosAmostra:minutos,acertoPasses:totais.passesTentados>0?arredondar(100*totais.passesCertos/totais.passesTentados,1):null,desarmes90:minutos>0?arredondar(totais.desarmes*90/minutos,2):null,interceptacoes90:minutos>0?arredondar(totais.interceptacoes*90/minutos,2):null,chutesNoAlvoRegistrados:alvos,percentualDefesas:alvos>0?arredondar(100*defesas/alvos,1):null}};
 };
 const grupos=new Map();
 for(const t of amostras){const pos=t.posicao||'Desconhecida';if(!grupos.has(pos))grupos.set(pos,[]);grupos.get(pos).push(t);}
 const porPosicao=[...grupos].sort(([a],[b])=>a.localeCompare(b)).map(([posicao,ts])=>{
  const completas=ts.filter(t=>t.posicional.temporadaCompleta);
  const melhor=(lista,fn)=>{const ordenadas=lista.map(t=>({ano:t.ano,clube:t.clube,valor:fn(t)})).filter(x=>int(x.valor)).sort((a,b)=>b.valor-a.valor||a.ano-b.ano);return ordenadas[0]??null;};
  const recordes=Object.fromEntries(['passesCertos','desarmes','interceptacoes'].map(k=>[k,melhor(completas,t=>t.posicional.totais[k])]));
  if(posicao==='GOL')recordes.defesas=melhor(completas.filter(t=>t.posicional.goleiroCompleto),t=>t.posicional.defesasRegistradas);
  return {posicao,...calcular(ts),recordes};
 });
 return {versao:1,...calcular(amostras),temporadasRegistradas:contagem.size,anosExcluidos:[...excluidos].sort((a,b)=>a-b),completa:!excluidos.size&&amostras.length===unicas.length&&amostras.every(t=>t.posicional.temporadaCompleta),porPosicao,escopo:'Amostra de clubes; recordes apenas de temporadas completas. Defesas somente de jogos com finalizações verificadas.'};
}
