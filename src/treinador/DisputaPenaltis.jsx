import preparo from '../../arte/colecoes/penaltis-v2/preparo.webp';
import bola from '../../arte/colecoes/penaltis-v2/bola.webp';
import React,{useEffect,useState} from 'react';
import {ZONAS_PENALTI} from '../competicoes/disputaPenaltis.js';
import pronto from '../../arte/colecoes/penaltis-v2/pronto.webp';
import meio_baixo from '../../arte/colecoes/penaltis-v2/meio_baixo.webp';
import esquerda_baixo from '../../arte/colecoes/penaltis-v2/esquerda_baixo.webp';
import meio_cima from '../../arte/colecoes/penaltis-v2/meio_cima.webp';
import esquerda_cima from '../../arte/colecoes/penaltis-v2/esquerda_cima.webp';
import direita_cima from '../../arte/colecoes/penaltis-v2/direita_cima.webp';
import direita_baixo from '../../arte/colecoes/penaltis-v2/direita_baixo.webp';
import './DisputaPenaltis.css';
const ARTES={pronto,esquerda_cima,meio_cima,direita_cima,esquerda_baixo,meio_baixo,direita_baixo};
const reacao=b=>b?.resultado==='defesa'?b.alvo:b?.mergulho;
const TOTAL_QUADROS=9;
const nome=z=>z.replace('_',' ').replace('cima','alto').replace('baixo','baixo');
const rotulos={gol:'GOL!',defesa:'DEFENDEU!',fora:'PARA FORA!'};
function Sequencia({p,lado,nome}){return <div className="dp-time"><strong>{nome}</strong><div>{p.batidas.filter(b=>b.lado===lado).map((b,i)=><span key={i} title={`${i+1}ª: ${rotulos[b.resultado]}${b.proprio?' · sua cobrança':''}`} data-resultado={b.resultado} data-proprio={b.proprio}>{b.resultado==='gol'?'✓':b.resultado==='defesa'?'D':'×'}</span>)}</div></div>;}
/** Six frames share the same goal rectangle. The ball is separate from the art. */
function Gol({batida,ocupado,onEscolher}){
 const movimento=reacao(batida)||'pronto',atlas=ARTES[movimento]||ARTES.pronto;
 const [quadro,setQuadro]=useState(0);
 useEffect(()=>{
  setQuadro(0);if(!batida)return;
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){setQuadro(TOTAL_QUADROS-1);return;}
  const ids=Array.from({length:TOTAL_QUADROS-1},(_,i)=>setTimeout(()=>setQuadro(i+1),(i+1)*105));
  return()=>ids.forEach(clearTimeout);
 },[batida?.mergulho,batida?.alvo,batida?.resultado]);
 const alvo=batida?ZONAS_PENALTI.indexOf(batida.alvo):-1;
 const mergulho=batida?ZONAS_PENALTI.indexOf(movimento):-1;
 const x=alvo<0?320:[100,320,540][alvo%3],y=alvo<3?72:218;
 const luvas=[[106,64],[320,40],[544,62],[86,232],[320,238],[584,232]];
 const destino=batida?.resultado==='fora'?[x<320?20:x>320?620:320,alvo<3||x===320?22:240]:batida?.resultado==='defesa'?luvas[mergulho]||[320,144]:[x,y];
 const preparando=quadro===1||quadro===2, passo=quadro-3;
 const cena=quadro===0?pronto:preparando?preparo:atlas;
 const posicao=quadro===0?'center':preparando?'0% '+(quadro-1)*100+'%':passo%2*100+'% '+Math.floor(passo/2)*50+'%';
 return <div className="dp-campo" data-desfecho={batida?.resultado||'preparacao'}>
  <div className="dp-goleiro" aria-hidden="true" data-mergulho={movimento} data-quadro={quadro} style={{backgroundImage:`url("${cena}")`,backgroundSize:quadro===0?'100% 100%':preparando?'100% 200%':'200% 300%',backgroundPosition:posicao}}/>
  <div className="dp-gol" role="group" aria-label="Seis regiões do gol">
   {ZONAS_PENALTI.map(z=><button type="button" key={z} disabled={ocupado||!!batida} aria-label={'Cobrar '+nome(z)} onClick={()=>onEscolher?.('penalti-zona-'+z)} data-alvo={batida?.alvo===z}>{batida?'':nome(z)}</button>)}
  </div>
  <svg className="dp-trajetoria" viewBox="0 0 640 288" aria-hidden="true">
   <g className={batida?'dp-bola-animada':'dp-bola-parada'} style={batida?{'--bola-x':`${destino[0]}px`,'--bola-y':`${destino[1]}px`}:undefined} transform="translate(320 272)"><image href={bola} x="-16" y="-16" width="32" height="32" className="dp-textura-bola"/></g>
  </svg>
 </div>;
}
export default function DisputaPenaltis({disputa:p,usuario,adversario,ocupado,onEscolher,onRevelar}){
 useEffect(()=>{[...Object.values(ARTES),preparo,bola].forEach(url=>{const img=new Image();img.src=url;});},[]);
 const batida=p?.batidas.find(x=>x.proprio);
 const [mostrarSerie,setMostrarSerie]=useState(false);
 useEffect(()=>{if(!batida)return;const reduzir=typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;if(reduzir){setMostrarSerie(true);return;}const id=setTimeout(()=>setMostrarSerie(true),1200);return()=>clearTimeout(id);},[batida?.ordem,batida?.alvo,batida?.resultado]);
 const mostrarPlacar=!batida||mostrarSerie;
 useEffect(()=>{if(p?.status==='concluida'&&mostrarPlacar)onRevelar?.();},[p?.status,mostrarPlacar]);
 return <section className="dp-painel" aria-label="Disputa de pênaltis">
  <div className="dp-placar"><strong>{usuario}</strong><b>{mostrarPlacar?(p?.placarUsuario??0):'–'} : {mostrarPlacar?(p?.placarAdversario??0):'–'}</b><strong>{adversario}</strong></div>
  {p&&mostrarPlacar&&<div className="dp-sequencia"><Sequencia p={p} lado="usuario" nome={usuario}/><Sequencia p={p} lado="adversario" nome={adversario}/></div>}
  {!p?<><h3>Em qual ordem você quer cobrar?</h3><div className="dp-ordens">{[1,2,3,4,5].map(n=><button type="button" disabled={ocupado} key={n} onClick={()=>onEscolher('penalti-ordem-'+n)}>{n}º</button>)}</div><p>As cobranças dos outros jogadores serão simuladas. A disputa pode terminar antes da sua vez.</p></>:p.status==='escolher-zona'?<><h3>Sua cobrança · {p.ordem}º pênalti</h3><p>Escolha uma das seis regiões do gol.{p.goleiroAdv?.nome&&<> · Goleiro: {p.goleiroAdv.nome} ({p.goleiroAdv.ovr})</>}</p><Gol ocupado={ocupado} onEscolher={onEscolher}/></>:<>{batida?<><Gol batida={batida}/><h3 aria-live="polite">{mostrarSerie?rotulos[batida.resultado]:"Cobrança..."}</h3><p>Sua cobrança: {nome(batida.alvo)} · goleiro: {nome(reacao(batida))}</p></>:<p>A disputa foi definida antes da sua cobrança.</p>}{mostrarPlacar&&<><strong>{p.vencedor===usuario?'Classificado!':'Eliminado'}</strong><p>Resultado final dos pênaltis · {p.placarUsuario} × {p.placarAdversario}</p></>}</>}
 </section>;
}
