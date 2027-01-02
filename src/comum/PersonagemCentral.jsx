import React,{useEffect,useRef,useState} from 'react';
import PersonagemCinematico from './PersonagemCinematico.jsx';
import {catalogarPosesCentral,selecionarPoseCentral} from './posesCentral.js';
import {camadaUniforme} from './uniformeCinematico.js';
import {uniformeDe,tintaUniforme} from '../dados/uniformes.js';
import {escudoDe} from './arte.js';
import {pixelProtegidoCentral} from './marcasCentral.js';
import {camadaPersonalizacaoCentral} from './personalizacaoCentral.js';
import {movimentoLiving} from './livingPlayer.js';
import './livingPlayer.css';

const ASSETS=catalogarPosesCentral(import.meta.glob('../../arte/jornada/personagens/central-identidades/*/central-*.webp',{eager:true,query:'?url',import:'default'}));
const cache=new Map();
export function poseCentralDisponivel(aparencia,idade,pose){return !!selecionarPoseCentral(ASSETS,{aparencia,idade,pose});}
function chaveRetrato(escolhido,u){return JSON.stringify([escolhido.imagem,u?.base,u?.secundaria,u?.detalhe,u?.padrao,escolhido.visual.tom,escolhido.visual.cabelo,escolhido.grau]);}
function adaptar(escolhido,u,idade){
 const {imagem,pose,calibracao:cal,visual,regiao}=escolhido;
 const chave=chaveRetrato(escolhido,u);
 if(cache.has(chave))return cache.get(chave);
 const promessa=new Promise((resolve,reject)=>{
  const foto=new Image();
  foto.onload=()=>{try{
   const canvas=document.createElement('canvas');canvas.width=foto.naturalWidth;canvas.height=foto.naturalHeight;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('Canvas indisponível');
   ctx.drawImage(foto,0,0);const dados=ctx.getImageData(0,0,canvas.width,canvas.height);
   const camada=u?camadaUniforme(dados.data,canvas.width,canvas.height,pose,u,cal):null;
   const aparencia=camadaPersonalizacaoCentral(dados.data,canvas.width,canvas.height,visual,idade,regiao,cal);
   for(let i=0;i<dados.data.length;i+=4){
    if(aparencia[i+3])dados.data.set(aparencia.subarray(i,i+4),i);
    if(!camada?.[i+3])continue;
    const p=i/4,x=p%canvas.width*720/canvas.width,y=Math.floor(p/canvas.width)*768/canvas.height;
    if(!pixelProtegidoCentral(cal,x,y))dados.data.set(camada.subarray(i,i+4),i);
   }
   ctx.putImageData(dados,0,0);resolve(canvas.toDataURL('image/png'));
  }catch(e){reject(e)}};
  foto.onerror=reject;foto.src=imagem;
 });
 cache.set(chave,promessa);
 promessa.catch(()=>{if(cache.get(chave)===promessa)cache.delete(chave)});
 if(cache.size>16)cache.delete(cache.keys().next().value);
 return promessa;
}

// Central e estúdio consomem as poses opcionais. A identidade antiga continua sendo
// responsável por situações não calibradas, falhas e acessórios protegidos.
export default function PersonagemCentral({poseCentral,movimento=true,...props}){
 const elemento=useRef(null);
 const [visivel,setVisivel]=useState(true);
 const alvo=selecionarPoseCentral(ASSETS,{aparencia:props.aparencia,idade:props.idade,pose:poseCentral});
 const u=alvo?.calibracao.tecido&&props.clube?uniformeDe(props.clube.nome,props.clube.cor):null;
 const personalizar=!!alvo&&(alvo.visual.tom!=='original'||!!alvo.visual.cabelo||alvo.grau>0);
 const processar=!!alvo&&(!!u||personalizar);
 const chave=processar?chaveRetrato(alvo,u):null;
 const contexto=alvo?JSON.stringify([alvo.modelo,alvo.visual.tom,alvo.visual.cabelo,alvo.grau,props.clube?.nome,u?.base,u?.secundaria,u?.detalhe,u?.padrao,props.numero]):null;
 const [resultado,S]=useState(null);
 useEffect(()=>{
  if(!alvo||!processar||!chave)return;
  let ativo=true;
  adaptar(alvo,u,props.idade).then(url=>{if(ativo)S({chave,url,alvo,contexto})}).catch(()=>{if(ativo)S({chave,url:null,alvo,contexto})});
  return()=>{ativo=false};
 },[chave,contexto]);
 // Enquanto uma nova pose é processada, mantém somente a imagem já pronta
 // da mesma identidade e do mesmo uniforme. Nunca reutiliza rosto de outro save.
 const manter=processar&&resultado?.chave!==chave&&resultado?.contexto===contexto&&!!resultado?.url;
 const escolhido=manter?resultado.alvo:alvo;
 const imagem=escolhido&&(processar?(resultado?.chave===chave||manter?resultado.url:null):escolhido.imagem);
 useEffect(()=>{
  const el=elemento.current;if(!el)return;
  let dentro=true;
  const atualizar=()=>setVisivel(dentro&&!document.hidden);
  const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(([entry])=>{dentro=entry.isIntersecting;atualizar();}):null;
  observer?.observe(el);document.addEventListener('visibilitychange',atualizar);atualizar();
  return()=>{observer?.disconnect();document.removeEventListener('visibilitychange',atualizar);};
 },[imagem]);
 if(!imagem)return <PersonagemCinematico {...props}/>;
 const marca=escolhido.calibracao;
 const escudo=u&&marca.escudo&&props.clube?.nome?escudoDe(props.clube.nome):null;
 const n=Number(props.numero),numero=u&&marca.numero&&Number.isInteger(n)&&n>=1&&n<=99?n:null;
 return <div ref={elemento} key={escolhido.modelo+escolhido.pose} aria-hidden="true" data-living-player={movimentoLiving(escolhido.pose)} data-living-pausado={!movimento} data-living-visivel={visivel} className={props.className} data-pose={escolhido.pose} data-modelo={escolhido.modelo} data-enquadramento="inteiro" data-uniforme-status={u?'adaptado':'original'} data-aparencia-status={escolhido.visual.tom!=='original'?'adaptado':'original'} data-cabelo-status={escolhido.visual.cabelo||escolhido.grau?'adaptado':'original'} data-tom-pele={escolhido.visual.tom} data-cabelo={escolhido.visual.cabelo||'original'} data-grisalho={escolhido.grau} style={{filter:'drop-shadow(0 10px 18px #000b)',pointerEvents:'none',...props.style,backgroundImage:`url(${imagem})`,backgroundRepeat:'no-repeat',backgroundSize:'contain',backgroundPosition:'center bottom'}}>{(escudo||numero)&&<svg aria-hidden="true" data-marcas-central="" viewBox="0 0 720 768" preserveAspectRatio="xMidYMax meet" width="100%" height="100%" style={{display:'block',pointerEvents:'none',overflow:'hidden'}}>
  {escudo&&<image data-escudo-uniforme={props.clube.nome} href={escudo} x={marca.escudo[0]-marca.escudo[2]/2} y={marca.escudo[1]-marca.escudo[3]/2} width={marca.escudo[2]} height={marca.escudo[3]} preserveAspectRatio="xMidYMid meet"/>}
  {numero&&<text data-numero-uniforme={numero} x={marca.numero[0]} y={marca.numero[1]} fontSize={marca.numero[2]} transform={`rotate(${marca.numero[3]} ${marca.numero[0]} ${marca.numero[1]})`} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight="700" fill={tintaUniforme(u)} opacity=".9">{numero}</text>}
 </svg>}</div>;
}
