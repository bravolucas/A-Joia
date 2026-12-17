// Diagnóstico de orçamento, sem alterar teto, folha, contratos ou saves.
import {TOTAL_MINIMO_ELENCO,diagnosticarElenco,normalizarPosicao} from '../simulacao/profundidadeElenco.js';
import {alertaVencimentosF8} from './alertaVencimentosF8.js';
export function planejamentoSalarialF13(elenco,resumo){
 const cobertura=alertaVencimentosF8(elenco);
 if(!cobertura||!Number.isFinite(resumo?.espacoSalarial))return null;
 const vagasAtuais=Math.max(0,TOTAL_MINIMO_ELENCO-cobertura.total),vagasProjetadas=Math.max(0,TOTAL_MINIMO_ELENCO-cobertura.garantidos);
 const vistos=new Set(),ativos=elenco.filter(p=>{const id=p?.mundoId??p?.id;if(id==null||p.aposentado||vistos.has(String(id)))return false;vistos.add(String(id));return true;});
 const atual=diagnosticarElenco(ativos,{contarSecundarias:true});
 const futuro=diagnosticarElenco(ativos.filter(p=>!p.emprestimo&&Number.isInteger(p.contrato)&&p.contrato>1),{contarSecundarias:true});
 const posicoesConhecidas=ativos.every(p=>!!normalizarPosicao(p.posicao));
 const carenciasAtuais=posicoesConhecidas?atual.totalFaltante:null,carenciasProjetadas=posicoesConhecidas?futuro.totalFaltante:null;
 const margem=resumo.espacoSalarial;
 return {vagasAtuais,vagasProjetadas,margem,excesso:Math.max(0,-margem),
  referenciaPorVaga:vagasAtuais?Math.floor(Math.max(0,margem)/vagasAtuais):null,
  carenciasAtuais,carenciasProjetadas,faltantesProjetados:posicoesConhecidas?futuro.faltantes:null,
  bloqueado:margem<=0,atencao:vagasAtuais>0||vagasProjetadas>0||(carenciasProjetadas??0)>0};
}
