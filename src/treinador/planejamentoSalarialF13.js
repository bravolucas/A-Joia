// Diagnóstico de orçamento, sem alterar teto, folha, contratos ou saves.
import {alertaVencimentosF8} from './alertaVencimentosF8.js';
export function planejamentoSalarialF13(elenco,resumo){
 const cobertura=alertaVencimentosF8(elenco);
 if(!cobertura||!Number.isFinite(resumo?.espacoSalarial))return null;
 const vagasAtuais=Math.max(0,22-cobertura.total),vagasProjetadas=Math.max(0,22-cobertura.garantidos);
 const margem=resumo.espacoSalarial;
 return {vagasAtuais,vagasProjetadas,margem,excesso:Math.max(0,-margem),
  referenciaPorVaga:vagasAtuais?Math.floor(Math.max(0,margem)/vagasAtuais):null,
  bloqueado:margem<=0,atencao:vagasAtuais>0||vagasProjetadas>0};
}
