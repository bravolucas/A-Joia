import {cronologiaDasFinalizacoes} from './finalizacoesHistoria.js';
import {autoriaPosseF3} from './autoriaPosseF3.js';
import {estatisticasPilotoDaPartidaF3} from './posseDuelosF3.js';
import {placarCampoHistoria} from './regrasPartidaHistoria.js';
const valido=n=>Number.isInteger(n)&&n>=0;
const arred=n=>Math.round(n*100)/100;
const administrativa=j=>j.dinamicaHistoria?.encerramento?.tipo==='insuficiencia'||j.wo||j.placarAdministrativoHistoria;

function partidasDeAnalise(jogos,clube,extrairDados,assinatura=JSON.stringify){
 const unicos=new Map(),conflitos=new Set();
 for(const jogo of jogos){
  if(!jogo||jogo.agregado||jogo.finalPendente||jogo.casa===jogo.fora||![jogo.casa,jogo.fora].includes(clube)
   ||!valido(jogo.golsCasa)||!valido(jogo.golsFora))continue;
  // Sem identidade canônica, placares coincidentes podem ser jogos distintos.
  const id=jogo.partidaId??Symbol();
  if(conflitos.has(id))continue;
  const anterior=unicos.get(id),dados=extrairDados(jogo);
  if(!anterior){
   unicos.set(id,{jogo,dados,administrativa:!!administrativa(jogo)});
   continue;
  }
  const a=anterior.jogo;
  const equipesOuPlacarDivergem=a.casa!==jogo.casa||a.fora!==jogo.fora||a.golsCasa!==jogo.golsCasa||a.golsFora!==jogo.golsFora;
  const dadosDivergem=anterior.dados&&dados&&assinatura(anterior.dados)!==assinatura(dados);
  if(equipesOuPlacarDivergem||dadosDivergem){
   unicos.delete(id);
   conflitos.add(id);
   continue;
  }
  const excluida=anterior.administrativa||!!administrativa(jogo);
  unicos.set(id,!anterior.dados&&dados?{jogo,dados,administrativa:excluida}:{...anterior,administrativa:excluida});
 }
 return {partidas:unicos.values(),conflitos:conflitos.size};
}

// Partidas administrativas e súmulas sem finalizações ficam fora das médias.
export function analiseFinalizacoesF14(jogos,clube){
 if(!Array.isArray(jogos)||!clube)return null;
 const r={partidas:0,comDados:0,semDados:0,administrativas:0,conflitos:0,pro:{gols:0,chutes:0,noAlvo:0,xg:0},contra:{gols:0,chutes:0,noAlvo:0,xg:0}};
 const {partidas,conflitos}=partidasDeAnalise(jogos,clube,jogo=>jogo.finalizacoes);
 r.conflitos=conflitos;
 for(const {jogo:j,administrativa:excluida} of partidas){
  r.partidas++;
  if(excluida){r.administrativas++;continue;}
  const campo=placarCampoHistoria(j),cronologia=cronologiaDasFinalizacoes(j);
  if(!cronologia){r.semDados++;continue;}
  r.comDados++;
  r.pro.gols+=j.casa===clube?campo.golsCasa:campo.golsFora;
  r.contra.gols+=j.casa===clube?campo.golsFora:campo.golsCasa;
  for(const f of cronologia){const lado=f.time===clube?r.pro:r.contra;lado.chutes++;lado.noAlvo+=Number(f.desfecho!=='fora');lado.xg+=f.xg;}
 }
 const observadas=r.partidas-r.administrativas;
 const resumo=x=>r.comDados?{...x,xg:arred(x.xg),xgPorJogo:arred(x.xg/r.comDados),golsMenosXg:arred(x.gols-x.xg),conversao:x.chutes?x.gols/x.chutes:null}:null;
 return {...r,pro:resumo(r.pro),contra:resumo(r.contra),cobertura:observadas?r.comDados/observadas:null};
}


export function analisePilotoF14(jogos,clube){
 if(!Array.isArray(jogos)||!clube)return null;
 const {partidas,conflitos}=partidasDeAnalise(jogos,clube,estatisticasPilotoDaPartidaF3);
 const totalEquipe=()=>({segundos:0,passes:0,certos:0,duelos:0});
 const totais=[totalEquipe(),totalEquipe()];
 const r={partidas:0,comDados:0,parciais:0,semDados:0,administrativas:0,conflitos,minutos:0};
 for(const {jogo,dados,administrativa:excluida} of partidas){
  r.partidas++;
  if(excluida){r.administrativas++;continue;}
  if(!dados){r.semDados++;continue;}
  r.comDados++;
  r.parciais+=Number(dados.cobertura<1);
  r.minutos+=dados.minutos;
  const [casa,fora]=dados.equipes;
  const lados=jogo.casa===clube?[casa,fora]:[fora,casa];
  totais.forEach((total,i)=>{
   for(const chave of Object.keys(total))total[chave]+=lados[i][chave];
  });
 }
 const resumo=total=>r.comDados?{
  ...total,posse:total.segundos/(60*r.minutos),precisao:total.passes?total.certos/total.passes:null
 }:null;
 return {...r,pro:resumo(totais[0]),contra:resumo(totais[1])};
}


function autoriaDoClube(jogo,clube){
 // A validação de lados e cobertura também vale para leitura da súmula individual.
 const resumo=estatisticasPilotoDaPartidaF3(jogo);
 if(!resumo)return null;
 const autoria=autoriaPosseF3(jogo.dinamicaHistoria);
 const equipe=resumo.equipes.find(e=>e.nome===clube);
 if(!autoria||!equipe)return null;
 const atletas=autoria[equipe.lado].slice().sort((a,b)=>a.id.localeCompare(b.id));
 return {minutos:resumo.minutos,atletas};
}

export function analiseIndividualPilotoF14(jogos,clube){
 if(!Array.isArray(jogos)||!clube)return null;
 const {partidas,conflitos}=partidasDeAnalise(jogos,clube,
  jogo=>administrativa(jogo)?null:autoriaDoClube(jogo,clube),
  ({minutos,atletas})=>JSON.stringify([minutos,atletas.map(({nome,...acoes})=>acoes)]));
 const r={partidas:0,comDados:0,administrativas:0,conflitos,minutos:0};
 const atletas=new Map();
 for(const {dados,administrativa:excluida} of partidas){
  r.partidas++;
  if(excluida){r.administrativas++;continue;}
  if(!dados)continue;
  r.comDados++;
  r.minutos+=dados.minutos;
  for(const {id,nome,passes,certos,duelos,duelosGanhos} of dados.atletas){
   if(!atletas.has(id))atletas.set(id,{id,nome,jogosComAcoes:0,passes:0,certos:0,duelos:0,duelosGanhos:0});
   const atleta=atletas.get(id);
   atleta.jogosComAcoes++;
   atleta.passes+=passes;
   atleta.certos+=certos;
   atleta.duelos+=duelos;
   atleta.duelosGanhos+=duelosGanhos;
  }
 }
 return {...r,atletas:[...atletas.values()]};
}
