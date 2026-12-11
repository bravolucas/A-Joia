import {nacionalidadeAtletaReal} from './nacionalidadesAtletasReais.js';
import {JOGADORES_REAIS_BASE} from './data.js';
import {metadadosAtletaReal} from './metadadosAtletasReais.js';
import {nacionalidadeVerificadaLote4} from './nacionalidadesVerificadasLote4.js';

const idMundo = jogador => String(jogador.mundoId ?? jogador.id).replace(/^m(?=\d+$)/, '');

/** Atualiza o cadastro e suas cópias operacionais sem reescrever partidas ou convocações passadas. */
function atualizarNacionalidades(c, consultar) {
  if (!Array.isArray(c?.mundo?.jogadores)) return c;

  const porId = new Map();
  let mudou = false;
  const jogadores = c.mundo.jogadores.map(jogador => {
    const nac = consultar(jogador);
    if (nac === undefined) return jogador;
    porId.set(String(jogador.id), nac);
    if (nac === jogador.nac) return jogador;
    mudou = true;
    return {...jogador, nac};
  });

  function atualizarLista(lista) {
    if (!Array.isArray(lista)) return lista;
    let alterada = false;
    const atualizada = lista.map(jogador => {
      const nac = porId.get(idMundo(jogador));
      if (nac === undefined || nac === jogador.nac) return jogador;
      alterada = true;
      return {...jogador, nac};
    });
    return alterada ? atualizada : lista;
  }

  const elenco = atualizarLista(c.elenco);
  const gestao = c.tecnico?.gestao;
  const elencoTecnico = atualizarLista(gestao?.elenco);
  const mercadoTecnico = atualizarLista(gestao?.mercado);

  if (!mudou && elenco === c.elenco && elencoTecnico === gestao?.elenco &&
      mercadoTecnico === gestao?.mercado) return c;

  return {
    ...c,
    ...(mudou ? {mundo: {...c.mundo, jogadores}} : {}),
    ...(elenco !== c.elenco ? {elenco} : {}),
    ...(gestao && (elencoTecnico !== gestao.elenco || mercadoTecnico !== gestao.mercado)
      ? {tecnico: {...c.tecnico, gestao: {...gestao, elenco: elencoTecnico, mercado: mercadoTecnico}}}
      : {}),
  };
}

export function corrigirNacionalidadesAtletasReais(c) {
  return atualizarNacionalidades(c, jogador => {
    if (jogador.daBase || jogador.id == null) return undefined;
    return nacionalidadeAtletaReal(jogador.nome, jogador.clubeOrigem);
  });
}

export function corrigirNacionalidadeHistoricaJhonArias(c) {
  return atualizarNacionalidades(c, jogador =>
    jogador.nome === 'Jhon Arias' && jogador.clubeOrigem === 'Palmeiras' &&
    (jogador.nac === 'BRA' || jogador.nac == null) ? 'COL' : undefined,
  );
}

const identidade=(nome,clube)=>clube+'\u0000'+nome;
const catalogo=new Map();
for(const j of JOGADORES_REAIS_BASE){const k=identidade(j.nome,j.time);catalogo.set(k,catalogo.has(k)?null:j);}
// Sem refazer partidas ou convocatórias históricas. Corrige o cadastro vivo e
// seus espelhos por ID; usa o clube de origem, inclusive após transferências.
export function corrigirNacionalidadesReais(c){
 if(!Array.isArray(c?.mundo?.jogadores))return c;
 const alterados=new Map();
 const jogadores=c.mundo.jogadores.map(j=>{
  if(!j||j.daBase||j.voce||j.id==null||!j.clubeOrigem)return j;
  const registro=catalogo.get(identidade(j.nome,j.clubeOrigem));
  if(!registro)return j;
  const confirmada=nacionalidadeAtletaReal(j.nome,j.clubeOrigem)||nacionalidadeVerificadaLote4(j.nome,j.clubeOrigem)||metadadosAtletaReal(j.nome,j.clubeOrigem)?.nac;
  const nac=confirmada||registro.nac||j.nac,origem=confirmada?'verificada':registro.nac?'catalogo':'provisoria';
  alterados.set(String(j.id),{nome:j.nome,dados:{nac,nacOrigem:origem}});
  return j.nac===nac&&j.nacOrigem===origem?j:{...j,nac,nacOrigem:origem};
 });
 const atualizar=j=>{
  if(!j||j.voce)return j;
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
 if(t){const g=t.gestao,ge=lista(g?.elenco),tu=universo(t.universo);if(ge!==g?.elenco||tu!==t.universo)tecnico={...t,...(ge!==g?.elenco?{gestao:{...g,elenco:ge}}:{}),...(tu!==t.universo?{universo:tu}:{})};}
 const mudou=jogadores.some((j,i)=>j!==c.mundo.jogadores[i]);
 if(!mudou&&elenco===c.elenco&&u===c.universo&&tecnico===t)return c;
 return {...c,mundo:mudou?{...c.mundo,jogadores}:c.mundo,...(elenco!==c.elenco?{elenco}:{}),...(u!==c.universo?{universo:u}:{}),...(tecnico!==t?{tecnico}:{})};
}
