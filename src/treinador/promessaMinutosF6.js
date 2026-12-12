// Compromisso voluntário de curto prazo, independente da janela de avaliação do papel.
export const JOGOS_PROMESSA_F6=4;
export function criarPromessaMinutosF6(meta){
 if(!Number.isFinite(meta)||meta<=0||meta>1)return null;
 return {versao:1,meta,jogos:0,minutos:0,possiveis:0,status:'em-andamento'};
}
export function registrarPromessaMinutosF6(p,minutos,duracao){
 if(p?.versao!==1||p.status!=='em-andamento'||!Number.isInteger(p.jogos)||p.jogos<0||p.jogos>=JOGOS_PROMESSA_F6||
 !Number.isFinite(p.meta)||p.meta<=0||p.meta>1||!Number.isFinite(p.minutos)||!Number.isFinite(p.possiveis)||p.minutos<0||p.possiveis<0||p.minutos>p.possiveis||
 !Number.isFinite(minutos)||minutos<0||![90,120].includes(duracao)||minutos>duracao)return p;
 const jogos=p.jogos+1,m=p.minutos+minutos,d=p.possiveis+duracao;
 return {...p,jogos,minutos:m,possiveis:d,status:jogos===JOGOS_PROMESSA_F6?(m>=p.meta*d?'cumprida':'descumprida'):'em-andamento'};
}
