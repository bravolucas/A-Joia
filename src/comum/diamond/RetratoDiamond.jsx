import React,{lazy,Suspense} from 'react';
import {diamondPreviewAtivo} from './visualDiamond.js';
const Personagem=lazy(()=>import('../PersonagemCinematico.jsx'));
// Apenas um retrato por central, com a identidade da carreira existente.
// O carregamento de arte só começa quando o piloto realmente monta o componente.
export default function RetratoDiamond({treinador=false,aparencia,clube,numero,idade,semente}){
 if(!diamondPreviewAtivo())return null;
 return <div className="dx-retrato" aria-hidden="true" data-papel={treinador?'treinador':'jogador'}>
  <Suspense fallback={null}><Personagem className="dx-personagem" pose={treinador?'treinador':'neutro'} clube={treinador?null:clube} aparencia={aparencia} numero={numero} idade={idade} semente={semente} permitirLegado={false}/></Suspense>
 </div>;
}
