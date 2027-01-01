import {ajusteAdversarioEmergencialHistoria} from './adversarioEmergencialHistoria.js';
import {provaTerceirosLibertadoresHistoria,inscritosLibertadores} from '../competicoes/repescagensPersistentes.js';
import {prepararPenaltisHistoria,validarOrdemPenaltisHistoria,disputarPenaltisHistoria,PREFIXO_ORDEM_PENALTIS_HISTORIA} from './penaltisHistoria.js';
import {regraTrocasCompeticaoHistoria,placarAdministrativoHistoria} from '../simulacao/regrasPartidaHistoria.js';
import {iniciarSessaoPartidaHistoria,resultadoSessaoPartidaHistoria} from './sessaoPartidaHistoria.js';
import {simularDinamicaHistoria} from '../simulacao/dinamicaPartidaHistoria.js';
import {simularFinalizacoesHistoria,nomearFinalizacoes} from '../simulacao/finalizacoesHistoria.js';
import { registrarPartidaHistoria } from './registroPartidaHistoria.js';
import {iniciarDisputa,avancarDisputa,ZONAS_PENALTI} from '../competicoes/disputaPenaltis.js';
import {paulistaoA1,potesPaulista,calendarioPaulista,ordenarPaulista,paresPaulista} from '../competicoes/paulista.js';
import {desempatarGrupoCopa48} from '../competicoes/regulamentoCopa48.js';
import {ordenarLigaUefa,herdarSementeUefa} from '../competicoes/regulamentoUefa.js';
import {perfilAdversario,ajustePlanoAdversario} from '../competicoes/perfilAdversario.js';
import {idaEVolta} from '../competicoes/formatoMataMata.js';
import {taxasPartidaTecnico} from '../simulacao/motorPartidaTecnico.js';
import {perfilEstiloIAHistoria} from './identidadeTaticaIAHistoria.js';
import {golsEsperados,probabilidadesPlacar,sortearPlacar,sortearProrrogacao,temProrrogacao} from '../competicoes/motorPartida.js';
import {TODAS_ESTRATEGIAS,NOVOS_PENALTIS,escolhasCopa} from './estrategiasCopas.js';
import {geradorTecnico} from './momentosTecnico.js';
import {embaralhar as embaralharSorteio,montarPotes,sortearGrupos,sortearFaseLiga,sortearOitavasConmebol,chaveUefa,chaveGruposFifa,chaveCopa48,melhoresTerceiros,chaveSelecoes,coeficientesClubes,detentorDoTitulo,paisDoSorteio,sedesDaCopa} from '../competicoes/sorteio.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const nivel=c=>Number(c?.forca??c?.elenco??60);
export const PLANOS_COPA=[{id:'pressionar',nome:'Pressionar e atacar',texto:'Mais risco, menos empates.'},{id:'controlar',nome:'Controlar o jogo',texto:'Mais proteção; aceita levar a decisão adiante.'},{id:'contra',nome:'Explorar os espaços',texto:'Funciona melhor diante de um adversário superior.'}];
export const PLANOS_PENALTIS=[{id:'canto',nome:'Bater colocado',texto:'Precisão para lidar com a pressão.'},{id:'forte',nome:'Bater com força',texto:'Uma cobrança agressiva.'},{id:'esperar',nome:'Esperar o goleiro',texto:'Frieza para decidir no último instante.'}];
/** Ajustes do plano sobre o modelo de gols: pontos de força e abertura do jogo. */
function efeitoPlano(forca,adversario,plano,perfil){
 if(!plano)return {ajuste:0,abertura:1};
 const estrategia=TODAS_ESTRATEGIAS.find(x=>x.id===plano),diff=forca-adversario;
 const ajuste=estrategia?(estrategia.ajuste==='contra'?clamp(-diff*.24,-4,7):estrategia.ajuste):plano==='pressionar'?3:plano==='contra'?clamp(-diff*.18,-3,5):0;
 const empate=estrategia?.empate??(plano==='controlar'?.06:plano==='pressionar'?-.07:0);
 return {ajuste:ajuste+ajustePlanoAdversario(plano,perfil),abertura:clamp(1-empate*3,.6,1.45)};
}
const esperadosPlano=(forca,adversario,plano,final,perfil,mando=0)=>golsEsperados(forca,adversario,{...efeitoPlano(forca,adversario,plano,perfil),final,mando});
function esperadosTecnicoCopa(a,b,plano,perfil,mando){
 const efeito=efeitoPlano(nivel(a),nivel(b),plano,perfil),taxas=taxasPartidaTecnico({...a,forca:nivel(a),ajuste:clamp((a.ajuste||0)+efeito.ajuste,-3,3)},{...b,forca:nivel(b)},mando*.13);
 return {a:clamp(taxas.pro*efeito.abertura,.16,5.5),b:clamp(taxas.contra*efeito.abertura,.16,5.5)};
}
const equipeCampanha=(c,nome)=>({nome,forca:c.forcas[nome],...(c.motorTecnicoVersao===2?{motorTecnico:2,...(nome===c.usuario?c.perfilTecnicoUsuario:c.estilosIAHistoria?.[nome]?perfilEstiloIAHistoria(c.forcas[nome],c.estilosIAHistoria[nome]):{})}:{})});
export function chancesDecisaoCopa(d,plano='controlar'){
 if(!d.penaltis&&(d.woInicialHistoria||d.woAdversarioHistoria)){const a=!!d.woInicialHistoria,b=!!d.woAdversarioHistoria;return {vitoria:Number(!a&&b),empate:Number(a&&b),derrota:Number(a&&!b)};}
 if(d.motorTecnicoVersao!==2)return chancesCopa(d.forcaUsuario,d.forcaAdv,plano,d.final,d.perfilAdversario,d.mando);
 return probabilidadesPlacar(esperadosTecnicoCopa({forca:d.forcaUsuario,...d.perfilTecnicoUsuario},{forca:d.forcaAdv,...d.perfilTecnicoAdversario},plano,d.perfilAdversario,d.mando));
}
/** Chances de vitória, empate e derrota do mesmo modelo que sorteia o placar. */
export function chancesCopa(forca,adversario,plano='controlar',final=false,perfil=null,mando=0){
 const p=probabilidadesPlacar(esperadosPlano(forca,adversario,plano,final,perfil,mando)),vitoria=clamp(p.vitoria,.005,.99),derrota=clamp(p.derrota,.005,.99);
 return {vitoria,empate:1-vitoria-derrota,derrota};
}
export function chancePenaltis(forca,adversario,plano='canto',final=false){const diff=forca-adversario;return clamp(.5+diff*(final?.003:.004)+(NOVOS_PENALTIS.find(x=>x.id===plano)?.ajuste??(plano==='canto'?.015:plano==='esperar'?clamp(-diff*.0008,-.015,.025):-.005)),.23,.77);}
function embaralhar(lista,rng){return lista.map(x=>({x,d:rng()})).sort((a,b)=>a.d-b.d).map(x=>x.x);}
// Ranking de classificação: força pesa mais que o sorteio, sem excluir zebras.
function selecionarParticipantes(times,limite,rng){return times.map(x=>({x,nota:nivel(x)-4*Math.log(-Math.log(clamp(rng(),Number.EPSILON,1-Number.EPSILON)))})).sort((a,b)=>b.nota-a.nota).slice(0,limite).map(x=>x.x);}

/** Adversários dos momentos resumidos também precisam vencer sua parte da copa. */
export function adversarioCopaPorFase(times,fase,rng){
 let vivos=[...times];
 const limite=/final/i.test(fase)&&!/semi|quart|oitav/i.test(fase)?1:/semi/i.test(fase)?2:/quart/i.test(fase)?4:8;
 while(vivos.length>limite){
  const rodada=vivos.sort((a,b)=>nivel(b)-nivel(a)),proximos=[];
  while(rodada.length>1){const a=rodada.shift(),b=rodada.pop(),j=jogoEliminatorio(a,b,rng);proximos.push(j.vencedor===a.nome?a:b);}
  if(rodada.length)proximos.push(rodada[0]);vivos=proximos;
 }
 return vivos.length?vivos[Math.floor(rng()*vivos.length)]:null;
}
/** Uma partida com placar do motor de gols. `mando`: 1 = a em casa, -1 = b em casa, 0 = neutro. */
function partida(a,b,rng,plano=null,final=false,perfil=null,mando=1,historia=false){
 const taxas=a.motorTecnico===2&&b.motorTecnico===2?esperadosTecnicoCopa(a,b,plano,perfil,mando):esperadosPlano(nivel(a),nivel(b),plano,final,perfil,mando);
 const eventos=historia?simularDinamicaHistoria({pro:taxas.a,contra:taxas.b},rng,historia):null;
 const oficial=eventos?placarAdministrativoHistoria(eventos.dinamicaHistoria,eventos.pro,eventos.contra):null;
 const {golsA,golsB}=oficial?{golsA:oficial.pro,golsB:oficial.contra}:sortearPlacar(taxas,rng),res=golsA>golsB?'V':golsA===golsB?'E':'D';
 return {casa:a.nome,fora:b.nome,golsCasa:golsA,golsFora:golsB,vencedor:res==='E'?null:res==='V'?a.nome:b.nome,res,
  ...(eventos?{finalizacoes:nomearFinalizacoes(eventos.finalizacoes,a.nome,b.nome),dinamicaHistoria:oficial.dinamicaHistoria??eventos.dinamicaHistoria}:{})};
}
/** A prorrogação acrescenta chances próprias e nunca repete as dos 90 minutos. */
function prorrogar(j,a,b,rng,mando=1){
 if(j.dinamicaHistoria?.encerramento)return j;
 const taxas=a.motorTecnico===2&&b.motorTecnico===2?esperadosTecnicoCopa(a,b,null,null,mando):golsEsperados(nivel(a),nivel(b),{mando});
 const eventos=j.dinamicaHistoria?simularDinamicaHistoria({pro:taxas.a,contra:taxas.b},rng,{estado:j.dinamicaHistoria},{duracao:30,inicio:90,fator:.9}):j.finalizacoes?simularFinalizacoesHistoria({pro:taxas.a,contra:taxas.b},rng,{duracao:30,inicio:90,fator:.9}):null;
 const {golsA,golsB}=eventos?{golsA:eventos.pro,golsB:eventos.contra}:sortearProrrogacao(taxas,rng),casaA=j.casa===a.nome;
 const oficial=eventos?.dinamicaHistoria?placarAdministrativoHistoria(eventos.dinamicaHistoria,(casaA?j.golsCasa:j.golsFora)+golsA,(casaA?j.golsFora:j.golsCasa)+golsB):null;
 const golsCasa=oficial?(casaA?oficial.pro:oficial.contra):j.golsCasa+(casaA?golsA:golsB),golsFora=oficial?(casaA?oficial.contra:oficial.pro):j.golsFora+(casaA?golsB:golsA);
 return {...j,golsCasa,golsFora,prorrogacao:{golsCasa:casaA?golsA:golsB,golsFora:casaA?golsB:golsA},
  ...(eventos?{finalizacoes:[...j.finalizacoes,...nomearFinalizacoes(eventos.finalizacoes,a.nome,b.nome)],...(eventos.dinamicaHistoria?{dinamicaHistoria:oficial?.dinamicaHistoria??eventos.dinamicaHistoria}:{})}:{})};
}

function tabela(times,jogos,usuario){const tab=new Map(times.map(c=>[c.nome,{nome:c.nome,jogos:0,pontos:0,vitorias:0,empates:0,derrotas:0,golsPro:0,golsContra:0,meuClube:c.nome===usuario}]));for(const j of jogos){const a=tab.get(j.casa),b=tab.get(j.fora);if(!a||!b)continue;a.jogos++;b.jogos++;a.golsPro+=j.golsCasa;a.golsContra+=j.golsFora;b.golsPro+=j.golsFora;b.golsContra+=j.golsCasa;if(j.vencedor){const v=tab.get(j.vencedor),d=tab.get(j.vencedor===a.nome?b.nome:a.nome);v.vitorias++;v.pontos+=3;d.derrotas++;}else{a.empates++;b.empates++;a.pontos++;b.pontos++;}}
 return [...tab.values()].sort((a,b)=>b.pontos-a.pontos||(b.golsPro-b.golsContra)-(a.golsPro-a.golsContra)||b.golsPro-a.golsPro||b.vitorias-a.vitorias||a.nome.localeCompare(b.nome)).map((x,i)=>({...x,posicao:i+1,saldoGols:x.golsPro-x.golsContra}));}
