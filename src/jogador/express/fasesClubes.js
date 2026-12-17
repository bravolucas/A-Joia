// Oscilações plurianuais de clubes, independentes do jogador e iguais em todas as competições.
import {rngExpress} from './motorAnual.js';
const limitar=(n,min,max)=>Math.max(min,Math.min(max,n));
export function fasesClubesExpress({clubes,anterior={},semente}){
 const fases=Object.create(null);
 for(const c of clubes){
  const rng=rngExpress(semente+'|fase-clube|'+c.nome);
  const passada=Number.isFinite(anterior[c.nome])?limitar(anterior[c.nome],-8,8):0;
  const choque=(rng()+rng()-1)*6+(rng()<.10?(rng()<.5?-3:3):0);
  fases[c.nome]=(Math.round(limitar(passada*.55+choque,-8,8)*10)/10)||0;
 }
 return {...fases};
}
export function aplicarFasesClubesExpress(clubes,fases){
 return clubes.map(c=>({...c,forca:limitar(c.forca+(Number.isFinite(fases[c.nome])?fases[c.nome]:0),10,99)}));
}
