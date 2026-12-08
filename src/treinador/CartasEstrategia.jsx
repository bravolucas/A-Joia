import React from 'react';
import './CopaEscolha.css';
const pct=n=>`${Math.round(n*100)}%`;
export function Trajeto({tipo}){return <svg className="cce-trajeto" viewBox="0 0 72 38" fill="none" aria-hidden="true"><path d="M1 36H71M16 36V19H56V36M30 36V28H42V36" stroke="currentColor" opacity=".22"/>{tipo===0?<><path d="M25 30L20 10M47 30L52 10M36 26V5" stroke="currentColor" strokeWidth="2"/><path d="M31 10L36 5L41 10" stroke="currentColor" strokeWidth="2"/></>:tipo===1?<><path d="M22 23Q36 4 50 23Q36 38 22 23Z" stroke="currentColor" strokeWidth="2" strokeDasharray="5 3"/><circle cx="36" cy="23" r="4" fill="currentColor"/></>:<><path d="M17 31L30 21L43 26L58 7" stroke="currentColor" strokeWidth="2"/><path d="M49 8L58 7L59 16" stroke="currentColor" strokeWidth="2"/></>}</svg>;}
export function CartasEstrategia({opcoes,ocupado,onEscolher}){return <div className="cce-opcoes">{opcoes.map((op,i)=><button key={op.id} disabled={ocupado} onClick={()=>onEscolher(op.id)}><div className="cce-carta-topo"><em>0{i+1}</em><Trajeto tipo={i}/></div><strong>{op.nome}</strong><span>{op.texto||op.descricao}</span><b className="cce-risco">{op.risco}</b><span className="cce-escolher">Aplicar estratégia <span aria-hidden="true">↗</span></span></button>)}</div>;}
export function Revelacao({dados}){
 const p=dados?.probabilidades;
 if(!p)return null;
 const valores=[p.vitoria,p.empate,p.derrota];
 // Largest remainder rounding: no visible 99%/101% totals.
 const base=valores.map(x=>Math.floor(x*100));
 if(valores.every(Number.isFinite)){let sobra=100-base.reduce((s,n)=>s+n,0);const ordem=valores.map((x,i)=>({i,r:x*100-base[i]})).sort((a,b)=>b.r-a.r);for(let i=0;i<sobra&&i<ordem.length;i++)base[ordem[i].i]++;}
 return <div className="cce-revelacao"><small>PLANO ESCOLHIDO · {dados.nome}</small><div>{p.classificacao!=null?<b>{pct(p.classificacao)} <span>para passar / ser campeão</span></b>:<><b>{base[0]}% <span>vitória</span></b><b>{base[1]}% <span>empate</span></b><b>{base[2]}% <span>derrota</span></b></>}</div>{dados.projecaoInicial&&<small>Projeção antes do jogo. Cartões e trocas alteram o cenário.</small>}</div>;
}
