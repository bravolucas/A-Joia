// Infraestrutura e política autônoma ficcional. Valores em € mil.
// Planejamento pós-mercado, com caixa e balanço do mesmo fechamento.
import {perfilInstitucionalClube} from './perfilInstitucional.js';
export function cotarObraAcademiaHistoria(estrutura){
 if(!Number.isInteger(estrutura)||estrutura<30||estrutura>=95)return null;
 const alvo=Math.min(95,estrutura+5);
 return {estrutura,alvo,custo:Math.ceil((alvo-estrutura)*estrutura*estrutura/20)};
}
const hash=s=>{let n=2166136261;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;};
export function planejarInvestimentoAcademiaIAHistoria({clube,academia,balanco,caixa,folhaMensal,ano,clubeControlado,seed='base'}){
 if(!clube?.nome||clube.nome===clubeControlado||!Number.isInteger(ano)||academia?.ultimoAno!==ano||academia.projetoEstrutura||academia.ultimoInvestimento?.ano>=ano||balanco?.ano!==ano-1)return null;
 const q=cotarObraAcademiaHistoria(academia.estrutura);
 if(!q||![caixa,folhaMensal,balanco.receita,balanco.resultado,balanco.divida,balanco.novoCredito,balanco.tetoSalarial].every(Number.isFinite))return null;
 if(caixa<0||folhaMensal<0||balanco.receita<=0||balanco.resultado<=0||balanco.novoCredito>0||balanco.divida<0||balanco.divida>balanco.receita*.25||folhaMensal>balanco.tetoSalarial)return null;
 const perfil=perfilInstitucionalClube(clube.nome).id;
 const formador=perfil==='formador',vendedor=perfil==='vendedor';
 const reserva=Math.ceil(Math.max(folhaMensal*6,balanco.receita*.12));
 const limite=Math.floor(Math.min(caixa*(formador?.20:vendedor?.15:.10),balanco.resultado*.30));
 if(q.custo>limite||caixa-q.custo<reserva)return null;
 const prob=formador?.65:vendedor?.45:perfil==='ambicioso'?.40:perfil==='economico'?.18:.25;
 if(hash(seed+'|'+clube.nome+'|'+ano+'|obra-academia')/4294967296>=prob)return null;
 return {...q,ano,anoConclusao:ano+1,reserva,origem:'ia'};
}
// Não altera as entradas. Um projeto só é contratado uma vez, sem crédito
// novo. O chamador aplica a devolução ao caixa e ao demonstrativo anual.
export function investirAcademiasIAHistoria({clubes,academias,caixa,balancos,folhas,ano,clubeControlado,seed}){
 const saida={...academias},investimentos={},vistos=new Set();
 for(const clube of Array.isArray(clubes)?clubes:[]){
  const nome=clube?.nome;if(!nome||vistos.has(nome)||!Object.hasOwn(caixa||{},nome))continue;vistos.add(nome);
  const a=saida[nome],q=planejarInvestimentoAcademiaIAHistoria({clube,academia:a,balanco:balancos?.[nome],caixa:caixa[nome],folhaMensal:folhas?.get?.(nome)??NaN,ano,clubeControlado,seed});
  if(!q)continue;
  saida[nome]={...a,projetoEstrutura:{alvo:q.alvo,custo:q.custo,anoConclusao:q.anoConclusao,origem:'ia'},ultimoInvestimento:{ano,custo:q.custo,origem:'ia'}};
  investimentos[nome]=q.custo;
 }
 return {academias:saida,investimentos};
}
