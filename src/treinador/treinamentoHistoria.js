import {geradorTecnico} from './momentosTecnico.js';
import {microcicloEntrePartidasF5} from './treinoSemanalF5.js';
import {delegacaoTreinoHistoria,recomendarTreinoDelegadoHistoria} from './delegacaoHistoria.js';
import {disponibilidadeFisicaHistoria} from './condicaoFisicaHistoria.js';
import {diaMedicoHistoria,registrarLesoesHistoria,indisponibilidadeMedicaHistoria,reabilitacaoHistoria} from './departamentoMedicoHistoria.js';
export const PLANOS_TREINO_HISTORIA=Object.freeze([
 {id:'recuperacao',nome:'Recuperação',descricao:'Reduz a carga acumulada; preparação técnica mais leve.',carga:-8,bonus:0,risco:.002},
 {id:'equilibrado',nome:'Equilibrado',descricao:'Treino técnico e descanso equilibrados.',carga:0,bonus:.4,risco:.007},
 {id:'intenso',nome:'Intenso',descricao:'Maior prontidão tática temporária; mais desgaste e risco.',carga:8,bonus:1.4,risco:.024},
]);
const historia=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&!!t.clube&&!t.demitido&&!t.desempregado;
const id=j=>String(j.mundoId??j.id);
export function planoTreinoVigenteHistoria(t){
 const p=t?.planoTreinoHistoria;
 return PLANOS_TREINO_HISTORIA.find(x=>x.id===(p&&p.ano===t.ano&&p.clube===t.clube?p.id:'equilibrado'))??PLANOS_TREINO_HISTORIA[1];
}
export function definirPlanoTreinoHistoria(t,plano){
 if(!historia(t)||t.partidaManualHistoria||!PLANOS_TREINO_HISTORIA.some(p=>p.id===plano))return t;
 if(!delegacaoTreinoHistoria(t)&&t.planoTreinoHistoria?.ano===t.ano&&t.planoTreinoHistoria?.clube===t.clube&&t.planoTreinoHistoria?.id===plano)return t;
 return {...t,planoTreinoHistoria:{ano:t.ano,clube:t.clube,id:plano},...(delegacaoTreinoHistoria(t)?{delegacaoTreinoHistoria:null}:{})};
}
// Projeção pura. Prévia e execução usam a mesma janela e semente.
export function projetarTreinoHistoria(t,elenco,{data}={}){
 if(!historia(t))return null;
 const dia=diaMedicoHistoria(t.ano,data),ultimo=(t.calendarioRecentes||[]).find(j=>j.ano===t.ano&&j.escalacao?.clube===t.clube&&Number.isFinite(j.data));
 const anterior=diaMedicoHistoria(t.ano,ultimo?.data);
 if(dia===null||anterior===null||dia-anterior<2)return null;
 const dias=Math.min(7,dia-anterior-1);
 const dataTreino=data-1/28,lesionados=indisponibilidadeMedicaHistoria(t,{data:dataTreino}),reabilitando=reabilitacaoHistoria(t,{data:dataTreino});
 const aptos=[...new Map((Array.isArray(elenco)?elenco:[]).filter(j=>j&&(j.id!=null||j.mundoId!=null)).map(j=>[id(j),j])).values()].filter(j=>!lesionados.has(id(j))&&!reabilitando.has(id(j))).sort((a,b)=>id(a).localeCompare(id(b)));
 let recomendacao=null;
 if(delegacaoTreinoHistoria(t)){
  const fadiga=disponibilidadeFisicaHistoria(t,{data:dataTreino}),ativos=[...new Set((Array.isArray(elenco)?elenco:[]).filter(j=>j&&(j.id!=null||j.mundoId!=null)).map(id))];
  const amostra=Array.isArray(ultimo?.cargaFisicaHistoria)&&ultimo.cargaFisicaHistoria.length?ativos.map(k=>fadiga.get(k)??0):[];
  recomendacao=recomendarTreinoDelegadoHistoria(t,{dias,fadiga:amostra,lesionados:ativos.filter(k=>lesionados.has(k)||reabilitando.has(k)).length,atletas:ativos.length});
 }
 const plano=recomendacao?PLANOS_TREINO_HISTORIA.find(p=>p.id===recomendacao.id):planoTreinoVigenteHistoria(t);
 const chave=JSON.stringify(['treino-historia-v1',t.clube,t.ano,anterior,dia]),rng=geradorTecnico(chave);
 const microciclo=microcicloEntrePartidasF5({anterior,dia,plano:plano.id});
 const lesoes=[];
 if(aptos.length&&rng()<Math.min(.25,plano.risco*microciclo.exposicaoRisco)){
  const j=aptos[Math.floor(rng()*aptos.length)],moderada=rng()<.15;
  lesoes.push({tipo:'lesao',time:t.clube,atleta:{id:id(j),nome:j.nome||'Atleta'},recuperacao:{gravidade:moderada?'moderada':'leve',dias:moderada?10+Math.floor(rng()*12):4+Math.floor(rng()*4)},origem:'treino'});
 }
 return {versao:1,chave,ano:t.ano,clube:t.clube,anterior,dia,dataTreino,dias,plano:plano.id,...(recomendacao?{delegado:true,motivoDelegacao:recomendacao.motivo}:{}),carga:microciclo.carga,bonus:microciclo.bonus,sessoesF5:microciclo.sessoes,lesoes};
}
export function aplicarTreinoProjetadoHistoria(t,treino){
 if(!historia(t)||!treino||treino.clube!==t.clube||treino.ano!==t.ano||t.ultimoTreinoHistoria?.chave===treino.chave)return t;
 if(Number.isFinite(t.medicoHistoria?.dia)&&t.medicoHistoria.dia>diaMedicoHistoria(treino.ano,treino.dataTreino))return t;
 const n=registrarLesoesHistoria(t,{partidaId:treino.chave,ano:treino.ano,data:treino.dataTreino,escalacao:{clube:treino.clube},cronologia:treino.lesoes});
 return {...n,ultimoTreinoHistoria:treino};
}
export function ajustarCondicaoTreinoHistoria(j,treino,reabilitacao){
 const falta=Math.max(0,100-(j.condicaoHistoria??100));
 // Registros antigos preservam a regra antiga; o microciclo não aplica carga positiva a atletas em retorno.
 const carga=treino?.sessoesF5&&reabilitacao?Math.min(0,treino.carga??0):treino?.carga??0;
 const desgaste=Math.max(0,Math.min(100,falta+carga+(reabilitacao?.penalidade??0)));
 const base=Number.isFinite(j.ovr)?j.ovr:Number.isFinite(j.qualidade)?j.qualidade:null;
 return {...j,condicaoHistoria:Math.round(100-desgaste),...(base!==null?{ovrEfetivoHistoria:Math.max(1,Math.min(99,base-desgaste/10+(reabilitacao?0:treino?.bonus??0)))}:{}),...(reabilitacao?{reabilitacaoHistoria:reabilitacao.diasRestantes}:{})};
}
