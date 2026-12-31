import React,{useId,useRef} from 'react';
import tecido from '../../../arte/personagens/camisa-realista-base.webp';
import {uniformeSelecao} from '../../dados/uniformesSelecoes.js';

// Contornos da gola e dos punhos na foto do tecido (1254 × 1254).
const GOLA='M772 39 756 26 747 24 663 33 585 33 499 25 481 39 499 39 543 47 596 52 672 51 720 46 753 39Z';
const PUNHOS='M81 505 77 523 81 529 151 560 202 577 252 589 267 588 275 570 239 566 172 546 103 518ZM1172 507 1072 549 1015 567 977 574 984 589 992 592 1031 583 1084 566 1143 543 1173 528 1175 519Z';
const GIRO=9;
export const luz=c=>{const n=parseInt(c.slice(1),16);return .299*(n>>16)+.587*(n>>8&255)+.114*(n&255);};

function Padrao({tipo,cor}){
 if(tipo==='listras')return <g fill={cor}>{[-4,-3,-2,-1,0,1,2,3,4].map(i=><rect key={i} x={577+i*200} width="100" height="1254"/>)}</g>;
 if(tipo==='xadrez')return <g fill={cor}>{Array.from({length:121},(_,i)=>{const c=i%11,l=Math.floor(i/11);return (c+l)%2?<rect key={i} x={c*114} y={l*114} width="114" height="114"/>:null;})}</g>;
 if(tipo==='diagonal')return <path d="M250 60 420 0 1010 1080 1010 1254 900 1254Z" fill={cor}/>;
 return null;
}

/** Palco da roupa: inclina e reflete a luz conforme o mouse; o brilho passa quando `troca` muda. */
export function PalcoRoupa({forma,cor,troca,children}){
 const palco=useRef(null);
 // Só o mouse inclina a roupa; no toque, o dedo continua rolando a página.
 const mover=e=>{
  if(e.pointerType!=='mouse')return;
  const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,s=palco.current.style;
  s.setProperty('--giro-y',(x-.5)*2*GIRO+'deg');s.setProperty('--giro-x',(.5-y)*2*GIRO+'deg');s.setProperty('--luz-x',x*100+'%');s.setProperty('--luz-y',y*100+'%');s.setProperty('--luz',1);
 };
 const soltar=()=>['--giro-x','--giro-y','--luz'].forEach(p=>palco.current.style.removeProperty(p));
 return <div ref={palco} className="pa-camisa-palco" style={{'--camisa-cor':cor,'--camisa-forma':`url("${forma}")`}} onPointerMove={mover} onPointerLeave={soltar} aria-hidden="true">
  <div className="pa-camisa-corpo">{children}<i className="pa-camisa-luz"/><i key={troca} className="pa-camisa-varredura"/></div>
 </div>;
}

/** Camisa da seleção escolhida: cor, nome e número ficam sob as dobras do tecido fotografado. */
export default function CamisaCriacao({nac,nome,numero}){
 const id=useId().replace(/:/g,''),u=uniformeSelecao(nac),lisa=u.padrao==='lisa';
 const tinta=lisa&&Math.abs(luz(u.base)-luz(u.secundaria))>=70?u.secundaria:luz(u.base)>150?'#101a26':'#ffffff',borda=lisa?'none':luz(tinta)>150?'#101a26':'#ffffff';
 const texto=(nome||'SEU NOME').toLocaleUpperCase('pt-BR').slice(0,24),marca=numero||'10';
 return <PalcoRoupa forma={tecido} cor={u.base} troca={nac}>
  <svg className="pa-camisa" data-nac={nac} viewBox="0 0 1254 1254">
   <defs>
    <mask id={'forma-'+id} style={{maskType:'alpha'}}><image href={tecido} width="1254" height="1254"/></mask>
    <filter id={'dobras-'+id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB"><feComponentTransfer>{['R','G','B'].map(c=>React.createElement('feFunc'+c,{key:c,type:'linear',slope:1.9,intercept:-.73}))}</feComponentTransfer></filter>
    <linearGradient id={'volume-'+id}><stop stopColor="#000" stopOpacity=".5"/><stop offset=".3" stopColor="#000" stopOpacity="0"/><stop offset=".7" stopColor="#000" stopOpacity="0"/><stop offset="1" stopColor="#000" stopOpacity=".5"/></linearGradient>
   </defs>
   <g style={{isolation:'isolate'}}>
    <g mask={`url(#forma-${id})`}>
     <path d="M0 0H1254V1254H0Z" fill={u.base}/><Padrao tipo={u.padrao} cor={u.secundaria}/>
     <g fill={tinta} stroke={borda} strokeWidth="14" paintOrder="stroke" strokeLinejoin="round" textAnchor="middle">
      <text className="pa-camisa-nome" x="627" y="312" fontSize={Math.min(92,570/(texto.length*.56))}>{texto}</text>
      <text key={marca} className="pa-camisa-numero" x="627" y="770" fontSize="470">{marca}</text>
     </g>
    </g>
    <image href={tecido} width="1254" height="1254" filter={`url(#dobras-${id})`} style={{mixBlendMode:'multiply'}}/>
    {[GOLA,PUNHOS].map(d=><g key={d} strokeWidth="4" strokeLinejoin="round"><path d={d} fill={u.secundaria} stroke={u.secundaria}/><path d={d} fill={`url(#volume-${id})`}/></g>)}
   </g>
  </svg>
 </PalcoRoupa>;
}
