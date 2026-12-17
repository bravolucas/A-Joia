import {entrevistaContextualF11} from './entrevistaContextualF11.js';
// Termos e resultado da negociação realmente realizada. Não recalcula
// risco retrospectivamente nem confunde interesse com contrato assinado.
const historia=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2;
const dinheiro=n=>Number.isFinite(n)&&n>=0?n:null;
const texto=s=>typeof s==='string'&&s.trim()?s:null;
export function registrarNegociacaoF11(t,{proposta,estrategia,risco,salarioPedido,clausula,aceita,contratado}={}){
 if(!historia(t)||!Number.isSafeInteger(t.ano)||!texto(proposta?.nome)||!['prudente','salario','ambicioso'].includes(estrategia)||typeof aceita!=='boolean'||!Number.isFinite(risco)||risco<0||risco>1)return {};
 const registro={versao:1,ano:t.ano,equipe:proposta.nome,tipoEquipe:proposta.tipo==='selecao'?'selecao':'clube',estrategia,risco,salarioBase:dinheiro(proposta.salario),salarioPedido:dinheiro(salarioPedido),clausulaSolicitada:!!clausula&&proposta.tipo!=='selecao',aceita,objetivo:texto(proposta.objetivo),origem:proposta.motivo==='Candidatura aceita'?'candidatura':'proposta'};
 const entrevista=entrevistaContextualF11(t,proposta);if(entrevista)registro.entrevistaF11={versao:1,perfil:entrevista.perfil,prioridade:entrevista.prioridade,pergunta:entrevista.pergunta,resposta:entrevista.respostas[estrategia],evidencia:entrevista.evidencia};
 if(aceita){registro.salarioContratado=dinheiro(contratado?.salario);registro.clausulaContratada=contratado?.clausulaRebaixamento?.clube===registro.equipe&&contratado.clausulaRebaixamento?.ano===registro.ano;registro.posicaoPrometida=Number.isSafeInteger(contratado?.promessaContrato?.posicaoMaxima)&&contratado.promessaContrato.clube===registro.equipe?contratado.promessaContrato.posicaoMaxima:null;}
 return {negociacoesF11:[...(Array.isArray(t.negociacoesF11)?t.negociacoesF11:[]),registro].slice(-200)};
}
export function relatorioNegociacoesF11(t){
 if(!historia(t))return null;
 const registros=(Array.isArray(t.negociacoesF11)?t.negociacoesF11:[]).filter(a=>a?.versao===1&&Number.isSafeInteger(a.ano)&&texto(a.equipe)&&['prudente','salario','ambicioso'].includes(a.estrategia)&&typeof a.aceita==='boolean'&&Number.isFinite(a.risco)&&a.risco>=0&&a.risco<=1).slice().reverse();
 return {registros,total:registros.length,aceitas:registros.filter(a=>a.aceita).length,recusadas:registros.filter(a=>!a.aceita).length};
}
