import React,{useEffect,useState} from 'react';
import {ZONAS_PENALTI} from '../competicoes/disputaPenaltis.js';
import {GEOMETRIA_PENALTI,visualCobrancaPenalti} from './trajetoriaPenalti.js';
import pronto from '../../arte/colecoes/penaltis-v2/pronto.webp';
import meio_baixo from '../../arte/colecoes/penaltis-v2/meio_baixo.webp';
import esquerda_baixo from '../../arte/colecoes/penaltis-v2/esquerda_baixo.webp';
import meio_cima from '../../arte/colecoes/penaltis-v2/meio_cima.webp';
import esquerda_cima from '../../arte/colecoes/penaltis-v2/esquerda_cima.webp';
import direita_cima from '../../arte/colecoes/penaltis-v2/direita_cima.webp';
import direita_baixo from '../../arte/colecoes/penaltis-v2/direita_baixo.webp';
import './DisputaPenaltis.css';
const ARTES={pronto,esquerda_cima,meio_cima,direita_cima,esquerda_baixo,meio_baixo,direita_baixo};
const nome=z=>z.replace('_',' ').replace('cima','alto').replace('baixo','baixo');
const rotulos={gol:'GOL!',defesa:'DEFENDEU!',fora:'PARA FORA!'};
function Sequencia({p,lado,nome}){return <div className="dp-time"><strong>{nome}</strong><div>{p.batidas.filter(b=>b.lado===lado).map((b,i)=><span key={i} title={`${i+1}ª: ${rotulos[b.resultado]}${b.proprio?' · sua cobrança':''}`} data-resultado={b.resultado} data-proprio={b.proprio}>{b.resultado==='gol'?'✓':b.resultado==='defesa'?'D':'×'}</span>)}</div></div>;}
/** Six frames share the same goal rectangle. The ball is separate from the art. */
function Gol({batida,ocupado,onEscolher}){
 const visual=visualCobrancaPenalti(batida),movimento=visual.movimento,atlas=ARTES[movimento]||ARTES.pronto;
 const [quadro,setQuadro]=useState(0);
 useEffect(()=>{
  setQuadro(0);if(!batida)return;
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){setQuadro(5);return;}
  const ids=Array.from({length:5},(_,i)=>setTimeout(()=>setQuadro(i+1),(i+1)*120));
  return()=>ids.forEach(clearTimeout);
 },[batida?.mergulho,batida?.alvo,batida?.resultado]);
 const destino=visual.destino;
 const cena=batida?atlas:ARTES.pronto;
 return <div className="dp-campo" data-desfecho={batida?.resultado||'preparacao'}>
  <div className="dp-goleiro" aria-hidden="true" data-mergulho={movimento} data-mergulho-sorteado={batida?.mergulho} data-quadro={quadro} style={{backgroundImage:`url("${cena}")`,backgroundSize:batida?'200% 300%':'100% 100%',backgroundPosition:batida?`${quadro%2*100}% ${Math.floor(quadro/2)*50}%`:'center'}}/>
  <div className="dp-gol" style={{inset:GEOMETRIA_PENALTI.inset}} role="group" aria-label="Seis regiões do gol">
   {ZONAS_PENALTI.map(z=><button type="button" key={z} disabled={ocupado||!!batida} aria-label={'Cobrar '+nome(z)} onClick={()=>onEscolher?.('penalti-zona-'+z)} data-alvo={batida?.alvo===z}>{batida?'':nome(z)}</button>)}
  </div>
  <svg className="dp-trajetoria" viewBox={GEOMETRIA_PENALTI.viewBox} preserveAspectRatio="none" aria-hidden="true">
   {/* A âncora SVG já é o destino correto sem CSS ou animação. Só a
       camada interna percorre o deslocamento relativo até essa âncora. */}
   <g transform={`translate(${destino[0]} ${destino[1]})`}>
    <g className={batida?'dp-bola-animada':'dp-bola-parada'} data-zona-chute={batida?.alvo} style={batida?{'--bola-dx':`${320-destino[0]}px`,'--bola-dy':`${272-destino[1]}px`}:undefined} transform={batida?'scale(.72)':undefined}><circle r="7" fill="#fff" stroke="#253248" strokeWidth="1.2"/><path d="M0 -3L3 -1L2 3H-2L-3 -1Z" fill="#26384a"/></g>
   </g>
  </svg>
 </div>;
}
export default function DisputaPenaltis({disputa:p,usuario,adversario,ocupado,onEscolher,onRevelar}){
 useEffect(()=>{Object.values(ARTES).forEach(url=>{const img=new Image();img.src=url;});},[]);
 const batida=p?.batidas.find(x=>x.proprio);
 const [mostrarSerie,setMostrarSerie]=useState(false);
 useEffect(()=>{if(!batida)return;const reduzir=typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;if(reduzir){setMostrarSerie(true);return;}const id=setTimeout(()=>setMostrarSerie(true),1200);return()=>clearTimeout(id);},[batida?.ordem,batida?.alvo,batida?.resultado]);
 const mostrarPlacar=!batida||mostrarSerie;
 useEffect(()=>{if(p?.status==='concluida'&&mostrarPlacar)onRevelar?.();},[p?.status,mostrarPlacar]);
 return <section className="dp-painel" aria-label="Disputa de pênaltis">
  <div className="dp-placar"><strong>{usuario}</strong><b>{mostrarPlacar?(p?.placarUsuario??0):'–'} : {mostrarPlacar?(p?.placarAdversario??0):'–'}</b><strong>{adversario}</strong></div>
  {p&&mostrarPlacar&&<div className="dp-sequencia"><Sequencia p={p} lado="usuario" nome={usuario}/><Sequencia p={p} lado="adversario" nome={adversario}/></div>}
  {!p?<><h3>Em qual ordem você quer cobrar?</h3><div className="dp-ordens">{[1,2,3,4,5].map(n=><button type="button" disabled={ocupado} key={n} onClick={()=>onEscolher('penalti-ordem-'+n)}>{n}º</button>)}</div><p>As cobranças dos outros jogadores serão simuladas. A disputa pode terminar antes da sua vez.</p></>:p.status==='escolher-zona'?<><h3>Sua cobrança · {p.ordem}º pênalti</h3><p>Escolha uma das seis regiões do gol. O goleiro escolhe uma região sem conhecer sua decisão: se acertar exatamente a mesma região, defende; caso contrário, é gol.{p.goleiroAdv?.nome&&<> · Goleiro: {p.goleiroAdv.nome} ({p.goleiroAdv.ovr})</>}</p><Gol ocupado={ocupado} onEscolher={onEscolher}/></>:<>{batida?<><Gol batida={batida}/><h3 aria-live="polite">{mostrarSerie?rotulos[batida.resultado]:"Cobrança..."}</h3><p>Sua cobrança: {nome(batida.alvo)} · {'goleiro: '+nome(batida.mergulho)}</p></>:<p>A disputa foi definida antes da sua cobrança.</p>}{mostrarPlacar&&<><strong>{p.vencedor===usuario?'Classificado!':'Eliminado'}</strong><p>Resultado final dos pênaltis · {p.placarUsuario} × {p.placarAdversario}</p></>}</>}
 </section>;
}
