import {cenarioLocalDiamond} from './registroCenariosDiamond.js';
import {diamondPreviewAtivo} from './visualDiamond.js';

// Sem opt-in ou par local aprovado, mantém integralmente o CSS existente.
export function estiloCenarioDiamond(id){
 if(!diamondPreviewAtivo())return undefined;
 const cenario=cenarioLocalDiamond(id,null);
 if(!cenario)return undefined;
 return {'--dx-cenario-desktop':`url(${cenario.desktop})`,'--dx-cenario-mobile':`url(${cenario.mobile})`};
}