function calendario(times,rodadas){const anel=[...times],primeiro=[];if(anel.length%2)anel.push(null);const n=anel.length;for(let r=0;r<n-1;r++){const jogos=[];for(let i=0;i<n/2;i++){let a=anel[i],b=anel[n-1-i];if(!a||!b)continue;if(r%2)[a,b]=[b,a];jogos.push({casa:a.nome,fora:b.nome});}primeiro.push(jogos);anel.splice(1,0,anel.pop());}return Array.from({length:rodadas},(_,r)=>primeiro[r%primeiro.length].map(j=>Math.floor(r/primeiro.length)%2?{casa:j.fora,fora:j.casa}:{...j}));}
/** Nome da fase (a Copa de 48 seleções tem 16 avos de final). */
const nomeFase=(c,n)=>c?.formato==='copa48'&&n===32?'16 avos de final':faseN(n);
const faseN=n=>n===2?'Final':n===4?'Semifinal':n===8?'Quartas de final':n===16?'Oitavas de final':n===32?'Pré-oitavas':'Fase preliminar';
const LETRAS='ABCDEFGHIJKLMNOP';
const nomes=lista=>lista.map(t=>t.nome);
/** Restrição de país no sorteio: torneios de seleções e Mundial usam confederações (UEFA pode ter dois por grupo). */
const restricaoSorteio=tipo=>({pais:t=>paisDoSorteio(t,tipo),limitePais:p=>['copaMundo','mundial'].includes(tipo)&&p==='UEFA'?2:1});
const rankingDaCopa=(nome,ano,historico)=>({ranking:coeficientesClubes(historico,{competicao:nome,ano}),primeiros:[detentorDoTitulo(historico,nome,ano)].filter(Boolean)});
export function criarCampanhaCopa({nome,tipo='continental',usuario,forcaUsuario,clubes,ano,formato='grupos',entrada='principal',seed,estado,interativoEstadual=false,historico=[],repescagem=[],repescagemReal=false,agendaIA=false,gruposSincronizadosHistoria=false,externaSulHistoria=false,rankingCongeladoHistoria=null,motorTecnicoVersao,perfilTecnicoUsuario,estilosIAHistoria}){
 const rng=geradorTecnico(seed||`${ano}|${nome}|${usuario}`),eu={...(clubes.find(c=>c.nome===usuario)||{nome:usuario}),forca:forcaUsuario},outros=embaralhar(clubes.filter(c=>c.nome!==usuario),rng);
 const extras=repescagem.filter(x=>x.nome!==usuario&&!clubes.some(c=>c.nome===x.nome));
 const c={nome,tipo,ano,regrasMataMataVersao:1,usuario,selecao:null,seed:seed||`${ano}|${nome}|${usuario}`,forcaUsuario,forcas:Object.fromEntries([eu,...outros,...extras].map(c=>[c.nome,nivel(c)])),pool:[eu,...outros],fases:[],grupos:[],jogosUsuario:[],campeao:null,vice:null,faseUsuario:'Em disputa',etapa:0,rodada:0,resultado:null,eliminados:[],estado:estado||null,sorteios:[]};
 if(motorTecnicoVersao===2){c.motorTecnicoVersao=2;c.perfilTecnicoUsuario=perfilTecnicoUsuario||{};c.pool=c.pool.map(e=>({...e,motorTecnico:2,...(e.nome===usuario?c.perfilTecnicoUsuario:{})}));}
 if(motorTecnicoVersao===2&&estilosIAHistoria){const estilos=Object.fromEntries(Object.keys(c.forcas).filter(n=>n!==usuario&&Object.hasOwn(estilosIAHistoria,n)&&['ofensivo','equilibrado','defensivo'].includes(estilosIAHistoria[n])).map(n=>[n,estilosIAHistoria[n]]));if(Object.keys(estilos).length)c.estilosIAHistoria=estilos;}
 if(agendaIA)c.agendaIA=true;
 if(gruposSincronizadosHistoria&&motorTecnicoVersao===2&&formato==='grupos'&&tipo==='continental'&&/Libertadores|Sul-Americana/i.test(nome))c.gruposSincronizadosHistoria=1;
 if(extras.length)c.repescagem=nomes(extras);
 if(repescagemReal)c.repescagemReal=true;
 const {ranking,primeiros:detentor}=rankingCongeladoHistoria||rankingDaCopa(nome,ano,historico);
 if(formato==='copa48'&&ano>=2026){c.regulamentoCopa48=1;c.rankingSelecoes=Object.fromEntries([eu,...outros].map(t=>[t.nome,t.rankingFifaPontos??nivel(t)]));}
 // Copa do Mundo: países-sede abrem o pote 1, ao lado dos melhores do ranking.
 const sedes=tipo==='copaMundo'?[eu,...outros].filter(t=>sedesDaCopa(ano).includes(t.nac)).map(t=>t.nome):[],primeiros=[...sedes,...detentor];
 if(formato==='liga'){
  // Fase de liga da UEFA: 36 clubes em potes pelo coeficiente; Champions e Europa com 4 potes (8 jogos), Conference com 6 potes (6 jogos).
  if(ano>=2027&&/^(Champions League|Europa League|Conference League)$/i.test(nome)){c.regulamentoUefa=1;c.coeficientesUefa=ranking;}
  const conference=/Conference/i.test(nome),times=[eu,...selecionarParticipantes(outros,35,rng)],potes=montarPotes(times,conference?6:4,{ranking,primeiros});
  const {rodadas}=sortearFaseLiga(potes,{rng,pais:restricaoSorteio(tipo).pais,porPote:conference?1:2});
  c.formato='liga';c.times=times;c.participantes=times.length;c.calendario=rodadas;c.totalRodadas=rodadas.length;
  const adversarios=rodadas.flat().filter(j=>[j.casa,j.fora].includes(usuario)).map(j=>{const rival=j.casa===usuario?j.fora:j.casa;return {nome:rival,pote:potes.findIndex(p=>p.some(t=>t.nome===rival))+1,casa:j.casa===usuario};}).sort((a,b)=>a.pote-b.pote);
  (c.sorteios??=[]).push({id:'liga',titulo:'Sorteio da fase de liga',tipo:'liga',potes:potes.map(nomes),adversarios});
  const jogaveis=c.calendario.flatMap((js,i)=>js.some(j=>j.casa===usuario||j.fora===usuario)?[i]:[]);c.manual=[...new Set([jogaveis[0],jogaveis.at(-1)])];c.jogosLiga=[];c.fase='liga';
 }else if(['grupos','selecao32','copa48','selecaoGrupos'].includes(formato)){
  // Grupos de quatro sorteados em potes pelo ranking, sem dois clubes do mesmo país no grupo (quando possível).
  const nGrupos=formato==='copa48'?12:formato==='selecaoGrupos'?Math.max(1,Math.min(6,Math.floor((outros.length+1)/4))):Math.max(1,Math.min(8,Math.floor((outros.length+1)/4))),times=[eu,...selecionarParticipantes(outros,Math.max(0,nGrupos*4-1),rng)];
  const potes=montarPotes(times,Math.min(4,times.length),{ranking:c.regulamentoCopa48?c.rankingSelecoes:ranking,primeiros:c.regulamentoCopa48?sedes:primeiros});
  const fixos=c.regulamentoCopa48&&ano===2026?Object.fromEntries(times.filter(t=>['MEX','CAN','EUA'].includes(t.nac)).map(t=>[t.nome,({MEX:0,CAN:1,EUA:3})[t.nac]])):{};
  const {grupos}=sortearGrupos(potes,{rng,...restricaoSorteio(tipo),fixos});
  c.gruposSorteados=grupos.map((g,i)=>({letra:LETRAS[i],times:nomes(g)}));
  const meu=c.gruposSorteados.find(g=>g.times.includes(usuario));
  c.letraGrupo=meu.letra;c.formato=formato;c.times=meu.times.map(n=>times.find(t=>t.nome===n));c.participantes=times.length;c.totalRodadas=['selecao32','copa48','selecaoGrupos'].includes(formato)?3:6;c.calendario=calendario(c.times,c.totalRodadas);c.manual=c.calendario.flatMap((js,i)=>js.some(j=>j.casa===usuario||j.fora===usuario)?[i]:[]);c.jogosLiga=[];c.fase='grupos';
  (c.sorteios??=[]).push({id:'grupos',titulo:'Sorteio da fase de grupos',tipo:'grupos',potes:potes.map(nomes),grupos:c.gruposSorteados});
 }else if(formato==='estadual'&&estado==='SP'&&ano>=2026&&c.pool.length>=16){
  c.formato='estadual';c.regulamento='paulista-a1';
  const anterior=historico.filter(h=>h.nome===nome&&h.ano<ano).sort((a,b)=>b.ano-a.ano)[0]?.classificacao||[];
  const potes=potesPaulista(c.pool,usuario,ano,rng,anterior);
  c.times=potes.flat();c.pool=c.times;c.participantes=16;c.calendario=calendarioPaulista(potes,rng);c.totalRodadas=8;
  c.potes=potes.map(nomes);c.manual=interativoEstadual?[0,7]:[];c.jogosLiga=[];c.fase='grupos';
  const adversarios=c.calendario.flat().filter(j=>[j.casa,j.fora].includes(usuario)).map(j=>{const rival=j.casa===usuario?j.fora:j.casa;return {nome:rival,pote:potes.findIndex(p=>p.some(t=>t.nome===rival))+1,casa:j.casa===usuario};});
  c.sorteios.push({id:'paulista',titulo:'Sorteio da primeira fase',tipo:'liga',potes:c.potes,adversarios});
 }else if(formato==='estadual'){
  c.formato='estadual';c.times=[eu,...outros.slice(0,7)];c.totalRodadas=c.times.length%2?c.times.length:c.times.length-1;c.calendario=calendario(c.times,c.totalRodadas);const rodadasComUsuario=c.calendario.map((js,i)=>js.some(j=>j.casa===usuario||j.fora===usuario)?i:null).filter(i=>i!==null);c.manual=interativoEstadual?[...new Set([rodadasComUsuario[0],rodadasComUsuario.at(-1)])]:[];c.jogosLiga=[];c.fase='grupos';
 }else{
  c.formato=formato;c.fase='mata';c.tamanho=entrada==='pre'?32:entrada==='preliminar'?64:formato==='estadual'?4:16;
 }
 if(externaSulHistoria&&c.gruposSincronizadosHistoria&&/Libertadores|Sul-Americana/i.test(nome)&&entrada==='principal'){c.externaSulHistoria=true;c.manual=[];c.faseUsuario='Competição externa';}
 if(entrada==='pre'&&['grupos','liga'].includes(formato)){c.entradaPendente=true;c.faseAposPre=c.fase;c.fase='mata';c.tamanho=2;c.preContinental=true;}
 return preparar(c);
}
export const tabelaCopa=(c,times,jogos)=>{const t=tabela(times,jogos,c.usuario);return c.regulamentoCopa48?desempatarGrupoCopa48(t,jogos,c.rankingSelecoes):t;};
function avancarLiga(c,jogoUsuario,partidaIA){
 const rodada=c.calendario[c.rodada],rng=geradorTecnico(`${c.seed}|liga|${c.rodada}`),jogos=rodada.map(j=>{if(jogoUsuario&&[j.casa,j.fora].includes(c.usuario))return jogoUsuario;const a=equipeCampanha(c,j.casa),b=equipeCampanha(c,j.fora),simular=(x,y)=>partida(x,y,rng,null,false,null,campoNeutro(c)?0:1);return partidaIA?partidaIA(a,b,simular):simular(a,b);});
 if((c.agendaIA||c.gruposSincronizadosHistoria)&&c.gruposSorteados){
  c.jogosOutrosGrupos??={};
  for(const {letra,times} of c.gruposSorteados){
   if(letra===c.letraGrupo||times.includes(c.usuario))continue;
   const rngGrupo=geradorTecnico(`${c.seed}|${letra}|${c.rodada}`);
   const rodadaGrupo=calendario(times.map(nome=>({nome})),c.totalRodadas)[c.rodada];
   (c.jogosOutrosGrupos[letra]??=[]).push(...rodadaGrupo.map(({casa,fora})=>{
    const a=equipeCampanha(c,casa),b=equipeCampanha(c,fora);
    const simular=(x,y)=>partida(x,y,rngGrupo,null,false,null,campoNeutro(c)?0:1);
    return {...(partidaIA?partidaIA(a,b,simular):simular(a,b)),rodada:c.rodada+1};
   }));
  }
 }
 c.jogosLiga.push(...((c.agendaIA||c.gruposSincronizadosHistoria)?jogos.map(j=>({...j,rodada:c.rodada+1})):jogos));for(const j of jogos)if([j.casa,j.fora].includes(c.usuario))c.jogosUsuario.push({...j,fase:paulistaoA1(c)?'Primeira fase':c.fase==='liga'?'Fase de liga':'Fase de grupos',rodada:c.rodada+1});c.rodada++;c.classificacao=tabelaCopa(c,c.times,c.jogosLiga);if(paulistaoA1(c))c.classificacao=ordenarPaulista(c.classificacao,c.seed);if(c.regulamentoUefa&&c.fase==='liga')c.classificacao=ordenarLigaUefa(c.classificacao,c.jogosLiga,c.coeficientesUefa);
 if(c.gruposSincronizadosHistoria&&c.gruposSorteados)c.grupos=simularOutrosGrupos(c,partidaIA);
}
/** Classificação geral do mata-mata: define quem decide em casa (melhor campanha manda o jogo de volta). */
const posicaoGeral=(c,nome)=>{if(c.regulamentoUefa&&Number.isFinite(c.sementesHerdadas?.[nome]))return c.sementesHerdadas[nome];const i=c.ranqueGeral?.indexOf(nome)??-1;return i<0?Infinity:i;};
const ordenarCampanha=lista=>[...lista].sort((a,b)=>b.pontos-a.pontos||b.saldoGols-a.saldoGols||b.golsPro-a.golsPro||a.nome.localeCompare(b.nome));
function simularOutrosGrupos(c,partidaIA){
 if(!partidaIA?.emergenciaHistoria)partidaIA=undefined;
 const rng=geradorTecnico(`${c.seed}|outros-grupos`),m=campoNeutro(c)?0:1,umTurno=['selecao32','mundial32','copa48','selecaoGrupos'].includes(c.formato),grupos=[];
 // Saves anteriores ao sorteio: os demais grupos saem da lista de participantes, em blocos de quatro.
 const sorteados=c.gruposSorteados||(()=>{const resto=c.pool.filter(x=>!c.times.some(t=>t.nome===x.nome)),lista=[{letra:'A',times:nomes(c.times)}];for(let i=0;i<resto.length;i+=4)lista.push({letra:LETRAS[lista.length],times:nomes(resto.slice(i,i+4))});return lista;})();
 for(const g of sorteados){
  if(g.letra===c.letraGrupo||g.times.includes(c.usuario)){grupos.push({grupo:`Grupo ${g.letra}`,meuGrupo:g.times.includes(c.usuario),jogos:c.jogosLiga,classificacao:c.classificacao});continue;}
  const times=g.times.map(nome=>(equipeCampanha(c,nome))),js=c.jogosOutrosGrupos?.[g.letra]||[];
  if(js.length||c.gruposSincronizadosHistoria){grupos.push({grupo:`Grupo ${g.letra}`,jogos:js,classificacao:tabelaCopa(c,times,js)});continue;}
  for(let a=0;a<times.length;a++)for(let b=a+1;b<times.length;b++){const simular=(x,y)=>partida(x,y,rng,null,false,null,m);js.push(partidaIA?partidaIA(times[a],times[b],simular):simular(times[a],times[b]));if(!umTurno)js.push(partidaIA?partidaIA(times[b],times[a],simular):simular(times[b],times[a]));}
  grupos.push({grupo:`Grupo ${g.letra}`,jogos:js,classificacao:tabelaCopa(c,times,js)});
 }
 return grupos;
}
function concluirLiga(c,partidaIA){
 const pos=c.classificacao.find(x=>x.meuClube)?.posicao||99;c.posicaoInicial=pos;
 if(c.formato==='estadual'){
  c.grupos=[{grupo:'Classificação estadual',jogos:c.jogosLiga,classificacao:c.classificacao}];
  c.ranqueGeral=c.classificacao.map(x=>x.nome);
  const limite=paulistaoA1(c)?8:4;
  c.candidatosMata=c.classificacao.slice(0,limite).map(x=>x.nome);
  if(paulistaoA1(c)){c.rebaixados=c.classificacao.slice(-2).map(x=>x.nome);c.sobreviventes=[...c.candidatosMata];}
  if(pos>limite){c.faseUsuario='Eliminado na classificação estadual';concluirSemUsuario(c,c.candidatosMata,{partidaIA});return;}c.tamanho=limite;c.fase='mata';c.adversario=null;return;
 }
 if(c.formato==='liga'){
  c.grupos=[{grupo:'Tabela única',jogos:c.jogosLiga,classificacao:c.classificacao}];
  c.ranqueGeral=c.classificacao.map(x=>x.nome);
  const rng=geradorTecnico(`${c.seed}|sorteio-mata`),{playoff,sementes}=chaveUefa(c.classificacao,rng);
  (c.sorteios??=[]).push({id:'playoff',titulo:'Sorteio do playoff e das oitavas',tipo:'confrontos',confrontos:playoff,sementes});
  c.reservados=[];
  if(pos>24){if(!c.eliminadoPre)c.faseUsuario=`Eliminado na fase de liga · ${pos}º`;c.sementesOitavas=sementes;concluirSemUsuario(c,playoff.flat(),{playoff:true,partidaIA});return;}
  c.candidatosMata=c.classificacao.slice(0,24).map(x=>x.nome);c.tamanho=pos<=8?16:32;c.playoff=pos>8;c.faseUsuario=pos<=8?'Classificação direta às oitavas':'Playoff · 9º ao 24º';
  if(pos<=8){
   // O playoff dos outros clubes acontece antes das oitavas do usuário.
   if(c.agendaIA){c.sementesOitavas=sementes;agendarFaseIA(c,playoff.flat(),true,true);return;}
   const r=jogarFase(geradorTecnico(`${c.seed}|playoffs-outros`),c,playoff.flat(),{tamanho:32,fase:'Playoff de acesso às oitavas',partidaIA});
   c.fases.push({fase:'Playoff de acesso às oitavas',jogos:r.jogos});
   c.ordemChave=r.vencedores.flatMap((v,k)=>[v,sementes[k]]);c.candidatosMata=c.ordemChave;c.sobreviventes=c.ordemChave;
  }else{c.ordemChave=playoff.flat();c.sementesOitavas=sementes;c.sobreviventes=c.ordemChave;}
 }else{
  c.grupos=simularOutrosGrupos(c,partidaIA);
  const letra=g=>g.grupo.replace('Grupo ',''),lideres=[],segundos=[],terceiros=[],grupoDe={};
  for(const g of c.grupos){const t=g.classificacao;if(t[0])lideres.push(t[0]);if(t[1])segundos.push(t[1]);if(t[2])terceiros.push(t[2]);for(const x of t)grupoDe[x.nome]=letra(g);c.eliminados.push(...t.slice(2).map(x=>x.nome));}
  c.ranqueGeral=[...ordenarCampanha(lideres),...ordenarCampanha(segundos)].map(x=>x.nome);
  const rng=geradorTecnico(`${c.seed}|sorteio-mata`),fifa=['mundial','copaMundo'].includes(c.tipo)||['selecao32','mundial32'].includes(c.formato);
  const sula=/Sul-Americana/i.test(c.nome)&&!c.selecao;
  let ordem,titulo='Sorteio das oitavas de final',terceirosOk=[];
  if(c.formato==='copa48'&&c.grupos.length===12){
   // 48 seleções: dois primeiros e os oito melhores terceiros, no chaveamento oficial.
   terceirosOk=melhoresTerceiros(c.grupos,8,c.rankingSelecoes);c.eliminados=c.eliminados.filter(n=>!terceirosOk.includes(n));
   c.ranqueGeral=[...c.ranqueGeral,...ordenarCampanha(terceiros.filter(x=>terceirosOk.includes(x.nome))).map(x=>x.nome)];
   ordem=chaveCopa48(c.grupos,terceirosOk);titulo='Chaveamento dos 16 avos de final';
  }else if(c.formato==='selecaoGrupos'){
   // Eurocopa e afins: dois primeiros e os melhores terceiros até fechar uma chave (16, 8 ou 4).
   const g=c.grupos.length,alvo=g===1?2:2**Math.floor(Math.log2(3*g)),nTerceiros=Math.max(0,alvo-2*g);
   terceirosOk=melhoresTerceiros(c.grupos,nTerceiros);c.eliminados=c.eliminados.filter(n=>!terceirosOk.includes(n));
   const vivos=g===1?[c.grupos[0].classificacao[0],c.grupos[0].classificacao[1]].filter(Boolean):[...ordenarCampanha(lideres),...ordenarCampanha(segundos.slice(0,Math.min(segundos.length,alvo-g))),...ordenarCampanha(terceiros.filter(x=>terceirosOk.includes(x.nome)))];
   c.ranqueGeral=vivos.map(x=>x.nome);c.eliminados.push(...segundos.map(x=>x.nome).filter(n=>!c.ranqueGeral.includes(n)));ordem=chaveSelecoes(c.ranqueGeral,n=>grupoDe[n]);titulo='Chaveamento do mata-mata';c.tamanhoMata=alvo;
  }else if(fifa&&c.grupos.length===8)ordem=chaveGruposFifa(c.grupos).flat(),titulo='Chaveamento das oitavas de final';
  else if(sula&&lideres.length===8&&segundos.length===8&&(!c.repescagemReal||((c.repescagem||[]).filter(n=>!c.eliminados.includes(n)&&!grupoDe[n]).length===8))){
   // Sul-Americana: segundos colocados enfrentam os terceiros da Libertadores no playoff; os líderes esperam nas oitavas.
   const vindos=(c.repescagem||[]).filter(n=>!c.eliminados.includes(n)&&!grupoDe[n]),terceirosLib=c.repescagemReal?[...vindos]:selecionarParticipantes(vindos.map(nome=>(equipeCampanha(c,nome))),8,rng).map(x=>x.nome);
   const rivais=terceirosLib.length===8?terceirosLib:terceiros.map(x=>x.nome).slice(0,8);
   const pares=embaralharSorteio(segundos.map(x=>x.nome),rng).map((s,i)=>[rivais[i],s]);
   if(c.repescagemReal)c.classificadosRepescagem=[...rivais];
   c.sementesOitavas=embaralharSorteio(lideres.map(x=>x.nome),rng);c.ranqueGeral=[...c.ranqueGeral,...rivais];
   ordem=pares.flat();titulo='Sorteio do playoff e das oitavas';c.playoffSula=true;
  }else ordem=sortearOitavasConmebol(lideres.map(x=>x.nome),segundos.map(x=>x.nome),{rng,grupoDe:n=>grupoDe[n]}).flat();
  (c.sorteios??=[]).push({id:'mata',titulo,tipo:'confrontos',confrontos:Array.from({length:Math.ceil(ordem.length/2)},(_,i)=>[ordem[2*i],ordem[2*i+1]??null]),...(c.sementesOitavas?{sementes:c.sementesOitavas}:{})});
  c.ordemChave=ordem;
  if(c.externaSulHistoria){
   const entrada=c.usuarioRepescagemHistoria;
   if(sula&&c.playoffSula&&entrada&&c.classificadosRepescagem?.includes(entrada.nome)&&ordem.includes(entrada.nome)){
    // Os grupos já aconteceram. Só muda o clube controlado a partir do playoff.
    c.grupos=c.grupos.map(g=>({...g,meuGrupo:false,classificacao:g.classificacao.map(x=>({...x,meuClube:false}))}));
    c.usuario=entrada.nome;c.forcaUsuario=c.forcas[entrada.nome];c.perfilTecnicoUsuario=entrada.perfil||{};
    c.externaSulHistoria=false;delete c.usuarioRepescagemHistoria;c.faseUsuario='Classificado da Libertadores para o playoff';
    c.letraGrupo=null;c.classificacao=[];c.jogosLiga=[];c.jogosUsuario=[];c.times=[];c.calendario=[];c.manual=[];
    c.candidatosMata=ordem;c.sobreviventes=ordem;c.tamanho=32;c.playoff=true;c.participantes=40;c.fase='mata';c.adversario=null;
    return;
   }
   c.faseUsuario='Competição externa';concluirSemUsuario(c,ordem,{playoff:!!c.playoffSula,partidaIA});return;
  }
  const segue=c.formato==='selecaoGrupos'?c.ranqueGeral.includes(c.usuario):pos<=2||terceirosOk.includes(c.usuario);
  if(!segue){if(!c.eliminadoPre)c.faseUsuario=`${pos}º na fase de grupos`;c.repescagemSulamericana=!c.eliminadoPre&&pos===3&&/Libertadores/i.test(c.nome);concluirSemUsuario(c,ordem,{playoff:!!c.playoffSula,partidaIA});return;}
  c.candidatosMata=ordem;c.sobreviventes=ordem;
  c.tamanho=c.tamanhoMata?c.tamanhoMata:c.formato==='copa48'?32:c.playoffSula&&pos===2?32:16;c.playoff=!!c.playoffSula&&c.tamanho===32;
  if(c.playoffSula&&pos===1){
   if(c.agendaIA||c.gruposSincronizadosHistoria){agendarFaseIA(c,ordem,true,true);return;}
   const r=jogarFase(geradorTecnico(`${c.seed}|playoffs-outros`),c,ordem,{tamanho:32,fase:'Playoff de acesso às oitavas',partidaIA});
   c.fases.push({fase:'Playoff de acesso às oitavas',jogos:r.jogos});
   c.ordemChave=r.vencedores.flatMap((v,k)=>[v,c.sementesOitavas[k]]);c.sementesOitavas=null;c.candidatosMata=c.ordemChave;c.sobreviventes=c.ordemChave;
  }
 }
 c.fase='mata';c.adversario=null;
}
/** Copas nacionais sorteiam cada fase; nas demais, a chave sorteada vale até a final. */
const chaveFixa=c=>c.tipo!=='copa';
// Penal shoot-outs never turn a drawn match into a win in the cumulative table.
function rankingPaulista(c){
 const jogos=[...(c.jogosLiga||[]),...(c.fases||[]).flatMap(f=>f.jogos||[])].flatMap(j=>j.partidas||[j]).map(j=>({...j,vencedor:j.golsCasa>j.golsFora?j.casa:j.golsFora>j.golsCasa?j.fora:null}));
 return ordenarPaulista(tabela(c.times,jogos,c.usuario),c.seed).map(x=>x.nome);
}
const melhorPaulista=(c,a,b)=>rankingPaulista(c).indexOf(a)<rankingPaulista(c).indexOf(b);
function ordenarMandantes(c,a,b){
 if(paulistaoA1(c)){const melhor=melhorPaulista(c,a,b),ida=idaVoltaNaFase(c);return (ida?melhor:!melhor)?[b,a]:[a,b];}
 return c.ranqueGeral&&posicaoGeral(c,a)<posicaoGeral(c,b)?[b,a]:[a,b];
}
/** Ordem dos confrontos de uma fase (pares vizinhos): chave do regulamento ou sorteio da fase. */
function ordemDaFase(c,lista,rng){
 const vivos=new Set(lista);
 if(paulistaoA1(c))return paresPaulista(rankingPaulista(c).filter(n=>vivos.has(n)));
 if(c.ordemChave?.length){const ordem=c.ordemChave.filter(n=>vivos.has(n));if(ordem.length===vivos.size)return ordem;}
 if(c.tipo==='estadual'&&c.ranqueGeral&&lista.length===4){const o=[...lista].sort((a,b)=>posicaoGeral(c,a)-posicaoGeral(c,b));return [o[3],o[0],o[2],o[1]];}
 // Copa do Brasil antes das oitavas: pote dos mais fortes contra o dos demais; das oitavas em diante, sorteio livre.
 if(/copa do brasil/i.test(c.nome)&&lista.length>16){const o=[...lista].sort((a,b)=>c.forcas[b]-c.forcas[a]),meio=Math.ceil(o.length/2),A=embaralharSorteio(o.slice(0,meio),rng),B=embaralharSorteio(o.slice(meio),rng);return A.flatMap((a,i)=>B[i]?[B[i],a]:[a]);}
 return embaralharSorteio(lista,rng);
}
/** Joga uma fase entre pares vizinhos; o vencedor de cada par ocupa a vaga dele na chave. */
function jogarFase(rng,c,ordem,{tamanho,fase,partidaIA}){
 if(!partidaIA?.emergenciaHistoria)partidaIA=undefined;
 const jogos=[],vencedores=[];
 for(let i=0;i<ordem.length;i+=2){
  let a=ordem[i],b=ordem[i+1];if(!b){vencedores.push(a);continue;}
  [a,b]=ordenarMandantes({...c,tamanho},a,b);
  const j=jogoDaChave({...c,tamanho},equipeCampanha(c,a),equipeCampanha(c,b),rng,partidaIA);
  jogos.push({...j,fase});vencedores.push(j.vencedor);c.eliminados.push(j.vencedor===a?b:a);
 }
 return {jogos,vencedores};
}
/** Cabeças de chave esperando o playoff (UEFA, Sul-Americana) entram nas oitavas, cada um no seu trilho. */
function entrarSementes(c,vivos){
 if(!c.sementesOitavas?.length||vivos.length!==c.sementesOitavas.length)return vivos;
 const r=vivos.flatMap((v,k)=>[v,c.sementesOitavas[k]]);c.sementesOitavas=null;return r;
}
/** O torneio continua com os classificados reais, fase a fase, até o campeão. */
/** Third-place playoff uses the actual semifinal losers, never a new draw.
 * The first implementation is automatic, even if the user is involved. */
