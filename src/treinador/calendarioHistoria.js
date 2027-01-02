import {decisaoCopa} from './copasEscolha.js';
import {projetarTreinoHistoria} from './treinamentoHistoria.js';
import {elencoPainelTecnico} from './painelTecnico.js';
import {jogoDaAgenda} from '../jogador/CalendarioSignature.jsx';
import {competicoesDoClube,quadroLiga} from '../jogador/quadroCompeticao.js';
export {mesDe,diaDoMes,diaAbsoluto,nomeDoMes,dataPorExtenso} from '../competicoes/calendarioCopas.js';
import {diaAbsoluto} from '../competicoes/calendarioCopas.js';
// Outra campanha simulada no mesmo calendário (de um clube que não é o do treinador) fica de fora.
const SELECOES=['copaMundo','continentalSelecao'];
const meusTimes=(t,clube)=>new Set([clube,t.clube,t.temporadas?.at(-1)?.clube,...(t.meusTimes||[])].filter(Boolean));
const resultadoDe=(j,clube)=>{const [pro,contra]=j.casa===clube?[j.golsCasa,j.golsFora]:[j.golsFora,j.golsCasa];return j.resultado||(pro>contra?'V':pro<contra?'D':'E');};
/** Jogos da temporada para o calendário: os que já têm data e, à parte, os resultados sem data guardada. */
export function jogosCalendarioHistoria(t,dados,registrados=[]){
 const {clube,nomeLiga,proximo:prox,agenda=[],recentes=[]}=dados,datas=t.temporadaPausada?.datas||[],meus=meusTimes(t,clube);
 const passado=(j,data,comp,i)=>({chave:`r${i}|${comp}|${j.casa}|${j.fora}|${data}`,passado:true,data,competicao:comp,casa:j.casa,fora:j.fora,rival:meus.has(j.casa)?j.fora:j.casa,emCasa:meus.has(j.casa),tipoRival:SELECOES.includes(j.tipoCompeticao)?'selecao':'clube',placar:`${j.golsCasa} × ${j.golsFora}`,resultado:resultadoDe(j,meus.has(j.casa)?j.casa:j.fora),fase:j.fase||(j.rodada?`Rodada ${j.rodada}`:''),jogo:j});
 const datados=recentes.map((j,i)=>passado(j,j.data,j.competicao==='liga'?nomeLiga:j.competicao,i)),rodadas=new Set(recentes.filter(j=>j.competicao==='liga').map(j=>j.rodada));
 // Os jogos de copa mais antigos não guardam a data; só contam quantas vezes cada confronto já apareceu com data.
 const vistos=new Map();for(const x of datados){const k=`${x.competicao}|${x.casa}|${x.fora}|${x.placar}`;vistos.set(k,(vistos.get(k)||0)+1);}
 const semData=[];
 registrados.forEach((j,i)=>{
  if(!meus.has(j.casa)&&!meus.has(j.fora))return;
  const liga=j.id?.startsWith('liga-');if(liga&&rodadas.has(j.rodada))return;
  const data=liga?datas[j.rodada-1]:null,x=passado(j,Number.isFinite(data)?data:null,j.competicao,'h'+i);
  const k=`${x.competicao}|${x.casa}|${x.fora}|${x.placar}`;if(!liga&&vistos.get(k)){vistos.set(k,vistos.get(k)-1);return;}
  (x.data==null?semData:datados).push(x);
 });
 const lista=agenda.map(x=>({...x,chave:`l${x.indice}`}));
 if(prox?.tipo==='playoff')lista.push({...prox,chave:prox.chave||'playoff'});
 const copas=t.copasEmJogo,campanha=copas&&!copas.pausa?copas.campeonatos?.[copas.indice]:null;
 const copa=prox?.tipo==='copa'?prox:campanha&&copas.ano===t.ano?{tipo:'copa',data:copas.dataAtual,campanha,decisao:decisaoCopa(campanha)}:null;
 if(copa)lista.push({...copa,chave:'copa'});
 const futuros=lista.filter(x=>Number.isFinite(x.data)).map(x=>{const jogo=jogoDaAgenda(x,clube,dados.forca),comp=x.tipo==='copa'?x.campanha.nome:x.tipo==='playoff'?'Playoffs da Série B':nomeLiga;
  return {...x,competicao:comp,jogo,rival:jogo?.rival?.nome||null,emCasa:jogo?.emCasa,tipoRival:jogo?.tipo||'clube',fase:x.tipo==='copa'?x.decisao?.fase||'':x.fase||`Rodada ${x.rodada}${x.total||agenda.length?` de ${x.total||dados.totalJogos||''}`:''}`.replace(/ de $/,''),folga:!jogo};
 }).sort((a,b)=>a.data-b.data||(a.tipo==='copa'?-1:1));
 if(prox?.data!=null&&['liga','copa','playoff'].includes(prox.tipo)){const i=futuros.findIndex(x=>x.tipo===prox.tipo&&x.data===prox.data);if(i>=0){futuros[i].proximo=true;futuros.unshift(...futuros.splice(i,1));}}
 return {passados:datados.sort((a,b)=>b.data-a.data),semData:semData.reverse(),futuros};
}
/** Dias de treino até o próximo jogo, na data de cada sessão. */
export function treinosCalendarioHistoria(c,proximo){
 if(!Number.isFinite(proximo?.data)||!['liga','copa','playoff'].includes(proximo.tipo))return {total:0,dias:new Map()};
 const treino=projetarTreinoHistoria(c.tecnico,elencoPainelTecnico(c),{data:proximo.data}),fim=diaAbsoluto(proximo.data);
 return {total:treino?.dias||0,dias:new Map((treino?.sessoesF5||[]).map(s=>[fim-(treino.dia-s.dia),s.tipo]))};
}
/** A temporada do atleta no formato que o calendário lê; nada é gravado. */
export function calendarioDoJogador(card,dados){
 const copas=competicoesDoClube(dados.copas),datas=[];for(const r of card.ligaPropria?.rodadas||[])datas[r.rodada-1]=r.data;
 const t={clube:card.clube,ano:card.ano,liga:card.ligaPropria?.liga,temporadaPausada:{datas,mundo:dados.mundo},copasEmJogo:card.calendarioCopas,meusTimes:[...(card.trechosH8||[]).map(x=>x.clube),...copas.map(x=>x.usuario)]};
 const liga=quadroLiga(dados).jogos.flatMap(g=>g.partidas).map(j=>({...j,id:`liga-${j.rodada}`,competicao:dados.nomeLiga,ano:card.ano,fase:''}));
 const copa=copas.flatMap(cp=>(cp.jogosUsuario||[]).flatMap(j=>j.partidas?.length?j.partidas.map(p=>({...p,fase:`${j.fase||''}${p.etapa?` · ${p.etapa}`:''}`})):[j]).map(j=>({...j,competicao:cp.nome,tipoCompeticao:cp.tipo,ano:card.ano,resultado:undefined})));
 return {t,registrados:[...liga,...copa].filter(j=>Number.isFinite(j.golsCasa)&&Number.isFinite(j.golsFora))};
}
