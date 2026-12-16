// H6: livro de participação observada no motor jogador História.
// Não sorteia, não altera placares, não substitui estatísticas anuais.
import {perfilProducaoH6} from './producaoPartida.js';
import {intervaloCopaH6} from './prorrogacaoH6.js';
import {ORIGEM_NOTA_H6,resumirNotasH6} from './notaPartida.js';
import {validarPosicionalH6,resumirPosicionalH6} from './estatisticasPosicionais.js';
const str=x=>typeof x==='string'&&x.trim()?x:null;
const int=x=>Number.isSafeInteger(x)&&x>=0?x:null;
const num=x=>Number.isFinite(x)?x:null;
const duracao=j=>j?.prorrogacao===true||j?.prorrogacao&&typeof j.prorrogacao==='object'?120:90;
export function iniciarLivroH6(c,card,{optIn=false}={}){
 if(optIn!==true||!str(c?.museuId)||c.tecnico||c.aposentado||!card||card.ano!==c.ano||!Number.isInteger(card.ano)||!str(card.clube)||Object.hasOwn(card,'livroH6'))return card;
 const perfilProducao=perfilProducaoH6(c,card);
 return {...card,livroH6:{versao:1,atletaId:c.museuId,ano:card.ano,clube:card.clube,partidas:[],...(perfilProducao?{perfilProducao}:{})}};
}
export function fichaParticipacaoH6(jogo,clube){
 const l=jogo?.lances,tempo=duracao(jogo);
 if(!jogo||![jogo.casa,jogo.fora].includes(clube)||int(jogo.golsCasa)===null||int(jogo.golsFora)===null)return null;
 if(!l||typeof l.jogou!=='boolean')return null;
 const minutos=int(l.minutos),gols=int(l.gols),assist=int(l.assist);
 const doTime=jogo.casa===clube?jogo.golsCasa:jogo.golsFora;
 if(minutos===null||minutos>tempo||gols===null||assist===null||gols+assist>doTime||
 (l.jogou?minutos===0: minutos!==0||gols!==0||assist!==0))return null;
 const titular=l.jogou&&typeof l.titular==='boolean'?l.titular:l.jogou?null:false;
 const intervalo=l.jogou&&Object.hasOwn(l,'duracaoParticipacao')?intervaloCopaH6(l,tempo):null;
 if(l.jogou&&Object.hasOwn(l,'duracaoParticipacao')&&!intervalo)return null;
 const inicio=intervalo?.inicio??(!l.jogou?null:titular===true?1:titular===false&&tempo===90?91-minutos:null);
 const saida=titular===true&&Number.isInteger(l.saida)&&l.saida===minutos&&l.saida<tempo?l.saida:null;
 const eventos=Array.isArray(l.eventos)?l.eventos.filter(e=>['gol','assistencia'].includes(e?.tipo)&&Number.isInteger(e.minuto)&&e.minuto>=1&&e.minuto<=tempo&&l.jogou&&(inicio===null||e.minuto>=inicio)&&(saida===null||e.minuto<=saida)).map(e=>({tipo:e.tipo,minuto:e.minuto})):null;
 const posicional=l.jogou?validarPosicionalH6(l.posicional):null;
 // A cronologia existente não registra todas as substituições.
 return {jogou:l.jogou,titular,minutos,gols,assistencias:assist,...(!l.jogou&&l.motivoAusencia==='lesao-h7'?{motivoAusencia:'lesao-h7'}:{}),
  entrada:inicio!==null&&titular===false?inicio:null,saida,
  nota:Number.isFinite(l.nota)&&l.nota>=0&&l.nota<=10?l.nota:null,
  ...(l.origemNota===ORIGEM_NOTA_H6&&l.jogou&&minutos>=15&&Number.isFinite(l.nota)&&l.nota>=3&&l.nota<=10?{origemNota:ORIGEM_NOTA_H6}:{}),
  ...(posicional?{posicional}:{}),
  eventos:eventos&&eventos.filter(e=>e.tipo==='gol').length===gols&&eventos.filter(e=>e.tipo==='assistencia').length===assist?eventos:null};
}
export function registrarPartidaH6(card,jogo,idOrigem){
 const livro=card?.livroH6;
 if(livro?.versao!==1||!Array.isArray(livro.partidas)||livro.ano!==card.ano||livro.clube!==card.clube)return card;
 if(!str(idOrigem)||jogo?.ano!==livro.ano||!str(jogo.competicao)||!str(jogo.casa)||!str(jogo.fora)||jogo.casa===jogo.fora||
 ![jogo.casa,jogo.fora].includes(livro.clube)||int(jogo.golsCasa)===null||int(jogo.golsFora)===null)return card;
 const id=JSON.stringify([livro.ano,jogo.competicao,idOrigem]);
 const registro={id,competicao:jogo.competicao,data:num(jogo.data),casa:jogo.casa,fora:jogo.fora,golsCasa:jogo.golsCasa,golsFora:jogo.golsFora,duracao:duracao(jogo),ficha:fichaParticipacaoH6(jogo,livro.clube)};
 const anterior=livro.partidas.find(p=>p.id===id);
 // Não bloquear a carreira por uma inconsistência do piloto: preservar o
 // primeiro registro e marcar conflito para impedir qualquer consumo no H4.
 if(anterior){
  if(JSON.stringify(anterior)===JSON.stringify(registro))return card;
  return {...card,livroH6:{...livro,conflito:true}};
 }
 return {...card,livroH6:{...livro,partidas:[...livro.partidas,registro]}};
}
export function resumirLivroH6(livro){
 if(livro?.versao!==1||!Array.isArray(livro.partidas))return null;
 const partidas=livro.partidas.length,fichas=livro.partidas.filter(p=>p.ficha);
 return {partidas,fichas:fichas.length,cobertura:partidas?fichas.length/partidas:null,
 jogos:fichas.length?fichas.filter(p=>p.ficha.jogou).length:null,
 titularidades:fichas.length&&fichas.every(p=>p.ficha.titular!==null)?fichas.filter(p=>p.ficha.titular).length:null,
 minutos:fichas.length?fichas.reduce((n,p)=>n+p.ficha.minutos,0):null,
 gols:fichas.length?fichas.reduce((n,p)=>n+p.ficha.gols,0):null,
 assistencias:fichas.length?fichas.reduce((n,p)=>n+p.ficha.assistencias,0):null,
 ...(livro.perfilProducao?.avaliacao===1?{avaliacoes:livro.conflito?null:resumirNotasH6(livro.partidas)}:{}),
 ...(livro.perfilProducao?.posicional===1?{posicional:livro.conflito?null:resumirPosicionalH6(livro.partidas)}:{}),
 conflito:livro.conflito===true};
}
// A janela recebe o mapeamento de datas da edição de forma explícita.
// Não converte datas negativas da Europa como se fossem janeiro brasileiro.
// Só fechar mediante calendário comprovado, sem conflito ou partidas omitidas.
export function janelaH4DeH6(livro,{mes,desde,ate,encerrada=false,totalEsperado,treino=null,indisponibilidade=null}={}){
 if(livro?.versao!==1||!Array.isArray(livro.partidas)||livro.conflito||encerrada!==true||!Number.isInteger(mes)||mes<1||mes>12||
 !Number.isFinite(desde)||!Number.isFinite(ate)||desde>=ate||!Number.isSafeInteger(totalEsperado)||totalEsperado<2||livro.partidas.some(p=>p.data===null))return null;
 const jogos=livro.partidas.filter(p=>p.data>=desde&&p.data<ate),fichas=jogos.filter(p=>p.ficha);
 if(jogos.length!==totalEsperado||fichas.length<2||fichas.length/jogos.length<.5)return null;
 const minutosPossiveis=jogos.reduce((n,p)=>n+p.duracao,0),minutosObservados=fichas.reduce((n,p)=>n+p.duracao,0);
 if(minutosObservados/minutosPossiveis<.5)return null;
 return {atletaId:livro.atletaId,ano:livro.ano,mes,encerrada:true,partidas:jogos.length,fichas:fichas.length,minutosPossiveis,minutosObservados,minutosAtleta:fichas.reduce((n,p)=>n+p.ficha.minutos,0),treino,indisponibilidade};
}