function disputarBronzeCopa48(c,jogos){
 if(!c.regulamentoCopa48||jogos.length!==2||c.fases.some(f=>f.fase==='Disputa do terceiro lugar'))return;
 const [a,b]=jogos.map(j=>j.vencedor===j.casa?j.fora:j.casa);
 if(!a||!b||a===b)return;
 const rng=geradorTecnico(c.seed+'|bronze'),fase='Disputa do terceiro lugar';
 const j={...jogoEliminatorio(equipeCampanha(c,a),equipeCampanha(c,b),rng,{nome:c.nome,tipo:c.tipo,neutro:true}),fase,numeroFifa:103};
 c.fases.push({fase,jogos:[j]});c.terceiro=j.vencedor;c.quarto=j.vencedor===a?b:a;
 if([a,b].includes(c.usuario)){c.jogosUsuario.push(j);c.faseUsuario=c.terceiro===c.usuario?'3º lugar':'4º lugar';}
}
function continuarChave(c,lista,rng,{playoff=false,partidaIA}={}){
 if(c.agendaIA||c.gruposSincronizadosHistoria){agendarFaseIA(c,lista,playoff);return;}
 let vivos=[...lista];
 for(let guarda=0;guarda<12;guarda++){
  if(!playoff)vivos=entrarSementes(c,vivos);
  if(!playoff&&c.reservados?.length){vivos=[...new Set([...vivos,...c.reservados])];c.reservados=[];}
  if(vivos.length<=1)break;
  const tamanho=playoff?32:2**Math.ceil(Math.log2(vivos.length)),fase=playoff?'Playoff de acesso às oitavas':nomeFase(c,tamanho);
  const ordem=ordemDaFase(c,vivos,rng),r=jogarFase(rng,c,ordem,{tamanho,fase,partidaIA});
  c.fases.push({fase,jogos:r.jogos});
  herdarSementeUefa(c,r.jogos,fase);
  if(tamanho===4)disputarBronzeCopa48(c,r.jogos);
  if(tamanho===2){const j=r.jogos[0];if(j)c.vice=j.vencedor===j.casa?j.fora:j.casa;}
  vivos=r.vencedores;c.ordemChave=chaveFixa(c)?vivos:null;playoff=false;
 }
 c.campeao=vivos[0]||null;c.fase='fim';c.adversario=null;
}
function concluirSemUsuario(c,lista,{playoff=false,partidaIA}={}){
 continuarChave(c,[...new Set(lista)],geradorTecnico(`${c.seed}|apos-grupos`),{playoff,partidaIA});
}
function preparar(c,partidaIA){
 if(!partidaIA?.emergenciaHistoria)partidaIA=undefined;
 if(c.preliminarAtivaHistoria)return prepararPreliminarHistoria(c);
 while(!c.agendaIA&&!c.gruposSincronizadosHistoria&&['liga','grupos'].includes(c.fase)&&c.rodada<c.totalRodadas&&!c.manual.includes(c.rodada))avancarLiga(c,null,partidaIA);
 if(['liga','grupos'].includes(c.fase)&&c.rodada>=c.totalRodadas)concluirLiga(c,partidaIA);
 if(c.fase==='mata'&&!c.adversario&&!c.pendenteIA){if(c.roteiroMundial)c.adversario=c.pool.find(x=>x.nome===c.roteiroMundial[0]);else prepararChave(c);}
 return c;
}
export function decisaoCopa(c){
 if(!c||rodadaAutomaticaCopa(c)||c.fase==='fim'||c.resultado&&!c.resultado.penaltisPendentes)return null;
 const grupo=['liga','grupos'].includes(c.fase),j=grupo?c.calendario[c.rodada]?.find(j=>[j.casa,j.fora].includes(c.usuario)):null,adv=grupo?(j.casa===c.usuario?j.fora:j.casa):c.adversario?.nome;
 const perna=!grupo&&idaVoltaNaFase(c)?(c.pernaIda?'volta':'ida'):null;
 // Melhor campanha (ou, sem classificação geral, o mais forte) decide em casa.
 const decideEmCasa=paulistaoA1(c)?melhorPaulista(c,c.usuario,adv):c.ranqueGeral?posicaoGeral(c,c.usuario)<=posicaoGeral(c,adv):c.forcaUsuario>=c.forcas[adv];
 const casa=grupo?j.casa===c.usuario:perna==='ida'?!decideEmCasa:perna==='volta'?decideEmCasa:paulistaoA1(c)?decideEmCasa:true;
 return {...(c.woInicialHistoria?{woInicialHistoria:true}:{}),...(c.woAdversarioHistoria===adv?{woAdversarioHistoria:true}:{}),...(c.motorTecnicoVersao===2?{motorTecnicoVersao:2,perfilTecnicoUsuario:c.perfilTecnicoUsuario,...(Object.hasOwn(c.estilosIAHistoria||{},adv)?{perfilTecnicoAdversario:perfilEstiloIAHistoria(c.forcas[adv],c.estilosIAHistoria[adv])}:{})}:{}),chave:`${c.seed}|${c.etapa}|${c.rodada}|${c.resultado?.penaltisPendentes?'penaltis':perna||'jogo'}`,fase:c.roteiroMundial?(c.roteiroMundial.length===1?'Final':c.roteiroMundial.length===3?'Derby das Américas':'Copa Challenger'):grupo?`${paulistaoA1(c)?'Primeira fase':c.fase==='liga'?'Fase de liga':'Fase de grupos'} · jogo ${c.rodada+1}/${c.totalRodadas}`:c.preContinental?`Pré-classificação continental${c.preliminarAtivaHistoria?' · rodada '+c.preliminarAtivaHistoria.rodada:''}`:c.playoff&&c.tamanho===32?'Playoff de acesso às oitavas':nomeFase(c,c.tamanho),adversario:adv,perfilAdversario:perfilAdversario(adv,c.ano),forcaUsuario:c.forcaUsuario,forcaAdv:c.forcas[adv],final:!grupo&&c.tamanho===2&&!c.preContinental,grupo,penaltis:!!c.resultado?.penaltisPendentes,casa,perna,idaAnterior:c.pernaIda||null,mando:campoNeutro(c,!grupo&&c.tamanho===2&&!c.preContinental&&!perna)||c.roteiroMundial?0:casa?1:-1};
}
// All clubs play their side of the bracket. Later opponents are survivors, never fresh draws.
export function jogoEliminatorio(a,b,rng,ctx={}){
 const neutro=!!ctx.neutro,mando=neutro?0:1;let j=partida(a,b,rng,null,!!ctx.final,null,mando);
 if(!j.vencedor&&temProrrogacao({...ctx,idaVolta:false})){j=prorrogar(j,a,b,rng,mando);j.vencedor=j.golsCasa>j.golsFora?a.nome:j.golsFora>j.golsCasa?b.nome:null;}
 if(!j.vencedor){j.vencedor=rng()<chancePenaltis(nivel(a),nivel(b))?a.nome:b.nome;j.penaltis=true;}
 return j;
}
/** Esta fase do mata-mata é disputada em ida e volta? (regra por competição) */
export const idaVoltaNaFase=c=>!!c&&!c.roteiroMundial&&idaEVolta({nome:c.nome,tipo:c.tipo,tamanho:c.tamanho,preliminar:!!c.preContinental,ano:c.regrasMataMataVersao?c.ano:undefined});
/** Sede neutra: torneios de seleções, Mundial e finais em jogo único. */
export const campoNeutro=(c,final=false)=>['mundial','copaMundo','continentalSelecao'].includes(c?.tipo)||/mundial|intercontinental/i.test(c?.nome||'')||(c?.regrasMataMataVersao&&c.ano>=2026&&c.fase==='mata'&&c.tamanho<=8&&/champions asi|afc champions/i.test(c.nome))||(final&&!paulistaoA1(c)&&!idaVoltaNaFase(c));
// W.O. bilateral em eliminatória: desempate administrativo determinístico, sem pênaltis fictícios.
function resolverWOChaveIA(j,a,b,rng){
 if(j.vencedor||!j.sumula?.some(f=>f?.woInicialHistoria))return j;
 return {...j,vencedor:rng()<.5?a.nome:b.nome,desempateAdministrativo:true};
}
function jogoDaChave(c,a,b,rng,partidaIA){
 const final=c.tamanho===2&&!c.preContinental;
 if(!idaVoltaNaFase(c)){const simular=(x,y)=>jogoEliminatorio(x,y,rng,{nome:c.nome,tipo:c.tipo,ano:c.regrasMataMataVersao?c.ano:undefined,final,neutro:campoNeutro(c,final)});return resolverWOChaveIA(partidaIA?partidaIA(a,b,simular):simular(a,b),a,b,rng);}
 if(!partidaIA?.emergenciaHistoria)partidaIA=undefined;
 const ida=partidaIA?partidaIA(a,b,(x,y)=>partida(x,y,rng)):partida(a,b,rng);
 return fecharDuelo(c,a,b,rng,ida,partidaIA);
}
function fecharDuelo(c,a,b,rng,ida,partidaIA){
 const simularVolta=(x,y)=>{
  const volta=partida(x,y,rng);
  const empate=ida.golsCasa+volta.golsFora===ida.golsFora+volta.golsCasa;
  return empate&&temProrrogacao({nome:c.nome,tipo:c.tipo,ano:c.regrasMataMataVersao?c.ano:undefined,final:c.tamanho===2&&!c.preContinental,idaVolta:true})
   ?prorrogar(volta,x,y,rng):volta;
 };
 const volta=partidaIA?partidaIA(b,a,simularVolta):simularVolta(b,a);
 const golsCasa=ida.golsCasa+volta.golsFora,golsFora=ida.golsFora+volta.golsCasa;
 const empate=golsCasa===golsFora,admin=empate&&volta.sumula?.some(f=>f?.woInicialHistoria);
 const vencedorAdmin=admin?(volta.sumula[0]?.woInicialHistoria===volta.sumula[1]?.woInicialHistoria?(rng()<.5?a.nome:b.nome):volta.sumula[0]?.woInicialHistoria?a.nome:b.nome):null;
 return {casa:a.nome,fora:b.nome,golsCasa,golsFora,vencedor:golsCasa>golsFora?a.nome:golsFora>golsCasa?b.nome:vencedorAdmin??(rng()<chancePenaltis(nivel(a),nivel(b))?a.nome:b.nome),penaltis:empate&&!admin,...(admin?{desempateAdministrativo:true}:{}),...(volta.prorrogacao?{prorrogacao:true}:{}),partidas:[{...ida,etapa:'Ida'},{...volta,etapa:'Volta'}]};
}
function agendarFaseIA(c,vivos,playoff=false,entradaUsuario=false){
 if(!playoff)vivos=entrarSementes(c,vivos);
 if(!playoff&&c.reservados?.length){vivos=[...new Set([...vivos,...c.reservados])];c.reservados=[];}
 if(vivos.length<=1){c.campeao=vivos[0]??null;c.fase='fim';return;}
 c.tamanho=playoff?32:2**Math.ceil(Math.log2(vivos.length));
 c.fase='mata';c.adversario=null;
 const ordem=entradaUsuario?vivos:ordemDaFase(c,vivos,geradorTecnico(`${c.seed}|ordem-ia|${c.tamanho}`));
 c.pendenteIA={ordem,playoff,entradaUsuario};
}

