import {CLUBES} from '../dados/data.js';
const cadastro=new Map(CLUBES.map(c=>[c.nome,c]));
const hex=v=>/^#[0-9a-f]{6}$/i.test(v||'')?v.toLowerCase():null;
const rgb=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16));
const lum=v=>rgb(v).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;}).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);
const contraste=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
const clarear=v=>{let c=rgb(v);for(let i=0;i<20&&contraste('#'+c.map(n=>n.toString(16).padStart(2,'0')).join(''),'#101722')<4.5;i++)c=c.map(n=>Math.min(255,Math.round(n+(255-n)*.16)));return '#'+c.map(n=>n.toString(16).padStart(2,'0')).join('');};
export function paletaClube(nome,cor,lado='casa'){
 const principal=hex(cor)||hex(cadastro.get(nome)?.cor)||(lado==='casa'?'#9ca3af':'#c4b5a5');
 return {principal,legivel:clarear(principal),texto:contraste(principal,'#ffffff')>=4.5?'#ffffff':'#101010'};
}
export function coresDaPartida(casa,fora,corCasa,corFora){
 const a=paletaClube(casa,corCasa,'casa'),b=paletaClube(fora,corFora,'fora');
 // Preserve identity even with equal colors; sides, names and patterns distinguish teams.
 return {'--casa-cor':a.principal,'--casa-legivel':a.legivel,'--fora-cor':b.principal,'--fora-legivel':b.legivel};
}
