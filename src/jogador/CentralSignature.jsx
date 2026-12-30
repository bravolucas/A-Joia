import React,{useLayoutEffect,useRef} from 'react';
import './CentralSignature.css';
import TextoComLinks from '../historia/TextoComLinks.jsx';

function irPara(id){
 const alvo=document.getElementById(id);
 if(!alvo)return;
 const reduzir=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 alvo.focus({preventScroll:true});
 alvo.scrollIntoView({block:'start',behavior:reduzir?'instant':'smooth'});
}

export default function CentralSignature({c,clube,posicao,numero,acao,pendente,onFicha,onEstante,onInbox,onClube,pendencias=0}){
 const slotRef=useRef(null);
 const navRef=useRef(null);
 useLayoutEffect(()=>{
  const slot=slotRef.current, nav=navRef.current;
  const central=slot?.closest('.csg-central'),hud=slot?.closest('.rp-jogador')?.querySelector(':scope > header');
  if(!slot||!nav||!central||!hud)return;
  let frame=0;
  const ajustar=()=>{
   frame=0;
   const caixa=slot.getBoundingClientRect(), topo=hud.getBoundingClientRect().bottom;
   const alturaHud=hud.getBoundingClientRect().height;
   const alturaNav=nav.getBoundingClientRect().height;
   const fixo=caixa.top<topo;
   // Mantém a mesma instância e o espaço original do menu para não saltar a página.
   if(slot.dataset.docked!=='true')slot.style.setProperty('--csg-slot-height',`${alturaNav}px`);
   slot.style.setProperty('--csg-dock-left',`${caixa.left}px`);
   slot.style.setProperty('--csg-dock-width',`${caixa.width}px`);
   slot.style.setProperty('--csg-dock-top',`${Math.max(0,topo)}px`);
   central.style.setProperty('--csg-hud-height',`${alturaHud}px`);
   central.style.setProperty('--csg-nav-height',`${alturaNav}px`);
   slot.dataset.docked=String(fixo);
  };
  const agendar=()=>{if(!frame)frame=requestAnimationFrame(ajustar);};
  ajustar();
  const observer=new ResizeObserver(agendar);
  observer.observe(hud);observer.observe(slot);observer.observe(nav);
  window.addEventListener('scroll',agendar,{passive:true});
  window.addEventListener('resize',agendar);
  return()=>{observer.disconnect();window.removeEventListener('scroll',agendar);window.removeEventListener('resize',agendar);if(frame)cancelAnimationFrame(frame);central.style.removeProperty('--csg-hud-height');central.style.removeProperty('--csg-nav-height');};
 },[]);
 return <section className="csg-hero" aria-label="Central da carreira">
  <div className="csg-hero-corpo">
   <div className="csg-identidade">
    <div className="csg-marca"><i aria-hidden="true"/> MODO HISTÓRIA <span> / </span> {c.ano}</div>
    <p className="csg-central-titulo">Central da carreira</p>
    <h2>{c.nome}</h2>
    <div className="csg-dados"><span><TextoComLinks c={c}>{clube}</TextoComLinks></span><span>{posicao}</span><span>#{numero}</span><span>{c.idade} anos</span></div>
   </div>
   <div className="csg-comando">
    <div className="csg-sinal" data-pendente={pendente}><i aria-hidden="true"/>{pendente?'Decisão pendente':'Próxima ação'}</div>
    <strong>{acao}</strong>
    <button type="button" className="csg-avancar" onClick={()=>irPara('csg-proximo-passo')}><span>Ver opções</span><span aria-hidden="true">→</span></button>
   </div>
  </div>
  <div className="csg-nav-slot" ref={slotRef}><nav ref={navRef} aria-label="Atalhos da carreira" className="csg-nav">
   <button type="button" className="csg-nav-atual" onClick={()=>irPara('csg-proximo-passo')}><i className="csg-icon csg-grid" aria-hidden="true"/>Central</button>
   <button type="button" onClick={onInbox}><i className="csg-icon csg-inbox" aria-hidden="true"/><span>Caixa de entrada</span>{pendencias>0&&<span className="csg-inbox-pendente" aria-label="Decisão pendente">{pendencias}</span>}</button>
   <button type="button" onClick={onFicha}><i className="csg-icon csg-player" aria-hidden="true"/>Meu jogador</button>
   <button type="button" onClick={onClube}><i className="csg-icon csg-club" aria-hidden="true"/>Meu clube</button>
   <button type="button" onClick={()=>irPara('csg-trajetoria')}><i className="csg-icon csg-chart" aria-hidden="true"/>Trajetória</button>
   <button type="button" onClick={onEstante}><i className="csg-icon csg-trophy" aria-hidden="true"/>Conquistas</button>
  </nav></div>
 </section>;
}
