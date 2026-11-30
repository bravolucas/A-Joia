import React from 'react';
import {coresDaPartida} from './coresPartida.js';
import {resumoPartida} from './cronologiaPartida.js';
import './ResumoPartida.css';
const TIPOS={gol:'Gol',entrada:'Entrada em campo',substituicao:'Substituição',var:'VAR',amarelo:'Cartão amarelo',vermelho:'Cartão vermelho',lesao:'Lesão',defesa:'Defesa',chance:'Chance',chute:'Chute',falta:'Falta',lance:'Lance'};
const DESCRICOES={entrada:'Você entrou em campo',gol:'Seu gol',assistencia:'Com sua assistência'};
const ICONES={gol:'⚽',entrada:'↗',substituicao:'↔',var:'📺',amarelo:'🟨',vermelho:'🟥',lesao:'✚',defesa:'🛡',chance:'!',chute:'•',falta:'•',lance:'·'};

export function ParticipacaoPartida({lances, compacto = false}) {
 const jogou = typeof lances?.jogou === 'boolean' ? lances.jogou :
  Number.isFinite(lances?.minutos) && lances.minutos > 0 ? true : undefined;
 const status = jogou === false ? 'ausente' : jogou !== true ? 'desconhecido' :
  lances.titular === true ? 'titular' : lances.titular === false ? 'reserva' : 'jogou';
 const rotulo = {
  ausente: 'Não jogou', desconhecido: 'Participação não registrada',
  titular: 'Titular', reserva: 'Entrou em campo', jogou: 'Jogou',
 }[status];
 const minutos = jogou === false ? 0 : lances?.minutos;
 return <section className={`resumo-partida-individual${compacto?' resumo-partida-individual-compacto':''}`}
  aria-label="Sua participação na partida" data-status={status}>
  <div className="resumo-participacao-identidade">
   {!compacto&&<span className="resumo-participacao-rotulo">Sua participação</span>}
   <strong className="resumo-participacao-status">{rotulo}</strong>
  </div>
  {jogou !== undefined&&<dl className="resumo-participacao-numeros">
   <div className="resumo-participacao-minutos"><dt>Minutos</dt><dd>{Number.isFinite(minutos)?minutos:'—'}</dd></div>
   {!compacto&&jogou&&<>
    <div><dt>Gols</dt><dd>{lances.gols??0}</dd></div>
    <div><dt>Assistências</dt><dd>{lances.assist??0}</dd></div>
   </>}
  </dl>}
 </section>;
}

export default function ResumoPartida({jogo,usuario,lances,penaltis=false,vencedor,mostrarParticipacao=true,separarTimes=true}){
 const resumo=resumoPartida(jogo,usuario,lances);
 if(!resumo)return null;
 const {eventos,semMinuto,completo}=resumo;
 return <section className={`resumo-partida${separarTimes?' resumo-partida-duelo':''}`} style={separarTimes?coresDaPartida(jogo.casa,jogo.fora,jogo.corCasa,jogo.corFora):undefined} aria-label="Resumo da partida" data-cronologia={completo?'completa':'parcial'}>
  {mostrarParticipacao&&<ParticipacaoPartida lances={lances}/>}
  <header className="resumo-partida-topo"><strong>Lances da partida</strong>{!separarTimes&&<small>{jogo.casa} · {jogo.fora}</small>}</header>
  {!eventos.some(e=>e.tipo==='gol')&&jogo.golsCasa+jogo.golsFora===0&&<p className="resumo-partida-vazio">Nenhum gol na partida.</p>}
  {separarTimes&&<div className="resumo-duelo-cabecalho"><div data-lado="casa"><small>MANDANTE</small><strong>{jogo.casa}</strong></div><span aria-hidden="true">×</span><div data-lado="fora"><small>VISITANTE</small><strong>{jogo.fora}</strong></div></div>}
  <ol className="resumo-partida-lista">{eventos.map((e,i)=>{
   const descricao=e.descricao||DESCRICOES[e.participacao];
   return <li key={i} data-evento={e.tipo} data-lado={e.lado||'neutro'} data-participacao={e.participacao||'nenhuma'} className={e.participacao?'resumo-partida-destaque':''}>
   <time>{e.minuto}'</time><div className="resumo-evento">
    <span aria-hidden="true" className="resumo-partida-icone">{ICONES[e.tipo]||'·'}</span>
    <div className="resumo-evento-texto"><strong>{e.time||'Partida'}</strong><span className="resumo-tipo-evento">{TIPOS[e.tipo]||'Lance'}</span>{descricao&&descricao!==TIPOS[e.tipo]&&<span className="resumo-descricao-evento">{descricao}</span>}
    {completo&&e.tipo==='gol'&&<b className="resumo-partida-placar" aria-label={`Placar ${e.golsCasa} a ${e.golsFora}`}>{e.golsCasa} × {e.golsFora}</b>}</div>
   </div>
  </li>
  })}</ol>
  {!!semMinuto?.length&&<div className="resumo-partida-legado"><small>Gols sem minuto registrado (partida anterior)</small>{semMinuto.map(e=><p key={e.time}>{e.time}: {e.quantidade} {e.quantidade===1?'gol':'gols'}</p>)}</div>}
  {penaltis&&<div className="resumo-partida-penaltis"><strong>Decisão nos pênaltis</strong><span>{vencedor?`${vencedor} venceu a disputa.`:'Disputa de pênaltis.'} Não altera o placar dos gols da partida.</span></div>}

 </section>;
}
