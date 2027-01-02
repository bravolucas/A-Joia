/* Peças visuais do mercado do treinador: escudo, bandeira, cor do clube e faixas. */
import React,{useEffect,useState} from 'react';
import {escudoDe,bandeiraDe} from '../comum/arte.js';
import {NACIONALIDADES} from '../dados/data.js';
import {formatarEuro} from '../simulacao/economia.js';
import {Escudo} from './uiTreinador.jsx';

export const dinheiro=v=>v==null?'—':formatarEuro(v);
export const prazoContrato=n=>n==null?'—':n===0?'Livre':n+(n===1?' ano':' anos');
export const paisDe=id=>NACIONALIDADES.find(n=>n.id===id)?.label||id||'';
export const faixaOvr=j=>j.relatorio?j.relatorio.faixa.join('–'):'?';
export const noCelular=()=>window.matchMedia('(max-width:900px)').matches;
export function Bandeira({nac}){const src=bandeiraDe(nac);return src?<img className="mk-bandeira" src={src} alt={paisDe(nac)} title={paisDe(nac)}/>:<span className="mk-bandeira mk-sem" title={paisDe(nac)} aria-hidden="true"/>;}
export function Lupa(){return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/></svg>;}

// Cor tirada do próprio escudo: o tom saturado mais comum, escurecido para o texto claro.
const cores=new Map();
function lerCor(src){
 if(!cores.has(src))cores.set(src,new Promise(ok=>{const i=new Image();i.onerror=()=>ok(null);i.onload=()=>{try{
  const k=document.createElement('canvas');k.width=k.height=40;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,40,40);
  const p=x.getImageData(0,0,40,40).data,h=new Map();
  for(let n=0;n<p.length;n+=4){const r=p[n],g=p[n+1],b=p[n+2];if(p[n+3]<200||Math.max(r,g,b)-Math.min(r,g,b)<60)continue;const c=(r>>5)*64+(g>>5)*8+(b>>5),v=h.get(c)||[0,0,0,0];v[0]+=r;v[1]+=g;v[2]+=b;v[3]++;h.set(c,v);}
  const m=[...h.values()].sort((a,b)=>b[3]-a[3])[0];ok(m?`rgb(${m.slice(0,3).map(z=>Math.round(z/m[3]*.6)).join(',')})`:null);
 }catch{ok(null);}};i.src=src;}));
 return cores.get(src);
}
export function useCorClube(nome){
 const src=nome?escudoDe(nome):null,[cor,C]=useState(null);
 useEffect(()=>{let vivo=true;C(null);if(src)lerCor(src).then(v=>{if(vivo)C(v);});return()=>{vivo=false;};},[src]);
 return cor?{'--cor':cor}:undefined;
}
/** Cabeçalho na cor do clube, com o escudo em marca-d'água. */
export function FaixaClube({clube,children,className=''}){
 const estilo=useCorClube(clube);
 return <header className={'mk-faixa-clube '+className} style={estilo}>{clube&&<span className="mk-marca" aria-hidden="true"><Escudo nome={clube} size={190}/></span>}{children}</header>;
}
export function CartaoAtleta({j,atual,onAbrir,children}){
 return <button type="button" className="mk-cartao" data-atleta={j.id} aria-pressed={!!atual} aria-label={`Analisar ${j.nome}, ${j.posicao}, ${j.idade??'—'} anos, ${j.clube||'sem clube'}, OVR ${j.relatorio?j.relatorio.faixa.join(' a '):'não avaliado'}, ${dinheiro(j.valor)}`} onClick={()=>onAbrir(j.id)}>
  {j.clube?<Escudo nome={j.clube} size={46}/>:<span className="mk-livre">Livre</span>}
  <span className="mk-quem"><strong>{j.nome}</strong><small><Bandeira nac={j.nac}/><b>{j.posicao}</b> {j.idade??'—'} anos · {j.clube||'sem clube'}</small></span>
  <span className="mk-numeros"><b data-vazio={!j.relatorio||undefined}>{faixaOvr(j)}</b><small>{dinheiro(j.valor)}</small></span>{children}
 </button>;
}
