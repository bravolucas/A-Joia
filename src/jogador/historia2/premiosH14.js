// H14: usa defesas verificadas somente com cobertura anual integral.
// A fórmula de Bola de Ouro continua idêntica à aplicada aos demais atletas.
import {projetarPosicionalTemporadaH14} from './historicoPosicional.js';
const int=x=>Number.isSafeInteger(x)&&x>=0;
const num=x=>Number.isFinite(x)?x:null;
export const ORIGEM_DEFESAS_H14='finalizacoes-h6-conciliadas';
export function aplicarDefesasConciliadasH14(c,card){
 if(c?.posicao!=='GOL'||card?.posicao!=='GOL'||c.ano!==card.ano||c.tecnico||c.aposentado||c.historia2?.versao!==1||c.historia2.ativo!==true||c.historia2.motorPosicional!==1||c.historia2.motorEstatisticas!==1||!c.museuId)return card;
 const p=projetarPosicionalTemporadaH14(card,c.museuId);
 if(!p?.goleiroCompleto||!int(p.defesasRegistradas)||p.participacoes!==card.jogos||!Array.isArray(card.porCompeticao))return card;
 const nomes=new Set(p.competicoes.map(x=>x.nome));
 if(nomes.size!==p.competicoes.length||card.porCompeticao.length!==nomes.size||new Set(card.porCompeticao.map(x=>x.nome)).size!==nomes.size)return card;
 const linhas=[];
 for(const x of card.porCompeticao){
  const y=p.competicoes.find(t=>t.nome===x.nome);
  if(!y||y.participacoes!==x.jogos||y.fichasGoleiro!==x.jogos||!int(x.jogos)||(x.jogos>0&&!int(y.defesasRegistradas)))return card;
  linhas.push({...x,defesas:y.defesasRegistradas??0,origemDefesas:ORIGEM_DEFESAS_H14});
 }
 if(linhas.reduce((s,x)=>s+x.defesas,0)!==p.defesasRegistradas)return card;
 return {...card,defesas:p.defesasRegistradas,origemDefesas:ORIGEM_DEFESAS_H14,porCompeticao:linhas};
}
// Guarda quais entradas efetivamente chegaram ao ranking. Não recalcula o prêmio
// nem apresenta estimativas posicionais como pontos extras.
export function auditoriaPremiosH14(c,card,entrada,{pesoTitulos,bonusFama,score,artilharia}={}){
 const h=card?.livroH6,p=h?.perfilProducao,a=card?.conciliacaoEstatisticasH6;
 if(c?.historia2?.motorProducaoAtiva!==1||p?.modo!=='ativo'||h.atletaId!==c.museuId||h.ano!==card.ano||h.clube!==card.clube||p.atletaId!==h.atletaId||p.ano!==h.ano||p.clube!==h.clube||p.posicao!==card.posicao||!entrada)return null;
 const producao=a?.aplicado===true&&['gols','assist','jogos'].every(k=>int(entrada[k])&&entrada[k]===a.totais?.[k]);
 const nota=producao&&a.notaAplicada===true&&card.origemNota==='participacao-h6-v1'&&Number.isFinite(entrada.nota)&&entrada.nota===a.avaliacao?.media;
 return {versao:1,escopo:'clube; fórmula comum de Bola de Ouro',origemProducao:producao?'fichas-h6':'temporada-legada',origemNota:nota?'fichas-h6':'temporada-legada',
  origemDefesas:c.posicao==='GOL'?(card.origemDefesas===ORIGEM_DEFESAS_H14&&int(entrada.defesas)&&entrada.defesas===card.defesas?ORIGEM_DEFESAS_H14:card.origemDefesas==='simulacao-temporada'?'simulacao-temporada':'origem-nao-confirmada'):null,
  entradas:Object.fromEntries(['ovr','gols','assist','nota','ligaMult','jogos','defesas','cleanSheets'].map(k=>[k,num(entrada[k])])),
  pesoTitulos:num(pesoTitulos),bonusFama:num(bonusFama),score:num(score),
  botaOuro:artilharia&&Number.isFinite(artilharia.pontos)&&Number.isFinite(artilharia.alvo)?{pontos:artilharia.pontos,alvo:artilharia.alvo,origem:'meta-simulada-legada'}:null};
}
