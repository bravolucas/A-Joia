import {geradorTecnico} from '../treinador/momentosTecnico.js';

/**
 * Revisões do VAR no resumo da partida (ideia do LigaFoot).
 * Derivadas dos gols e expulsões já gravados, com sorteio próprio: o VAR revisa o lance
 * e confirma a decisão de campo. Não muda placar nem cartões e nada novo entra no save.
 */
export const MOTIVOS_VAR_GOL=Object.freeze(['possível impedimento','possível falta no início da jogada','possível toque de mão']);
export const CHANCE_VAR_GOL=.14;
export const CHANCE_VAR_VERMELHO=.45;

export function revisoesVarHistoria(jogo){
 if(!jogo?.casa||!jogo?.fora)return [];
 const base=`${jogo.casa}|${jogo.fora}|${jogo.rodada??jogo.data??''}|var-v1`;
 const revisoes=[];
 for(const f of Array.isArray(jogo.finalizacoes)?jogo.finalizacoes:[]){
  if(f?.desfecho!=='gol')continue;
  const rng=geradorTecnico(`${base}|gol|${f.minuto}|${f.time}`);
  if(rng()>=CHANCE_VAR_GOL)continue;
  revisoes.push({minuto:f.minuto,time:f.time,lance:'gol',motivo:MOTIVOS_VAR_GOL[Math.floor(rng()*MOTIVOS_VAR_GOL.length)],decisao:'Gol confirmado'});
 }
 for(const e of Array.isArray(jogo.dinamicaHistoria?.disciplina)?jogo.dinamicaHistoria.disciplina:[]){
  if(e?.tipo!=='vermelho'||e.segundoAmarelo)continue;
  const rng=geradorTecnico(`${base}|vermelho|${e.minuto}|${e.time}`);
  if(rng()>=CHANCE_VAR_VERMELHO)continue;
  revisoes.push({minuto:e.minuto,time:e.time,lance:'vermelho',motivo:e.motivo||'expulsão direta',decisao:'Expulsão confirmada'});
 }
 return revisoes.sort((a,b)=>a.minuto-b.minuto);
}