export function rodadaAutomaticaCopa(c){
 return !!((c?.agendaIA||c?.gruposSincronizadosHistoria)&&!c.resultado&&(c.pendenteIA||
  (['liga','grupos'].includes(c.fase)&&c.rodada<c.totalRodadas&&!c.manual.includes(c.rodada))));
}

function disputarQuadroIA(c,pares,partidaIA,{ida=false}={}){
 const rng=geradorTecnico(`${c.seed}|quadro-ia|${c.tamanho}|${ida?'ida':'volta-ou-unico'}${c.preliminarAtivaHistoria?'|pre-'+c.preliminarAtivaHistoria.rodada:''}`);
 const jogos=[],vencedores=[];
 for(let [a,b] of pares){
  if(!a||!b){if(a||b)vencedores.push(a||b);continue;}
  [a,b]=ordenarMandantes(c,a,b);
  const casa=equipeCampanha(c,a),fora=equipeCampanha(c,b);
  let j;
  if(ida){
   const simular=(x,y)=>partida(x,y,rng);
   j=partidaIA?partidaIA(casa,fora,simular):simular(casa,fora);
  }else{
   const anterior=c.idaIA?.find(p=>p.casa===a&&p.fora===b);
   j=anterior?fecharDuelo(c,casa,fora,rng,anterior,partidaIA):jogoDaChave(c,casa,fora,rng,partidaIA);
   vencedores.push(j.vencedor);c.eliminados.push(j.vencedor===a?b:a);
  }
  jogos.push(j);
 }
 return {jogos,vencedores};
}

