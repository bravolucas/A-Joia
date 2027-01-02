import React from 'react';
import CampoCamisas from './CampoCamisas.jsx';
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
/** Reforços a partir do campo: a camisa com a placa laranja pede gente. */
export default function MercadoReforcos({clube,formacao,titulares,necessidades,posicao,onPosicao,candidatos,cabem,total,atual,onAbrir,onVerTodos,ficha}){
 const vagas=titulares.map(j=>j.setor),pede=new Map(necessidades.filter(n=>n.prioridade!=='coberta').map(n=>[n.posicao,n])),n=necessidades.find(x=>x.posicao===posicao);
 const fora=[...pede.keys()].filter(p=>!vagas.includes(p)),seus=titulares.filter(j=>j.id!==null&&j.setor===posicao).map(j=>j.ovr);
 return <div className="mk-reforcos">
  <div className="mk-campo">{titulares.length===11&&<CampoCamisas clube={clube} formacao={formacao} rotulo="Seu time por posição" atual={posicao} onAtleta={onPosicao} onVaga={onPosicao} onze={titulares.map(j=>{const falta=pede.has(j.setor);return {chave:j.setor,nome:j.id===null?null:j.nome,nota:j.id===null?'?':j.ovr,pede:falta,rotulo:`${NOMES_POSICOES[j.setor]||j.setor}: ${j.id===null?'vaga em aberto':j.nome+', OVR '+j.ovr}${falta?'. '+situacaoDaPosicao(pede.get(j.setor)):''}`};})}/>}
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
