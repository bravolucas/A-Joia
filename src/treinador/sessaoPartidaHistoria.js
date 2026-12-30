import {rotinaEmCampoF46} from './rotinasBolasParadasHistoria.js';
import {criarEstadoDinamicoHistoria,simularDinamicaHistoria,programarTrocaManualHistoria,definirTaticaManualHistoria} from '../simulacao/dinamicaPartidaHistoria.js';
import {aplicarPrelecaoHistoria} from '../simulacao/prelecaoHistoria.js';
import {planoInicialF4,validarAjusteTaticoF4} from './planoTaticoF4.js';
import {saldoTrocasHistoria,placarAdministrativoHistoria} from '../simulacao/regrasPartidaHistoria.js';
import {vagaEmMinutoHistoria} from '../simulacao/papeisPartidaHistoria.js';
import {decodificarAtributosHistoria} from '../simulacao/perfilAtletaHistoria.js';
import {condicaoDurantePartidaHistoria} from './condicaoFisicaHistoria.js';

// Sessão serializável. A semente é independente da segmentação e de recargas.
// O calendário só deverá confirmar o resultado uma vez, após a sessão terminar.
export function iniciarSessaoPartidaHistoria(taxas,contexto){
 if(!Number.isFinite(taxas?.pro)||!Number.isFinite(taxas?.contra)||!contexto?.semente||(!contexto?.escalacao?.cadastroConfirmadoHistoria&&!contexto?.escalacao?.titulares?.some(t=>t.jogador?.id!=null)))throw new Error('Prévia de partida incompleta.');
 return {versao:1,taxas:{pro:taxas.pro,contra:taxas.contra},estado:criarEstadoDinamicoHistoria({...contexto,manual:true}),pro:0,contra:0,finalizacoes:[]};
}
function congelarAtributosPilotoF3(estado,mundo){
 const ids=new Set([...estado.participantes,...estado.oponentes,...(estado.escalacao?.banco||[])].map(p=>String(p.id)));
 const atributos=[];
 for(const elenco of [mundo?.jogadores,...Object.values(mundo?.academiasV2||{}).map(a=>a.candidatos)]){
  for(const atleta of elenco||[]){
   const id=String(atleta.mundoId??atleta.id);
   if(!ids.has(id)||!decodificarAtributosHistoria(atleta.atributosHistoria))continue;
   atributos.push([id,atleta.atributosHistoria]);
   ids.delete(id);
  }
 }
 return Object.fromEntries(atributos);
}

