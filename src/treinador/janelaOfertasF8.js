/* F8 · Relógio da janela de transferências da pré-temporada (História V2).
   A janela dura 28 dias de calendário próprio, sem partidas. As propostas chegam
   em dias sorteados de forma estável e valem por até 7 dias. "Avançar até o
   próximo evento" pula direto para a próxima chegada, o último dia de uma
   proposta ou o fim da janela. Saves sem relógio (g.ofertas.dia ausente)
   continuam com o comportamento antigo: tudo chega de uma vez. */
import {sorteioTransferencia} from '../simulacao/transferenciasMundo.js';
import {janelaIntermediariaAtivaHistoria,janelaRecrutamentoHistoria,diaFiscalHistoria} from './janelaRecrutamentoHistoria.js';
import {dataOperacaoMercadoHistoria} from './rotasMercadoIntermediarioHistoria.js';

export const DIAS_JANELA_OFERTAS_F8=28;
export const PRAZO_OFERTA_F8=7;
const idAtleta=j=>String(j.mundoId??j.id);

/** O relógio vale para clubes da História V2 na pré-temporada. */
export function relogioOfertasHabilitadoF8(t){
 return t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&t.fase==='pretemporada';
}
/** Relógio da janela atual, ou null em saves antigos e fora da pré-temporada. */
export function relogioOfertasF8(t){
 const g=t?.gestao,o=g?.ofertas;
 if(!relogioOfertasHabilitadoF8(t)||!o||o.ano!==g.ano||!Number.isInteger(o.dia)||!Number.isInteger(o.fim))return null;
 return {dia:o.dia,fim:o.fim};
}
export const novoRelogioOfertasF8=()=>({dia:1,fim:DIAS_JANELA_OFERTAS_F8});

/** Distribui chegada e prazo. Espontâneas: ~1/3 no primeiro dia, o resto ao longo da janela.
    Atleta recém-listado: as propostas chegam nos próximos 1 a 3 dias. */
export function agendarOfertasF8(ofertas,{dia,fim},{apenas=null}={}){
 return ofertas.map(o=>{
  const s=sorteioTransferencia(o.id,'chegada-janela');
  const chegada=apenas!==null?Math.min(fim,dia+1+Math.floor(s*3))
   :Math.max(dia,s<.35?1:2+Math.floor(sorteioTransferencia(o.id,'dia-janela')*Math.max(1,fim-4)));
  const prazo=Math.min(fim,chegada+PRAZO_OFERTA_F8-1);
  return {...o,chegada,prazo,status:chegada<=dia?'pendente':'agendada'};
 });
}

/** Leva as ofertas ao dia informado: chegadas viram pendentes, prazos vencidos expiram. */
export function aplicarDiaOfertasF8(g,dia){
 const o=g.ofertas,ids=new Set((g.elenco||[]).map(idAtleta));
 const itens=o.itens.map(x=>{
  if(x.status==='agendada'&&x.chegada<=dia)x={...x,status:ids.has(String(x.mundoId))?'pendente':'encerrada'};
  if(x.status==='pendente'&&Number.isInteger(x.prazo)&&x.prazo<dia)return {...x,status:'expirada',expiradaDia:x.prazo+1};
  return x;
 });
 return {...g,ofertas:{...o,dia,itens}};
}

/** Próximo acontecimento da janela depois do dia atual. */
export function proximoEventoJanelaF8(g){
 const o=g?.ofertas;if(!o||!Number.isInteger(o.dia))return null;
 const ids=new Set((g.elenco||[]).map(idAtleta)),dia=o.dia;
 const candidatos=[];
 for(const x of o.itens){
  if(x.status==='agendada'&&x.chegada>dia&&ids.has(String(x.mundoId)))candidatos.push({dia:x.chegada,tipo:'chegada',oferta:x});
  // Para no último dia de resposta de cada proposta, para não perdê-la por engano.
  if(x.status==='pendente'&&Number.isInteger(x.prazo)&&x.prazo>dia)candidatos.push({dia:x.prazo,tipo:'prazo',oferta:x});
 }
 if(o.fim>dia)candidatos.push({dia:o.fim,tipo:'fim'});
 const ordem={prazo:0,chegada:1,fim:2};
 candidatos.sort((a,b)=>a.dia-b.dia||ordem[a.tipo]-ordem[b.tipo]);
 if(!candidatos.length)return null;
 const primeiro=candidatos[0];
 return {dia:primeiro.dia,tipo:primeiro.tipo,quantidade:candidatos.filter(x=>x.dia===primeiro.dia&&x.tipo===primeiro.tipo).length,oferta:primeiro.oferta||null};
}

/** Avança a gestão até o próximo evento. Sem evento, devolve a mesma gestão. */
export function avancarGestaoJanelaF8(g){
 const prox=proximoEventoJanelaF8(g);
 return prox?{gestao:aplicarDiaOfertasF8(g,prox.dia),evento:prox}:{gestao:g,evento:null};
}

/* Janela intermediária: dias fiscais 168 a 195. Cada proposta vale 7 dias a partir da
   chegada; só pode ser respondida com o calendário parado na janela. */
