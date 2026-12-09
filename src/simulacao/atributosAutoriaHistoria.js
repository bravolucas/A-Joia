// Pesos de autoria relativos ao OVR: não alteram placares nem o RNG do motor.
// Dois inteiros por atleta na folha de jogo, sem copiar os 15 atributos.
import {perfilAtletaHistoria} from './perfilAtletaHistoria.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function pesosAutoriaHistoria(p){
 const perfil=perfilAtletaHistoria(p);if(!perfil)return null;
 const a=perfil.atributos,ovr=perfil.capacidade.atual;
 const gol=a.finalizacao*.55+a.compostura*.25+a.posicionamento*.20;
 const assist=a.passe*.5+a.visao*.35+a.decisao*.15;
 return [gol,assist].map(v=>clamp(Math.round(100+(v-ovr)*2),70,130));
}
export function multiplicadorAutoriaHistoria(p,assistencia=false){
 const pesos=p?.pesosAutoriaHistoria,v=Array.isArray(pesos)&&pesos.length===2?pesos[assistencia?1:0]:null;
 return Number.isInteger(v)&&v>=70&&v<=130?v/100:1;
}
