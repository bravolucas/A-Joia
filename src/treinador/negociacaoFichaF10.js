import {consultarCompraScoutingHistoria,consultarEmprestimoScoutingHistoria} from './mercadoTecnico.js';
import {janelaRecrutamentoHistoria} from './janelaRecrutamentoHistoria.js';
import {estadoScoutingHistoria,observavelScoutingHistoria,LIMITE_OBSERVACAO_HISTORIA} from './scoutingHistoria.js';
// F10.6 — ações do mercado a partir da ficha de qualquer atleta. A ficha só
// consulta e encaminha: a negociação continua sendo feita na tela canônica
// de scouting, com a mesma cotação, os mesmos limites e a mesma confirmação.
export const EVENTO_NEGOCIAR_F10='ajoia:negociar-jogador';
const VALIDADE_MS=30000;
let pendente=null;
const ativo=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&!!t.clube&&!t.demitido&&!t.desempregado&&!t.aposentado;
export function acoesFichaJogadorF10(c,id){
 const t=c?.tecnico;
 if(!ativo(t)||id==null)return null;
 const p=(c.mundo?.jogadores||[]).find(j=>String(j.id)===String(id));
 if(!p||p.aposentado||p.voce)return null;
 const meu=t.gestao?.clube===t.clube?(t.gestao.elenco||[]).find(j=>String(j.mundoId??j.id)===String(id)):null;
 if(meu)return {id:String(id),proprio:true,acoes:acoesProprioF10(t,meu)};
 if(p.clubeNome===t.clube)return {id:String(id),proprio:true,acoes:[]};
 const compra=consultarCompraScoutingHistoria(c,id),emprestimo=consultarEmprestimoScoutingHistoria(c,id);
 return {id:String(id),proprio:false,acoes:[
  {tipo:'compra',rotulo:p.clubeNome?'Fazer proposta':'Oferecer contrato',disponivel:compra.status==='negociavel',motivo:compra.motivo},
  ...(p.clubeNome?[{tipo:'emprestimo',rotulo:'Pedir empréstimo',disponivel:emprestimo.status==='negociavel',motivo:emprestimo.motivo}]:[])]};
}
// Atleta do próprio elenco: mesmas regras dos botões da aba Elenco.
function acoesProprioF10(t,j){
 if(j.emprestimo)return [];
 const g=t.gestao,janela=t.modalidade==='historia'?janelaRecrutamentoHistoria(t):null;
 const aberta=!!janela?.aberta,intermediaria=!!janela?.janelaIntermediariaHabilitada;
 const listado=(g.listaTransferencia||[]).map(String).includes(String(j.mundoId??j.id));
 const renovado=(g.movimentos||[]).some(m=>m.tipo==='renovacao'&&m.jogador===j.id&&m.ano===g.ano);
 const acoes=[{tipo:'lista',rotulo:listado?'Tirar da venda':'Pôr à venda',disponivel:aberta,motivo:aberta?null:'A janela de transferências está fechada.'}];
 if(Number.isFinite(j.contrato)&&j.contrato<=2)acoes.unshift({tipo:'renovacao',rotulo:'Renovar contrato',disponivel:(aberta||intermediaria)&&!renovado,
  motivo:renovado?'Contrato já renovado nesta temporada.':aberta||intermediaria?null:'Renovações só com a janela aberta.'});
 return acoes;
}
export function solicitarNegociacaoF10(c,id,tipo,{agora=Date.now(),alvo=globalThis}={}){
 const t=c?.tecnico,q=acoesFichaJogadorF10(c,id);
 if(!q||!q.acoes.some(a=>a.tipo===tipo&&a.disponivel))return false;
 pendente={id:String(id),tipo,clube:t.clube,ano:t.ano,em:agora};
 alvo?.dispatchEvent?.(new CustomEvent(EVENTO_NEGOCIAR_F10,{detail:{...pendente}}));
 return true;
}
// Consumido uma única vez pela tela de scouting do mesmo clube e temporada.
export const TIPOS_MERCADO_F10=['compra','emprestimo'],TIPOS_ELENCO_F10=['renovacao','lista'];
export function consumirNegociacaoF10(clube,ano,{agora=Date.now(),tipos=TIPOS_MERCADO_F10}={}){
 // Cada tela consome apenas os pedidos que sabe tratar; os demais ficam para a tela certa.
 if(!pendente||!tipos.includes(pendente.tipo))return null;
 const p=pendente;pendente=null;
 return p.clube===clube&&p.ano===ano&&agora-p.em<=VALIDADE_MS?p:null;
}

// F8.7 — observar pela ficha usa a lista de observação do scouting (gratuita,
// sem crédito). A ficha só encaminha; quem altera o save é a carreira ativa.
export const EVENTO_OBSERVAR_F10='ajoia:observar-jogador';
export function observacaoFichaF10(c,id){
 const s=estadoScoutingHistoria(c);
 if(!s||id==null||!ativo(c.tecnico))return null;
 const observado=s.observados.includes(String(id));
 if(!observado&&!observavelScoutingHistoria(c,id))return null;
 const cheia=!observado&&s.observados.length>=LIMITE_OBSERVACAO_HISTORIA;
 return {observado,disponivel:!cheia,motivo:cheia?`A lista de observação já tem ${LIMITE_OBSERVACAO_HISTORIA} atletas.`:null,total:s.observados.length};
}
export function alternarObservacaoF10(c,id,{alvo=globalThis}={}){
 const q=observacaoFichaF10(c,id);
 if(!q||!q.disponivel)return null;
 const t=c.tecnico,acao={tipo:q.observado?'remover':'observar',id:String(id),clube:t.clube,ano:t.ano};
 alvo?.dispatchEvent?.(new CustomEvent(EVENTO_OBSERVAR_F10,{detail:acao}));
 return acao;
}
