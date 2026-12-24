// F6.3: promessa de status (papel maior na próxima edição) no Treinador História V2.
// Medida pelo papel efetivamente definido no acordo da edição seguinte; não
// cria acordo, não altera papel nem minutos automaticamente.
export const ORDEM_PAPEIS_F6=Object.freeze({reserva:0,rotacao:1,titular:2});
export const IMPACTO_PROMESSA_STATUS_F6=Object.freeze({cumprida:4,descumprida:-8});
export function criarPromessaStatusF6({papelAtual,papel,ano}={}){
 if(!Object.hasOwn(ORDEM_PAPEIS_F6,papelAtual)||!Object.hasOwn(ORDEM_PAPEIS_F6,papel)||ORDEM_PAPEIS_F6[papel]<=ORDEM_PAPEIS_F6[papelAtual]||!Number.isInteger(ano))return null;
 return {versao:1,anoOrigem:ano,papel};
}
// p: promessa da edição anterior; acordoAtual: acordo da edição avaliada (ou null).
export function avaliarPromessaStatusF6(p,{presente=true,acordoAtual=null,fase=null}={}){
 if(p?.versao!==1||!Object.hasOwn(ORDEM_PAPEIS_F6,p.papel))return null;
 if(!presente)return {status:'encerrada',impacto:0};
 const papel=acordoAtual?.papel;
 if(Object.hasOwn(ORDEM_PAPEIS_F6,papel))return ORDEM_PAPEIS_F6[papel]>=ORDEM_PAPEIS_F6[p.papel]?{status:'cumprida',impacto:IMPACTO_PROMESSA_STATUS_F6.cumprida}:{status:'descumprida',impacto:IMPACTO_PROMESSA_STATUS_F6.descumprida};
 // Sem papel definido até o fim da edição seguinte, a promessa não foi honrada.
 if(['resultado','aposentado'].includes(fase))return {status:'descumprida',impacto:0};
 return {status:'pendente',impacto:0};
}
