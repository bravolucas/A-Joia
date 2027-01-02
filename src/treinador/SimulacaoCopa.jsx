import React,{useEffect,useState} from 'react';
import {Escudo} from './uiTreinador.jsx';
import {rotaEstrategiaCopa,resultadoVisualCopa,TEMPO_MOVIMENTACAO_COPA} from './narrativaCopa.js';
// Camisa pequena no lugar dos antigos círculos.
const CAMISA='M-13-8-5-13Q0-9 5-13L13-8 10-1 7-3V13H-7V-3L-10-1Z';
export default function SimulacaoCopa({plano,resultado,usuario,estado,reduzirMovimento=false}){
 const [movimentacaoConcluida,M]=useState(false);
 useEffect(()=>{const timer=setTimeout(()=>M(true),TEMPO_MOVIMENTACAO_COPA);return()=>clearTimeout(timer);},[]);
 const rota=rotaEstrategiaCopa(plano),r=resultadoVisualCopa(resultado,usuario);
 return <div className="cce-simulacao-partida" data-resultado={r?.estado||'aguardando'}>
  <div className="cce-prancheta"><small>MOVIMENTAÇÃO DA EQUIPE</small><svg viewBox="0 0 360 190" aria-label="Circulação tática da equipe" role="img">
   <rect x="12" y="12" width="336" height="166" rx="12" fill="#236340"/><path d="M68 12h56v166H68zM180 12h56v166h-56zM292 12h44a12 12 0 0 1 12 12v142a12 12 0 0 1-12 12h-44z" fill="#2a7048"/><path d="M25 25H335V165H25ZM180 25V165" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5"/><circle cx="180" cy="95" r="29" fill="none" stroke="#ffffff80" strokeWidth="1.5"/>
   {[[110,50],[205,135],[290,85]].map(([x,y],i)=><path key={i} d={CAMISA} transform={`translate(${x} ${y})`} fill="#e6eef6" stroke="#0007"/>)}
   <path d={rota.path} stroke="#fff" strokeOpacity=".8" strokeWidth="2" strokeDasharray="5 4" fill="none"/>
   {rota.pontos.map(([x,y],i)=><path key={i} className="cce-camisa-usuario" d={CAMISA} transform={`translate(${x} ${y})`} fill="#9bdeff" stroke="#0007"/>)}
   <circle className="cce-bola-tatica" cx={reduzirMovimento?rota.pontos[0][0]:undefined} cy={reduzirMovimento?rota.pontos[0][1]:undefined} r="5" fill="#fff5d5" stroke="#18392d">{!reduzirMovimento&&<animateMotion dur={`${TEMPO_MOVIMENTACAO_COPA/1000}s`} path={rota.path} fill="freeze" additive="replace"/>}</circle>
  </svg><span>{rota.texto}</span></div>
  {r&&movimentacaoConcluida?<div className={`cce-veredito cce-veredito-${r.estado}`} data-placar={`${r.golsCasa}-${r.golsFora}`}><small>FIM DE JOGO</small><strong>{r.titulo}</strong><div className="cce-veredito-placar"><span><Escudo estado={estado} nome={r.casa} size={27}/><b>{r.casa}</b></span><em>{r.golsCasa} <i>×</i> {r.golsFora}</em><span><Escudo estado={estado} nome={r.fora} size={27}/><b>{r.fora}</b></span></div><p>{r.descricao}</p></div>:<p className="cce-calculando">Simulando a partida…</p>}
 </div>;
}