export function decidirSessaoPartidaHistoria(sessao,decisao,mundo){
 if(sessao.estado.encerramento||sessao.estado.ate>=(sessao.estado.limiteManual??90))throw new Error('Partida concluída.');
 if(decisao?.tipo==='piloto-f3-f4'){
  const e=sessao.estado;
  if(!e.manual||e.ate!==0||typeof decisao.ativo!=='boolean'||!e.adversarioConfirmadoHistoria||!e.escalacao?.cadastroConfirmadoHistoria)throw Error('Piloto disponível apenas antes do jogo, com elencos confirmados.');
  if(!decisao.ativo){
   const {pilotoPosseF3,pilotoAtributosF3,posseF3,planosTaticosF4,versaoCalibracaoF3,atributosCalibracaoF3,...estado}=e;
   return {...sessao,estado};
  }
  const pro=planoInicialF4(e.participantes.filter(p=>p.titular)),contra=planoInicialF4(e.oponentes);
  if(!pro||!contra)throw Error('O piloto exige duas escalações completas.');
  return {...sessao,estado:{...e,pilotoPosseF3:true,pilotoAtributosF3:true,versaoCalibracaoF3:5,atributosCalibracaoF3:congelarAtributosPilotoF3(e,mundo),posseF3:[],planosTaticosF4:{pro,contra}}};
 }
 if(decisao?.tipo==='plano-f4'){
  const e=sessao.estado,plano=validarAjusteTaticoF4(decisao.plano,e);
  if(!plano)throw Error('Plano inválido para os jogadores em campo ou limite de ajustes atingido.');
  if(e.ate===0)return {...sessao,estado:{...e,planosTaticosF4:{...e.planosTaticosF4,pro:plano}}};
  // F4.5: histórico serializável; vale a partir do próximo minuto simulado.
  const ajustesF4=[...(e.ajustesF4||[]),{aPartirDe:e.ate+1,plano}];
  return {...sessao,estado:{...e,ajustesF4,planosTaticosF4:{...e.planosTaticosF4,pro:plano}}};
 }
 if(decisao?.tipo==='delegacao-trocas'){
  if(!sessao.estado.auxiliarTrocasHistoria||typeof decisao.ativo!=='boolean')throw Error('Delegação indisponível.');
  return {...sessao,estado:{...sessao.estado,auxiliarTrocasHistoria:{...sessao.estado.auxiliarTrocasHistoria,ativo:decisao.ativo}}};
 }
 const estado=decisao?.tipo==='troca'?programarTrocaManualHistoria(sessao.estado,decisao.sai,decisao.entra):
  decisao?.tipo==='tatica'?definirTaticaManualHistoria(sessao.estado,decisao.estilo):
  decisao?.tipo==='prelecao'?aplicarPrelecaoHistoria(sessao.estado,decisao.tom,{pro:sessao.pro,contra:sessao.contra},sessao.taxas):null;
 if(!estado)throw new Error('Decisão inválida.');
 return {...sessao,estado};
}
export function avancarSessaoPartidaHistoria(sessao,ate,disciplina){
 const inicio=sessao.estado.ate;
 if(!Number.isInteger(ate)||ate<=inicio||ate>(sessao.estado.limiteManual??90)||(inicio<90&&ate>90))throw new Error('Minuto fora da sequência.');
 const r=simularDinamicaHistoria(sessao.taxas,null,{estado:sessao.estado},{inicio,duracao:ate-inicio,fator:inicio>=90?.9:1,...(disciplina?{disciplina}:{})});
 return {...sessao,estado:r.dinamicaHistoria,pro:sessao.pro+r.pro,contra:sessao.contra+r.contra,finalizacoes:[...sessao.finalizacoes,...r.finalizacoes]};
}
export function iniciarProrrogacaoManualHistoria(sessao){
 if(sessao.estado.encerramento||sessao.estado.ate!==90||sessao.estado.limiteManual===120)throw new Error('Prorrogação indisponível.');
 return {...sessao,placar90:{pro:sessao.pro,contra:sessao.contra},estado:{...sessao.estado,limiteManual:120}};
}
export function painelSessaoPartidaHistoria(sessao){
 const e=sessao.estado,m=Math.max(1,e.ate);
 return {minuto:e.ate,pro:sessao.pro,contra:sessao.contra,limite:e.limiteManual??90,...(e.bolasParadasF46?{rotinaBolasParadas:rotinaEmCampoF46(e,m,e.bolasParadasF46)}:{}),encerrada:!!e.encerramento||e.ate===(e.limiteManual??90),
  campo:e.participantes.filter(p=>!p.expulso&&!p.lesionado&&p.inicio<=m&&p.fim>=m).map(p=>({...p,vaga:vagaEmMinutoHistoria(p,m),condicaoAtual:condicaoDurantePartidaHistoria(p,m)})),
  banco:(e.escalacao?.banco||[]).filter(p=>!e.participantes.some(x=>x.id===String(p.id))&&!e.plano.some(t=>t.minuto>e.ate&&t.entra.id===String(p.id))),
  ...saldoTrocasHistoria(e,e.ate+1,{incluirPlano:true}),...(e.encerramento?{podeTrocar:false}:{})};
}
export function resultadoSessaoPartidaHistoria(sessao){
 if(!sessao.estado.encerramento&&sessao.estado.ate!==(sessao.estado.limiteManual??90))throw new Error('Partida ainda não concluída.');
 const {atributosCalibracaoF3,...dinamicaHistoria}=sessao.estado;
 return {pro:sessao.pro,contra:sessao.contra,resultado:sessao.pro>sessao.contra?'V':sessao.pro<sessao.contra?'D':'E',
  finalizacoes:sessao.finalizacoes,dinamicaHistoria,...placarAdministrativoHistoria(sessao.estado,sessao.pro,sessao.contra),...(sessao.placar90?{prorrogacao:{pro:sessao.pro-sessao.placar90.pro,contra:sessao.contra-sessao.placar90.contra}}:{})};
}