export function chaveRodadaAutomaticaHistoria(c){return c?.gruposSincronizadosHistoria&&rodadaAutomaticaCopa(c)?JSON.stringify([c.seed,'ia-historia',c.fase,c.rodada,c.tamanho??null,c.etapa,c.pendenteIA?.playoff??false,c.idaIA?'volta':'ida-ou-unico']):null;}
export function avancarCopaAutomatica(c,partidaIA){
 if(!rodadaAutomaticaCopa(c))return c;
 const novo=structuredClone(c);
 if(novo.preliminarAtivaHistoria){
  const pares=novo.quadroMata;
  if(!novo.idaIA){novo.idaIA=disputarQuadroIA(novo,pares,partidaIA,{ida:true}).jogos;return novo;}
  const {jogos,vencedores}=disputarQuadroIA(novo,pares,partidaIA);
  concluirPreliminarHistoria(novo,jogos,vencedores);novo.etapa++;return preparar(novo,partidaIA);
 }
 if(!novo.pendenteIA){avancarLiga(novo,null,partidaIA);return preparar(novo,partidaIA);}
 const {ordem,playoff,entradaUsuario}=novo.pendenteIA;
 const pares=Array.from({length:Math.ceil(ordem.length/2)},(_,i)=>ordem.slice(2*i,2*i+2));
 if(idaVoltaNaFase(novo)&&!novo.idaIA){
  novo.idaIA=disputarQuadroIA(novo,pares,partidaIA,{ida:true}).jogos;
  return novo;
 }
 const {jogos,vencedores}=disputarQuadroIA(novo,pares,partidaIA);
 const fase=playoff?'Playoff de acesso às oitavas':nomeFase(novo,novo.tamanho);
 novo.fases.push({fase,jogos:jogos.map(j=>({...j,fase}))});
 herdarSementeUefa(novo,jogos,fase);
 if(novo.tamanho===4)disputarBronzeCopa48(novo,jogos);
 delete novo.idaIA;delete novo.pendenteIA;
 if(novo.tamanho===2&&jogos[0]){
  const {casa,fora,vencedor}=jogos[0];novo.vice=vencedor===casa?fora:casa;
 }
 if(entradaUsuario){
  novo.ordemChave=entrarSementes(novo,vencedores);
  novo.candidatosMata=novo.ordemChave;novo.sobreviventes=novo.ordemChave;novo.tamanho=16;
  return preparar(novo,partidaIA);
 }
 novo.ordemChave=chaveFixa(novo)?vencedores:null;
 agendarFaseIA(novo,vencedores);
 return novo;
}

function reduzirQuadro(times,limite,rng){
 let lista=[...times];if(limite<=0)return [];
 while(lista.length>limite){lista.sort((a,b)=>nivel(b)-nivel(a));const a=lista.pop(),b=lista.pop(),j=jogoEliminatorio(a,b,rng);lista.push(j.vencedor===a.nome?a:b);}
 return lista;
}
function prepararChave(c){
 const rng=geradorTecnico(`${c.seed}|chave|${c.etapa}|${c.tamanho}`);
 if(!c.sobreviventes?.includes(c.usuario)){
  let outros=c.pool.filter(x=>x.nome!==c.usuario&&!c.eliminados.includes(x.nome)&&(!c.candidatosMata||c.candidatosMata.includes(x.nome))&&(!c.estado||x.estado===c.estado));
  // Strong national entrants join at the round of 16; early rounds retain the lower tiers.
  if(c.tipo==='copa'&&c.tamanho>16){c.reservados=outros.filter(x=>nivel(x)>=80).map(x=>x.nome);outros=outros.filter(x=>nivel(x)<80);}
  if(c.preContinental){const principais=new Set(c.gruposSorteados?.flatMap(g=>g.times)||c.times?.map(t=>t.nome)||[]);const reservas=outros.filter(x=>!principais.has(x.nome));const elegiveis=reservas.length?reservas:outros;outros=elegiveis.filter(x=>nivel(x)<82);if(!outros.length)outros=elegiveis;}
  outros=reduzirQuadro(outros,Math.max(1,c.tamanho-1),rng);
  c.sobreviventes=[c.usuario,...outros.map(x=>x.nome)];c.ordemChave=null;
 }
 let nomes=c.sobreviventes.filter(x=>!c.eliminados.includes(x));
 if(c.tamanho===16&&c.reservados?.length){nomes=[...new Set([...nomes,...c.reservados])];c.reservados=[];const outros=reduzirQuadro(nomes.filter(n=>n!==c.usuario).map(nome=>(equipeCampanha(c,nome))),15,rng);nomes=[c.usuario,...outros.map(x=>x.nome)];c.sobreviventes=nomes;}
 if(nomes.length<=2)c.tamanho=2;else if(c.tamanho<=16)c.tamanho=Math.min(c.tamanho,2**Math.ceil(Math.log2(nomes.length)));
 // Chave do regulamento ou sorteio da fase. Quem vence segue no seu trilho até a final.
 const ordem=ordemDaFase(c,nomes,rng),pares=[];
 for(let i=0;i<ordem.length;i+=2)pares.push([ordem[i],ordem[i+1]??null]);
 let meu=pares.find(p=>p.includes(c.usuario));
 if(meu?.[1]===null||meu?.[0]===null){const outro=pares.find(p=>!p.includes(c.usuario)&&p[1]);if(outro){meu.splice(meu.indexOf(null),1,outro.pop());outro.push(null);}}
 c.quadroMata=pares;
 if(!c.sorteios)c.sorteios=[];
 if(!chaveFixa(c)&&pares.length>1&&!c.sorteios.some(s=>s.id===`fase-${c.etapa}`))c.sorteios.push({id:`fase-${c.etapa}`,titulo:`Sorteio · ${nomeFase(c,c.tamanho).toLowerCase()}`,tipo:'confrontos',confrontos:pares});
 const nome=meu?.find(n=>n&&n!==c.usuario);c.adversario=c.pool.find(x=>x.nome===nome)||(nome?equipeCampanha(c,nome):null);
 if(!c.adversario){c.fase='fim';c.faseUsuario='Sem adversário elegível';}
}
/** Preserve the preliminary score and remove its loser from every subsequent fixture.
 * The user identity never changes. An eliminated user's remaining rounds belong to IA. */
