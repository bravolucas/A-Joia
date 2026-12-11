import React from 'react';
import {logoCompeticao} from '../arte.js';
import {temaLiga} from '../../competicoes/temasLigas.js';
import {diamondPreviewAtivo} from './visualDiamond.js';
// A imagem é a taça local da liga, nunca o retrato inventado de um atleta.
export default function MarcaLigaDiamond({nome,ligaId,children}){
 if(!diamondPreviewAtivo()||(!nome&&!ligaId))return children||null;
 const tema=temaLiga(nome,ligaId),logo=logoCompeticao(nome);
 return <div className="dx-liga-marca" style={{'--dx-liga-cor':tema.cor}}>{logo&&<img src={logo} alt="" decoding="async" loading="lazy"/>}<div>{nome&&<strong>{nome}</strong>}{children}</div></div>;
}
