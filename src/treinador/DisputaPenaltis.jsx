import React,{useEffect,useState} from 'react';
import {ZONAS_PENALTI} from '../competicoes/disputaPenaltis.js';
import './DisputaPenaltis.css';
const nome=z=>z.replace('_',' ').replace('cima','alto').replace('baixo','baixo');
const rotulos={gol:'GOL!',defesa:'DEFENDEU!',fora:'PARA FORA!'};
function Sequencia({p,lado,nome}){return <div className="dp-time"><strong>{nome}</strong><div>{p.batidas.filter(b=>b.lado===lado).map((b,i)=><span key={i} title={`${i+1}ª: ${rotulos[b.resultado]}${b.proprio?' · sua cobrança':''}`} data-resultado={b.resultado} data-proprio={b.proprio}>{b.resultado==='gol'?'✓':b.resultado==='defesa'?'D':'×'}</span>)}</div></div>;}
function Gol({batida,ocupado,onEscolher}){
 const alvo=batida?ZONAS_PENALTI.indexOf(batida.alvo):-1;
 const mergulho=batida?ZONAS_PENALTI.indexOf(batida.mergulho):-1;
 const x=alvo<0?150:50+100*(alvo%3),y=alvo<3?25:100;
 const destino=batida?.resultado==='fora'?[x<150?-15:x>150?315:150,-15]:batida?.resultado==='defesa'?[50+100*(mergulho%3),mergulho<3?38:98]:[x,y];
 return <div className="dp-campo" data-desfecho={batida?.resultado||"preparacao"}>
  <div className="dp-gol">
   <svg viewBox="0 0 300 125" className="dp-goleiro" aria-hidden="true" data-mergulho={batida?.mergulho||'pronto'}>
    <g transform="translate(150 82)"><g className="dp-corpo"><circle cy="-32" r="9" fill="#d7a47e"/><path d="M-12 -23 Q0 -28 12 -23 L16 3 L-16 3Z" fill="#38a5d5"/><path className="dp-bracos" d="M-11 -20 L-28 -9 L-36 -18 M11 -20 L28 -9 L36 -18" fill="none" stroke="#38a5d5" strokeWidth="10" strokeLinecap="round"/><path d="M-36 -18h-4 M36 -18h4" stroke="#fff" strokeWidth="9" strokeLinecap="round"/><path d="M-9 1 L-13 25 L-22 33 M9 1 L13 25 L22 33" fill="none" stroke="#253248" strokeWidth="10" strokeLinecap="round"/></g></g>
   </svg>
   {ZONAS_PENALTI.map(z=><button type="button" key={z} disabled={ocupado||!!batida} aria-label={'Cobrar '+nome(z)} onClick={()=>onEscolher?.('penalti-zona-'+z)} data-alvo={batida?.alvo===z}>{batida?'':nome(z)}</button>)}
   <svg className="dp-trajetoria" viewBox="0 0 300 125" aria-hidden="true">
    <g className={batida?'dp-bola-animada':'dp-bola-parada'} style={batida?{'--bola-x':`${destino[0]}px`,'--bola-y':`${destino[1]}px`}:undefined} transform="translate(150 158)"><circle r="6.5" fill="#fff" stroke="#253248" strokeWidth="1.2"/><path d="M0 -3L3 -1L2 3H-2L-3 -1Z" fill="#26384a"/></g>
   </svg>
  </div>
  <div className="dp-marca" aria-hidden="true"/>
 </div>;
}
export default function DisputaPenaltis({disputa:p,usuario,adversario,ocupado,onEscolher,onRevelar}){
 const batida=p?.batidas.find(x=>x.proprio);
 const [mostrarSerie,setMostrarSerie]=useState(false);
 useEffect(()=>{if(!batida)return;const reduzir=typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;if(reduzir){setMostrarSerie(true);return;}const id=setTimeout(()=>setMostrarSerie(true),1200);return()=>clearTimeout(id);},[batida?.ordem,batida?.alvo,batida?.resultado]);
 const mostrarPlacar=!batida||mostrarSerie;
 useEffect(()=>{if(p?.status==='concluida'&&mostrarPlacar)onRevelar?.();},[p?.status,mostrarPlacar]);
 return <section className="dp-painel" aria-label="Disputa de pênaltis">
  <div className="dp-placar"><strong>{usuario}</strong><b>{mostrarPlacar?(p?.placarUsuario??0):'–'} : {mostrarPlacar?(p?.placarAdversario??0):'–'}</b><strong>{adversario}</strong></div>
  {p&&mostrarPlacar&&<div className="dp-sequencia"><Sequencia p={p} lado="usuario" nome={usuario}/><Sequencia p={p} lado="adversario" nome={adversario}/></div>}
  {!p?<><h3>Em qual ordem você quer cobrar?</h3><div className="dp-ordens">{[1,2,3,4,5].map(n=><button type="button" disabled={ocupado} key={n} onClick={()=>onEscolher('penalti-ordem-'+n)}>{n}º</button>)}</div><p>As cobranças dos outros jogadores serão simuladas. A disputa pode terminar antes da sua vez.</p></>:p.status==='escolher-zona'?<><h3>Sua cobrança · {p.ordem}º pênalti</h3><p>Escolha uma das seis regiões do gol.{p.goleiroAdv?.nome&&<> · Goleiro: {p.goleiroAdv.nome} ({p.goleiroAdv.ovr})</>}</p><Gol ocupado={ocupado} onEscolher={onEscolher}/></>:<>{batida?<><Gol batida={batida}/><h3 aria-live="polite">{mostrarSerie?rotulos[batida.resultado]:"Cobrança..."}</h3><p>Sua cobrança: {nome(batida.alvo)} · goleiro: {nome(batida.mergulho)}</p></>:<p>A disputa foi definida antes da sua cobrança.</p>}{mostrarPlacar&&<><strong>{p.vencedor===usuario?'Classificado!':'Eliminado'}</strong><p>Resultado final dos pênaltis · {p.placarUsuario} × {p.placarAdversario}</p></>}</>}
 </section>;
}