function resolverEntradaContinental(c,jogo){
 const vencedor=jogo.vencedor,perdedor=jogo.casa===vencedor?jogo.fora:jogo.casa;
 const inscritos=new Set(c.gruposSorteados?.flatMap(g=>g.times)||c.times?.map(t=>t.nome)||[]);
 const reserva=!inscritos.has(vencedor)?vencedor:c.pool.find(t=>!inscritos.has(t.nome)&&!c.eliminados.includes(t.nome)&&t.nome!==perdedor)?.nome;
 const substituir=lista=>lista.flatMap(n=>n!==perdedor?[n]:reserva?[reserva]:[]);
 if(inscritos.has(perdedor)){
  if(c.gruposSorteados){
   c.gruposSorteados=c.gruposSorteados.map(g=>({...g,times:substituir(g.times)}));
   const g=c.gruposSorteados.find(g=>g.letra===c.letraGrupo);
   c.times=g.times.map(nome=>c.pool.find(t=>t.nome===nome)||equipeCampanha(c,nome));
   c.calendario=calendario(c.times,c.totalRodadas);
  }else{
   c.times=substituir(c.times.map(t=>t.nome)).map(nome=>c.pool.find(t=>t.nome===nome)||equipeCampanha(c,nome));
   c.calendario=c.calendario.map(rod=>rod.flatMap(j=>{
    if(![j.casa,j.fora].includes(perdedor))return [j];
    return reserva?[{casa:j.casa===perdedor?reserva:j.casa,fora:j.fora===perdedor?reserva:j.fora}]:[];
   }));
  }
  c.participantes=c.gruposSorteados?c.gruposSorteados.reduce((n,g)=>n+g.times.length,0):c.times.length;
  // The original draw is retained as history; the playable draw reflects the confirmed qualifier.
  c.sorteios=(c.sorteios||[]).map(s=>s.tipo==='grupos'?{...s,grupos:c.gruposSorteados,potes:s.potes.map(substituir)}:s.tipo==='liga'?{...s,potes:s.potes.map(substituir),adversarios:s.adversarios.flatMap(a=>a.nome!==perdedor?[a]:reserva?[{...a,nome:reserva}]:[])}:s);
 }
 c.preContinental=false;c.entradaPendente=false;c.fase=c.faseAposPre;c.adversario=null;c.sobreviventes=null;c.ordemChave=null;c.quadroMata=null;c.tamanho=null;
 if(perdedor===c.usuario){c.eliminadoPre=true;c.faseUsuario='Eliminado na pré-classificação';c.manual=[];c.repescagemSulamericana=false;}
 else c.manual=c.calendario.flatMap((rod,i)=>rod.some(j=>[j.casa,j.fora].includes(c.usuario))?[i]:[]);
}
function registrarMata(c,jogo,partidaIA){
 if(c.roteiroMundial){const final=c.roteiroMundial.length===1,fase=final?'Final':c.roteiroMundial.length===3?'Derby das Américas':'Copa Challenger';c.fases.push({fase,jogos:[{...jogo,fase}]});c.jogosUsuario.push({...jogo,fase});if(jogo.vencedor!==c.usuario||final){c.fase='fim';c.campeao=final?jogo.vencedor:c.roteiroMundial.at(-1);c.vice=final?(jogo.vencedor===c.usuario?c.adversario.nome:c.usuario):null;c.faseUsuario=final?(c.campeao===c.usuario?'Campeão':'Vice-campeão'):`Eliminado: ${fase}`;}else{c.roteiroMundial.shift();c.tamanho=2**c.roteiroMundial.length;c.adversario=null;}return;}
 const fase=c.preliminarAtivaHistoria?'Pré-classificação continental · rodada '+c.preliminarAtivaHistoria.rodada:c.preContinental?'Pré-classificação continental':c.playoff&&c.tamanho===32?'Playoff de acesso às oitavas':nomeFase(c,c.tamanho);
 const rng=geradorTecnico(`${c.seed}|chave-resultados|${c.etapa}|${c.tamanho}`),jogos=[],vencedores=[];
 for(const par of c.quadroMata||[]){
  if(par.includes(c.usuario)){jogos.push({...jogo,fase});vencedores.push(jogo.vencedor);continue;}
  let [a,b]=par;if(!a||!b){vencedores.push(a||b);continue;}
  [a,b]=ordenarMandantes(c,a,b);
  const casa=equipeCampanha(c,a),fora=equipeCampanha(c,b);
  const pronto=c.quadroIAPronto?.find(p=>p.casa===a&&p.fora===b);
  const j=pronto??jogoDaChave(c,casa,fora,rng,partidaIA);jogos.push({...j,fase});vencedores.push(j.vencedor);if(!pronto)c.eliminados.push(j.vencedor===a?b:a);
 }
 if(!jogos.some(j=>j===jogo||[j.casa,j.fora].includes(c.usuario))){jogos.unshift({...jogo,fase});vencedores.unshift(jogo.vencedor);}
 delete c.idaIA;delete c.quadroIAPronto;
 c.fases.push({fase,jogos});herdarSementeUefa(c,jogos,fase);c.jogosUsuario.push({...jogo,fase});
 c.eliminados.push(jogo.vencedor===jogo.casa?jogo.fora:jogo.casa);
 const proximos=c.playoff?entrarSementes(c,vencedores):vencedores;
 c.sobreviventes=proximos;c.ordemChave=chaveFixa(c)?proximos:null;
 if(c.preliminarAtivaHistoria){
  // registrarMata já registrou esta fase e seus eliminados; só avança a lista.
  concluirPreliminarHistoria(c,jogos,vencedores,{registrada:true});return;
 }
 if(c.preContinental){resolverEntradaContinental(c,jogo);return;}
 if(c.tamanho===2){c.campeao=jogo.vencedor;c.vice=jogo.vencedor===jogo.casa?jogo.fora:jogo.casa;c.faseUsuario=c.campeao===c.usuario?'Campeão':'Vice-campeão';c.fase='fim';return;}
 if(c.tamanho===4&&jogo.vencedor===c.usuario)disputarBronzeCopa48(c,jogos);
 c.tamanho/=2;c.adversario=null;c.playoff=false;
 if(jogo.vencedor!==c.usuario){
  c.faseUsuario=`Eliminado: ${fase.toLowerCase()}`;
  if(fase==='Semifinal')disputarBronzeCopa48(c,jogos);
  // A chave real continua, inclusive com clubes fortes que entram depois das primeiras fases nacionais.
  continuarChave(c,proximos,rng,{partidaIA});
 }
}
// A sessão usa exatamente o perfil da campanha e a estratégia inicial de controle.
export function iniciarSessaoCopaHistoria(c,folha,folhaAdversaria=null){
 const d=decisaoCopa(c);
 if(!d||d.penaltis||c.motorTecnicoVersao!==2||folha?.clube!==c.usuario||folha.titulares?.length!==11||(!folha.cadastroConfirmadoHistoria&&folha.titulares.some(t=>!t.jogador)))return null;
 const eu=equipeCampanha(c,c.usuario),rival=equipeCampanha(c,d.adversario);const ajuste=ajusteAdversarioEmergencialHistoria(folhaAdversaria);if(ajuste){rival.ataque=(rival.ataque??rival.forca)+ajuste;rival.defesa=(rival.defesa??rival.forca)+ajuste;}const taxas=esperadosTecnicoCopa(eu,rival,'controlar',d.perfilAdversario,d.mando);
 return iniciarSessaoPartidaHistoria({pro:taxas.a,contra:taxas.b},{escalacao:folha,escalacaoAdversariaHistoria:folhaAdversaria,pro:eu.nome,contra:rival.nome,regraTrocasHistoria:regraTrocasCompeticaoHistoria({nome:c.nome,tipo:c.tipo,ano:c.regrasMataMataVersao?c.ano:undefined,final:d.final,idaVolta:d.perna==='volta',grupo:d.grupo,ida:d.perna==='ida'}),semente:JSON.stringify(['historia','copa-manual',c.ano,c.nome,d.chave])});
}
export function copaExigeProrrogacaoHistoria(c,sessao){
 const d=decisaoCopa(c);
 if(!d||d.grupo||d.penaltis||d.perna==='ida'||sessao.estado.encerramento||sessao.estado.ate!==90||sessao.estado.limiteManual===120)return false;
 let pro=sessao.pro,contra=sessao.contra;
 if(d.perna==='volta'){
  const ida=c.pernaIda;if(!ida)return false;
  pro+=ida.casa===c.usuario?ida.golsCasa:ida.golsFora;
  contra+=ida.casa===c.usuario?ida.golsFora:ida.golsCasa;
 }
 return pro===contra&&temProrrogacao({nome:c.nome,tipo:c.tipo,ano:c.regrasMataMataVersao?c.ano:undefined,final:d.final,idaVolta:d.perna==='volta'});
}
export function escolherCopa(c,chave,opcao,partidaIA,contextoPenalti={}){
 const d=decisaoCopa(c);if(!d||d.chave!==chave)return c;
 const preparoHistoria=d.penaltis&&contextoPenalti.registroHistoria?prepararPenaltisHistoria(c):null;
 const ordemHistoria=opcao.startsWith(PREFIXO_ORDEM_PENALTIS_HISTORIA);
 if(ordemHistoria&&!preparoHistoria)return c;
 let serieHistoria=null;
 if(preparoHistoria&&(ordemHistoria||['canto','forte','esperar'].includes(opcao))){
  let ids=preparoHistoria.ordemSugerida;
  if(ordemHistoria){try{ids=JSON.parse(opcao.slice(PREFIXO_ORDEM_PENALTIS_HISTORIA.length));}catch{return c;}}
  if(!validarOrdemPenaltisHistoria(preparoHistoria,ids))return c;
  serieHistoria=disputarPenaltisHistoria(preparoHistoria,ids,chave,ordemHistoria?'canto':opcao);
 }
 const ordem=/^penalti-ordem-([1-5])$/.exec(opcao),zona=opcao.startsWith('penalti-zona-')?opcao.slice(13):null;
 const interativo=d.penaltis&&(ordem||zona);
 let disputa=null;
 if(d.penaltis&&c.resultado.disputaPenaltis&&!interativo)return c;
 if(interativo){
  const anterior=c.resultado.disputaPenaltis;
  if(ordem){if(anterior)return c;disputa=avancarDisputa(iniciarDisputa({seed:chave,usuario:c.usuario,adversario:d.adversario,forcaUsuario:d.forcaUsuario,forcaAdv:d.forcaAdv,primeiro:geradorTecnico(chave+'|ordem')()<.5?'usuario':'adversario',ordem:Number(ordem[1]),perfilCobrador:contextoPenalti.perfilCobrador??null,goleiroAdv:contextoPenalti.goleiroAdv??null,semCobradorUsuario:contextoPenalti.semCobradorUsuario===true}));}
  else {if(!anterior||!ZONAS_PENALTI.includes(zona)||anterior.status!=='escolher-zona')return c;disputa=avancarDisputa(anterior,zona);}
  if(disputa.status!=='concluida')return {...c,resultado:{...c.resultado,disputaPenaltis:disputa}};
 }
 const planos=[...(d.penaltis?PLANOS_PENALTIS:PLANOS_COPA),...escolhasCopa(c,d).opcoes];if(!interativo&&!serieHistoria&&!planos.some(x=>x.id===opcao))throw new Error('Escolha inválida.');
 const plano=planos.find(x=>x.id===opcao),revelacao=interativo||serieHistoria?null:{nome:plano.nome,...(contextoPenalti.registroHistoria&&!d.penaltis?{projecaoInicial:true}:{}),probabilidades:d.penaltis?{classificacao:chancePenaltis(d.forcaUsuario,d.forcaAdv,opcao,d.final)}:chancesDecisaoCopa(d,opcao)};
 const novo=structuredClone(c),rng=geradorTecnico(`${chave}|${opcao}`);
 // Campaigns saved before full brackets keep the opponent already shown on screen.
 if(!d.grupo&&!novo.quadroMata&&!novo.roteiroMundial){const outros=reduzirQuadro(novo.pool.filter(x=>x.nome!==novo.usuario&&x.nome!==d.adversario&&!novo.eliminados.includes(x.nome)&&(!novo.candidatosMata||novo.candidatosMata.includes(x.nome))),Math.max(0,novo.tamanho-2),geradorTecnico(`${novo.seed}|migracao-chave`)).sort((a,b)=>nivel(b)-nivel(a));novo.quadroMata=[[novo.usuario,d.adversario]];while(outros.length>1)novo.quadroMata.push([outros.shift().nome,outros.pop().nome]);if(outros.length)novo.quadroMata.push([outros[0].nome,null]);}

 if(d.penaltis){
  const j={...novo.resultado.jogo,penaltis:true,vencedor:serieHistoria?serieHistoria.vencedor:disputa?disputa.vencedor:rng()<chancePenaltis(d.forcaUsuario,d.forcaAdv,opcao,d.final)?novo.usuario:d.adversario,...(disputa?{disputaPenaltis:disputa}:{}),...(serieHistoria?{seriePenaltisHistoria:serieHistoria}:{})};
  novo.resultado={...novo.resultado,jogo:j,escolha:opcao,revelacao,...(disputa?{disputaPenaltis:disputa}:{}),...(serieHistoria?{seriePenaltisHistoria:serieHistoria}:{}),penaltisPendentes:false,venceu:j.vencedor===novo.usuario,empate:false,fase:d.fase,final:d.final};
  delete novo.pernaIda;registrarMata(novo,j,partidaIA);novo.etapa++;return novo;
 }
 const eu=equipeCampanha(novo,novo.usuario),rival=equipeCampanha(novo,d.adversario);
 const ajusteRival=ajusteAdversarioEmergencialHistoria(contextoPenalti.escalacaoAdversariaHistoria);if(ajusteRival){rival.ataque=(rival.ataque??rival.forca)+ajusteRival;rival.defesa=(rival.defesa??rival.forca)+ajusteRival;}
 const manual=contextoPenalti.sessaoManual;
 let j;
 if(manual){
  if(!contextoPenalti.registroHistoria||manual.estado.pro!==eu.nome||manual.estado.contra!==rival.nome||manual.estado.semente!==JSON.stringify(['historia','copa-manual',novo.ano,novo.nome,d.chave]))throw new Error('Sessão incompatível com a copa.');
  if(copaExigeProrrogacaoHistoria(c,manual))throw new Error('Prorrogação ainda pendente.');
  const r=resultadoSessaoPartidaHistoria(manual);
  j={casa:eu.nome,fora:rival.nome,golsCasa:r.pro,golsFora:r.contra,vencedor:r.pro>r.contra?eu.nome:r.pro<r.contra?rival.nome:null,res:r.resultado,finalizacoes:nomearFinalizacoes(r.finalizacoes,eu.nome,rival.nome),dinamicaHistoria:r.dinamicaHistoria,...(r.prorrogacao?{prorrogacao:{golsCasa:r.prorrogacao.pro,golsFora:r.prorrogacao.contra}}:{})};
 }else j=partida(eu,rival,rng,opcao,d.final,d.perfilAdversario,d.mando,contextoPenalti.registroHistoria?{bolasParadasF46:contextoPenalti.bolasParadasF46,escalacao:contextoPenalti.escalacao,escalacaoAdversariaHistoria:contextoPenalti.escalacaoAdversariaHistoria,pro:eu.nome,contra:rival.nome,regraTrocasHistoria:regraTrocasCompeticaoHistoria({nome:novo.nome,tipo:novo.tipo,ano:novo.regrasMataMataVersao?novo.ano:undefined,final:d.final,idaVolta:d.perna==='volta',grupo:d.grupo,ida:d.perna==='ida'}),semente:JSON.stringify(['historia','copa',novo.ano,novo.nome,d.chave])}:null);
 if(contextoPenalti.escalacao)j={...j,escalacao:contextoPenalti.escalacao};
 if(!d.casa){j={...j,casa:j.fora,fora:j.casa,golsCasa:j.golsFora,golsFora:j.golsCasa,...(j.prorrogacao?{prorrogacao:{golsCasa:j.prorrogacao.golsFora,golsFora:j.prorrogacao.golsCasa}}:{})};}
 const decidir=x=>({...x,vencedor:x.golsCasa>x.golsFora?x.casa:x.golsFora>x.golsCasa?x.fora:null});
 const registrar=x=>contextoPenalti.registroHistoria
  ?registrarPartidaHistoria(x,['copa',novo.ano,novo.nome,d.chave]):x;
 if(d.perna==='ida'){
  j=registrar(j);
  // A ida fica salva no estado da campanha. Não simular a volta nem avançar a chave.
  novo.pernaIda={...j,etapa:'Ida',escolha:opcao};
  if(novo.agendaIA||novo.gruposSincronizadosHistoria){
   const pares=novo.quadroMata.filter(par=>!par.includes(novo.usuario));
   novo.idaIA=disputarQuadroIA(novo,pares,partidaIA,{ida:true}).jogos;
  }
  novo.resultado={jogo:j,escolha:opcao,revelacao,jogoIda:true,penaltisPendentes:false,venceu:j.vencedor===novo.usuario,empate:!j.vencedor,fase:d.fase,final:false};
  return novo;
 }
 if(d.perna==='volta'){
  const ida=novo.pernaIda,golsDe=(p,time)=>p.casa===time?p.golsCasa:p.golsFora;
  if(!manual&&!j.dinamicaHistoria?.encerramento&&golsDe(ida,novo.usuario)+golsDe(j,novo.usuario)===golsDe(ida,d.adversario)+golsDe(j,d.adversario)&&temProrrogacao({nome:novo.nome,tipo:novo.tipo,ano:novo.regrasMataMataVersao?novo.ano:undefined,final:d.final,idaVolta:true}))j=decidir(prorrogar(j,eu,rival,rng,d.mando));
  if((novo.agendaIA||novo.gruposSincronizadosHistoria)&&novo.idaIA){
   const pares=novo.quadroMata.filter(par=>!par.includes(novo.usuario));
   novo.quadroIAPronto=disputarQuadroIA(novo,pares,partidaIA).jogos;
  }
  const volta={...registrar(j),etapa:'Volta',escolha:opcao};
  const meus=golsDe(ida,novo.usuario)+golsDe(volta,novo.usuario);
  const deles=golsDe(ida,d.adversario)+golsDe(volta,d.adversario);
  const admin=volta.dinamicaHistoria?.encerramento;
  const desempateAdmin=admin&&meus===deles?(admin.lados.length===1?(admin.lados[0]==='pro'?d.adversario:novo.usuario):geradorTecnico(chave+'|desempate-administrativo')()<.5?novo.usuario:d.adversario):null;
  const agregado={casa:novo.usuario,fora:d.adversario,golsCasa:meus,golsFora:deles,vencedor:meus>deles?novo.usuario:deles>meus?d.adversario:desempateAdmin,agregado:true,partidas:[ida,volta],...(desempateAdmin?{desempateAdministrativo:true}:{})};
  novo.resultado={jogo:agregado,jogoExibido:volta,escolha:opcao,revelacao,penaltisPendentes:!agregado.vencedor,venceu:agregado.vencedor===novo.usuario,empate:!agregado.vencedor,fase:d.fase,final:d.final};
  if(novo.resultado.penaltisPendentes)return novo;
  delete novo.pernaIda;registrarMata(novo,agregado,partidaIA?.emergenciaHistoria?partidaIA:undefined);novo.etapa++;return novo;
 }
 if(!manual&&!d.grupo&&!j.vencedor&&!j.dinamicaHistoria?.encerramento&&temProrrogacao({nome:novo.nome,tipo:novo.tipo,ano:novo.regrasMataMataVersao?novo.ano:undefined,final:d.final,idaVolta:false}))j=decidir(prorrogar(j,eu,rival,rng,d.mando));
 if(!d.grupo&&!j.vencedor&&j.dinamicaHistoria?.encerramento)j={...j,vencedor:geradorTecnico(chave+'|desempate-administrativo')()<.5?novo.usuario:d.adversario,desempateAdministrativo:true};
 j=registrar(j);
 novo.resultado={jogo:j,escolha:opcao,revelacao,penaltisPendentes:!d.grupo&&!j.vencedor,venceu:j.vencedor===novo.usuario,empate:!j.vencedor,fase:d.fase,final:d.final};
 if(novo.resultado.penaltisPendentes)return novo;
 if(d.grupo)avancarLiga(novo,j,partidaIA);else registrarMata(novo,j,partidaIA);novo.etapa++;return novo;
}
/** Insere o resultado do motor ao vivo na mesma chave dos demais clubes. */
export function registrarPlacarCopa(c,chave,jogo) {
 const d=decisaoCopa(c);if(!d||d.chave!==chave||c.resultado)return c;
 const casa=d.grupo?(d.casa?c.usuario:d.adversario):jogo.casa,fora=d.grupo?(d.casa?d.adversario:c.usuario):jogo.fora;
 if(!d.grupo&&![c.usuario,d.adversario].includes(casa)||!d.grupo&&![c.usuario,d.adversario].includes(fora)||casa===fora)throw new Error('Times incompatíveis com a chave.');
 if(jogo.casa!==casa||jogo.fora!==fora||![jogo.golsCasa,jogo.golsFora].every(n=>Number.isInteger(n)&&n>=0))throw new Error('Placar incompatível com a partida da chave.');
 if(jogo.partidas?.length){
  const ps=jogo.partidas;
  if(d.grupo||ps.length!==2||ps.some(p=>![p.golsCasa,p.golsFora].every(n=>Number.isInteger(n)&&n>=0))||ps[0].casa!==casa||ps[0].fora!==fora||ps[1].casa!==fora||ps[1].fora!==casa||ps[0].golsCasa+ps[1].golsFora!==jogo.golsCasa||ps[0].golsFora+ps[1].golsCasa!==jogo.golsFora)throw new Error('Agregado incompatível com os jogos de ida e volta.');
 }
 const vencedor=jogo.golsCasa>jogo.golsFora?casa:jogo.golsFora>jogo.golsCasa?fora:null;
 if(jogo.vencedor&&![casa,fora].includes(jogo.vencedor)||vencedor&&jogo.vencedor&&vencedor!==jogo.vencedor||d.grupo&&!vencedor&&jogo.vencedor)throw new Error('Vencedor incompatível com o placar.');
 if(!d.grupo&&!vencedor&&!jogo.vencedor)throw new Error('O mata-mata empatado precisa de um vencedor nos pênaltis.');
 const novo=structuredClone(c),j={...structuredClone(jogo),vencedor:vencedor||jogo.vencedor||null};
 novo.resultado={jogo:j,origem:'partida-ao-vivo',penaltisPendentes:false,venceu:j.vencedor===novo.usuario,empate:!j.vencedor,fase:d.fase,final:d.final};
 if(d.grupo)avancarLiga(novo,j);else registrarMata(novo,j);novo.etapa++;
 return novo;
}
export function continuarCopa(c,partidaIA){if(c?.fase==='fim'&&!c.resultado)return {...c};if(!c?.resultado||c.resultado.penaltisPendentes)return c;return preparar({...structuredClone(c),resultado:null},partidaIA);}
export function simularCampanhaCopa(opcoes){let c=criarCampanhaCopa(opcoes);for(let i=0;(c.fase!=='fim'||c.resultado)&&i<240;i++){if(rodadaAutomaticaCopa(c)){c=avancarCopaAutomatica(c);continue;}const d=decisaoCopa(c);c=d?escolherCopa(c,d.chave,d.penaltis?'canto':'controlar'):continuarCopa(c);}return c;}

