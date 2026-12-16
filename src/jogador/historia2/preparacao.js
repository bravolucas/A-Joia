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

// Janela hipotética de preparação: calendário do jogo usa 28 dias por mês.
// Somente rodadas da liga já agendadas; copa futura pode modificar o plano.
// Não deduz estado médico a partir de uma lesão sorteada para a temporada.
export function planejarAgendaLigaH7(c,card,proximo,{foco=null,intensidade='normal'}={}){
 if(!card?.livroH6||card.livroH6.atletaId!==c?.museuId||card.ano!==c.ano||!Number.isFinite(proximo?.data))return null;
 const l=card.ligaPropria;
 if(!Array.isArray(l?.rodadas)||!Number.isInteger(l.indice)||l.indice<0||l.indice>l.rodadas.length)return null;
 const dia=d=>Math.floor(d)*28+Math.min(27,Math.floor((d-Math.floor(d))*28+1e-8));
 const inicio=dia(proximo.data),pendentes=l.rodadas.slice(l.indice);
 if(pendentes.some(r=>!Number.isFinite(r?.data)))return null;
 const jogos=pendentes.map(r=>dia(r.data)).filter(d=>d>=inicio&&d<inicio+7);
 if(proximo.tipo==='playoff'||proximo.tipo==='copa'&&proximo.decisao&&!proximo.decisao.penaltis&&proximo.decisao.adversario)jogos.push(inicio);
 const p=planejarPreparacaoH7({posicao:c.posicao,inicio,jogos:[...new Set(jogos)],foco,intensidade,situacao:'apto'});
 if(!p)return null;
 return {...p,situacao:'desconhecida',condicional:true,escopo:'agenda parcial conhecida',dias:p.dias.map(d=>({...d,mes:((Math.floor(d.dia/28)-1)%12+12)%12+1,diaMes:((d.dia%28)+28)%28+1,ano:card.ano+(Math.floor(d.dia/28)<=0?-1:Math.floor((Math.floor(d.dia/28)-1)/12))})),aviso:'Cenário hipotético se liberado para treinar. Considera a agenda conhecida, não confirma disponibilidade médica, carga executada ou lesões.'};
}
