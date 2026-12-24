// H7 — planejamento individual de 7 dias; não simula lesões ou sessões cumpridas.
import {planejarSemanaF5,avaliarCargaSemanaF5} from '../../treinador/treinoSemanalF5.js';
const focos={GOL:['defesa','passe','fisico'],ZAG:['defesa','fisico','passe'],VOL:['defesa','passe','fisico'],MC:['passe','fisico','drible'],MEI:['passe','drible','finalizacao'],ATA:['finalizacao','fisico','drible'],SA:['finalizacao','drible','passe'],PE:['velocidade','drible','finalizacao'],PD:['velocidade','drible','finalizacao'],LE:['velocidade','defesa','passe'],LD:['velocidade','defesa','passe'],ME:['passe','velocidade','drible'],MD:['passe','velocidade','drible'],ALE:['velocidade','defesa','passe'],ALD:['velocidade','defesa','passe']};
export function planejarPreparacaoH7({posicao,inicio,jogos,intensidade='normal',foco=null,situacao='desconhecida'}={}){
 if(!focos[posicao]||!['desconhecida','apto','afastado','retorno'].includes(situacao)||foco!==null&&!focos[posicao].includes(foco))return null;
 const semana=planejarSemanaF5({inicio,jogos,intensidade:situacao==='apto'?intensidade:'leve'});
 if(!semana)return null;
 // Sem liberação confirmada, nenhuma carga de jogo ou físico é prescrita.
 // Datas de compromisso continuam visíveis; presença não é presumida.
 const dias=semana.map(s=>{
  if(situacao==='afastado'||situacao==='desconhecida')return {...s,tipo:'descanso',carga:0,compromisso:s.tipo==='jogo'};
  if(situacao==='retorno'&&s.tipo==='jogo')return {...s,tipo:'recuperacao',carga:10,compromisso:true};
  return {...s,compromisso:s.tipo==='jogo'};
 });
 return {tipo:'planejamento',situacao,foco,opcoesFoco:[...focos[posicao]],dias,carga:avaliarCargaSemanaF5(dias,{reabilitacao:situacao==='retorno'}),aviso:'Plano do jogo, não registro de treino executado nem avaliação médica real.'};
}

// H7 — treino individual da temporada: um foco por posição, escolhido uma vez por edição.
// O foco cresce mais (e cai mais devagar na veterania); os outros crescem um pouco menos,
// com soma neutra. A escolha fica no card e vale para a projeção H4 da temporada inteira.
export function focosTreinoH7(posicao){return focos[posicao]?[...focos[posicao]]:[];}
export function escolherFocoTreinoH7(card,posicao,atributo){
 if(!card||!Number.isInteger(card.ano)||!focos[posicao]?.includes(atributo))return card;
 if(card.focoH7?.ano===card.ano)return card;
 return {...card,focoH7:{versao:1,ano:card.ano,atributo}};
}
export const PESO_FOCO_H7=Object.freeze({foco:1.35,demais:0.93,perdaFoco:0.75});