export const ULTIMO_DIA_INTERMEDIARIA_F8=195;
const prazoIntermediaria=x=>Number.isInteger(x.prazo)?x.prazo:x.diaFiscal;
/** Dia fiscal corrente da edição: a parada aberta ou o último jogo disputado. */
export function diaFiscalAtualF8(t){
 const j=t?.janelaIntermediariaHistoria,daJanela=j?.ano===t?.ano&&j?.clube===t?.clube&&Number.isInteger(j.diaFiscal)?j.diaFiscal:-1;
 const data=dataOperacaoMercadoHistoria(t),jogado=Number.isFinite(data)?diaFiscalHistoria(t.liga,data):-1;
 return Math.max(daJanela,jogado??-1);
}
export function vigenteIntermediariaF8(t,x){
 const j=janelaIntermediariaAtivaHistoria(t);
 return !!j&&x?.janela==='intermediaria'&&x.ano===t.ano&&j.diaFiscal<=prazoIntermediaria(x);
}
const vigenteIntermediaria=vigenteIntermediariaF8;
/** Intermediária pendente cujo prazo já passou (ou cuja edição acabou). */
const vencidaIntermediaria=(t,x)=>x.status==='expirada'||x.status==='pendente'&&(x.ano!==t.ano||t.fase!=='calendario'||diaFiscalAtualF8(t)>prazoIntermediaria(x));
/** Próximo dia em que a janela intermediária volta a parar o calendário:
    chegada de proposta agendada ou último dia de uma proposta pendente. */
export function proximoDiaEventoIntermediarioF8(t){
 const g=t?.gestao,o=g?.ofertas,j=t?.janelaIntermediariaHistoria;
 if(!o||o.ano!==g.ano||!j||j.ano!==t.ano||j.clube!==t.clube||!Number.isInteger(j.diaFiscal))return null;
 const ids=new Set((g.elenco||[]).map(idAtleta)),dias=[];
 for(const a of o.agendaIntermediaria||[])if(a.status==='agendada'&&ids.has(String(a.mundoId)))dias.push(a.chegada);
 for(const x of o.itens||[])if(x.janela==='intermediaria'&&x.status==='pendente'&&x.ano===t.ano&&ids.has(String(x.mundoId)))dias.push(prazoIntermediaria(x));
 const futuros=dias.filter(d=>Number.isInteger(d)&&d>j.diaFiscal&&d<=ULTIMO_DIA_INTERMEDIARIA_F8);
 return futuros.length?Math.min(...futuros):null;
}
/** Propostas que ainda podem ser respondidas agora: as da pré-temporada com a janela
    aberta, ou as da janela intermediária aberta. Fora disso, nenhuma. */
export function ofertasRespondiveisF8(t){
 const g=t?.gestao,o=g?.ofertas;
 if(!o||o.ano!==g.ano||!Array.isArray(o.itens))return [];
 const ids=new Set((g.elenco||[]).map(idAtleta)),pendentes=o.itens.filter(x=>x.status==='pendente'&&ids.has(String(x.mundoId)));
 if(janelaIntermediariaAtivaHistoria(t))return pendentes.filter(x=>vigenteIntermediaria(t,x));
 return janelaRecrutamentoHistoria(t)?.aberta?pendentes.filter(x=>x.janela!=='intermediaria'):[];
}
/** Propostas que vencem ou se perdem sem resposta. As de pedido de saída frustram o atleta. */
export function ofertasExpiradasF8(t){
 const g=t?.gestao,o=g?.ofertas;
 if(!o||o.ano!==g.ano||!Array.isArray(o.itens))return [];
 const relogio=Number.isInteger(o.dia),janelaFechada=t.fase!=='pretemporada';
 return o.itens.filter(x=>x.janela==='intermediaria'
  ?vencidaIntermediaria(t,x)
  :relogio&&(x.status==='expirada'||janelaFechada&&x.status==='pendente'));
}
/** Atletas que pediram para sair e viram a proposta vencer sem resposta. */
export function frustradosJanelaF8(t){
 return new Set(ofertasExpiradasF8(t).filter(x=>x.motivo==='pedido-saida').map(x=>String(x.mundoId)));
}
export const IMPACTO_FRUSTRACAO_F8=-6;

/** Texto curto do prazo de uma oferta pendente. */
export function rotuloPrazoOfertaF8(o,dia){
 if(!Number.isInteger(o?.prazo)||!Number.isInteger(dia))return null;
 const resta=o.prazo-dia;
 return resta<=0?'vence hoje':resta===1?'vence amanhã':`responda até o dia ${o.prazo}`;
}
/** Prazo relativo (janela intermediária, cujo dia fiscal não é mostrado ao jogador). */
export function rotuloPrazoRelativoF8(o,dia){
 if(!Number.isInteger(o?.prazo)||!Number.isInteger(dia))return null;
 const resta=o.prazo-dia;
 return resta<=0?'vence hoje':resta===1?'vence amanhã':`vence em ${resta} dias`;
}
/** Intermediárias pendentes que ainda não venceram (entre paradas da janela). */
export function intermediariasAguardandoF8(t){
 const g=t?.gestao,o=g?.ofertas;
 if(!o||o.ano!==g.ano||!Array.isArray(o.itens))return [];
 const ids=new Set((g.elenco||[]).map(idAtleta));
 return o.itens.filter(x=>x.janela==='intermediaria'&&x.status==='pendente'&&ids.has(String(x.mundoId))&&!vencidaIntermediaria(t,x));
}
/** Resumo do próximo evento para a interface. */
export function rotuloEventoJanelaF8(ev){
 if(!ev)return 'Último dia da janela';
 if(ev.tipo==='fim')return `Fim da janela · dia ${ev.dia}`;
 if(ev.tipo==='prazo')return ev.quantidade>1?`${ev.quantidade} propostas no último dia · dia ${ev.dia}`:`Último dia da proposta por ${ev.oferta.nome} · dia ${ev.dia}`;
 return ev.quantidade>1?`${ev.quantidade} propostas previstas · dia ${ev.dia}`:`Nova proposta prevista · dia ${ev.dia}`;
}
