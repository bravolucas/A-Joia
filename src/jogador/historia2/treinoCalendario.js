// H7: microciclo simulado entre compromissos de clube, opt-in engine.
// O plano é escolhido antes de consumir a próxima rodada e nunca reescreve o passado.
import {microcicloEntrePartidasF5} from '../../treinador/treinoSemanalF5.js';
import {disponibilidadeH7} from './saudeLiga.js';
const planos=['recuperacao','equilibrado','intenso'];
const arr=x=>Array.isArray(x)?x:[];
const dia=d=>Number.isFinite(d)?Math.floor(d*30+1e-7):null;
const chave=(c,r)=>JSON.stringify([c.ano,c.clube,c.ligaPropria.liga,r.rodada]);
function valido(c,r){
 const e=c?.escalacaoH,h=c?.livroH6,l=c?.ligaPropria;
 return e?.versao===1&&h?.versao===1&&!h.conflito&&e.atletaId===h.atletaId&&e.ano===c.ano&&h.ano===c.ano&&e.clube===c.clube&&h.clube===c.clube&&r&&Number.isFinite(r.data)&&l?.rodadas?.[l.indice]?.rodada===r.rodada&&l.rodadas[l.indice].data===r.data;
}
export function escolherTreinoH7(card,rodada,plano){
 if(!valido(card,rodada)||!planos.includes(plano))return card;
 const saude=disponibilidadeH7(card,rodada.data);if(saude&&saude.situacao!=='apto'&&plano!=='recuperacao')return card;
 const id=chave(card,rodada),t=card.treinoH7;
 if(t!==undefined&&(t?.versao!==1||!Array.isArray(t.realizados)))return card;
 if(arr(t?.realizados).some(x=>x.id===id))return card;
 if(t?.pendente?.id===id&&t.pendente.plano===plano)return card;
 return {...card,treinoH7:{versao:1,realizados:arr(t?.realizados),pendente:{id,plano}}};
}
export function preverMicrocicloH7(card,rodada){
 if(!valido(card,rodada))return null;
 const id=chave(card,rodada),t=card.treinoH7;
 if(t!==undefined&&(t?.versao!==1||!Array.isArray(t.realizados)))return null;
 const existente=arr(t?.realizados).find(x=>x.id===id);if(existente)return existente;
 const saude=disponibilidadeH7(card,rodada.data);
 const plano=saude&&saude.situacao!=='apto'?'recuperacao':t?.pendente?.id===id&&planos.includes(t.pendente.plano)?t.pendente.plano:'equilibrado';
 const data=rodada.data,alvo=dia(data),h=card.livroH6;
 // Só usa compromissos de clube concluídos. Não inventa data da seleção.
 const anteriores=arr(h.partidas).filter(p=>Number.isFinite(p?.data)&&p.data<=data);
 const ultima=anteriores.reduce((m,p)=>m===null? p.data:Math.max(m,p.data),null);
 const bloqueados=arr(t?.realizados).flatMap(x=>arr(x.sessoes).map(s=>s.dia));
 const anterior=ultima===null?null:dia(ultima);
 const lacunas=arr(h.partidas).some(p=>!Number.isFinite(p?.data))||arr(card.livroSelecaoH12?.partidas).length>0;
 const base={id,rodada:rodada.rodada,data,plano,escopo:'microciclo simulado entre jogos de clube registrados',coberturaParcial:true,lacunas};
 // Não treinar antes da primeira partida ou em dia de jogo; dias já consumidos não se repetem.
 const m=anterior===null?null:microcicloEntrePartidasF5({anterior,dia:alvo,plano});
 if(!m||saude&&saude.situacao!=='apto'||m.sessoes.some(s=>bloqueados.includes(s.dia)||['afastado','retorno'].includes(disponibilidadeH7(card,s.dia/30)?.situacao)))return {...base,sessoes:[],carga:0,bonus:0,exposicaoRisco:0,score:null};
 const score=plano==='recuperacao'?.35:plano==='equilibrado'?.6:.8;
 return {...base,...m,score};
}
export function concluirMicrocicloH7(cardAntes,cardDepois,rodada){
 if(cardDepois===cardAntes||!valido(cardAntes,rodada)||cardDepois?.ligaPropria?.indice!==cardAntes.ligaPropria.indice+1)return cardDepois;
 const m=preverMicrocicloH7(cardAntes,rodada);if(!m)return cardDepois;
 const t=cardAntes.treinoH7;
 if(arr(t?.realizados).some(x=>x.id===m.id))return cardDepois;
 return {...cardDepois,treinoH7:{versao:1,realizados:[...arr(t?.realizados),m],pendente:null}};
}
export function treinoMensalH7(card,desde,ate,rodadas){
 const t=card?.treinoH7;
 if(t?.versao!==1||!Array.isArray(t.realizados)||!Array.isArray(rodadas)||rodadas.length<2)return null;
 const ps=t.realizados.filter(x=>x.data>=desde&&x.data<ate&&rodadas.some(r=>r.rodada===x.rodada&&r.data===x.data));
 const conhecidas=ps.filter(x=>Number.isFinite(x.score)&&x.score>=0&&x.score<=1&&arr(x.sessoes).length>0);
 if(new Set(ps.map(x=>x.id)).size!==ps.length||new Set(ps.map(x=>x.rodada)).size!==ps.length||conhecidas.length<2||conhecidas.length/rodadas.length<.5)return null;
 return conhecidas.reduce((n,x)=>n+x.score,0)/conhecidas.length;
}
