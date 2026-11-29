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

import {temaLiga} from '../competicoes/temasLigas.js';
import {imagemLogoLiga} from '../competicoes/logosLigas.js';
const logosLocais=import.meta.glob('../../arte/ligas/logos/*.png',{eager:true,query:'?url',import:'default'});
import './PartidaLiga.css';
export {temaLiga} from '../competicoes/temasLigas.js';

// Preserve a local emblem even offline. A missing or delayed remote asset
// cannot block a tactical decision or the saved match result.
function EmblemaLiga({id,nome}){
 const local=logosLocais[`../../arte/ligas/logos/${id}.png`];
 const src=local||imagemLogoLiga(id);
 const [estado,setEstado]=useState('carregando');
 return <span className="liga-emblema" data-emblema={estado}>
  {(!src||estado!=='pronto')&&<TacaCompeticao nome={nome} tipo="liga" size={62}/>}
  {src&&estado!=='erro'&&<img className="liga-emblema-img" src={src} alt={`Marca da competição ${nome}`} referrerPolicy="no-referrer" decoding="async" onLoad={()=>setEstado('pronto')} onError={()=>setEstado('erro')}/>}
 </span>;
}
function FundoLiga({tema}){
 const {motivo,sigla}=tema;
 return <div className="liga-identidade" aria-hidden="true">
  <svg viewBox="0 0 900 650" preserveAspectRatio="xMidYMid slice" className="liga-grafismo">
   {motivo==='orbitas'&&[100,160,220,280,340].map((r,i)=><circle key={r} cx="720" cy="180" r={r} fill="none" stroke={i%2?'var(--liga-sec)':'var(--cce-cor)'} strokeWidth={i%2?12:3}/>)}
   {motivo==='ondas'&&[0,1,2,3,4].map(i=><path key={i} d={`M-80 ${i*72+120} Q 250 ${i*72-160} 480 ${i*72+120} T 1000 ${i*72+120}`} stroke={i%2?'var(--liga-sec)':'var(--cce-cor)'} strokeWidth={i%2?18:4} fill="none"/>)}
   {motivo==='cortes'&&[0,1,2,3].map(i=><path key={i} d={`M ${350+i*130} -100 l 130 0 -370 750 -130 0 Z`} fill={i%2?'var(--liga-sec)':'var(--cce-cor)'}/>)}
   {motivo==='prismas'&&[0,1,2,3].map(i=><path key={i} d={`M ${i*210} 650 L ${i*210+220} 40 L ${i*210+435} 650 Z`} fill="none" stroke={i%2?'var(--liga-sec)':'var(--cce-cor)'} strokeWidth="20"/>)}
   {motivo==='escudos'&&[0,1,2].map(i=><path key={i} d={`M ${485+i*70} 30 h 270 v 235 q 0 95 -135 170 q -135 -75 -135 -170 Z`} fill="none" stroke={i%2?'var(--liga-sec)':'var(--cce-cor)'} strokeWidth="8"/>)}
   {motivo==='raios'&&[0,1,2].map(i=><path key={i} d={`M ${400+i*140} -40 l -140 350 130 -25 -130 370 380 -460 -150 30 130 -265 Z`} fill={i%2?'var(--liga-sec)':'var(--cce-cor)'}/>)}
   {motivo==='grade'&&[0,1,2,3,4,5,6].map(i=><g key={i} stroke={i%2?'var(--liga-sec)':'var(--cce-cor)'} strokeWidth="3" fill="none"><path d={`M ${i*150} 0 V650 M0 ${i*110} H900`}/><circle cx={i*150} cy={i*110} r="35"/></g>)}
   {motivo==='losangos'&&[0,1,2,3,4].map(i=><path key={i} d={`M ${i*210} 0 l 250 325 -250 325 -250 -325 Z`} fill="none" stroke={i%2?'var(--liga-sec)':'var(--cce-cor)'} strokeWidth="16"/>)}
   {motivo==='faixas'&&[0,1,2,3,4].map(i=><path key={i} d={`M ${i*220-120} 0 l 130 0 260 650 -130 0 Z`} fill={i%2?'var(--liga-sec)':'var(--cce-cor)'}/>)}
  </svg>
  <span className="liga-marca-dagua">{sigla}</span>
 </div>;
}
function Participacao({l}){
 if(!l)return <p className="cce-info">Participação não registrada neste jogo.</p>;
 return <div className="cce-lances" aria-label="Sua participação na partida">
  <small>{!l.jogou?'Você não entrou em campo':l.titular?'Titular · 90 minutos':`Entrou no segundo tempo · ${l.minutos} minutos`}</small>
  <p><strong>⚽ {l.gols||0} {(l.gols||0)===1?'gol':'gols'} · 🎯 {l.assist||0} {(l.assist||0)===1?'assistência':'assistências'}</strong></p>
  {!!l.eventos?.length&&<ul>{l.eventos.map((e,i)=><li key={i}><b>{e.minuto}'</b> {e.tipo==='gol'?'⚽ Seu gol':'🎯 Sua assistência'}</li>)}</ul>}
 </div>;
}
export default function PartidaLiga({dados,resultado,ocupado,onEscolher,onFechar,modoJogador=true}){
 const {clube,nomeLiga,ano,proximo:p}=dados,tema=temaLiga(nomeLiga,dados.ligaId);
 const adv=typeof p?.adversario==='string'?{nome:p.adversario,casa:p.casa}:p?.adversario,mandante=resultado?.casa||(adv?.casa?clube:adv?.nome),visitante=resultado?.fora||(adv?.casa?adv?.nome:clube);
 const rodada=resultado?.rodada??p?.rodada,data=resultado?.data??p?.data;
 const [animar,setAnimar]=useState(()=>!!resultado&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const lock=useRef(false);
 useEffect(()=>{if(!animar)return;const t=setTimeout(()=>setAnimar(false),TEMPO_PRE_RESULTADO_COPA);return()=>clearTimeout(t);},[animar]);
 const escolher=async id=>{if(ocupado||lock.current)return;lock.current=true;try{await onEscolher(id);}finally{lock.current=false;}};
 const titulo=resultado?.resultado==='V'?'VITÓRIA!':resultado?.resultado==='D'?'DERROTA':'EMPATE';
 return <JanelaTreinador titulo={`Liga em jogo · ${nomeLiga}`} onFechar={()=>{if(!ocupado&&!animar)onFechar();}} classe={`cce-modal cce-liga-${tema.id}`}>
  <div className="cce-corpo liga-corpo" style={{'--cce-cor':tema.cor,'--cce-fundo':tema.fundo,'--liga-sec':tema.secundaria}} data-tema={tema.id} data-motivo={tema.motivo} aria-busy={animar}>
   <CenaFotografica className="cce-foto" cena={tema.cena}/><FundoLiga tema={tema}/>
   <div className="cce-topo"><EmblemaLiga key={tema.id} id={tema.id} nome={nomeLiga}/><div><small>MODO RÁPIDO · {modoJogador?'JOGADOR':'TREINADOR'} · TEMPORADA {ano}</small><h2><LinkEntidade tipo="competicao" nome={nomeLiga}/></h2><p>Rodada {rodada}{Number.isFinite(data)?` · ${rotuloDia(data,ano)}`:''}</p></div></div>
   <div className={animar?'cce-conteudo cce-oculto':'cce-conteudo'}>
   {!resultado&&<><div className="cce-confronto">{[mandante,visitante].map((n,i)=><React.Fragment key={i}>{i===1&&<b><small>DIA DE LIGA</small>×</b>}<div><Escudo nome={n} size={48}/><strong><LinkEntidade tipo="clube" nome={n}/></strong><span>{i===0?'Mandante':'Visitante'}</span></div></React.Fragment>)}</div>
   <div className="cce-pressao">QUAL VAI SER A SUA LEITURA DO JOGO?</div><p className="cce-situacao">Escolha a estratégia para os 90 minutos.</p>
   <div className="cce-opcoes">{INTERVENCOES_TECNICO.map((op,i)=><button key={op.id} disabled={ocupado} onClick={()=>escolher(op.id)}><div className="cce-carta-topo"><em>0{i+1}</em><svg className="cce-trajeto" viewBox="0 0 72 38" fill="none" aria-hidden="true"><path d="M1 36H71M16 36V19H56V36" stroke="currentColor" opacity=".3"/><path d={op.id==='atacar'?'M18 32L36 18L54 5':op.id==='proteger'?'M54 7L36 18L18 32':'M16 22H56'} stroke="currentColor" strokeWidth="2" strokeDasharray="4 3"/></svg></div><strong>{op.nome}</strong><span>{op.descricao}</span><span className="cce-escolher">Aplicar estratégia ↗</span></button>)}</div></>}
   {resultado&&<div className={`cce-resultado ${resultado.resultado==='V'?'cce-venceu':resultado.resultado==='D'?'cce-perdeu':'cce-empatou'}`} role="status"><small>FIM DE JOGO · RODADA {rodada}</small><div className="cce-placar"><Escudo nome={mandante} size={48}/><strong>{resultado.golsCasa}<i>:</i>{resultado.golsFora}</strong><Escudo nome={visitante} size={48}/></div><h3>{titulo}</h3><p>{mandante} <strong>{resultado.golsCasa} × {resultado.golsFora}</strong> {visitante}</p>{modoJogador?<Participacao l={resultado.lances}/>:<div className="cce-lances" aria-label="Desempenho da equipe"><small>DESEMPENHO DA EQUIPE</small><p><strong>{resultado.resultado==='V'?3:resultado.resultado==='E'?1:0} ponto(s) conquistado(s)</strong></p><p>{resultado.casa===clube?resultado.golsCasa:resultado.golsFora} gols marcados · {resultado.casa===clube?resultado.golsFora:resultado.golsCasa} sofridos</p><small>Estratégia: {INTERVENCOES_TECNICO.find(op=>op.id===resultado.estrategia)?.nome||'Manter o plano'}</small></div>}<small>Resultado registrado. A temporada continua.</small></div>}
   </div>
   {animar&&resultado&&<div className="cce-cinematica cce-partida-inteira" aria-live="polite"><SimulacaoCopa plano={resultado.estrategia==='atacar'?'vertical':resultado.estrategia==='proteger'?'apoio':'entrelinhas'} resultado={{jogo:resultado}} usuario={clube}/></div>}
  </div>
  {resultado&&<footer className="cce-rodape"><button className="ct-primary" disabled={ocupado||animar} onClick={onFechar}>Continuar temporada <span>→</span></button></footer>}
 </JanelaTreinador>;
}
