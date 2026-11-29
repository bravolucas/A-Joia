import React,{useEffect,useRef,useState} from 'react';
import {JanelaTreinador,Escudo} from './uiTreinador.jsx';
import {INTERVENCOES_TECNICO} from './tecnico.js';
import {TacaCompeticao} from '../comum/trofeus.jsx';
import CenaFotografica from '../comum/CenaFotografica.jsx';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import SimulacaoCopa from './SimulacaoCopa.jsx';
import {TEMPO_PRE_RESULTADO_COPA} from './narrativaCopa.js';
import {rotuloDia} from '../competicoes/calendarioCopas.js';
import './CopaEscolha.css';

// Identidade de transmissão de cada campeonato, sobre a base azul do jogo.
const TEMAS=[
 [/Brasileir/i,'brasileirao','#e1cf83','#102d49','faixas'],
 [/Premier League|Championship/i,'inglaterra','#c6a1ff','#241b49','linhas'],
 [/La\s*Liga/i,'espanha','#ff8f8b','#35203b','faixas'],
 [/Serie [AB] \(Itália\)|^Serie A$/i,'italia','#8ecaff','#132a4d','linhas'],
 [/Bundesliga/i,'alemanha','#ff9696','#352234','faixas'],
 [/Ligue [12]/i,'franca','#c8ee89','#142b48','linhas'],
 [/Liga Portugal/i,'portugal','#e5be87','#202a42','faixas'],
 [/Eredivisie/i,'holanda','#ffb276','#263049','linhas'],
 [/Süper Lig/i,'turquia','#f6a1a1','#28243e','faixas'],
 [/Liga Profesional/i,'argentina','#a8ddff','#132e52','faixas'],
 [/Saudita/i,'arabia','#8de0c4','#102d45','orbita'],
 [/MLS/i,'mls','#b9c9ff','#182644','linhas']
];
export function temaLiga(nome=''){
 const t=TEMAS.find(([re])=>re.test(nome));
 return t?{id:t[1],cor:t[2],fundo:t[3],motivo:t[4]}:{id:'liga',cor:'#99c7ff',fundo:'#152b4b',motivo:'linhas'};
}
function Participacao({l}){
 if(!l)return <p className="cce-info">Participação não registrada neste jogo.</p>;
 return <div className="cce-lances" aria-label="Sua participação na partida">
  <small>{!l.jogou?'Você não entrou em campo':l.titular?'Titular · 90 minutos':`Entrou no segundo tempo · ${l.minutos} minutos`}</small>
  <p><strong>⚽ {l.gols||0} {(l.gols||0)===1?'gol':'gols'} · 🎯 {l.assist||0} {(l.assist||0)===1?'assistência':'assistências'}</strong></p>
  {!!l.eventos?.length&&<ul>{l.eventos.map((e,i)=><li key={i}><b>{e.minuto}'</b> {e.tipo==='gol'?'⚽ Seu gol':'🎯 Sua assistência'}</li>)}</ul>}
 </div>;
}
export default function PartidaLiga({dados,resultado,ocupado,onEscolher,onFechar}){
 const {clube,nomeLiga,ano,proximo:p}=dados,tema=temaLiga(nomeLiga);
 const adv=p?.adversario,mandante=resultado?.casa||(adv?.casa?clube:adv?.nome),visitante=resultado?.fora||(adv?.casa?adv?.nome:clube);
 const rodada=resultado?.rodada??p?.rodada,data=resultado?.data??p?.data;
 const [animar,setAnimar]=useState(()=>!!resultado&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const lock=useRef(false);
 useEffect(()=>{if(!animar)return;const t=setTimeout(()=>setAnimar(false),TEMPO_PRE_RESULTADO_COPA);return()=>clearTimeout(t);},[animar]);
 const escolher=async id=>{if(ocupado||lock.current)return;lock.current=true;try{await onEscolher(id);}finally{lock.current=false;}};
 const titulo=resultado?.resultado==='V'?'VITÓRIA!':resultado?.resultado==='D'?'DERROTA':'EMPATE';
 return <JanelaTreinador titulo={`Liga em jogo · ${nomeLiga}`} onFechar={()=>{if(!ocupado&&!animar)onFechar();}} classe={`cce-modal cce-liga-${tema.id}`}>
  <div className="cce-corpo" style={{'--cce-cor':tema.cor,'--cce-fundo':tema.fundo}} data-tema={tema.id} data-motivo={tema.motivo} aria-busy={animar}>
   <CenaFotografica className="cce-foto" cena="copa-tunel"/><div className="cce-ambiente" aria-hidden="true"><i/><i/><i/><i/><i/></div>
   <div className="cce-topo"><TacaCompeticao nome={nomeLiga} tipo="liga" size={62}/><div><small>MODO RÁPIDO · JOGADOR · TEMPORADA {ano}</small><h2><LinkEntidade tipo="competicao" nome={nomeLiga}/></h2><p>Rodada {rodada}{Number.isFinite(data)?` · ${rotuloDia(data,ano)}`:''}</p></div></div>
   <div className={animar?'cce-conteudo cce-oculto':'cce-conteudo'}>
   {!resultado&&<><div className="cce-confronto">{[mandante,visitante].map((n,i)=><React.Fragment key={i}>{i===1&&<b><small>DIA DE LIGA</small>×</b>}<div><Escudo nome={n} size={48}/><strong><LinkEntidade tipo="clube" nome={n}/></strong><span>{i===0?'Mandante':'Visitante'}</span></div></React.Fragment>)}</div>
   <div className="cce-pressao">QUAL VAI SER A SUA LEITURA DO JOGO?</div><p className="cce-situacao">Escolha a estratégia para os 90 minutos.</p>
   <div className="cce-opcoes">{INTERVENCOES_TECNICO.map((op,i)=><button key={op.id} disabled={ocupado} onClick={()=>escolher(op.id)}><div className="cce-carta-topo"><em>0{i+1}</em><svg className="cce-trajeto" viewBox="0 0 72 38" fill="none" aria-hidden="true"><path d="M1 36H71M16 36V19H56V36" stroke="currentColor" opacity=".3"/><path d={op.id==='atacar'?'M18 32L36 18L54 5':op.id==='proteger'?'M54 7L36 18L18 32':'M16 22H56'} stroke="currentColor" strokeWidth="2" strokeDasharray="4 3"/></svg></div><strong>{op.nome}</strong><span>{op.descricao}</span><span className="cce-escolher">Aplicar estratégia ↗</span></button>)}</div></>}
   {resultado&&<div className={`cce-resultado ${resultado.resultado==='V'?'cce-venceu':resultado.resultado==='D'?'cce-perdeu':'cce-empatou'}`} role="status"><small>FIM DE JOGO · RODADA {rodada}</small><div className="cce-placar"><Escudo nome={mandante} size={48}/><strong>{resultado.golsCasa}<i>:</i>{resultado.golsFora}</strong><Escudo nome={visitante} size={48}/></div><h3>{titulo}</h3><p>{mandante} <strong>{resultado.golsCasa} × {resultado.golsFora}</strong> {visitante}</p><Participacao l={resultado.lances}/><small>Resultado registrado. A temporada continua.</small></div>}
   </div>
   {animar&&resultado&&<div className="cce-cinematica cce-partida-inteira" aria-live="polite"><SimulacaoCopa plano={resultado.estrategia==='atacar'?'vertical':resultado.estrategia==='proteger'?'apoio':'entrelinhas'} resultado={{jogo:resultado}} usuario={clube}/></div>}
  </div>
  {resultado&&<footer className="cce-rodape"><button className="ct-primary" disabled={ocupado||animar} onClick={onFechar}>Continuar temporada <span>→</span></button></footer>}
 </JanelaTreinador>;
}
