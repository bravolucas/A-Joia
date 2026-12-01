import {CartasEstrategia,Revelacao} from './CartasEstrategia.jsx';
import ResumoPartida,{ParticipacaoJogador} from '../comum/ResumoPartida.jsx';
import {miniClassificacaoLiga} from './miniClassificacaoLiga.js';
import {coresDaPartida} from '../comum/coresPartida.js';
import SimulacaoCopa from './SimulacaoCopa.jsx';
import {TEMPO_PRE_RESULTADO_COPA} from './narrativaCopa.js';
import React,{useEffect,useRef,useState} from 'react';
import {JanelaTreinador,Escudo} from './uiTreinador.jsx';
import {INTERVENCOES_TECNICO} from './tecnico.js';
import {TacaCompeticao} from '../comum/trofeus.jsx';
import CenaFotografica from '../comum/CenaFotografica.jsx';
import LinkEntidade from '../historia/LinkEntidade.jsx';


import {rotuloDia} from '../competicoes/calendarioCopas.js';
import './CopaEscolha.css';

import {temaLiga} from '../competicoes/temasLigas.js';
import {imagemLogoLiga} from '../competicoes/logosLigas.js';
const logosLocais=import.meta.glob('../../arte/ligas/logos/*.png',{eager:true,query:'?url',import:'default'});
import './PartidaLiga.css';
export {temaLiga} from '../competicoes/temasLigas.js';
const riscos={manter:'Risco moderado',atacar:'Mais exposição',proteger:'Menor exposição'};
const cartas=INTERVENCOES_TECNICO.map(op=>({...op,risco:riscos[op.id]}));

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
function MiniClassificacao({dados,resultado}){
 const resumo=miniClassificacaoLiga(dados.tabela,dados.clube);
 if(!resumo)return null;
 const {minha,linhas}=resumo;
 return <section className="liga-mini-tabela" aria-label="Classificação atual da liga">
  <div className="liga-mini-posicao"><small>{resultado?'APÓS A RODADA':'ANTES DA PARTIDA'}</small><strong>{minha.posicao}º <span>lugar</span></strong><small>{minha.pontos} pts · {minha.jogos}{dados.totalJogos?`/${dados.totalJogos}`:''} jogos</small></div>
  <table><colgroup><col className="liga-col-pos"/><col/><col className="liga-col-jogos"/><col className="liga-col-pontos"/></colgroup><thead><tr><th>#</th><th>Clube</th><th>J</th><th>Pts</th></tr></thead><tbody>{linhas.map(l=><tr key={l.nome} data-meu={l===minha}><td>{l.posicao}º</td><td><LinkEntidade tipo="clube" nome={l.nome}/></td><td>{l.jogos}</td><td><b>{l.pontos}</b></td></tr>)}</tbody></table>
 </section>;
}
export default function PartidaLiga({dados,resultado,ocupado,onEscolher,onFechar,modoJogador=true}){
 const {clube,nomeLiga,ano,proximo:p}=dados,tema=temaLiga(nomeLiga,dados.ligaId);
 const adv=typeof p?.adversario==='string'?{nome:p.adversario,casa:p.casa,forca:p.forca}:p?.adversario,mandante=resultado?.casa||(adv?.casa?clube:adv?.nome),visitante=resultado?.fora||(adv?.casa?adv?.nome:clube);
 const rodada=resultado?.rodada??p?.rodada,data=resultado?.data??p?.data;
 const forcaCasa=resultado?resultado.forcaCasa:mandante===clube?dados.forca:adv?.forca;
 const forcaFora=resultado?resultado.forcaFora:visitante===clube?dados.forca:adv?.forca;
 const forcas=[forcaCasa,forcaFora];


 const revelacao=resultado?.probabilidades?{nome:INTERVENCOES_TECNICO.find(op=>op.id===(resultado.estrategia||'manter'))?.nome||'Manter o plano',probabilidades:resultado.probabilidades}:null;
 const lock=useRef(false);
 const playoff=resultado?.playoff|| (p?.tipo==='playoff'?p:null);
 const cinematica=(dados.simulacaoLiga==='principais'||!!playoff)&&!!resultado;
 const rotuloPartida=playoff?`Playoff de acesso · ${playoff.fase==='ida'?'Jogo de ida':'Jogo de volta'}`:`Rodada ${rodada}`;
 const reduzir=typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const [animar,setAnimar]=useState(()=>cinematica&&!reduzir);
 useEffect(()=>{if(!animar)return;const t=setTimeout(()=>setAnimar(false),TEMPO_PRE_RESULTADO_COPA);return()=>clearTimeout(t);},[animar]);

 const escolher=async id=>{if(ocupado||lock.current)return;lock.current=true;try{await onEscolher(id);}finally{lock.current=false;}};
 const titulo=playoff?.confronto?(playoff.confronto.classificado===clube?'ACESSO CONQUISTADO!':'ACESSO NÃO CONQUISTADO'):resultado?.resultado==='V'?'VITÓRIA!':resultado?.resultado==='D'?'DERROTA':'EMPATE';
 return <JanelaTreinador titulo={`Liga em jogo · ${nomeLiga}`} onFechar={()=>{if(!ocupado&&!animar)onFechar();}} classe={`cce-modal cce-liga-${tema.id}`}>
  <div className="cce-corpo liga-corpo" style={{'--cce-cor':tema.cor,'--cce-fundo':tema.fundo,'--liga-sec':tema.secundaria,...coresDaPartida(mandante,visitante,resultado?.corCasa,resultado?.corFora)}} data-tema={tema.id} data-motivo={tema.motivo} aria-busy={ocupado||animar}>
   <CenaFotografica className="cce-foto" cena={tema.cena}/><FundoLiga tema={tema}/><div className="cce-ambiente" aria-hidden="true"><i/><i/><i/><i/><i/></div>
   <div className="cce-topo"><EmblemaLiga key={tema.id} id={tema.id} nome={nomeLiga}/><div><small>MODO RÁPIDO · {modoJogador?'JOGADOR':'TREINADOR'} · TEMPORADA {ano}</small><h2><LinkEntidade tipo="competicao" nome={nomeLiga}/></h2><p>{rotuloPartida}{Number.isFinite(data)?` · ${rotuloDia(data,ano)}`:''}</p></div></div>
   {resultado&&!animar&&<div className={`liga-placar-topo cce-resultado ${resultado.resultado==='V'?'cce-venceu':resultado.resultado==='D'?'cce-perdeu':'cce-empatou'}`} aria-label="Placar final"><small>FIM DE JOGO · {rotuloPartida}</small><div className="cce-placar"><div className="liga-time-placar" data-lado="casa"><Escudo nome={mandante} size={72}/><small>MANDANTE</small><strong><LinkEntidade tipo="clube" nome={mandante}/></strong><span className="liga-forca" data-lado="casa" aria-label={`Força de ${mandante}`}>Força <strong>{Number.isFinite(forcaCasa)?Math.round(forcaCasa):'—'}</strong></span></div><strong>{resultado.golsCasa}<i>:</i>{resultado.golsFora}</strong><div className="liga-time-placar" data-lado="fora"><Escudo nome={visitante} size={72}/><small>VISITANTE</small><strong><LinkEntidade tipo="clube" nome={visitante}/></strong><span className="liga-forca" data-lado="fora" aria-label={`Força de ${visitante}`}>Força <strong>{Number.isFinite(forcaFora)?Math.round(forcaFora):'—'}</strong></span></div></div><h3>{titulo}</h3></div>}
   {resultado&&!animar&&modoJogador&&!playoff&&<section className="liga-participacao" aria-label="Desempenho individual"><h4>SUA PARTICIPAÇÃO NA PARTIDA</h4><ParticipacaoJogador lances={resultado.lances}/></section>}
   <div className="cce-agenda"><span>Calendário da temporada</span><b>{Number.isFinite(data)?rotuloDia(data,ano):`Rodada ${rodada}`}</b><span>{playoff?rotuloPartida:`Rodada ${rodada}${dados.totalJogos||p?.total?` de ${dados.totalJogos||p.total}`:''}`}</span></div>
   {!animar&&<MiniClassificacao dados={dados} resultado={resultado}/>}
   {playoff&&<div className="cce-pressao"><strong>{playoff.melhorCampanha}</strong> tem a vantagem do empate em pontos e saldo. {playoff.ida&&<p>Ida: {playoff.ida.casa} {playoff.ida.golsCasa} × {playoff.ida.golsFora} {playoff.ida.fora}</p>}{playoff.confronto&&<p>Agregado: {playoff.confronto.melhorCampanha} {playoff.confronto.agregado[playoff.confronto.melhorCampanha]} × {playoff.confronto.agregado[playoff.confronto.adversario]} {playoff.confronto.adversario}</p>}</div>}
   {(resultado?.motivoImportancia||!resultado&&dados.proximo?.motivoImportancia)&&<p className="cce-pressao">JOGO IMPORTANTE · {resultado?.motivoImportancia||dados.proximo?.motivoImportancia}</p>}
   <div className={animar?"cce-conteudo cce-oculto":"cce-conteudo"}>
   {!resultado&&<><div className="cce-confronto">{[mandante,visitante].map((n,i)=><React.Fragment key={i}>{i===1&&<b><small>DIA DE LIGA</small>×</b>}<div><Escudo nome={n} size={48}/><strong><LinkEntidade tipo="clube" nome={n}/></strong><span>{i===0?'Mandante':'Visitante'}</span><span className="liga-forca" data-lado={i===0?'casa':'fora'} aria-label={`Força de ${n}`}>Força <strong>{Number.isFinite(forcas[i])?Math.round(forcas[i]):'—'}</strong></span></div></React.Fragment>)}</div>
   <div className="cce-pressao cce-contexto-generico">QUAL VAI SER A SUA LEITURA DO JOGO?</div><p className="cce-situacao">Como encarar esta rodada? <span>As chances aparecem depois.</span></p>
   <CartasEstrategia opcoes={cartas} ocupado={ocupado} onEscolher={escolher}/></>}


   {resultado&&<div className={`cce-resultado ${resultado.resultado==='V'?'cce-venceu':resultado.resultado==='D'?'cce-perdeu':'cce-empatou'}`} role="status">{modoJogador&&!playoff?<ResumoPartida jogo={resultado} usuario={clube} lances={resultado.lances} mostrarParticipacao={false} separarTimes/>:<div className="cce-lances" aria-label="Desempenho da equipe"><small>DESEMPENHO DA EQUIPE</small><p><strong>{resultado.resultado==='V'?3:resultado.resultado==='E'?1:0} ponto(s) conquistado(s)</strong></p><p>{resultado.casa===clube?resultado.golsCasa:resultado.golsFora} gols marcados · {resultado.casa===clube?resultado.golsFora:resultado.golsCasa} sofridos</p><small>Estratégia: {INTERVENCOES_TECNICO.find(op=>op.id===resultado.estrategia)?.nome||'Manter o plano'}</small>{(resultado.lances?.cronologia||resultado.cronologia)&&<ResumoPartida jogo={resultado} usuario={clube} lances={resultado.lances||{cronologia:resultado.cronologia}} mostrarParticipacao={false} separarTimes/>}</div>}<small>Resultado registrado. A temporada continua.</small></div>}
   {resultado&&<Revelacao dados={revelacao}/>}
   </div>
   {animar&&resultado&&<div className="cce-cinematica cce-partida-inteira" aria-live="polite"><SimulacaoCopa reduzirMovimento={reduzir} plano={resultado.estrategia==='atacar'?'vertical':resultado.estrategia==='proteger'?'apoio':'entrelinhas'} resultado={{jogo:resultado}} usuario={clube}/><Revelacao dados={revelacao}/></div>}

  </div>
  {resultado&&<footer className="cce-rodape"><button className="ct-primary" disabled={ocupado||animar} onClick={onFechar}>Continuar temporada <span>→</span></button></footer>}
 </JanelaTreinador>;
}