/** Keep full public results; discard draw and animation state from historical seasons. */

/** O usuário chega ao playoff como terceiro comprovado da Libertadores.
 * Simula uma única fase de grupos independente, antes do playoff, sem
 * inscrever o usuário ou os demais clubes da Libertadores nesses grupos. */
// Preliminares externas: política do jogo, não reprodução integral do regulamento.
// Os classificados diretos são preservados; as vagas restantes são decididas
// em duelos de ida/volta. Nenhum atleta do usuário é simulado neste caminho.
// Estado próprio de preliminares: ainda não existe sorteio da fase de grupos.
export function criarLibertadoresPreliminarHistoria({clubes=[],ano,usuario,forcaUsuario,seed,historico=[],estilosIAHistoria={},perfilTecnicoUsuario={},externaSulHistoria=false}={}){
 if(!Number.isInteger(ano)||typeof seed!=='string'||!seed||!Number.isFinite(forcaUsuario)||!Array.isArray(clubes)||clubes.some(x=>typeof x?.nome!=='string'||!x.nome||!Number.isFinite(x.forca)||!['principal','pre'].includes(x.entrada))||new Set(clubes.map(x=>x.nome)).size!==clubes.length||!clubes.some(x=>x.nome===usuario))return null;
 const diretos=clubes.filter(x=>x.entrada==='principal').sort((a,b)=>a.nome.localeCompare(b.nome)),vivos=clubes.filter(x=>x.entrada==='pre').sort((a,b)=>a.nome.localeCompare(b.nome));
 const vagas=32-diretos.length;
 if(vagas<0||vivos.length<vagas||(!vagas&&vivos.length))return null;
 let total=0,n=vivos.length;while(n>vagas){n-=Math.min(Math.floor(n/2),n-vagas);total++;}
 const c={nome:'Libertadores',tipo:'continental',ano,usuario,forcaUsuario,seed,formato:'grupos',motorTecnicoVersao:2,gruposSincronizadosHistoria:1,regrasMataMataVersao:1,regiao:'sul',perfilTecnicoUsuario,estilosIAHistoria,externaSulHistoria,
  forcas:Object.fromEntries(clubes.map(x=>[x.nome,x.nome===usuario?forcaUsuario:x.forca])),pool:clubes.map(x=>({...x,forca:x.nome===usuario?forcaUsuario:x.forca})),fase:'mata',faseUsuario:externaSulHistoria?'Competição externa':'Pré-classificação continental',preContinental:true,tamanho:2,rodada:0,etapa:0,campeao:null,vice:null,resultado:null,grupos:[],classificacao:[],fases:[],jogosUsuario:[],eliminados:[],sorteios:[],manual:[],participantes:clubes.length,
  preliminarAtivaHistoria:{versao:1,diretos:nomes(diretos),vivos:nomes(vivos),vagas,total,rodada:0,ranking:rankingDaCopa('Libertadores',ano,historico)}};
 return prepararPreliminarHistoria(c);
}
function prepararPreliminarHistoria(c){
 const p=c.preliminarAtivaHistoria;
 if(c.quadroMata?.length)return c;
 if(p.vivos.length===p.vagas){
  const nomesInscritos=[...p.diretos,...p.vivos],clubes=nomesInscritos.map(n=>c.pool.find(x=>x.nome===n)),classificado=nomesInscritos.includes(c.usuario);
  const representante=classificado?c.usuario:nomesInscritos[0];
  const grupos=criarCampanhaCopa({nome:c.nome,tipo:c.tipo,usuario:representante,forcaUsuario:c.forcas[representante],clubes,ano:c.ano,formato:'grupos',seed:c.seed,rankingCongeladoHistoria:p.ranking,motorTecnicoVersao:2,gruposSincronizadosHistoria:true,externaSulHistoria:c.externaSulHistoria,perfilTecnicoUsuario:classificado?c.perfilTecnicoUsuario:{},estilosIAHistoria:c.estilosIAHistoria});
  // Se o treinador perdeu, preserva sua identidade e jogos preliminares.
  // O grupo de referência serve apenas para o motor, sem inscrições fictícias.
  if(!classificado){grupos.usuario=c.usuario;grupos.forcaUsuario=c.forcaUsuario;grupos.manual=[];grupos.eliminadoPre=true;grupos.faseUsuario='Eliminado na pré-classificação';}
  return {...grupos,regiao:c.regiao,etapa:c.etapa,fases:c.fases,jogosUsuario:c.jogosUsuario,eliminados:c.eliminados,sorteios:[...c.sorteios,...grupos.sorteios],preliminaresHistoria:{versao:2,politica:'vagas-32-calendario-ida-volta',classificados:p.vivos,eliminados:c.eliminados}};
 }
 const rodada=p.rodada+1,rng=geradorTecnico(c.seed+'|pre-calendario|'+rodada),ordem=embaralharSorteio(p.vivos,rng),n=Math.min(Math.floor(ordem.length/2),ordem.length-p.vagas);
 const pares=Array.from({length:n},(_,i)=>ordem.slice(i*2,i*2+2));
 c.preliminarAtivaHistoria={...p,rodada,folgas:ordem.slice(n*2)};
 c.quadroMata=pares;c.adversario=null;
 c.sorteios.push({id:'pre-historia-'+rodada,titulo:'Pré-classificação · rodada '+rodada,tipo:'confrontos',confrontos:pares});
 const meu=!c.externaSulHistoria&&pares.find(x=>x.includes(c.usuario));
 if(meu){c.adversario=c.pool.find(x=>x.nome===meu.find(n=>n!==c.usuario));delete c.pendenteIA;}
 else c.pendenteIA={ordem:pares.flat(),playoff:false,entradaUsuario:false};
 return c;
}
function concluirPreliminarHistoria(c,jogos,vencedores,{registrada=false}={}){
 const p=c.preliminarAtivaHistoria,fase='Pré-classificação continental · rodada '+p.rodada;
 if(!registrada)c.fases.push({fase,jogos:jogos.map(j=>({...j,fase}))});
 c.preliminarAtivaHistoria={...p,vivos:[...p.folgas,...vencedores]};
 delete c.pendenteIA;delete c.idaIA;delete c.quadroIAPronto;c.quadroMata=null;c.adversario=null;c.sobreviventes=null;c.ordemChave=null;
}
export function preliminaresLibertadoresHistoria({clubes=[],ano,seed,usuario=null,estilosIAHistoria={}}={}){
 if(!Number.isInteger(ano)||typeof seed!=='string'||!seed||!Array.isArray(clubes)||clubes.some(x=>typeof x?.nome!=='string'||!x.nome||!Number.isFinite(x.forca)||!['principal','pre'].includes(x.entrada))||new Set(clubes.map(x=>x.nome)).size!==clubes.length)return null;
 const diretos=clubes.filter(x=>x.entrada==='principal').sort((a,b)=>a.nome.localeCompare(b.nome));
 let vivos=clubes.filter(x=>x.entrada==='pre').sort((a,b)=>a.nome.localeCompare(b.nome));
 const vagas=32-diretos.length;
 if(vagas<0||vivos.length<vagas||(vagas===0&&vivos.length)||vivos.some(x=>x.nome===usuario))return null;
 const fases=[],eliminados=[];
 const perfil=x=>({...x,motorTecnico:2,...(estilosIAHistoria[x.nome]?perfilEstiloIAHistoria(x.forca,estilosIAHistoria[x.nome]):{})});
 for(let rodada=1;vivos.length>vagas;rodada++){
  const rng=geradorTecnico(seed+'|pre-externa|'+rodada),ordem=embaralharSorteio(vivos,rng),n=Math.min(Math.floor(vivos.length/2),vivos.length-vagas);
  if(!n)return null;
  const fase='Pré-classificação continental · rodada '+rodada,jogos=[],proximos=ordem.slice(n*2);
  for(let i=0;i<n*2;i+=2){
   const a=ordem[i],b=ordem[i+1],x=perfil(a),y=perfil(b);
   const ctx={nome:'Libertadores',tipo:'continental',ano,regrasMataMataVersao:1,tamanho:2,preContinental:true};
   const j=fecharDuelo(ctx,x,y,rng,partida(x,y,rng));
   jogos.push({...j,fase});
   proximos.push(j.vencedor===a.nome?a:b);
   eliminados.push(j.vencedor===a.nome?b.nome:a.nome);
  }
  fases.push({fase,jogos});vivos=proximos;
 }
 return {ano,versao:1,politica:'vagas-32-ida-volta',clubes:[...diretos,...vivos],fases,eliminados,classificados:vivos.map(x=>x.nome)};
}
export function anexarPreliminaresLibertadoresHistoria(c,pre){
 if(!c||!pre||pre.ano!==c.ano||c.preContinental)return c;
 return {...c,fases:[...pre.fases,...c.fases],eliminados:[...new Set([...pre.eliminados,...c.eliminados])],preliminaresHistoria:{versao:pre.versao,politica:pre.politica,classificados:pre.classificados,eliminados:pre.eliminados}};
}
export function criarRepescagemSulHistoria({libertadores,clubes,ano,usuario,forcaUsuario,seed,historico=[],estilosIAHistoria}={}){
 if(!libertadores||libertadores.eliminadoPre||libertadores.usuario!==usuario||!libertadores.repescagemSulamericana)return null;
 const terceiros=provaTerceirosLibertadoresHistoria(libertadores,ano);
 if(!terceiros.includes(usuario))return null;
 const inscritos=inscritosLibertadores(libertadores);
 const diretos=[...new Map((clubes||[]).filter(x=>typeof x?.nome==='string'&&x.nome&&!inscritos.has(x.nome)&&x.nome!==usuario&&Number.isFinite(nivel(x))).map(x=>[x.nome,x])).values()];
 if(diretos.length<32)return null;
 const semente=seed||libertadores.seed+'|repescagem-historia';
 const base=criarCampanhaCopa({nome:'Copa Sul-Americana',tipo:'continental',usuario:diretos[0].nome,forcaUsuario:nivel(diretos[0]),clubes:diretos,ano,formato:'grupos',seed:semente,historico,motorTecnicoVersao:libertadores.motorTecnicoVersao,gruposSincronizadosHistoria:true,estilosIAHistoria});
 while(base.rodada<base.totalRodadas)avancarLiga(base,null);
 const grupos=simularOutrosGrupos(base).map(g=>({...g,meuGrupo:false,classificacao:g.classificacao.map(x=>({...x,meuClube:false}))}));
 if(grupos.length!==8||grupos.some(g=>g.classificacao.length!==4||g.jogos.length!==12))return null;
 const lideres=grupos.map(g=>g.classificacao[0].nome),segundos=grupos.map(g=>g.classificacao[1].nome);
 const rng=geradorTecnico(semente+'|playoff-confirmado'),rivais=embaralharSorteio(terceiros,rng),ordem=embaralharSorteio(segundos,rng).flatMap((n,i)=>[rivais[i],n]);
 const extras=terceiros.map(nome=>({...libertadores.pool?.find(x=>x.nome===nome),nome,forca:nome===usuario?forcaUsuario:libertadores.forcas?.[nome]}));
 if(extras.some(x=>!Number.isFinite(x.forca)))return null;
 const forcas={...base.forcas,...Object.fromEntries(extras.map(x=>[x.nome,x.forca]))};
 const estilos=Object.fromEntries(Object.keys(forcas).filter(n=>n!==usuario&&['ofensivo','defensivo','equilibrado'].includes(estilosIAHistoria?.[n])).map(n=>[n,estilosIAHistoria[n]]));
 const c={...base,usuario,forcaUsuario,forcas,pool:[...base.pool,...extras],grupos,meuGrupo:false,letraGrupo:null,times:[],classificacao:[],jogosLiga:[],jogosUsuario:[],calendario:[],manual:[],fase:'mata',faseUsuario:'Classificado da Libertadores para o playoff',etapa:0,rodada:0,tamanho:32,playoff:true,playoffSula:true,repescagemReal:true,classificadosRepescagem:[...terceiros],repescagem:[...terceiros],participantes:40,eliminados:grupos.flatMap(g=>g.classificacao.slice(2).map(x=>x.nome)),ranqueGeral:[...lideres,...segundos,...terceiros],sementesOitavas:embaralharSorteio(lideres,rng),ordemChave:ordem,candidatosMata:ordem,sobreviventes:ordem,adversario:null,regiao:'sul',perfilTecnicoUsuario:libertadores.perfilTecnicoUsuario,estilosIAHistoria:estilos,repescagemOrigemHistoria:{ano,nome:libertadores.nome,terceiros:[...terceiros]}};
 c.sorteios=[...base.sorteios,{id:'mata',titulo:'Playoff · terceiros da Libertadores × segundos da Sul-Americana',tipo:'confrontos',confrontos:Array.from({length:8},(_,i)=>ordem.slice(i*2,i*2+2)),sementes:c.sementesOitavas}];
 return preparar(c);
}

