import React from 'react';
import {imagemLogoLiga} from '../../competicoes/logosLigas.js';
import {temaLiga} from '../../competicoes/temasLigas.js';
import {diamondPreviewAtivo} from './visualDiamond.js';
// A imagem é a marca local da liga, nunca o retrato inventado de um atleta.
export default function MarcaLigaDiamond({nome,ligaId,children}){
 if(!diamondPreviewAtivo()||(!nome&&!ligaId))return children||null;
 const tema=temaLiga(nome,ligaId),logo=imagemLogoLiga(ligaId||tema.id);
 return <div className="dx-liga-marca" style={{'--dx-liga-cor':tema.cor}}>{logo&&<img src={logo} alt="" decoding="async" loading="lazy"/>}<div>{nome&&<strong>{nome}</strong>}{children}</div></div>;
}
