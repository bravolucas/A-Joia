import {atributosBolasParadasF46} from '../treinador/atributosBolasParadasF46.js';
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

// Calibração experimental: atributos reais registrados, sem presumir nota
// para dados ausentes. O efeito atua somente em chances de escanteio.
export function fatorEscanteioF46(estado,minuto,lado){
 return fatorRotinaF46(estado,minuto,lado,rotinaEmCampoF46(estado,minuto,estado?.bolasParadasF46));
}
function fatorRotinaF46(estado,minuto,lado,rotina){
 if(!rotina)return 1;
 const ativos=(estado.participantes||[]).filter(p=>p.inicio<=minuto&&p.fim>=minuto&&!p.expulso&&!p.lesionado);
 const atributos=new Map(ativos.map(p=>[String(p.mundoId??p.id),atributosBolasParadasF46(p)]));
 const nota=(papel,campos)=>{const valores=(rotina[papel]||[]).flatMap(x=>{return campos.map(k=>atributos.get(x.id)?.[k]);});return valores.length&&valores.every(Number.isFinite)?valores.reduce((a,b)=>a+b,0)/valores.length:null;};
 const limitar=v=>Math.max(.94,Math.min(1.06,v));
 if(lado==='pro'){
  const passe=nota('cobrador',['passe']),alvos=nota('alvos',rotina.ofensiva==='curta'?['passe','drible']:['fisico','finalizacao']);
  if(passe===null||alvos===null)return 1;
  return limitar(1+((passe+alvos)/2-70)*.002);
 }
 if(lado==='contra'){
  const marcacao=nota('marcadores',['defesa','fisico']);
  return marcacao===null?1:limitar(1-(marcacao-70)*.002);
 }
 return 1;
}

export function prepararChancesF46(estado,minuto){
 if(!estado?.bolasParadasF46)return null;
 const rng=geradorTecnico(estado.semente+'|bolas-paradas-f46-v1|'+minuto);
 let rotina,fatores;
 const resolver=()=>{if(fatores)return;rotina=rotinaEmCampoF46(estado,minuto,estado.bolasParadasF46);fatores={pro:fatorRotinaF46(estado,minuto,'pro',rotina),contra:fatorRotinaF46(estado,minuto,'contra',rotina)};};
 return ({lado})=>{
  const s=rng(),origem=s<.12?'escanteio':s<.18?'falta':null;
  if(!origem)return null;
  resolver();
  const dados={origemF46:origem};
  if(lado==='contra')dados.marcacaoF46=rotina?.defensiva??null;
  else if(origem==='escanteio')Object.assign(dados,{rotinaF46:rotina?.ofensiva??null,cobradorSugeridoF46:rotina?.cobrador?.[0]?.id??null,alvosSugeridosF46:(rotina?.alvos||[]).map(p=>p.id)});
  return {dados,fator:origem==='escanteio'?fatores[lado]:1};
 };
}

 // Contabiliza apenas finalizações classificadas, não o total de cobranças.
export function estatisticasBolasParadasF46(jogo){
 if(!Array.isArray(jogo?.finalizacoes)||!jogo.finalizacoes.some(f=>['escanteio','falta'].includes(f.origemF46)))return null;
 return ['casa','fora'].map(lado=>{
  const time=jogo[lado],fs=jogo.finalizacoes.filter(f=>f.time===time);
  const resumo=origem=>{const chances=fs.filter(f=>f.origemF46===origem);return {finalizacoes:chances.length,gols:chances.filter(f=>f.desfecho==='gol').length,xg:chances.reduce((s,f)=>s+(Number.isFinite(f.xg)?f.xg:0),0)};};
  return {time,escanteios:resumo('escanteio'),faltas:resumo('falta')};
 });
}
