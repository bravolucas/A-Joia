// Política provisória do jogo: uma inscrição por clube na mesma edição de copa.
 // Se a participação anterior não é comprovável, bloqueia a inscrição, não inventa dados.
import {jogosDaCampanha} from '../competicoes/jogosCampanha.js';
import {disponibilidadeFisicaHistoria} from './condicaoFisicaHistoria.js';
import {indisponibilidadeMedicaHistoria,reabilitacaoHistoria} from './departamentoMedicoHistoria.js';
import {disponibilidadeDisciplinaHistoria,registrosCopaDisciplinaHistoria} from './disciplinaEntrePartidasHistoria.js';
const id=p=>String(p.id);
const envolve=(j,clube)=>j?.casa===clube||j?.fora===clube;
function participacao(j,clube,chave){
 const lado=j.casa===clube?0:1;
 const ficha=j.lancesAtletas?.[lado];
 if(Array.isArray(ficha?.ids))return ficha.ids.some(k=>String(k)===chave);
 const minutos=j.sumula?.[lado]?.minutos;
 if(Array.isArray(minutos))return minutos.some((k,i)=>i%2===0&&String(k)===chave&&minutos[i+1]>0);
 return null;
}
export function inscricaoCopaAposTransferenciaHistoria(campanha,atleta,origem){
 if(!origem||!campanha?.forcas||!Object.hasOwn(campanha.forcas,origem))return {liberado:true};
 const jogos=[...jogosDaCampanha(campanha),...(campanha.jogosUsuario||[]),campanha.pernaIda].filter(j=>envolve(j,origem));
 if(!jogos.length)return {liberado:true};
 let incerto=false;
 for(const j of jogos){const v=participacao(j,origem,id(atleta));if(v===true)return {liberado:false,motivo:'Já disputou a edição por outro clube.'};if(v===null)incerto=true;}
 return incerto?{liberado:false,motivo:'Participação anterior não verificável.'}:{liberado:true};
}
export function sincronizarCopasMercadoHistoria(agenda,mudancas,forcas,clube){
 if(!agenda)return {ok:true,agenda};
 if(agenda.pausa)return {ok:false,motivo:'Conclua o marco da competição antes da operação.'};
 const afetados=new Set(mudancas.flatMap(m=>[m.de,m.para]).filter(Boolean));
 const campanhas=[];
 for(const cp of agenda.campeonatos||[]){
  if(cp.fase==='fim'){campanhas.push(cp);continue;}
  const nomes=[...afetados].filter(n=>Object.hasOwn(cp.forcas||{},n));
  if(!nomes.length){campanhas.push(cp);continue;}
  if(cp.resultado||cp.pernaIda)return {ok:false,motivo:'Conclua o confronto de copa em andamento.'};
  const novas={...cp.forcas};for(const n of nomes)if(Number.isFinite(forcas[n]))novas[n]=forcas[n];
  const atualizar=e=>e&&nomes.includes(e.nome)?{...e,forca:novas[e.nome]}:e;
  const registros={...cp.inscricoesMercadoHistoria};
  for(const m of mudancas){
   if(m.para!==clube||m.de===clube)continue;
   const v=inscricaoCopaAposTransferenciaHistoria(cp,m,m.de);
   if(!v.liberado)registros[id(m)]={clube,motivo:v.motivo};
  }
  campanhas.push({...cp,forcas:novas,...(nomes.includes(cp.usuario)?{forcaUsuario:novas[cp.usuario]}:{}),...(Array.isArray(cp.pool)?{pool:cp.pool.map(atualizar)}:{}),...(Array.isArray(cp.times)?{times:cp.times.map(atualizar)}:{}),...(cp.adversario?{adversario:atualizar(cp.adversario)}:{}),inscricoesMercadoHistoria:registros});
 }
 return {ok:true,agenda:{...agenda,campeonatos:campanhas}};
}
// Enquanto não houver tradução bidirecional das memórias, impedir a saída
// de atleta com pendência ativa, em vez de apagar lesão, fadiga ou cartões.
export function verificarSaidaDisponibilidadeHistoria(t,chave,data){
 if(!Number.isFinite(data))return {ok:false,motivo:'Data de referência indisponível.'};
 const ctx={data,ano:t.ano};
 if(indisponibilidadeMedicaHistoria(t,ctx).has(chave)||reabilitacaoHistoria(t,ctx).has(chave))return {ok:false,motivo:'Atleta em tratamento ou reabilitação.'};
 if((disponibilidadeFisicaHistoria(t,ctx).get(chave)||0)>0)return {ok:false,motivo:'Atleta possui carga física recente.'};
 const saldos=[disponibilidadeDisciplinaHistoria(t),...(t.copasEmJogo?.campeonatos||[]).filter(c=>c.fase!=='fim').map(c=>disponibilidadeDisciplinaHistoria(t,{tipo:c.tipo,competicao:c.nome,registros:registrosCopaDisciplinaHistoria(c)}))];
 if(saldos.some(s=>{const a=s.get(chave);return a&&(a.amarelos>0||a.suspensao>0);}))return {ok:false,motivo:'Atleta possui saldo disciplinar a conciliar.'};
 return {ok:true};
}
