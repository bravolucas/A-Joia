// Relatório descritivo: candidatura aceita é interesse, não contrato assinado.
// Compatível com a liberação de candidaturas de #263; não altera elegibilidade.
export function relatorioCandidaturasF11(t){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2)return null;
 const unicas=new Map();
 for(const a of t.candidaturasTecnico||[]){
  if(!Number.isInteger(a?.ano)||typeof a.clube!=='string'||!a.clube||typeof a.aceito!=='boolean')continue;
  const k=a.ano+'|'+a.clube;if(!unicas.has(k))unicas.set(k,{ano:a.ano,clube:a.clube,aceito:a.aceito,motivo:typeof a.motivo==='string'?a.motivo:null});
 }
 const registros=[...unicas.values()].sort((a,b)=>b.ano-a.ano||a.clube.localeCompare(b.clube,'pt-BR'));
 const aceitas=registros.filter(a=>a.aceito).length,atual=registros.filter(a=>a.ano===t.ano);
 return {total:registros.length,aceitas,recusadas:registros.length-aceitas,taxaInteresse:registros.length?aceitas/registros.length:null,anoAtual:atual.length,registros:registros.slice(0,100)};
}
