import React,{useEffect,useRef,useState} from 'react';
import {POSICOES} from '../../dados/data.js';
import {idadeAuge} from './atleta.js';

// Lugar de cada posição no campo, em % da largura e da altura; o ataque fica em cima.
const LUGARES={PE:[19,15],ATA:[50,11],PD:[81,15],MEI:[50,27],ME:[17,37],MD:[83,37],MC:[50,43],VOL:[50,60],LE:[17,72],ZAG:[50,76],LD:[83,72],GOL:[50,92]};
const MARCADOR=52,DURACAO=430;
const suave=t=>1-(1-Math.min(1,Math.max(0,t)))**3;

function Linhas({w,h}){
 const m=10,x=w/2,g=w*.56,a=h*.145,q=w*.27,b=h*.055;
 const area=(y,d)=><><path d={`M${x-g/2} ${y}v${d*a}h${g}v${-d*a}M${x-q/2} ${y}v${d*b}h${q}v${-d*b}M${x-34} ${y+d*a}q34 ${d*24} 68 0`}/><circle className="ex-campo-ponto" cx={x} cy={y+d*h*.1} r="2"/></>;
 return <g className="ex-campo-linhas"><rect x={m} y={m} width={w-2*m} height={h-2*m} rx="3"/><path d={`M${m} ${h/2}H${w-m}`}/><circle cx={x} cy={h/2} r={w*.15}/><circle className="ex-campo-ponto" cx={x} cy={h/2} r="2.5"/>{area(m,1)}{area(h-m,-1)}
  <path d={`M${m} ${m+9}q9 0 9-9M${w-m} ${m+9}q-9 0-9-9M${m} ${h-m-9}q9 0 9 9M${w-m} ${h-m-9}q-9 0-9 9`}/></g>;
}

/** Escolha da posição: o marcador estica do lugar antigo até o novo. */
export default function CampoPosicoes({valor,onChange}){
 const campo=useRef(null),linha=useRef(null),pontas=useRef(null),medida=useRef(null),[tamanho,setTamanho]=useState(null);
 useEffect(()=>{
  // Guarda o elemento: o aviso de tamanho ainda pode chegar depois que a tela saiu.
  const el=campo.current,medir=()=>{const w=el.clientWidth,h=el.clientHeight;if(w&&h)setTamanho(t=>t?.w===w&&t.h===h?t:{w,h});};
  medir();const o=new ResizeObserver(medir);o.observe(el);return()=>o.disconnect();
 },[]);
 useEffect(()=>{
  if(!tamanho)return;
  const alvo=[LUGARES[valor][0]/100*tamanho.w,LUGARES[valor][1]/100*tamanho.h];
  const pintar=(frente,tras)=>{
   const l=linha.current,puxado=Math.hypot(frente[0]-tras[0],frente[1]-tras[1]);pontas.current=[frente,tras];
   // Comprimento zero não desenha a ponta redonda em todo navegador; .01 garante o círculo.
   l.setAttribute('x1',frente[0]+.01);l.setAttribute('y1',frente[1]);l.setAttribute('x2',tras[0]);l.setAttribute('y2',tras[1]);l.setAttribute('stroke-width',MARCADOR-20*Math.min(1,puxado/130));
  };
  const redimensionou=medida.current!==tamanho;medida.current=tamanho;
  if(redimensionou||matchMedia('(prefers-reduced-motion:reduce)').matches){pintar(alvo,alvo);return;}
  // Parte de onde o marcador está, mesmo que a troca anterior ainda não tenha acabado.
  const [frente,tras]=pontas.current,entre=(a,t)=>[a[0]+(alvo[0]-a[0])*t,a[1]+(alvo[1]-a[1])*t];
  let quadro,inicio;const andar=agora=>{inicio??=agora;const k=Math.min(1,(agora-inicio)/DURACAO);pintar(entre(frente,suave(k/.62)),entre(tras,suave((k-.3)/.7)));if(k<1)quadro=requestAnimationFrame(andar);};
  quadro=requestAnimationFrame(andar);return()=>cancelAnimationFrame(quadro);
 },[valor,tamanho]);
 return <fieldset className="ex-posicoes"><legend>Posição</legend><input type="hidden" name="posicao" value={valor}/>
  <div ref={campo} className="ex-mini-campo"><svg viewBox={tamanho?`0 0 ${tamanho.w} ${tamanho.h}`:undefined} aria-hidden="true">{tamanho&&<><Linhas {...tamanho}/><line ref={linha} className="ex-campo-marcador"/></>}</svg>
   {Object.entries(LUGARES).map(([id,[x,y]])=><button type="button" key={id} data-posicao={id} style={{left:x+'%',top:y+'%'}} aria-label={POSICOES.find(p=>p.id===id).label} aria-pressed={valor===id} onClick={()=>onChange(id)}>{id}</button>)}</div>
  <p className="ex-posicao-escolhida" aria-live="polite"><span key={valor}><strong>{POSICOES.find(p=>p.id===valor).label}</strong> Auge aos {idadeAuge(valor)} anos</span></p></fieldset>;
}
