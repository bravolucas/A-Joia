/**
 * Migração pontual, determinística e idempotente de uma identidade real.
 *
 * Em versões anteriores, Jhon Arias não possuía nacionalidade declarada e
 * podia receber BRA por inferência a partir da liga do Palmeiras.
 * Corrigir somente a identidade que estreou no mundo com clubeOrigem Palmeiras.
 *
 * Preserva IDs, estatísticas, liga, transferências, histórico, ordem dos atletas,
 * as escolhas do jogador e qualquer save com nacionalidade já correta.
 */
const ehJhonAriasPalmeiras = jogador => jogador?.nome==='Jhon Arias'
 && jogador?.clubeOrigem==='Palmeiras' && (jogador.nac==='BRA'||jogador.nac==null);

export function corrigirNacionalidadeHistoricaJhonArias(c){
 if(!Array.isArray(c?.mundo?.jogadores))return c;
 const alterados=new Set();
 const jogadores=c.mundo.jogadores.map(j=>{
  if(!ehJhonAriasPalmeiras(j))return j;
  alterados.add(String(j.id));
  return {...j,nac:'COL'};
 });
 if(!alterados.size)return c;
 const atualizarElenco=lista=>Array.isArray(lista)?lista.map(j=>
   alterados.has(String(j.mundoId??j.id).replace(/^m(?=\d+$)/,''))
    ?{...j,nac:'COL'}:j
 ):lista;
 let out={...c,mundo:{...c.mundo,jogadores}};
 if(Array.isArray(c.elenco))out.elenco=atualizarElenco(c.elenco);
 if(Array.isArray(c.tecnico?.gestao?.elenco))
  out.tecnico={...c.tecnico,gestao:{...c.tecnico.gestao,
   elenco:atualizarElenco(c.tecnico.gestao.elenco)}};
 return out;
}

import {JOGADORES_REAIS_BASE} from './data.js';
import {metadadosAtletaReal} from './metadadosAtletasReais.js';
import {nacionalidadeVerificadaLote4} from './nacionalidadesVerificadasLote4.js';
import {nacionalidadeAtletaReal} from './nacionalidadesAtletasReais.js';
const identidade=(nome,clube)=>clube+'\u0000'+nome;
const catalogo=new Map();
for(const j of JOGADORES_REAIS_BASE){const k=identidade(j.nome,j.time);catalogo.set(k,catalogo.has(k)?null:j);}
const idMundo=j=>String(j.mundoId??j.id).replace(/^m(?=\d+$)/,'');
// Sem refazer partidas ou convocatórias históricas. Corrige o cadastro vivo e
// seus espelhos por ID; usa o clube de origem, inclusive após transferências.
export function corrigirNacionalidadesReais(c){
 if(!Array.isArray(c?.mundo?.jogadores))return c;
 const alterados=new Map();
 const jogadores=c.mundo.jogadores.map(j=>{
  if(!j||j.daBase||j.voce||j.id==null||!j.clubeOrigem)return j;
  const registro=catalogo.get(identidade(j.nome,j.clubeOrigem));
  if(!registro)return j;
  const auditada=nacionalidadeAtletaReal(j.nome,j.clubeOrigem);
  const confirmada=auditada??(nacionalidadeVerificadaLote4(j.nome,j.clubeOrigem)||metadadosAtletaReal(j.nome,j.clubeOrigem)?.nac);
  const nac=auditada!==undefined?auditada:confirmada||registro.nac||j.nac;
  const origem=nac==null?'provisoria':confirmada?'verificada':registro.nac?'catalogo':'provisoria';
  alterados.set(String(j.id),{nome:j.nome,dados:{nac,nacOrigem:origem}});
  return j.nac===nac&&j.nacOrigem===origem?j:{...j,nac,nacOrigem:origem};
 });
 const atualizar=j=>{
  if(!j||j.voce||j.daBase)return j;
  const ref=alterados.get(idMundo(j)),dados=ref?.dados;
  return dados&&(j.mundoId!=null||j.doMundo||String(j.id).startsWith('m')||j.nome===ref.nome)&&(j.nac!==dados.nac||j.nacOrigem!==dados.nacOrigem)?{...j,...dados}:j;
 };
 const lista=a=>{if(!Array.isArray(a))return a;const b=a.map(atualizar);return b.some((j,i)=>j!==a[i])?b:a;};
 const cache=new Map();
 const universo=u=>{
  if(!u?.atletas)return u;if(cache.has(u))return cache.get(u);
  let atletas=u.atletas;
  for(const [id,{nome,dados}] of alterados){const a=atletas[id];if(a&&!a.voce&&a.nome===nome&&(a.nac!==dados.nac||a.nacOrigem!==dados.nacOrigem)){if(atletas===u.atletas)atletas={...atletas};atletas[id]={...a,...dados};}}
  const novo=atletas===u.atletas?u:{...u,atletas};cache.set(u,novo);return novo;
 };
 const elenco=lista(c.elenco),u=universo(c.universo),t=c.tecnico;
 let tecnico=t;
 if(t){const g=t.gestao,ge=lista(g?.elenco),gm=lista(g?.mercado),tu=universo(t.universo);if(ge!==g?.elenco||gm!==g?.mercado||tu!==t.universo)tecnico={...t,...(g&&(ge!==g.elenco||gm!==g.mercado)?{gestao:{...g,elenco:ge,mercado:gm}}:{}),...(tu!==t.universo?{universo:tu}:{})};}
 const mudou=jogadores.some((j,i)=>j!==c.mundo.jogadores[i]);
 if(!mudou&&elenco===c.elenco&&u===c.universo&&tecnico===t)return c;
 return {...c,mundo:mudou?{...c.mundo,jogadores}:c.mundo,...(elenco!==c.elenco?{elenco}:{}),...(u!==c.universo?{universo:u}:{}),...(tecnico!==t?{tecnico}:{})};
}

// Nome público do catálogo ampliado; preserva o contrato anterior de migração.
export const corrigirNacionalidadesAtletasReais = corrigirNacionalidadesReais;
