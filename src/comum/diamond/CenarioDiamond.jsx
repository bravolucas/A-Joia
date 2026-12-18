import React from 'react';
import {cenarioLocalDiamond} from './registroCenariosDiamond.js';
import {diamondPreviewAtivo} from './visualDiamond.js';

// Imagem decorativa, sem conteúdo funcional, apenas nos modos elegíveis ou na prévia explícita e com par aprovado.
export default function CenarioDiamond({id,classe='dx-cenario-inline',fallback=null}){
 if(!diamondPreviewAtivo())return fallback;
 const cenario=cenarioLocalDiamond(id,null);
 if(!cenario)return fallback;
 return <picture className={classe} data-cenario-id={id} aria-hidden="true"><source media="(max-width:650px)" srcSet={cenario.mobile}/><img src={cenario.desktop} alt="" loading="lazy" decoding="async"/></picture>;
}
