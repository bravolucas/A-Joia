/* F8 · Propostas da IA na janela intermediária (História V2).
   A janela vai do dia fiscal 168 ao 195. Na primeira parada o jogo sorteia, de forma
   estável, quais atletas despertam interesse e em que dia chega cada proposta; parte
   chega na abertura, o resto ao longo da janela. Com o calendário retomado, os jogos
   seguem e o calendário volta a parar no dia de uma chegada ou no último dia de uma
   proposta pendente. Cada proposta é formada no dia em que chega, pela rota já validada
   da venda intermediária (destino, valor, caixa, vaga e projeções daquele dia), e vale
   por 7 dias. Só pode ser respondida com o calendário parado na janela. */
import {consultarVendaIntermediariaHistoria,venderIntermediariaHistoria} from './mercadoTecnico.js';
import {janelaIntermediariaAtivaHistoria,diaFiscalHistoria,marcoCopaPendenteHistoria} from './janelaRecrutamentoHistoria.js';
import {pedidosSaidaHistoria} from './convivenciaHistoria.js';
import {sorteioTransferencia} from '../simulacao/transferenciasMundo.js';
import {regiaoDaLiga} from '../competicoes/regrasCopasRapidas.js';
import {vigenteIntermediariaF8,proximoDiaEventoIntermediarioF8,ofertasRespondiveisF8,PRAZO_OFERTA_F8,ULTIMO_DIA_INTERMEDIARIA_F8} from './janelaOfertasF8.js';

export const LIMITE_OFERTAS_INTERMEDIARIAS_F8=3;
// Interessados sorteados por janela (alguns podem ficar sem comprador viável no dia).
const LIMITE_INTERESSES=4;
// Cada consulta valida a rota contra o mundo projetado; limitar mantém cada parada rápida.
const LIMITE_CONSULTAS=6;
const idAtleta=j=>String(j.mundoId??j.id);
const comOfertas=(c,g,ofertas)=>({...c,tecnico:{...c.tecnico,gestao:{...g,ofertas}}});

/** A proposta pode ser respondida na parada aberta agora? */
export function ofertaIntermediariaVigenteF8(t,o){return vigenteIntermediariaF8(t,o);}

/** Ao abrir uma parada da janela: sorteia a agenda (uma vez por edição), forma as
    propostas que chegam até hoje e expira as vencidas. Nunca impede a parada. */
export function gerarOfertasIntermediariasF8(c){
 try{return gerar(c);}catch{return c;}
}
function gerar(c){
 const t=c?.tecnico,g=t?.gestao,j=janelaIntermediariaAtivaHistoria(t);
 if(!j||!g?.cadastroUnificado||!Array.isArray(g.elenco))return c;
 const dia=j.diaFiscal,chave=`${t.ano}|${t.clube}`;
 let base=g.ofertas?.ano===g.ano?g.ofertas:{ano:g.ano,itens:[]};
 if(base.intermediaria!==chave)base={...base,intermediaria:chave,agendaIntermediaria:sortearAgenda(t,g,dia)};
 // Propostas vencidas deixam de valer antes de qualquer nova chegada.
 let itens=base.itens.map(x=>x.janela==='intermediaria'&&x.status==='pendente'&&x.ano===t.ano&&Number.isInteger(x.prazo)&&x.prazo<dia?{...x,status:'expirada',expiradaDia:x.prazo+1}:x);
 const ids=new Set(g.elenco.map(idAtleta));
 const agenda=[];let consultas=0,formadas=itens.filter(x=>x.janela==='intermediaria'&&x.ano===t.ano).length;
 for(const a of base.agendaIntermediaria||[]){
  if(a.status!=='agendada'||a.chegada>dia){agenda.push(a);continue;}
  if(!ids.has(String(a.mundoId))||formadas>=LIMITE_OFERTAS_INTERMEDIARIAS_F8||consultas>=LIMITE_CONSULTAS){agenda.push({...a,status:'sem-comprador'});continue;}
  consultas++;
  let q;
  // Cada proposta já criada reserva caixa, folha e vaga do comprador para as seguintes.
  try{q=consultarVendaIntermediariaHistoria(comOfertas(c,g,{...base,itens}),a.mundoId);}catch{q=null;}
  if(q?.status!=='negociavel'){agenda.push({...a,status:'sem-comprador'});continue;}
  const x=g.elenco.find(e=>idAtleta(e)===String(a.mundoId));
  itens=[...itens,{id:`${t.ano}|intermediaria|${a.mundoId}|${q.destino}`,mundoId:String(a.mundoId),nome:x.nome,setor:x.setor,idade:x.idade,qualidade:x.qualidade,
   clube:q.destino,liga:q.liga,tipo:'definitiva',valor:q.valor,valorMercado:x.valor,janela:'intermediaria',ano:t.ano,diaFiscal:q.diaFiscal,
   chegada:dia,prazo:Math.min(ULTIMO_DIA_INTERMEDIARIA_F8,dia+PRAZO_OFERTA_F8-1),
   // A venda intermediária tem preço fechado pela rota; não há contraproposta nesta janela.
   contraproposta:'indisponivel',...(a.pedido?{motivo:'pedido-saida'}:{}),status:'pendente'}];
  formadas++;agenda.push({...a,status:'feita'});
 }
 return comOfertas(c,g,{...base,agendaIntermediaria:agenda,itens});
}
function sortearAgenda(t,g,dia){
 const chave=`${t.ano}|${t.clube}`;
 const listados=new Set((g.listaTransferencia||[]).map(String)),pedidos=new Set(pedidosSaidaHistoria(t).map(p=>String(p.id)));
 const media=g.elenco.reduce((n,x)=>n+(x.qualidade||0),0)/Math.max(1,g.elenco.length);
 return g.elenco.filter(x=>!x.emprestimo).map(x=>{
  const id=idAtleta(x),listado=listados.has(id),pedido=pedidos.has(id);
  const limite=listado?.85:pedido?.75:.06+Math.max(0,Math.min(.15,((x.qualidade||0)-media)*.02));
  return {id,pedido,listado,s:sorteioTransferencia(chave,id,'interesse-intermediaria'),limite};
 }).filter(i=>i.s<i.limite).sort((a,b)=>Number(b.pedido)-Number(a.pedido)||Number(b.listado)-Number(a.listado)||a.s-b.s)
  .slice(0,LIMITE_INTERESSES).map(i=>{
   const s=sorteioTransferencia(chave,i.id,'chegada-intermediaria'),resto=ULTIMO_DIA_INTERMEDIARIA_F8-dia;
   const chegada=s<.35||resto<1?dia:dia+1+Math.floor(sorteioTransferencia(chave,i.id,'dia-intermediaria')*resto);
   return {mundoId:i.id,chegada:Math.min(ULTIMO_DIA_INTERMEDIARIA_F8,chegada),status:'agendada',...(i.pedido?{pedido:true}:{})};
  });
}

