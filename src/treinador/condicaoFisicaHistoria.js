// Modelo de design v1: datas do calendário em meses decimais (28 dias por unidade).
// Sem data comprovável não estima fadiga. Nenhum atributo permanente é alterado.
export const PARAMETROS_FADIGA_HISTORIA=Object.freeze({diasRecuperacao:7,carga90:28,penalidadeMax:10});
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export function cargaDaPartidaHistoria(jogo,clube){
 if(!jogo?.partidaId||jogo.escalacao?.clube!==clube)return [];
 if(Array.isArray(jogo.cargaFisicaHistoria)){
  const cargas=new Map();
  for(const item of jogo.cargaFisicaHistoria){
   if(!Array.isArray(item)||item[0]==null||!Number.isFinite(item[1])||item[1]<=0)continue;
   const k=String(item[0]);cargas.set(k,Math.max(cargas.get(k)||0,clamp(item[1],0,120)));
  }
  return [...cargas];
 }
 const participantes=jogo.dinamicaHistoria?.participantes??jogo.participantesHistoria??[];
 const porId=new Map();
 for(const p of Array.isArray(participantes)?participantes:[]){
  if(p?.id==null||!Number.isFinite(p.inicio)||!Number.isFinite(p.fim))continue;
  const id=String(p.id),minutos=clamp(p.fim-p.inicio+1,0,120);
  porId.set(id,clamp((porId.get(id)||0)+minutos,0,120));
 }
 return [...porId].filter(([,minutos])=>minutos>0);
}
export function fadigaEntrePartidasHistoria(registros,clube,ano,data){
 const saldo=new Map(),vistos=new Set(),p=PARAMETROS_FADIGA_HISTORIA;
 if(!Number.isFinite(data))return saldo;
 for(const j of Array.isArray(registros)?registros:[]){
  if(!j?.partidaId||vistos.has(j.partidaId)||j.ano!==ano||!Number.isFinite(j.data)||j.data>data||j.escalacao?.clube!==clube)continue;
  vistos.add(j.partidaId);
  const dias=(data-j.data)*28,restante=clamp(1-dias/p.diasRecuperacao,0,1);
  if(!restante)continue;
  for(const [id,minutos] of cargaDaPartidaHistoria(j,clube)){
   if(!Number.isFinite(minutos)||minutos<=0)continue;
   saldo.set(String(id),clamp((saldo.get(String(id))||0)+clamp(minutos,0,120)/90*p.carga90*restante,0,100));
  }
 }
 return saldo;
}
export function condicaoAtletaHistoria(jogador,fadiga){
 const base=Number.isFinite(jogador.ovr)?jogador.ovr:Number.isFinite(jogador.qualidade)?jogador.qualidade:null;
 const desgaste=clamp(fadiga||0,0,100);
 return {...jogador,condicaoHistoria:Math.round(100-desgaste),
  ...(base!==null?{ovrEfetivoHistoria:Math.max(1,base-desgaste/100*PARAMETROS_FADIGA_HISTORIA.penalidadeMax)}:{})};
}
export function overEmCampoHistoria(j,alternativa=50){
 return Number.isFinite(j?.ovrEfetivoHistoria)?j.ovrEfetivoHistoria:Number.isFinite(j?.ovr)?j.ovr:alternativa;
}
// Desgaste adicional em blocos de 15 minutos; a condição inicial já integra
// o perfil pré-jogo. Não se desconta a condição inicial uma segunda vez.
export function desgasteAdicionalHistoria(j,minuto,inicio=j?.inicio??1){
 if(!Number.isFinite(j?.condicaoHistoria)||!Number.isFinite(minuto)||!Number.isFinite(inicio))return 0;
 const minutos=Math.max(0,Math.floor((minuto-inicio)/15)*15);
 const carga=minutos/90*PARAMETROS_FADIGA_HISTORIA.carga90*((j.vaga==='GOL'||j.posicao==='GOL') ? .35 : 1);
 return Math.min(clamp(j.condicaoHistoria,0,100),carga);
}
export function condicaoDurantePartidaHistoria(j,minuto){
 return Number.isFinite(j?.condicaoHistoria)?Math.round(Math.max(0,j.condicaoHistoria-desgasteAdicionalHistoria(j,minuto))):null;
}
export function disponibilidadeFisicaHistoria(t,contexto={}){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2)return new Map();
 return fadigaEntrePartidasHistoria(contexto.recentes??t.calendarioRecentes,t.clube,t.ano,contexto.data);
}
