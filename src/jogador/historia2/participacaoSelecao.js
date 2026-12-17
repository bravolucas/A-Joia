// H12: registro internacional separado do livro de clube H6.
// Só copia a ficha que o motor de seleção efetivamente produziu.
import {fichaParticipacaoH6} from './participacao.js';
const str=x=>typeof x==='string'&&x.trim()?x:null;
const int=x=>Number.isSafeInteger(x)&&x>=0?x:null;
const scopes=new Set(['copaMundo','continentalSelecao','amistosos']);
const arr=x=>Array.isArray(x)?x:[];
function livro(card,nac){
 const h=card?.livroH6;
 if(h?.versao!==1||!str(h.atletaId)||h.ano!==card.ano||!str(nac))return null;
 const s=card.livroSelecaoH12;
 if(s===undefined)return {versao:1,atletaId:h.atletaId,ano:card.ano,nac,partidas:[]};
 return s?.versao===1&&s.atletaId===h.atletaId&&s.ano===card.ano&&s.nac===nac&&Array.isArray(s.partidas)?s:null;
}
function guardar(card,nac,registro){
 const l=livro(card,nac);if(!l)return card;
 const p=l.partidas.find(x=>x.id===registro.id);
 if(p)return JSON.stringify(p)===JSON.stringify(registro)?card:{...card,livroSelecaoH12:{...l,conflito:true}};
 return {...card,livroSelecaoH12:{...l,partidas:[...l.partidas,registro]}};
}
export function registrarSelecaoCompartilhadaH12(card,campanha,origem,lances){
 const copa=card?.copa,r=campanha?.resultado,j=r?.jogoExibido||r?.jogo;
 if(!copa?.convocado||!r||r.penaltisPendentes||!j||!str(origem)||!scopes.has(copa.tipo)||copa.tipo==='amistosos'||campanha.ano!==card.ano||campanha.tipo!==copa.tipo||campanha.usuario!==copa.label||!str(copa.nac))return card;
 const casa=str(j.casa),fora=str(j.fora),gp=int(j.golsCasa),gc=int(j.golsFora);
 if(!casa||!fora||casa===fora||![casa,fora].includes(copa.label)||gp===null||gc===null||j.agregado===true)return card;
 const ficha=fichaParticipacaoH6({...j,lances},copa.label);
 return guardar(card,copa.nac,{id:JSON.stringify([card.ano,copa.tipo,campanha.seed,origem]),tipo:copa.tipo,competicao:campanha.nome,adversario:casa===copa.label?fora:casa,golsPro:casa===copa.label?gp:gc,golsContra:casa===copa.label?gc:gp,duracao:j.prorrogacao?120:90,ficha,origem:'copa-compartilhada'});
}
export function registrarAmistososH12(card,nac){
 const t=card?.amistososSelecao;
 if(!t?.convocado||t.ano!==card.ano||t.elenco?.nac!==nac||!livro(card,nac))return card;
 let novo=card;
 for(const [i,j] of arr(t.partidas).entries()){
  const adv=str(j?.adv?.id)||str(j?.adv?.label),gp=int(j?.gp),gc=int(j?.gc);
  if(!adv||gp===null||gc===null)continue;
  const linhas=arr(j.elenco?.jogadores).filter(p=>p.id==='usuario');
  const p=linhas.length===1?linhas[0]:null;
  const ficha=p?fichaParticipacaoH6({casa:nac,fora:adv,golsCasa:gp,golsFora:gc,lances:{jogou:p.minutos>0,titular:p.titular,minutos:p.minutos,gols:p.gols,assist:p.assist,nota:p.nota}},nac):null;
  novo=guardar(novo,nac,{id:JSON.stringify([card.ano,'amistosos',i,adv]),tipo:'amistosos',competicao:t.nome,adversario:adv,golsPro:gp,golsContra:gc,duracao:90,ficha,origem:'sumula-amistoso'});
 }
 return novo;
}
export function resumirSelecaoH12(card,nac){
 const l=card?.livroSelecaoH12;
 if(l?.versao!==1||l.nac!==nac||l.ano!==card.ano||l.atletaId!==card.livroH6?.atletaId||!Array.isArray(l.partidas))return null;
 const escopos={};
 for(const tipo of scopes){
  const ps=l.partidas.filter(p=>p.tipo===tipo),fs=ps.filter(p=>p.ficha);
  if(!ps.length)continue;
  escopos[tipo]={partidas:ps.length,fichas:fs.length,jogos:fs.length?fs.filter(p=>p.ficha.jogou).length:null,minutos:fs.length?fs.reduce((s,p)=>s+p.ficha.minutos,0):null,gols:fs.length?fs.reduce((s,p)=>s+p.ficha.gols,0):null,assistencias:fs.length?fs.reduce((s,p)=>s+p.ficha.assistencias,0):null};
 }
 return {ano:l.ano,nac:l.nac,escopos,conflito:l.conflito===true,escopo:'partidas internacionais registradas; não integra totais de clube nem substitui estatísticas oficiais'};
}

// Conciliação final do arquivo oficial. Partidas automáticas (ex.: bronze)
// não ganham ficha inventada. A multiplicidade evita colapsar placares iguais.
export function reconciliarSelecaoEncerradaH12(card,campanha){
 const copa=card?.copa,nac=copa?.nac;
 if(!copa?.convocado||!scopes.has(copa.tipo)||copa.tipo==='amistosos'||campanha?.fase!=='fim'||campanha.resultado||campanha.ano!==card.ano||campanha.tipo!==copa.tipo||campanha.usuario!==copa.label||!str(campanha.seed)||!Array.isArray(campanha.jogosUsuario))return card;
 const l=livro(card,nac);if(!l||l.conflito)return card;
 const marcar=()=>({...card,livroSelecaoH12:{...l,conflito:true}});
 const assinatura=p=>JSON.stringify([p.adversario,p.golsPro,p.golsContra,p.duracao]);
 const mapa=new Map(),ids=new Set();
 for(const p of l.partidas){
  if(!p||!str(p.id)||ids.has(p.id))return marcar();
  ids.add(p.id);
  if(p.tipo!==copa.tipo)continue;
  if(p.competicao!==campanha.nome)return marcar();
  const k=assinatura(p);if(!mapa.has(k))mapa.set(k,[]);mapa.get(k).push(p);
 }
 const faltantes=[];
 for(const [i,j] of campanha.jogosUsuario.entries()){
  const casa=str(j?.casa),fora=str(j?.fora),gc=int(j?.golsCasa),gf=int(j?.golsFora);
  if(!casa||!fora||casa===fora||![casa,fora].includes(copa.label)||gc===null||gf===null||j.agregado===true)return marcar();
  const p={id:JSON.stringify([card.ano,copa.tipo,campanha.seed,'arquivo-oficial',i]),tipo:copa.tipo,competicao:campanha.nome,adversario:casa===copa.label?fora:casa,golsPro:casa===copa.label?gc:gf,golsContra:casa===copa.label?gf:gc,duracao:j.prorrogacao?120:90,ficha:null,origem:'arquivo-oficial'};
  const k=assinatura(p);
  if(mapa.get(k)?.length)mapa.get(k).shift();else faltantes.push(p);
 }
 if([...mapa.values()].some(ps=>ps.length)||faltantes.some(p=>ids.has(p.id)))return marcar();
 let novo=card;
 for(const p of faltantes)novo=guardar(novo,nac,p);
 return novo;
}
