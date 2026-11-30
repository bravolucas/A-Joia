import React from 'react';
import CenaFotografica from '../comum/CenaFotografica.jsx';
import {temaViceFinal} from './cenaViceFinal.js';
import animacao from '../../arte/jornada/vice-final.gif';
import estatico from '../../arte/jornada/vice-final-estatico.gif';
import './CenaViceFinal.css';

export default function CenaViceFinal({campanha}){
 const tema=temaViceFinal(campanha);
 return <section className="vice-final" data-cena="vice-final" data-competicao={tema.identidade} data-tema={tema.id} data-motivo={tema.motivo} aria-label="Cena de vice-campeonato" style={{
  '--vice-cor':tema.cor,'--vice-fundo':tema.fundo,'--vice-variante':tema.variante,'--vice-angulo':tema.angulo+'deg','--vice-foco':tema.foco+'%','--vice-passo':tema.passo+'px'
 }}>
  <CenaFotografica cena={tema.cena} className="vice-final-foto"/>
  <div className="vice-final-luzes" aria-hidden="true"/>
  <div className="vice-final-piso" aria-hidden="true"/>
  <picture className="vice-final-personagem" aria-hidden="true">
   <source media="(prefers-reduced-motion: reduce)" srcSet={estatico}/>
   <img src={animacao} alt="" width="443" height="443" decoding="async" draggable={false}/>
  </picture>
  <div className="vice-final-legenda"><small>{campanha.nome} · FINAL</small><strong>VICE-CAMPEÃO</strong><span>{campanha.resultado?.jogo?.penaltis?'A decisão ficou nos pênaltis.':'Tão perto da glória.'}</span></div>
 </section>;
}
