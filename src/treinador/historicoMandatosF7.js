// F7.3 — Histórico de mandatos da comissão. Registra somente mudanças efetivas
// de responsável (delegado, revogado, ajustado); não autoriza nada por si.
import {delegacaoTreinoHistoria,delegacaoEscalacaoHistoria,delegacaoTrocasHistoria,delegacaoScoutingHistoria,delegacaoImprensaHistoria,delegacaoRenovacaoBaseHistoria,
 preparadorDelegacaoHistoria,auxiliarDelegacaoHistoria,olheiroDelegacaoHistoria} from './delegacaoHistoria.js';

export const LIMITE_HISTORICO_MANDATOS_F7=40;
export const AREAS_MANDATO_F7={
 treino:{titulo:'Treinamento',ler:delegacaoTreinoHistoria,pessoa:preparadorDelegacaoHistoria,cargo:'Preparador'},
 escalacao:{titulo:'Escalação e rotação',ler:delegacaoEscalacaoHistoria,pessoa:auxiliarDelegacaoHistoria,cargo:'Auxiliar'},
 trocas:{titulo:'Substituições',ler:delegacaoTrocasHistoria,pessoa:auxiliarDelegacaoHistoria,cargo:'Auxiliar'},
 imprensa:{titulo:'Coletivas pós-jogo',ler:delegacaoImprensaHistoria,pessoa:auxiliarDelegacaoHistoria,cargo:'Auxiliar'},
 renovacaoBase:{titulo:'Renovações da base',ler:delegacaoRenovacaoBaseHistoria,pessoa:auxiliarDelegacaoHistoria,cargo:'Auxiliar'},
 scouting:{titulo:'Observação de reforços',ler:delegacaoScoutingHistoria,pessoa:olheiroDelegacaoHistoria,cargo:'Olheiro'},
};
const TIPO_AREA={'delegacao-treino-historia':'treino','delegacao-escalacao-historia':'escalacao','delegacao-trocas-historia':'trocas','delegacao-scouting-historia':'scouting','delegacao-imprensa-historia':'imprensa','delegacao-renovacao-base-historia':'renovacaoBase'};
export const areaMandatoF7=tipo=>TIPO_AREA[tipo]||null;

export function registrarMandatoF7(tAntes,tDepois,area){
 const a=AREAS_MANDATO_F7[area];
 if(!a||!tDepois)return tDepois;
 const antes=a.ler(tAntes),depois=a.ler(tDepois);
 const acao=!antes&&depois?'delegado':antes&&!depois?'revogado':antes&&depois&&(antes.responsavel!==depois.responsavel||antes.limite!==depois.limite)?'ajustado':null;
 if(!acao)return tDepois;
 const pessoa=a.pessoa(acao==='revogado'?tAntes:tDepois);
 const registro={area,acao,ano:tDepois.ano,clube:tDepois.clube,fase:tDepois.fase==='pretemporada'?'pretemporada':'temporada',
  responsavel:pessoa?.nome||`${a.cargo} contratado`,cargo:a.cargo,...(Number.isInteger(depois?.limite)?{limite:depois.limite}:{})};
 const anterior=Array.isArray(tDepois.historicoMandatosF7)?tDepois.historicoMandatosF7:[];
 return {...tDepois,historicoMandatosF7:[...anterior,registro].slice(-LIMITE_HISTORICO_MANDATOS_F7)};
}

export function historicoMandatosF7(t,{limite=12}={}){
 const lista=Array.isArray(t?.historicoMandatosF7)?t.historicoMandatosF7:[];
 return lista.slice(-limite).reverse().map(r=>({...r,titulo:AREAS_MANDATO_F7[r.area]?.titulo||r.area}));
}
