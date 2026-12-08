// Codec de arquivo finalizado: elimina apenas cópias comprovadamente idênticas.
// Sessões em andamento, fichas de atletas e dados esportivos não são alterados.
const campos=['partidaId','cronologia','escalacao','finalizacoes','participantesHistoria','substituicoes','prorrogacao','dinamicaHistoria','seriePenaltisHistoria'];
export function compactarRegistroHistoria(j){
 if(!j?.partidaId||!Array.isArray(j.finalizacoes))return null;
 const r=Object.fromEntries(campos.filter(k=>j[k]!==undefined).map(k=>[k,j[k]]));
 const d=r.dinamicaHistoria;
 if(d&&r.escalacao&&d.escalacao&&JSON.stringify(d.escalacao)===JSON.stringify(r.escalacao)){
  const {escalacao,...resto}=d;
  return {...r,dinamicaHistoria:resto,codecHistoria:1};
 }
 return r;
}
export function expandirRegistroHistoria(r){
 if(!r||r.codecHistoria!==1)return r;
 const {codecHistoria,...resto}=r;
 return {...resto,dinamicaHistoria:{...resto.dinamicaHistoria,escalacao:resto.escalacao}};
}
