import {criarEstadoDinamicoHistoria,simularDinamicaHistoria,programarTrocaManualHistoria,definirTaticaManualHistoria} from '../simulacao/dinamicaPartidaHistoria.js';
import {condicaoDurantePartidaHistoria} from './condicaoFisicaHistoria.js';

// Sessão serializável. A semente é independente da segmentação e de recargas.
// O calendário só deverá confirmar o resultado uma vez, após a sessão terminar.
export function iniciarSessaoPartidaHistoria(taxas,contexto){
 if(!Number.isFinite(taxas?.pro)||!Number.isFinite(taxas?.contra)||!contexto?.semente||!contexto?.escalacao?.titulares?.some(t=>t.jogador?.id!=null))throw new Error('Prévia de partida incompleta.');
 return {versao:1,taxas:{pro:taxas.pro,contra:taxas.contra},estado:criarEstadoDinamicoHistoria({...contexto,manual:true}),pro:0,contra:0,finalizacoes:[]};
}
export function decidirSessaoPartidaHistoria(sessao,decisao){
 if(sessao.estado.ate>=90)throw new Error('Partida regulamentar concluída.');
 const estado=decisao?.tipo==='troca'?programarTrocaManualHistoria(sessao.estado,decisao.sai,decisao.entra):
  decisao?.tipo==='tatica'?definirTaticaManualHistoria(sessao.estado,decisao.estilo):null;
 if(!estado)throw new Error('Decisão inválida.');
 return {...sessao,estado};
}
export function avancarSessaoPartidaHistoria(sessao,ate,disciplina){
 const inicio=sessao.estado.ate;
 if(!Number.isInteger(ate)||ate<=inicio||ate>90)throw new Error('Minuto fora da sequência regulamentar.');
 const r=simularDinamicaHistoria(sessao.taxas,null,{estado:sessao.estado},{inicio,duracao:ate-inicio,...(disciplina?{disciplina}:{})});
 return {...sessao,estado:r.dinamicaHistoria,pro:sessao.pro+r.pro,contra:sessao.contra+r.contra,finalizacoes:[...sessao.finalizacoes,...r.finalizacoes]};
}
export function painelSessaoPartidaHistoria(sessao){
 const e=sessao.estado,m=Math.max(1,e.ate);
 return {minuto:e.ate,pro:sessao.pro,contra:sessao.contra,encerrada:e.ate===90,
  campo:e.participantes.filter(p=>!p.expulso&&p.inicio<=m&&p.fim>=m).map(p=>({...p,condicaoAtual:condicaoDurantePartidaHistoria(p,m)})),
  banco:(e.escalacao?.banco||[]).filter(p=>!e.participantes.some(x=>x.id===String(p.id))&&!e.plano.some(t=>t.entra.id===String(p.id))),
  trocasRestantes:5-e.plano.length,janelasRestantes:3-new Set(e.plano.map(t=>t.minuto)).size};
}
export function resultadoSessaoPartidaHistoria(sessao){
 if(sessao.estado.ate!==90)throw new Error('Partida ainda não concluída.');
 return {pro:sessao.pro,contra:sessao.contra,resultado:sessao.pro>sessao.contra?'V':sessao.pro<sessao.contra?'D':'E',
  finalizacoes:sessao.finalizacoes,dinamicaHistoria:sessao.estado};
}
