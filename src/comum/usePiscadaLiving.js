import {useEffect,useState} from 'react';

// Uma piscada de 120 ms a cada 4–7 s, somente em pose quieta visível.
// O temporizador não pertence ao estado do jogador nem grava o save.
export function usePiscadaLiving({chave,habilitado,preparar}){
 const [quadro,S]=useState(null),[reduzir,R]=useState(()=>typeof window!=='undefined'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{
  const media=window.matchMedia('(prefers-reduced-motion: reduce)'),atualizar=()=>R(media.matches);
  atualizar();media.addEventListener?.('change',atualizar);
  return()=>media.removeEventListener?.('change',atualizar);
 },[]);
 useEffect(()=>{
  S(null);
  if(!habilitado||!chave||reduzir)return;
  let vivo=true,timer,ciclo=0;
  const esperar=(url,ms)=>{timer=setTimeout(()=>{
   if(!vivo)return;
   if(document.hidden){esperar(url,4200);return;}
   S({chave,url});
   timer=setTimeout(()=>{if(!vivo)return;S(null);esperar(url,4700+(ciclo++%3)*850)},120);
  },ms)};
  preparar().then(async url=>{
   if(!vivo||!url)return;
   const img=new Image();img.src=url;
   await img.decode?.();
   if(vivo)esperar(url,3800);
  }).catch(()=>{});
  return()=>{vivo=false;clearTimeout(timer)};
 },[chave,habilitado,reduzir]);
 return habilitado&&!reduzir&&quadro?.chave===chave?quadro.url:null;
}
