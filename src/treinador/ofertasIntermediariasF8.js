/* F8 · Propostas da IA na janela intermediária (História V2).
   Quando o calendário para na janela intermediária, alguns clubes fazem
   proposta pelos atletas do elenco. Cada proposta usa a mesma rota da venda
   intermediária (destino, valor, caixa e projeções já validados) e vale
   enquanto a janela estiver aberta: ao retomar o calendário, a que ficou sem
   resposta expira. Sorteios estáveis: reabrir o jogo não sorteia de novo. */
import {consultarVendaIntermediariaHistoria,venderIntermediariaHistoria} from './mercadoTecnico.js';
import {janelaIntermediariaAtivaHistoria} from './janelaRecrutamentoHistoria.js';
import {pedidosSaidaHistoria} from './convivenciaHistoria.js';
import {sorteioTransferencia} from '../simulacao/transferenciasMundo.js';

export const LIMITE_OFERTAS_INTERMEDIARIAS_F8=3;
// Cada consulta valida a rota contra o mundo projetado; limitar mantém a abertura da janela rápida.
const LIMITE_CONSULTAS=6;
const idAtleta=j=>String(j.mundoId??j.id);
const chaveJanela=(t,j)=>`${t.ano}|${j.diaFiscal}`;
const comOfertas=(c,g,ofertas)=>({...c,tecnico:{...c.tecnico,gestao:{...g,ofertas}}});

/** A proposta pertence à janela intermediária aberta agora? */
export function ofertaIntermediariaVigenteF8(t,o){
 const j=janelaIntermediariaAtivaHistoria(t);
 return !!j&&o?.janela==='intermediaria'&&o.diaFiscal===j.diaFiscal&&o.ano===t.ano;
}

/** Gera as propostas da janela intermediária uma única vez por janela.
    Nunca impede a abertura da janela: diante de dado inconsistente, segue sem propostas. */
export function gerarOfertasIntermediariasF8(c){
 try{return gerar(c);}catch{return c;}
}
function gerar(c){
 const t=c?.tecnico,g=t?.gestao,j=janelaIntermediariaAtivaHistoria(t);
 if(!j||!g?.cadastroUnificado||!Array.isArray(g.elenco))return c;
 const chave=chaveJanela(t,j),base=g.ofertas?.ano===g.ano?g.ofertas:{ano:g.ano,itens:[]};
 if(base.intermediaria===chave)return c;
 const listados=new Set((g.listaTransferencia||[]).map(String)),pedidos=new Set(pedidosSaidaHistoria(t).map(p=>String(p.id)));
 const media=g.elenco.reduce((n,x)=>n+(x.qualidade||0),0)/Math.max(1,g.elenco.length);
 const interessados=g.elenco.filter(x=>!x.emprestimo).map(x=>{
  const id=idAtleta(x),listado=listados.has(id),pedido=pedidos.has(id);
  const limite=listado?.85:pedido?.75:.06+Math.max(0,Math.min(.15,((x.qualidade||0)-media)*.02));
  return {x,id,pedido,listado,s:sorteioTransferencia(chave,g.clube,id,'interesse-intermediaria'),limite};
 }).filter(i=>i.s<i.limite).sort((a,b)=>Number(b.pedido)-Number(a.pedido)||Number(b.listado)-Number(a.listado)||a.s-b.s);
 const novas=[];let consultas=0;
 for(const {x,id,pedido} of interessados){
  if(novas.length>=LIMITE_OFERTAS_INTERMEDIARIAS_F8||consultas>=LIMITE_CONSULTAS)break;
  if(base.itens.some(o=>String(o.mundoId)===id&&o.janela==='intermediaria'&&o.ano===t.ano))continue;
  // Cada proposta já criada reserva caixa, folha e vaga do comprador para as seguintes.
  consultas++;
  let q;try{q=consultarVendaIntermediariaHistoria(comOfertas(c,g,{...base,itens:[...base.itens,...novas]}),id);}catch{continue;}
  if(q.status!=='negociavel')continue;
  novas.push({id:`${t.ano}|intermediaria|${id}|${q.destino}`,mundoId:id,nome:x.nome,setor:x.setor,idade:x.idade,qualidade:x.qualidade,
   clube:q.destino,liga:q.liga,tipo:'definitiva',valor:q.valor,valorMercado:x.valor,janela:'intermediaria',ano:t.ano,diaFiscal:q.diaFiscal,
   // A venda intermediária tem preço fechado pela rota; não há contraproposta nesta janela.
   contraproposta:'indisponivel',...(pedido?{motivo:'pedido-saida'}:{}),status:'pendente'});
 }
 return comOfertas(c,g,{...base,intermediaria:chave,itens:[...base.itens,...novas]});
}

/** Aceita ou recusa uma proposta da janela intermediária. */
export function responderOfertaIntermediariaF8(c,idOferta,acao){
 const t=c?.tecnico,g=t?.gestao,o=(g?.ofertas?.itens||[]).find(x=>x.id===idOferta);
 if(!o||o.status!=='pendente'||!ofertaIntermediariaVigenteF8(t,o))throw new Error('Esta oferta não está mais disponível.');
 const marcar=(estado,status,extra={})=>{const gg=estado.tecnico.gestao;return comOfertas(estado,gg,{...gg.ofertas,itens:gg.ofertas.itens.map(x=>x.id===o.id?{...x,status,...extra}:x)});};
 if(acao==='recusar')return marcar(c,'recusada');
 if(acao!=='aceitar')throw new Error('Nesta janela a proposta só pode ser aceita ou recusada.');
 const q=consultarVendaIntermediariaHistoria(c,o.mundoId);
 // Se a situação mudou (caixa, elenco, rota), o clube retira a proposta sem mover nada.
 if(q.status!=='negociavel'||q.destino!==o.clube||q.valor!==o.valor)return {...marcar(c,'retirada',{motivoRetirada:'capacidade-financeira-ou-inscricao'}),respostaOferta:'retirada'};
 return marcar(venderIntermediariaHistoria(c,o.mundoId,{cotacao:q}),'aceita');
}
