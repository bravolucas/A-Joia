import React from 'react';
import {lugarNoCampo,nomeCurto} from './ElencoSignature.jsx';
import {NOMES_POSICOES} from './mercadoPesquisa.js';
import {CartaoAtleta} from './uiMercado.jsx';

const lista=n=>n.length<2?String(n[0]??''):n.slice(0,-1).join(', ')+' e '+n.at(-1);
const qtd=(n,fim)=>`${n===1?'Falta':'Faltam'} ${n} ${fim}.`;
export function situacaoDaPosicao(n){
 if(!n||n.prioridade==='coberta')return 'Posição coberta.';
 if(n.prioridade==='urgente')return qtd(Math.max(n.faltantes,n.xiAbertas,1),'agora');
 if(n.prioridade==='alta')return qtd(Math.max(n.proximaFalta,n.proximaXI,1),'para o próximo ano');
 return 'Hora de pensar em quem vem depois.';
}
/** Reforços a partir do campo: a posição laranja pede gente. */
export default function MercadoReforcos({titulares,necessidades,posicao,onPosicao,candidatos,cabem,total,atual,onAbrir,onVerTodos,ficha}){
 const vagas=titulares.map(j=>j.setor),pede=new Map(necessidades.filter(n=>n.prioridade!=='coberta').map(n=>[n.posicao,n])),n=necessidades.find(x=>x.posicao===posicao);
 const fora=[...pede.keys()].filter(p=>!vagas.includes(p)),seus=titulares.filter(j=>j.id!==null&&j.setor===posicao).map(j=>j.ovr);
 return <div className="mk-reforcos">
  <div className="mk-campo"><div className="ele-campo"><svg viewBox="0 0 340 460" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M0 230H340 M70 0V74H270V0 M70 460V386H270V460"/><circle cx="170" cy="230" r="46"/></svg>
   <ol aria-label="Seu time por posição">{titulares.map((j,i)=>{const [x,y]=lugarNoCampo(vagas,i),falta=pede.has(j.setor);return <li key={i} style={{left:x+'%',top:y+'%'}} className={falta?'mk-pede':undefined}><button type="button" aria-pressed={j.setor===posicao} aria-label={`${NOMES_POSICOES[j.setor]||j.setor}: ${j.id===null?'vaga em aberto':j.nome+', OVR '+j.ovr}${falta?'. '+situacaoDaPosicao(pede.get(j.setor)):''}`} onClick={()=>onPosicao(j.setor)}><b>{j.id===null?'?':j.ovr}</b><span>{j.id===null?'Em aberto':nomeCurto(j.nome)}</span><small>{j.setor}</small></button></li>;})}</ol></div>
   <p className="mk-chave"><i aria-hidden="true"/>{pede.size?'Precisa de reforço':'Nenhuma posição pede reforço agora'}</p>
   {fora.length>0&&<div className="mk-lugares" role="group" aria-label="Outras posições que pedem reforço">{fora.map(p=><button type="button" key={p} aria-pressed={p===posicao} onClick={()=>onPosicao(p)}>{NOMES_POSICOES[p]||p}</button>)}</div>}</div>
  {ficha||<section className="mk-candidatos" aria-label={`Opções para ${NOMES_POSICOES[posicao]||posicao}`}>
   <header><div><h2>{NOMES_POSICOES[posicao]||posicao}</h2><p>{situacaoDaPosicao(n)}{seus.length===1?` Seu titular tem ${seus[0]}.`:seus.length>1?` Seus titulares têm ${lista(seus)}.`:''}</p></div><button type="button" onClick={onVerTodos}>Ver todos ({total.toLocaleString('pt-BR')})</button></header>
   <p className="mk-rodape">{cabem?'Cabem no seu caixa e no seu limite de salários. Quem já tem relatório vem primeiro.':'Ninguém desta posição cabe no seu orçamento hoje. Estes são os de menor valor.'}</p>
   <div className="mk-lista">{candidatos.map(j=><CartaoAtleta key={j.id} j={j} atual={atual===j.id} onAbrir={onAbrir}/>)}</div>
   {!candidatos.length&&<p className="mk-vazio">Nenhum jogador desta posição no cadastro.</p>}
  </section>}
 </div>;
}