export function resumoCampanhaCopa(c){return {nome:c.nome,tipo:c.tipo,ano:c.ano,...(c.selecao?{selecao:c.selecao}:{}),...(c.inscricaoSelecaoF12?{inscricaoSelecaoF12:c.inscricaoSelecaoF12}:{}),participantes:c.participantes||c.pool?.length||0,...(paulistaoA1(c)?{regulamento:c.regulamento,rebaixados:c.rebaixados||[]}:{}),campeao:c.campeao,vice:c.vice,...(c.terceiro?{terceiro:c.terceiro,quarto:c.quarto}:{}),faseUsuario:c.faseUsuario,formato:c.formato,grupos:c.externaSulHistoria?(c.grupos||[]).map(g=>({...g,classificacao:g.classificacao.map(x=>({...x,meuClube:false}))})):c.grupos||[],classificacao:c.externaSulHistoria?[]:c.classificacao||[],fases:c.fases||[],jogosUsuario:c.externaSulHistoria?[]:c.jogosUsuario||[],...(c.externaSulHistoria?{origem:'edicao-externa-sul-historia'}:{}),...(c.repescagemSulamericana?{repescagemSulamericana:true}:{}),...(c.preliminaresHistoria?{preliminaresHistoria:c.preliminaresHistoria}:{}),...(c.repescagemOrigemHistoria?{repescagemOrigemHistoria:c.repescagemOrigemHistoria}:{}),...(c.repescagemReal?{repescagemReal:true,classificadosRepescagem:c.classificadosRepescagem||[],repescagemIncompleta:!c.classificadosRepescagem?.length}:{})};}
