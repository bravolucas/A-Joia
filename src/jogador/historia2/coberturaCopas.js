// H6: reconciliação com o arquivo oficial de copas concluídas.
// Nunca atribui minutos a partidas automáticas ou recuperadas do arquivo.
import {registrarPartidaH6} from './participacao.js';
const arr=x=>Array.isArray(x)?x:[];
const txt=x=>typeof x==='string'&&x.trim();
const inteiro=x=>Number.isSafeInteger(x)&&x>=0;
const duracao=j=>j?.duracao??(j?.prorrogacao===true||j?.prorrogacao&&typeof j.prorrogacao==='object'?120:90);
const assinatura=j=>JSON.stringify([j.casa,j.fora,j.golsCasa,j.golsFora,duracao(j)]);
const jogoValido=(j,clube)=>!!j&&txt(j.casa)&&txt(j.fora)&&j.casa!==j.fora&&[j.casa,j.fora].includes(clube)&&inteiro(j.golsCasa)&&inteiro(j.golsFora);
function pernasValidas(j,clube){
 const ps=j.partidas;
 if(!jogoValido(j,clube)||!Array.isArray(ps)||ps.length!==2||ps.some(p=>!jogoValido(p,clube)||p.agregado||Object.hasOwn(p,'partidas')))return false;
 const [a,b]=ps;
 if(a.casa!==b.fora||a.fora!==b.casa||![a.casa,a.fora].includes(j.casa)||![a.casa,a.fora].includes(j.fora)||duracao(a)!==90)return false;
 const gols=(p,time)=>p.casa===time?p.golsCasa:p.golsFora;
 return gols(a,j.casa)+gols(b,j.casa)===j.golsCasa&&gols(a,j.fora)+gols(b,j.fora)===j.golsFora;
}
export function partidasOficiaisCopaH6(campanha,clube){
 if(!txt(campanha?.nome)||!Array.isArray(campanha.jogosUsuario)||!txt(clube))return null;
 const partidas=[];let invalidas=0;
 for(const [i,j] of campanha.jogosUsuario.entries()){
  // Um confronto agregado contém dois jogos reais, nunca um terceiro.
  const agregado=j?.agregado===true||!!j&&Object.hasOwn(j,'partidas');
  if(agregado&&!pernasValidas(j,clube)){invalidas++;continue;}
  const pernas=agregado?j.partidas:[j];
  for(const [p,k] of pernas.entries()){
   if(!k||!txt(k.casa)||!txt(k.fora)||k.casa===k.fora||![k.casa,k.fora].includes(clube)||!inteiro(k.golsCasa)||!inteiro(k.golsFora)){invalidas++;continue;}
   partidas.push({idOrigem:JSON.stringify(['arquivo-copa',campanha.nome,i,p]),casa:k.casa,fora:k.fora,golsCasa:k.golsCasa,golsFora:k.golsFora,prorrogacao:k.prorrogacao??false});
  }
 }
 return {partidas,invalidas};
}
function comparar(campanha,livro){
 const oficial=partidasOficiaisCopaH6(campanha,livro.clube);
 if(!oficial)return null;
 const existentes=arr(livro.partidas).filter(p=>p?.competicao===campanha.nome),porPlacar=new Map();
 for(const p of existentes){const s=assinatura(p);if(!porPlacar.has(s))porPlacar.set(s,[]);porPlacar.get(s).push(p);}
 const faltantes=[],pares=[];
 for(const j of oficial.partidas){
  const candidatos=porPlacar.get(assinatura(j));
  if(candidatos?.length)pares.push(candidatos.shift());else faltantes.push(j);
 }
 return {oficiais:oficial.partidas.length,invalidas:oficial.invalidas,pares,faltantes,excedentes:[...porPlacar.values()].flat().length};
}
export function reconciliarCopaEncerradaH6(card,campanha){
 const h=card?.livroH6;
 if(h?.versao!==1||h.conflito||!Array.isArray(h.partidas)||h.clube!==card.clube||h.ano!==card.ano||campanha?.ano!==card.ano||campanha.fase!=='fim'||campanha.resultado||campanha.usuario!==card.clube)return card;
 const c=comparar(campanha,h);
 // Se há conflito no arquivo, sinalizar em auditoria; não completar uma fonte inconsistente.
 if(!c||c.invalidas||c.excedentes)return card;
 let novo=card;
 for(const {idOrigem,...j} of c.faltantes)novo=registrarPartidaH6(novo,{...j,ano:card.ano,competicao:campanha.nome,data:null},idOrigem);
 return novo;
}
export function coberturaCopasH6(card){
 const h=card?.livroH6;if(h?.versao!==1||!Array.isArray(h.partidas)||h.ano!==card.ano||h.clube!==card.clube)return null;
 const copas=[];
 for(const t of arr(card.torneios)){
  if(t?.ano!==card.ano||!txt(t.nome)||t.selecao||['copaMundo','continentalSelecao'].includes(t.tipo))continue;
  const c=comparar(t,h);if(!c)continue;
  copas.push({nome:t.nome,oficiais:c.oficiais,registros:c.pares.length,fichas:c.pares.filter(p=>p.ficha).length,faltantes:c.faltantes.length,excedentes:c.excedentes,invalidas:c.invalidas});
 }
 return {escopo:'copas de clube encerradas; conciliação por multiplicidade de placar e mando, não identificação individual por data',copas,conflito:h.conflito===true};
}
