import {consultarCompraScoutingHistoria,consultarEmprestimoScoutingHistoria} from './mercadoTecnico.js';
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
 if(p.clubeNome===t.clube||(t.gestao?.elenco||[]).some(j=>String(j.mundoId??j.id)===String(id)))return {id:String(id),proprio:true,acoes:[]};
 const compra=consultarCompraScoutingHistoria(c,id),emprestimo=consultarEmprestimoScoutingHistoria(c,id);
 return {id:String(id),proprio:false,acoes:[
  {tipo:'compra',rotulo:p.clubeNome?'Fazer proposta':'Oferecer contrato',disponivel:compra.status==='negociavel',motivo:compra.motivo},
  ...(p.clubeNome?[{tipo:'emprestimo',rotulo:'Pedir empréstimo',disponivel:emprestimo.status==='negociavel',motivo:emprestimo.motivo}]:[])]};
}
export function solicitarNegociacaoF10(c,id,tipo,{agora=Date.now(),alvo=globalThis}={}){
 const t=c?.tecnico,q=acoesFichaJogadorF10(c,id);
 if(!q||!q.acoes.some(a=>a.tipo===tipo&&a.disponivel))return false;
 pendente={id:String(id),tipo,clube:t.clube,ano:t.ano,em:agora};
 alvo?.dispatchEvent?.(new CustomEvent(EVENTO_NEGOCIAR_F10,{detail:{...pendente}}));
 return true;
}
// Consumido uma única vez pela tela de scouting do mesmo clube e temporada.
export function consumirNegociacaoF10(clube,ano,{agora=Date.now()}={}){
 const p=pendente;pendente=null;
 return p&&p.clube===clube&&p.ano===ano&&agora-p.em<=VALIDADE_MS?p:null;
}
