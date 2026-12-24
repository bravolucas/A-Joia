// Integração H4/H5/H6/H7. Apenas projeções de auditoria; sem alterar atributos,
// escalação ou saúde. Relógio de edição, não calendário civil.
import {criarLivroH4,registrarMesH4,projetarEvolucaoH4} from './desenvolvimento.js';
import {janelaH4DeH6} from './participacao.js';
import {registrarAmistososH12} from './participacaoSelecao.js';
import {treinoMensalH7} from './treinoCalendario.js';
import {indisponibilidadeMensalH7} from './saudeLiga.js';
const int=x=>Number.isSafeInteger(x)&&x>=0;
const valido=x=>Number.isFinite(x);
const chave=(ano,liga,rodada)=>JSON.stringify([ano,'liga','liga|'+liga+'|'+rodada]);
export function iniciarCicloH(c,card){
 if(!c||!card?.livroH6||card.livroH6.atletaId!==c.museuId||card.ano!==c.ano||Object.hasOwn(card,'baseH4'))return card;
 const novo=registrarAmistososH12(card,c.nac);
 const base=criarLivroH4(c);return base?{...novo,baseH4:base}:novo;
}
function contexto(card){
 const h=card?.livroH6,l=card?.ligaPropria;
 if(h?.versao!==1||h.conflito||!Array.isArray(h.partidas)||h.ano!==card.ano||h.clube!==card.clube||!l||typeof l.liga!=='string'||!int(l.indice)||!Array.isArray(l.rodadas)||!l.rodadas.length||l.indice>l.rodadas.length)return null;
 const rodadas=l.rodadas;
 // Um fechamento inconsistente não pode consolidar meses nem evolução.
 if(l.concluida===true&&l.indice!==rodadas.length)return null;
 if(rodadas.some((x,i)=>!x||!int(x.rodada)||typeof x.casa!=='boolean'||typeof x.adversario!=='string'||!x.adversario.trim()||x.adversario===card.clube||!valido(x.data)||i>0&&x.data<rodadas[i-1].data)||new Set(rodadas.map(x=>x.rodada)).size!==rodadas.length)return null;
 // O relógio da edição deve caber nas doze janelas do H4.
 if(rodadas.at(-1).data>=Math.floor(rodadas[0].data)+12)return null;
 const ids=new Map(),duplicados=new Set();
 for(const p of h.partidas){if(p?.competicao!=='liga')continue;if(ids.has(p.id))duplicados.add(p.id);ids.set(p.id,p);}
 const conferidas=rodadas.slice(0,l.indice).map(x=>{
  const id=chave(card.ano,l.liga,x.rodada),p=ids.get(id);
  const casa=x.casa===true?card.clube:x.adversario,fora=x.casa===true?x.adversario:card.clube;
  return {rodada:x,registro:p&&!duplicados.has(id)&&p.data===x.data&&p.casa===casa&&p.fora===fora?p:null};
 });
 return {h,l,rodadas,conferidas};
}
export function projetarCicloH(card){
 const ctx=contexto(card);if(!ctx)return null;
 const {h,l,rodadas,conferidas}=ctx,origem=Math.floor(rodadas[0].data);
 const base=card.baseH4?.versao===1&&card.baseH4.id===h.atletaId&&card.baseH4.ano===h.ano&&Array.isArray(card.baseH4.meses)&&card.baseH4.meses.length===0?card.baseH4:null;
 // H7: foco do treino individual da temporada entra na projeção mensal.
 let livro=base&&card.focoH7?.versao===1&&card.focoH7.ano===card.ano?{...base,foco:card.focoH7.atributo}:base;const janelas=[];
 // Somente meses de edição com rodadas programadas; mês completo = nenhuma
 // rodada daquele intervalo ainda está pendente. O denominador não vem do H6.
 for(let mes=1;mes<=12;mes++){
  const desde=origem+mes-1,ate=desde+1;
  const esperado=rodadas.filter(x=>x.data>=desde&&x.data<ate);
  if(!esperado.length)continue;
  const concluido=conferidas.filter(x=>x.rodada.data>=desde&&x.rodada.data<ate),registros=concluido.map(x=>x.registro).filter(Boolean);
  const encerrada=concluido.length===esperado.length;
  let estado=!encerrada?'aberta':registros.length!==esperado.length?'registro-ausente':'cobertura-insuficiente';
  if(livro&&encerrada&&registros.length===esperado.length){
   const j=janelaH4DeH6({...h,partidas:registros},{mes,desde,ate,encerrada:true,totalEsperado:esperado.length,treino:treinoMensalH7(card,desde,ate,esperado),indisponibilidade:indisponibilidadeMensalH7(card,registros)});
   if(j){livro=registrarMesH4(livro,j);estado='projetada';}
  }
  janelas.push({mes,desde,ate,esperadas:esperado.length,concluidas:concluido.length,registros:registros.length,fichas:registros.filter(p=>p.ficha).length,estado});
 }
 const recentes=conferidas.slice(-5),conhecidos=recentes.map(x=>x.registro?.ficha).filter(Boolean);
 const titularidades=conhecidos.filter(x=>x.titular===true).length;
 const status=recentes.length>=3&&conhecidos.length===recentes.length&&conhecidos.every(x=>typeof x.titular==='boolean')?(titularidades/recentes.length>=.8?'titular-frequente':titularidades/recentes.length>=.4?'rotacao':'poucas-titularidades'):null;
 // Carga de jogos documentada na liga, sem inferir lesão, liberação ou treino.
 const ultima=conferidas.at(-1)?.rodada.data;
 const semana=valido(ultima)?conferidas.filter(x=>x.rodada.data>ultima-7/30&&x.rodada.data<=ultima):[];
 const completas=semana.length>0&&semana.every(x=>int(x.registro?.ficha?.minutos)&&x.registro.ficha.minutos<=90);
 const minutos=conferidas.map(x=>x.registro?.ficha?.minutos);
 const cobertura=conferidas.length>0&&minutos.every(x=>int(x)&&x<=90);
 const proxima=rodadas[l.indice];
 const acompanhamento={rodadasRestantes:rodadas.length-l.indice,minutosTemporadaLiga:cobertura?minutos.reduce((s,x)=>s+x,0):null,proximaPartida:proxima?{adversario:proxima.adversario,casa:proxima.casa,data:proxima.data}:null,intervaloAteProximaDias:proxima&&valido(ultima)?Math.round((proxima.data-ultima)*30):null};
 return {escopo:'liga do clube; calendário simulado, sem copas ou seleção',acompanhamento,janelas,projecao:livro?projetarEvolucaoH4(livro):null,
  titularidade:{amostra:recentes.length,fichas:conhecidos.length,titularidades:conhecidos.length&&conhecidos.every(x=>typeof x.titular==='boolean')?titularidades:null,status},
  carga:{partidasLiga:semana.length,fichas:semana.filter(x=>x.registro?.ficha).length,minutosLiga:completas?semana.reduce((s,x)=>s+x.registro.ficha.minutos,0):null,intervalo:'7 dias equivalentes (mês de edição = 30 dias)',disponibilidade:null}};
}
export function resumirCicloFechadoH(card){
 if(!card?.baseH4||!card.ligaPropria?.concluida||Object.hasOwn(card,'resumoCicloH'))return card;
 const ciclo=projetarCicloH(card);if(!ciclo)return card;
 const proj=ciclo.projecao;
 return {...card,resumoCicloH:{versao:1,escopo:ciclo.escopo,janelas:ciclo.janelas,projecao:proj,ovrAnualReal:valido(card.ovrDepois)?card.ovrDepois:null,aplicado:card.conciliacaoH4?.aplicado===true,conciliacao:card.conciliacaoH4??null}};
}
