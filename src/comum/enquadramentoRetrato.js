import {ancoraCabecaCinematica} from './cabeloCinematico.js';
// Recorte editorial do arquivo 720×768, mantendo a mesma geometria para
// o retrato original, as camadas cromáticas e as marcas do uniforme.
export function enquadramentoRetrato(id){
 const a=ancoraCabecaCinematica(id);
 if(!a)return null;
 const largura=Math.round(Math.max(245,Math.min(340,a.largura*3.25)));
 const altura=Math.round(largura*1.12);
 const x=Math.round(Math.max(0,Math.min(720-largura,a.x-largura*.5)));
 const y=Math.round(Math.max(0,Math.min(768-altura,a.y-12)));
 return {x,y,largura,altura,viewBox:[x,y,largura,altura].join(' ')};
}
