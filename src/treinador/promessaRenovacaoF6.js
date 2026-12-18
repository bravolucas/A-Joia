// F6.3: promessa de renovação até o fim da edição (Treinador História V2).
// Status derivado dos movimentos de renovação já registrados na gestão: sem
// simulação extra e sem renovar nada automaticamente.
export const IMPACTO_PROMESSA_RENOVACAO_F6=Object.freeze({cumprida:4,descumprida:-8});
const ENCERRADAS=new Set(['resultado','aposentado']);
export function criarPromessaRenovacaoF6({contrato,ano}={}){
 if(!Number.isInteger(contrato)||contrato<1||contrato>2||!Number.isInteger(ano))return null;
 return {versao:1,ano,contratoInicial:contrato};
}
// atleta: entrada atual do elenco (null se saiu do clube); movimentos: gestao.movimentos.
export function avaliarPromessaRenovacaoF6(p,{atleta=null,movimentos=[],fase=null,ano=null}={}){
 if(p?.versao!==1||!Number.isInteger(p.ano))return null;
 const renovou=!!atleta&&Array.isArray(movimentos)&&movimentos.some(m=>m?.tipo==='renovacao'&&m.ano===p.ano&&String(m.jogador)===String(atleta.id));
 if(renovou)return {status:'cumprida',impacto:IMPACTO_PROMESSA_RENOVACAO_F6.cumprida};
 // Saída do clube por outra via encerra o compromisso sem punir nenhum lado.
 if(!atleta)return {status:'encerrada',impacto:0};
 if((ano===p.ano&&ENCERRADAS.has(fase))||(Number.isInteger(ano)&&ano>p.ano))return {status:'descumprida',impacto:IMPACTO_PROMESSA_RENOVACAO_F6.descumprida};
 return {status:'em-andamento',impacto:0};
}
