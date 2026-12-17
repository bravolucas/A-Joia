// H6: participação congelada antes dos pênaltis; sem reescrever saves antigos.
export const duracaoCopaH6=j=>j?.prorrogacao===true||j?.prorrogacao&&typeof j.prorrogacao==='object'?120:90;
export function perfilProrrogacaoH6(card){
 const h=card?.livroH6,p=h?.perfilProducao;
 return !!(p?.modo==='ativo'&&p.prorrogacao===1&&h.versao===1&&!h.conflito&&p.atletaId===h.atletaId&&p.ano===h.ano&&h.ano===card.ano&&p.clube===h.clube&&h.clube===card.clube&&p.posicao===card.posicao);
}
export function adaptarParticipacaoCopaH6(base,duracao,saude=null){
 if(!base||![90,120].includes(duracao)||typeof base.jogou!=='boolean')return null;
 if(!base.jogou)return {...base,minutos:0,entrada:null,saida:null,duracaoParticipacao:duracao};
 if(typeof base.titular!=='boolean'||!Number.isSafeInteger(base.minutos)||base.minutos<1||base.minutos>90||saude?.situacao==='afastado')return null;
 const restrito=saude?.situacao==='retorno';
 const limite=restrito?saude.limite:duracao;
 if(!Number.isSafeInteger(limite)||limite<1||limite>duracao)return null;
 if(base.titular){
  const minutos=Math.min(limite,base.minutos===90?duracao:base.minutos);
  return {...base,minutos,entrada:null,saida:minutos<duracao?minutos:null,duracaoParticipacao:duracao};
 }
 // Reserva saudável que entrou no tempo normal permanece na prorrogação.
 // Em retorno, a entrada tardia preserva o limite de minutos autorizado.
 const minutos=Math.min(limite,base.minutos+(restrito?0:duracao-90));
 return {...base,minutos,entrada:duracao+1-minutos,saida:null,duracaoParticipacao:duracao};
}
export function elegivelPenaltiCopaH6(p){
 return !!(p?.saida===null&&intervaloCopaH6(p,p.duracaoParticipacao));
}
export function intervaloCopaH6(l,duracao){
 if(l?.duracaoParticipacao!==duracao||![90,120].includes(duracao)||l.jogou!==true||!Number.isSafeInteger(l.minutos)||l.minutos<1||l.minutos>duracao||typeof l.titular!=='boolean')return null;
 if(l.titular){if(l.entrada!==null||l.saida!==(l.minutos<duracao?l.minutos:null))return null;return {inicio:1,fim:l.minutos};}
 if(l.entrada!==duracao+1-l.minutos||l.saida!==null)return null;
 return {inicio:l.entrada,fim:duracao};
}
