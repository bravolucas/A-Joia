import './BaseH3.css';
import React from 'react';
import {focosFormacaoH3,interesseClubeBaseH3,mediaAmistososBaseH3,relatorioObservadorH3,resultadoBaseH3} from './historia2/formacaoSelecaoFinancas.js';
import {chanceLanceBaseH3,lanceBaseH3} from './historia2/lancesBaseH3.js';

// H3 — etapa opcional da base: avaliações, três amistosos com decisão e resposta dos clubes.
const NOMES={velocidade:'Velocidade',drible:'Drible',finalizacao:'Finalização',passe:'Passe',defesa:'Defesa',fisico:'Físico'};
const INTERESSE={alto:'Quer muito você',moderado:'Está interessado',baixo:'Ainda tem dúvidas'};
const plural=(n,um,varios)=>`${n} ${n===1?um:varios}`;
const chanceTexto=n=>n>=.65?'boa chance':n>=.45?'chance média':'chance baixa';
function numeros(j){
 if(j.defesas!=null)return plural(j.defesas,'defesa','defesas');
 return [j.gols&&plural(j.gols,'gol','gols'),j.assistencias&&plural(j.assistencias,'assistência','assistências')].filter(Boolean).join(' · ');
}
export default function BaseH3({c,evento,ocupado,onAvaliar,onJogar}){
 const f=c.formacaoH3,r=resultadoBaseH3(c);
 if(!r)return null;
 const jogos=f.amistosos||[],avaliado=r.media!=null,terminou=mediaAmistososBaseH3(c)!=null,relatorio=relatorioObservadorH3(c);
 const lance=avaliado&&jogos.length<3?lanceBaseH3(f.posicao,jogos.length+1):null;
 const etapa=!avaliado?1:!terminou?2:3;
 const ofertas=(evento?.opcoes||[]).filter(o=>o.oferta?.clube);
 return <section className="rp-painel base-h3" aria-label="Avaliações da base">
  <small>Base · etapa {etapa} de 3</small>
  <h2>{etapa===1?'Mostre o que você sabe':etapa===2?`Amistoso ${jogos.length+1} de 3`:'Os clubes responderam'}</h2>
  {etapa===1&&<><p>Faça as três avaliações. Depois vêm três amistosos, e o seu desempenho define as propostas.</p>
   <div className="base-h3-opcoes">{focosFormacaoH3(f.posicao).map(a=>{const nota=r.sessoes.find(s=>s.atributo===a)?.nota;
    return <button type="button" key={a} disabled={ocupado||nota!=null} onClick={()=>onAvaliar(a)}><strong>{NOMES[a]||a}</strong><span>{nota!=null?`Nota ${nota}`:a===f.foco?'Seu ponto forte · avaliar':'Avaliar'}</span></button>;})}</div></>}
  {avaliado&&<p role="status">Avaliação: <strong>{r.media}</strong> de 100 · {r.resultado==='aprovado'?'aprovado':'em desenvolvimento'}</p>}
  {jogos.length>0&&<ul className="base-h3-jogos">{jogos.map(j=><li key={j.rodada}><div><strong>{j.golsEquipe} × {j.golsAdversario}</strong><span>{j.adversario}</span><b>Nota {j.nota}</b></div>{j.lance&&<p className={j.lance.sucesso?'ok':'ruim'}>{j.lance.texto}</p>}{numeros(j)&&<small>{numeros(j)}</small>}</li>)}</ul>}
  {lance&&<><p className="base-h3-lance">{lance.texto}</p>
   <div className="base-h3-opcoes">{lance.opcoes.map(o=><button type="button" key={o.id} disabled={ocupado} onClick={()=>onJogar(o.id)}><strong>{o.nome}</strong><span>{NOMES[o.atributo]} {Math.round(c.attrs?.[o.atributo]??0)} · {chanceTexto(chanceLanceBaseH3(o,c.attrs?.[o.atributo]))}</span><span>{o.id==='ousada'?'Ousada: vale muito, mas o erro pesa':'Segura: ganha ou perde pouco'}</span></button>)}</div></>}
  {relatorio&&<article aria-label="Relatório do observador"><h3>Relatório do observador · {relatorio.merito} de 100</h3>
   <p>{relatorio.recomendacao}. Ponto forte: {NOMES[relatorio.pontoForte]}. Precisa evoluir: {NOMES[relatorio.focoDesenvolvimento]}.</p>
   {f.recusas?.length>0&&<p className="ruim">{f.recusas.join(' e ')} {f.recusas.length>1?'viram seus jogos e não fizeram':'viu seus jogos e não fez'} proposta.</p>}
   <ul className="base-h3-clubes">{ofertas.map(o=><li key={o.id}><strong>{o.oferta.clube}</strong><span>{INTERESSE[interesseClubeBaseH3(c,o.oferta.forca)]||'Interesse não avaliado'}</span></li>)}</ul></article>}
  <p className="base-h3-nota">{terminou?'Escolha o seu primeiro clube abaixo.':'Se preferir, escolha um clube abaixo e pule esta etapa.'}</p>
 </section>;
}
