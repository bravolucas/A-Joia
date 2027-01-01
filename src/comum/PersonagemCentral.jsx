import React,{useEffect,useState} from 'react';
import PersonagemCinematico from './PersonagemCinematico.jsx';
import {catalogarPosesCentral,selecionarPoseCentral} from './posesCentral.js';
import {camadaUniforme} from './uniformeCinematico.js';
import {uniformeDe,tintaUniforme} from '../dados/uniformes.js';
import {escudoDe} from './arte.js';
import {pixelProtegidoCentral} from './marcasCentral.js';

const ASSETS=catalogarPosesCentral(import.meta.glob('../../arte/jornada/personagens/central-identidades/*/central-*.webp',{eager:true,query:'?url',import:'default'}));
const cache=new Map();
function adaptar(imagem,pose,cal,u){
 const chave=JSON.stringify([imagem,u.base,u.secundaria,u.detalhe,u.padrao]);
 if(cache.has(chave))return cache.get(chave);
 const promessa=new Promise((resolve,reject)=>{
  const foto=new Image();
  foto.onload=()=>{try{
   const canvas=document.createElement('canvas');canvas.width=foto.naturalWidth;canvas.height=foto.naturalHeight;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('Canvas indisponível');
   ctx.drawImage(foto,0,0);const dados=ctx.getImageData(0,0,canvas.width,canvas.height);
   const camada=camadaUniforme(dados.data,canvas.width,canvas.height,pose,u,cal);
   for(let i=0;i<camada.length;i+=4)if(camada[i+3]){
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

// Apenas a Central consome as poses opcionais. A identidade antiga continua sendo
// responsável por cabelo, envelhecimento, tom e qualquer situação não calibrada.
export default function PersonagemCentral({poseCentral,...props}){
 const escolhido=selecionarPoseCentral(ASSETS,{aparencia:props.aparencia,idade:props.idade,pose:poseCentral});
 const u=escolhido?.calibracao.tecido&&props.clube?uniformeDe(props.clube.nome,props.clube.cor):null;
 const chave=escolhido?JSON.stringify([escolhido.imagem,u?.base,u?.secundaria,u?.detalhe,u?.padrao]):null;
 const [resultado,S]=useState(null);
 useEffect(()=>{
  if(!escolhido||!u||!chave)return;
  let ativo=true;
  adaptar(escolhido.imagem,escolhido.pose,escolhido.calibracao,u).then(url=>{if(ativo)S({chave,url})}).catch(()=>{if(ativo)S({chave,url:null})});
  return()=>{ativo=false};
 },[chave]);
 const imagem=escolhido&&(u?(resultado?.chave===chave?resultado.url:null):escolhido.imagem);
 if(!imagem)return <PersonagemCinematico {...props}/>;
 const marca=escolhido.calibracao;
 const escudo=u&&marca.escudo&&props.clube?.nome?escudoDe(props.clube.nome):null;
 const n=Number(props.numero),numero=u&&marca.numero&&Number.isInteger(n)&&n>=1&&n<=99?n:null;
 return <div aria-hidden="true" className={props.className} data-pose={escolhido.pose} data-modelo={escolhido.modelo} data-enquadramento="inteiro" data-uniforme-status={u?'adaptado':'original'} style={{filter:'drop-shadow(0 10px 18px #000b)',pointerEvents:'none',...props.style,backgroundImage:`url(${imagem})`,backgroundRepeat:'no-repeat',backgroundSize:'contain',backgroundPosition:'center bottom'}}>{(escudo||numero)&&<svg aria-hidden="true" data-marcas-central="" viewBox="0 0 720 768" preserveAspectRatio="xMidYMax meet" width="100%" height="100%" style={{display:'block',pointerEvents:'none',overflow:'hidden'}}>
  {escudo&&<image data-escudo-uniforme={props.clube.nome} href={escudo} x={marca.escudo[0]-marca.escudo[2]/2} y={marca.escudo[1]-marca.escudo[3]/2} width={marca.escudo[2]} height={marca.escudo[3]} preserveAspectRatio="xMidYMid meet"/>}
  {numero&&<text data-numero-uniforme={numero} x={marca.numero[0]} y={marca.numero[1]} fontSize={marca.numero[2]} transform={`rotate(${marca.numero[3]} ${marca.numero[0]} ${marca.numero[1]})`} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight="700" fill={tintaUniforme(u)} opacity=".9">{numero}</text>}
 </svg>}</div>;
}
