import React from 'react';
import {coresDaPartida} from './coresPartida.js';
import {resumoPartida} from './cronologiaPartida.js';
import './ResumoPartida.css';
const TIPOS={gol:'Gol',entrada:'Entrada em campo',substituicao:'Substituição',var:'VAR',amarelo:'Cartão amarelo',vermelho:'Cartão vermelho',lesao:'Lesão',defesa:'Defesa',chance:'Chance',chute:'Chute',falta:'Falta',lance:'Lance'};
const ICONES={gol:'⚽',entrada:'↗',substituicao:'↔',var:'📺',amarelo:'🟨',vermelho:'🟥',lesao:'✚',defesa:'🛡',chance:'!',chute:'•',falta:'•',lance:'·'};

export function ParticipacaoJogador({lances}){
 return <div className="resumo-partida-individual" aria-label="Sua participação na partida"><small>{!lances?'Participação não registrada':!lances.jogou?'Você não entrou em campo':lances.titular?'Titular':lances.titular===false&&Number.isFinite(lances.minutos)?`Entrou no segundo tempo · ${lances.minutos} minutos`:'Participação registrada'}</small>{lances&&<div><span><b>{lances.minutos??'—'}</b>Minutos</span><span><b>{lances.gols||0}</b>Gols</span><span><b>{lances.assist||0}</b>Assistências</span></div>}</div>;
}

export default function ResumoPartida({jogo,usuario,lances,penaltis=false,vencedor,mostrarParticipacao=true,separarTimes=true}){
 const resumo=resumoPartida(jogo,usuario,lances);
 if(!resumo)return null;
 const {eventos,semMinuto,completo}=resumo;
 return <section className={`resumo-partida${separarTimes?' resumo-partida-duelo':''}`} style={separarTimes?coresDaPartida(jogo.casa,jogo.fora,jogo.corCasa,jogo.corFora):undefined} aria-label="Resumo da partida" data-cronologia={completo?'completa':'parcial'}>
  <header className="resumo-partida-topo"><strong>LANCES DA PARTIDA</strong><small>{jogo.casa} · {jogo.fora}</small></header>
  {mostrarParticipacao&&<ParticipacaoJogador lances={lances}/>}
  {jogo.escalacao?.titulares?.length>0&&<details>
    <summary>Escalação · {jogo.escalacao.clube}</summary>
    <ul>{jogo.escalacao.titulares.map(({vaga,jogador},i)=><li key={i}>{vaga} · {jogador?.nome||'Vaga aberta'}</li>)}</ul>
  </details>}
  {!eventos.some(e=>e.tipo==='gol')&&jogo.golsCasa+jogo.golsFora===0&&<p className="resumo-partida-vazio">Nenhum gol na partida.</p>}
  {separarTimes&&<div className="resumo-duelo-cabecalho"><div data-lado="casa"><small>MANDANTE</small><strong>{jogo.casa}</strong></div><span aria-hidden="true">×</span><div data-lado="fora"><small>VISITANTE</small><strong>{jogo.fora}</strong></div></div>}
  <ol className="resumo-partida-lista">{eventos.map((e,i)=><li key={i} data-evento={e.tipo} data-lado={e.lado||'neutro'} data-participacao={e.participacao||'nenhuma'} className={e.participacao?'resumo-partida-destaque':''}>
   <time>{e.minuto}'</time><div className="resumo-evento">
    <span aria-hidden="true" className="resumo-partida-icone">{ICONES[e.tipo]||'·'}</span>
    <div className="resumo-evento-texto"><strong>{e.time||'Partida'}</strong><span className="resumo-tipo-evento">{TIPOS[e.tipo]||'Lance'}</span><span className="resumo-descricao-evento">{e.autor?`${e.autor.nome}${e.assistencia?` · Assistência de ${e.assistencia.nome}`:''}`:e.descricao|| (e.tipo==='entrada'?'Você entrou em campo':e.participacao==='gol'?'Seu gol':e.participacao==='assistencia'?'Gol · com sua assistência':'Gol')}</span>
    {completo&&e.tipo==='gol'&&<b className="resumo-partida-placar" aria-label={`Placar ${e.golsCasa} a ${e.golsFora}`}>{e.golsCasa} × {e.golsFora}</b>}</div>
   </div>
  </li>)}</ol>
  {!!semMinuto?.length&&<div className="resumo-partida-legado"><small>Gols sem minuto registrado (partida anterior)</small>{semMinuto.map(e=><p key={e.time}>{e.time}: {e.quantidade} {e.quantidade===1?'gol':'gols'}</p>)}</div>}
  {penaltis&&<div className="resumo-partida-penaltis"><strong>Decisão nos pênaltis</strong><span>{vencedor?`${vencedor} venceu a disputa.`:'Disputa de pênaltis.'} Não altera o placar dos gols da partida.</span></div>}

 </section>;
}