/** Nova parada da janela para um evento (chegada ou último dia de proposta) que
    acontece antes do próximo compromisso. Só depois da primeira parada da edição. */
export function pausaEventoOfertasF8(t,prox){
 const anterior=t?.janelaIntermediariaHistoria;
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.fase!=='calendario'||!t.temporadaPausada?.mundo?.mercadoCanonicoHistoria)return null;
 if(!anterior||anterior.clube!==t.clube||anterior.ano!==t.ano||anterior.status==='aberta'||!Number.isFinite(prox?.data))return null;
 if(t.partidaManualHistoria||t.resultadoLigaPendente||t.temporadaPausada.playoffSerieBPendente)return null;
 if(marcoCopaPendenteHistoria(t)||t.copasEmJogo?.campeonatos?.some(cp=>cp.fase!=='fim'&&cp.etapa!=='fim'&&(cp.resultado||cp.pernaIda)))return null;
 const evento=proximoDiaEventoIntermediarioF8(t);if(evento===null)return null;
 const inicio=regiaoDaLiga(t.liga)==='europa'?-5:1,dataEvento=inicio+evento/28;
 const ultima=Math.max(-Infinity,...(t.calendarioRecentes||[]).filter(x=>x.ano===t.ano&&Number.isFinite(x.data)).map(x=>x.data),...(t.temporadaPausada.datas||[]).slice(0,t.temporadaPausada.indice).filter(Number.isFinite));
 if(dataEvento>prox.data)return null;
 const data=Math.max(dataEvento,ultima),diaFiscal=diaFiscalHistoria(t.liga,data);
 if(!Number.isInteger(diaFiscal)||diaFiscal<=anterior.diaFiscal||diaFiscal>ULTIMO_DIA_INTERMEDIARIA_F8)return null;
 return {versao:1,clube:t.clube,ano:t.ano,status:'aberta',data,diaFiscal,evento:true};
}
/** A parada aberta trouxe algo a decidir hoje (proposta chegando ou vencendo)? */
export function paradaTemNovidadeF8(t){
 const j=janelaIntermediariaAtivaHistoria(t);if(!j)return false;
 return ofertasRespondiveisF8(t).some(o=>o.janela==='intermediaria'&&(o.chegada===j.diaFiscal||o.prazo===j.diaFiscal));
}

/** Aceita ou recusa uma proposta da janela intermediária. */
export function responderOfertaIntermediariaF8(c,idOferta,acao){
 const t=c?.tecnico,g=t?.gestao,o=(g?.ofertas?.itens||[]).find(x=>x.id===idOferta);
 if(!o||o.status!=='pendente'||!ofertaIntermediariaVigenteF8(t,o))throw new Error('Esta oferta não está mais disponível.');
 const marcar=(estado,status,extra={})=>{const gg=estado.tecnico.gestao;return comOfertas(estado,gg,{...gg.ofertas,itens:gg.ofertas.itens.map(x=>x.id===o.id?{...x,status,...extra}:x)});};
 if(acao==='recusar')return marcar(c,'recusada');
 if(acao!=='aceitar')throw new Error('Nesta janela a proposta só pode ser aceita ou recusada.');
 // O mesmo comprador, validado de novo no dia de hoje (caixa, vaga, elenco e projeções).
 const q=consultarVendaIntermediariaHistoria(c,o.mundoId,{destino:o.clube});
 if(q.status!=='negociavel'||q.destino!==o.clube||q.valor!==o.valor)return {...marcar(c,'retirada',{motivoRetirada:'capacidade-financeira-ou-inscricao'}),respostaOferta:'retirada'};
 return marcar(venderIntermediariaHistoria(c,o.mundoId,{cotacao:q}),'aceita');
}
