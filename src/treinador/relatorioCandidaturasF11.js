import {lerCriteriosCandidaturaF11} from './criteriosCandidaturaF11.js';
import {registrosNegociacaoF11} from './negociacoesF11.js';
// Relatório descritivo: candidatura aceita é interesse, não contrato assinado.
// Compatível com a liberação de candidaturas de #263; não altera elegibilidade.
export function relatorioCandidaturasF11(t){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2)return null;
 const unicas=new Map();
 for(const a of Array.isArray(t.candidaturasTecnico)?t.candidaturasTecnico:[]){
  if(!Number.isInteger(a?.ano)||(Number.isInteger(t.ano)&&a.ano>t.ano)||typeof a.clube!=='string'||!a.clube||typeof a.aceito!=='boolean')continue;
  const k=a.ano+'|'+a.clube;if(!unicas.has(k))unicas.set(k,{ano:a.ano,clube:a.clube,aceito:a.aceito,motivo:typeof a.motivo==='string'?a.motivo:null,criteriosF11:lerCriteriosCandidaturaF11(a.criteriosF11)});
 }
 const negociacoes=registrosNegociacaoF11(t),desfechos=new Map(negociacoes.map(a=>[a.ano+'|'+a.clube,a]));
 const registros=[...unicas.values()].map(a=>({...a,desfecho:desfechos.get(a.ano+'|'+a.clube)?.status??null})).sort((a,b)=>b.ano-a.ano||a.clube.localeCompare(b.clube,'pt-BR'));
 const aceitas=registros.filter(a=>a.aceito).length,atual=registros.filter(a=>a.ano===t.ano);
 const anos=[...new Set(registros.map(a=>a.ano))];
 const porAno=anos.map(ano=>{const xs=registros.filter(a=>a.ano===ano),interesses=xs.filter(a=>a.aceito).length;return {ano,total:xs.length,aceitas:interesses,recusadas:xs.length-interesses};});
 const motivos=new Map();
 for(const a of registros.filter(a=>!a.aceito)){const motivo=a.motivo?.trim()||'Motivo não registrado';motivos.set(motivo,(motivos.get(motivo)||0)+1);}
 const motivosRecusa=[...motivos].map(([motivo,total])=>({motivo,total})).sort((a,b)=>b.total-a.total||a.motivo.localeCompare(b.motivo,'pt-BR'));
 return {total:registros.length,aceitas,recusadas:registros.length-aceitas,contratosConfirmados:registros.filter(a=>a.aceito&&a.desfecho==='assinada').length,negociacoesRecusadas:registros.filter(a=>a.aceito&&a.desfecho==='recusada').length,negociacoes:negociacoes.slice().reverse().slice(0,100),taxaInteresse:registros.length?aceitas/registros.length:null,anoAtual:atual.length,registros:registros.slice(0,100),porAno,motivosRecusa};
}
