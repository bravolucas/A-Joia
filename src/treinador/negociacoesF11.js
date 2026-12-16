// Desfechos de negociação são separados de candidaturas e do histórico de
// empregos. Não inferir resultados ausentes em saves anteriores.
const historia=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2;
export function registrosNegociacaoF11(t){
 if(!historia(t)||!Array.isArray(t.negociacoesF11))return [];
 const unicos=new Map();
 for(const a of t.negociacoesF11){
  if(!Number.isInteger(a?.ano)||a.ano>t.ano||typeof a.clube!=='string'||!a.clube||!['recusada','assinada'].includes(a.status))continue;
  unicos.set(a.ano+'|'+a.clube,a);
 }
 return [...unicos.values()];
}
export function negociacaoAtualF11(t,clube){
 return registrosNegociacaoF11(t).find(a=>a.ano===t.ano&&a.clube===clube)||null;
}
export function registrarNegociacaoF11(t,proposta,{status,estrategia='direta',salario=null,clausula=false}={}){
 if(!historia(t)||!Number.isInteger(t.ano)||!proposta?.nome||!['recusada','assinada'].includes(status))return {};
 const registro={ano:t.ano,clube:proposta.nome,tipoEquipe:proposta.tipo==='selecao'?'selecao':'clube',status,estrategia,candidatura:(t.candidaturasTecnico||[]).some(a=>a.ano===t.ano&&a.clube===proposta.nome&&a.aceito),salario:status==='assinada'&&Number.isFinite(salario)?salario:null,clausula:status==='assinada'&&clausula===true};
 // Não limitar os registros da janela atual: uma recusa não pode voltar
 // a ser elegível pela mera quantidade de outras candidaturas.
 const anteriores=registrosNegociacaoF11(t).filter(a=>a.ano!==registro.ano||a.clube!==registro.clube);
 return {negociacoesF11:[...anteriores.filter(a=>a.ano!==t.ano).slice(-200),...anteriores.filter(a=>a.ano===t.ano),registro]};
}
