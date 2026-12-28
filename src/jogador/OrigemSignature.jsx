import React from 'react';
import CenaFotografica from '../comum/CenaFotografica.jsx';
import {cenaOrigem} from '../comum/direcaoCenas.js';
import colecao from '../../arte/criacao/origens-signature.webp';
import './OrigemSignature.css';

// Complementary stories with previously shared scenes now receive their own photograph.
// The other six keep the existing, approved photographic direction.
const extras={rua:0,interior:1,prodigio:2,projeto:3,tardio:4,goleiros:5};
function FotoOrigem({id}){
 if(!Object.hasOwn(extras,id))return <CenaFotografica cena={cenaOrigem(id)} className="cc-carta-foto"/>;
 const indice=extras[id],x=indice%2*3,y=Math.floor(indice/2)*2;
 return <svg className="cena-fotografica cc-carta-foto" data-cena={`signature-origem-${id}`} aria-hidden="true" focusable="false" viewBox={`${x+.012} ${y+.012} 2.976 1.976`} preserveAspectRatio="xMidYMid slice"><image href={colecao} width="6" height="6" preserveAspectRatio="none"/></svg>;
}
export default function OrigemSignature({origens,origem,restantes,bloqueado,onEscolher,onSortear}){
 return <section className="cc-sorteio cc-origens-signature" aria-label="Escolha sua origem">
   <div className="cc-baralho cc-origem-baralho" role="group" aria-label="Origens disponíveis">
    {origens.map(i=><button key={i.id} type="button" className="cc-carta cc-origem-carta" aria-pressed={origem===i.id} disabled={bloqueado} onClick={()=>onEscolher(i.id)}>
      <div className="cc-origem-foto"><FotoOrigem id={i.id}/><i className="cc-origem-quina" aria-hidden="true"/><div className="cc-origem-titulo"><h2>{i.nome}</h2></div></div>
      <div className="cc-origem-miolo">
       <p className="cc-origem-desc">{i.desc}</p>
       {i.perk&&<div className="cc-origem-perk"><i aria-hidden="true"/><div><span>VANTAGEM INICIAL</span><b>{i.perk}</b></div></div>}
       <span className="cc-origem-escolher">{origem===i.id?'✓ Escolhido':'Escolher este caminho'} <i aria-hidden="true">→</i></span>
      </div>
    </button>)}
   </div>
   <div className="cc-origem-sorteio">
     <div className="cc-origem-tentativas"><span>Novas opções disponíveis</span><div className="cc-origem-fichas" aria-hidden="true">{[0,1,2].map(n=><i key={n} data-disponivel={n<restantes?'true':'false'}/>)}</div></div>
     <button type="button" className="cc-aleatorio" disabled={restantes===0||bloqueado} onClick={onSortear}>↻ Novas opções · {restantes} restantes</button>
   </div>
   <p className="cc-origem-status" role="status">{origens.map(i=>i.nome).join(' · ')}</p>
 </section>;
}
