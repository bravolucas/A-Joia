import React,{useEffect,useState} from 'react';
import PersonagemCinematico from './PersonagemCinematico.jsx';
import {catalogarPosesCentral,selecionarPoseCentral} from './posesCentral.js';
import {camadaUniforme} from './uniformeCinematico.js';
import {uniformeDe} from '../dados/uniformes.js';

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
   for(let i=0;i<camada.length;i+=4)if(camada[i+3])dados.data.set(camada.subarray(i,i+4),i);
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
 return <div aria-hidden="true" className={props.className} data-pose={escolhido.pose} data-modelo={escolhido.modelo} data-enquadramento="inteiro" data-uniforme-status={u?'adaptado':'original'} style={{filter:'drop-shadow(0 10px 18px #000b)',pointerEvents:'none',...props.style,backgroundImage:`url(${imagem})`,backgroundRepeat:'no-repeat',backgroundSize:'contain',backgroundPosition:'center bottom'}}/>;
}
