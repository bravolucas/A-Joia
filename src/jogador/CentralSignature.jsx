import React from 'react';
import './CentralSignature.css';

function irPara(id){
 const alvo=document.getElementById(id);
 if(!alvo)return;
 const reduzir=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 alvo.focus({preventScroll:true});
 alvo.scrollIntoView({block:'start',behavior:reduzir?'instant':'smooth'});
}

export default function CentralSignature({c,clube,posicao,numero,acao,pendente,onFicha,onEstante,onInbox,onClube,pendencias=0}){
 return <section className="csg-hero" aria-label="Central da carreira">
  <div className="csg-hero-corpo">
   <div className="csg-identidade">
    <div className="csg-marca"><i aria-hidden="true"/> MODO HISTÓRIA <span> / </span> {c.ano}</div>
    <p className="csg-central-titulo">Central da carreira</p>
    <h2>{c.nome}</h2>
    <div className="csg-dados"><span>{clube}</span><span>{posicao}</span><span>#{numero}</span><span>{c.idade} anos</span></div>
   </div>
   <div className="csg-comando">
    <div className="csg-sinal" data-pendente={pendente}><i aria-hidden="true"/>{pendente?'Decisão pendente':'Próxima ação'}</div>
    <strong>{acao}</strong>
    <button type="button" className="csg-avancar" onClick={()=>irPara('csg-proximo-passo')}><span>Avançar</span><span aria-hidden="true">→</span></button>
   </div>
  </div>
  <nav aria-label="Atalhos da carreira" className="csg-nav">
   <button type="button" className="csg-nav-atual" onClick={()=>irPara('csg-proximo-passo')}><i className="csg-icon csg-grid" aria-hidden="true"/>Central</button>
   <button type="button" onClick={onInbox}><i className="csg-icon csg-inbox" aria-hidden="true"/><span>Caixa de entrada</span>{pendencias>0&&<span className="csg-inbox-pendente" aria-label="Decisão pendente">{pendencias}</span>}</button>
   <button type="button" onClick={onFicha}><i className="csg-icon csg-player" aria-hidden="true"/>Meu jogador</button>
   <button type="button" onClick={onClube}><i className="csg-icon csg-club" aria-hidden="true"/>Meu clube</button>
   <button type="button" onClick={()=>irPara('csg-trajetoria')}><i className="csg-icon csg-chart" aria-hidden="true"/>Trajetória</button>
   <button type="button" onClick={onEstante}><i className="csg-icon csg-trophy" aria-hidden="true"/>Conquistas</button>
  </nav>
 </section>;
}
