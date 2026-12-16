import {geradorTecnico} from '../treinador/momentosTecnico.js';
import {rotinaEmCampoF46} from '../treinador/rotinasBolasParadasHistoria.js';
// Piloto: classificação de chances existentes, sem gerar chutes extras,
// consumir RNG do placar ou atribuir gols/assistências fictícios.
export function classificarChancesBolasParadasF46(resultado,estado,minuto){
 if(!estado?.bolasParadasF46||!Array.isArray(resultado?.finalizacoes))return resultado;
 const rotina=rotinaEmCampoF46(estado,minuto,estado.bolasParadasF46);
 const rng=geradorTecnico(estado.semente+'|bolas-paradas-f46-v1|'+minuto);
 return {...resultado,finalizacoes:resultado.finalizacoes.map(f=>{
  const s=rng(),origem=s<.12?'escanteio':s<.18?'falta':null;
  if(!origem)return f;
  if(f.lado==='contra')return {...f,origemF46:origem,marcacaoF46:rotina?.defensiva??null};
  const cobrador=origem==='escanteio'?rotina?.cobrador?.[0]?.id:null;
  return {...f,origemF46:origem,...(origem==='escanteio'?{rotinaF46:rotina?.ofensiva??null,cobradorSugeridoF46:cobrador??null,alvosSugeridosF46:(rotina?.alvos||[]).map(p=>p.id)}:{})};
 })};
}
