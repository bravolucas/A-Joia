import React from 'react';
import PersonagemCinematico from '../../comum/PersonagemCinematico.jsx';
import {indexarRetratosExpress,identidadesDisponiveisExpress,retratoExpress,IDENTIDADE_LEGADA} from './identidades.js';
const arquivos=import.meta.glob('../../../arte/express/players/**/*.{webp,png}',{eager:true,query:'?url',import:'default'});
export const INDICE_RETRATOS_EXPRESS=indexarRetratosExpress(arquivos);
export const modelosExpress=posicao=>identidadesDisponiveisExpress(INDICE_RETRATOS_EXPRESS,posicao);
export default function RetratoExpress({identidade=IDENTIDADE_LEGADA,pose='neutro',semente='',className='',style={},...props}){
 if(identidade===IDENTIDADE_LEGADA)return <PersonagemCinematico {...props} pose={pose} semente={semente} className={className} style={style}/>;
 const src=retratoExpress({indice:INDICE_RETRATOS_EXPRESS,identidade,pose,semente});
 // Um asset ausente nunca deve trocar o rosto do atleta por outro personagem.
 return <div aria-hidden="true" className={className} data-identidade={identidade} data-pose={pose} data-enquadramento={props.enquadramento||'inteiro'} style={{pointerEvents:'none',...style,backgroundImage:src?'url('+src+')':undefined,backgroundSize:'contain',backgroundRepeat:'no-repeat',backgroundPosition:'center bottom'}}>{!src&&<span className="ex-retrato-indisponivel">Retrato indisponível</span>}</div>;
}
