import { NACS_MUNDO } from '../dados/data.js';
import { catalogoNomesNewgen } from '../dados/nomesNewgen.js';

// Cada nacionalidade tem catálogo próprio (src/dados/nomesNewgen.js), com
// nomes e sobrenomes comuns no país. Nunca há fallback silencioso para o Brasil.
const NEUTRO={pri:['Alex','Sam','Daniel','Adrian','Robin'],sob:['Martin','Lee','Khan','Ali','Costa'],dup:0};
const indice=(n,rng)=>{const r=Math.max(0,Math.min(.999999999,Number(rng())||0))*n,i=Math.min(n-1,Math.floor(r));return [i,r-i];};

/** Retorna a origem linguística de referência para nomes gerados. */
export function origemNomes(nacionalidade) {
  return catalogoNomesNewgen(nacionalidade)?nacionalidade:'INT';
}
const catalogo=nac=>catalogoNomesNewgen(nac)||NEUTRO;
/** Primeiros nomes (primeira palavra) possíveis para a nacionalidade. */
export function primeirosNomesRegionais(nacionalidade){
  return new Set(catalogo(nacionalidade).pri.map(n=>n.split(/\s+/)[0]));
}
// Exatamente dois sorteios por nome. O segundo sobrenome (hábito hispânico
// e lusófono) vem da parte fracionária do mesmo sorteio do sobrenome.
function partesNome(nacionalidade,rng){
  const {pri,sob,dup}=catalogo(nacionalidade);
  const [p]=indice(pri.length,rng),[s,f]=indice(sob.length,rng);
  let sobrenome=sob[s];
  if(dup>0&&sob.length>1&&f>=1-dup){
    const extra=(s+1+Math.min(sob.length-2,Math.floor(((f-(1-dup))/dup)*(sob.length-1))))%sob.length;
    sobrenome+=' '+sob[extra];
  }
  return {primeiro:pri[p],sobrenome};
}
export function gerarNomeRegional(nacionalidade, rng=Math.random) {
  const {primeiro,sobrenome}=partesNome(nacionalidade,rng);
  return `${primeiro} ${sobrenome}`;
}

// Gerador para elencos persistentes: não acessa Math.random nem o RNG do jogo.
// O caller escolhe chave única por carreira/ano/vaga e envia nomes já ocupados.
const hashRegional=s=>[...String(s)].reduce((a,v)=>Math.imul(a^v.charCodeAt(0),16777619)>>>0,2166136261);
export function gerarNomeRegionalUnico(nacionalidade,chave,usados=new Set()) {
 const sortear=ramo=>{
  let etapa=0;
  return ()=>hashRegional(`${chave}:${ramo}:${etapa++}`)/4294967296;
 };
 for(let tentativa=0;tentativa<256;tentativa++){
  const nome=gerarNomeRegional(nacionalidade,sortear(tentativa));
  if(!usados.has(nome))return nome;
 }
 // Pools regionais pequenos podem estar completos: duas famílias de
 // sobrenome mantêm a origem cultural, sem fallback indevido para BRA.
 for(let tentativa=0;tentativa<512;tentativa++){
  const primeiro=gerarNomeRegional(nacionalidade,sortear(`duplo-a-${tentativa}`));
  const sobrenomeAdicional=partesNome(nacionalidade,sortear(`duplo-b-${tentativa}`)).sobrenome;
  const nome=`${primeiro} ${sobrenomeAdicional}`;
  if(!usados.has(nome))return nome;
 }
 throw new Error('Não foi possível gerar um nome regional único.');
}

/**
 * A cobertura de nomes alcança as 86 nacionalidades, mas o pool legado
 * de novos jogadores continha 79 códigos. As sete nações da Oceania abaixo
 * entram de forma rara no sorteio global (0,5% dos sorteios de origem).
 *
 * A ponderação é uma política PROVISÓRIA do jogo, não um dado demográfico
 * ou estatística real de circulação de atletas. Para clubes com formação
 * regional específica a escolha local continua no chamador.
 *
 * Usa um único sorteio; normaliza o pool anterior nos 99,5% reservados, sem penalizar a última origem.
 * Saves antigos mantêm seus atletas, nacionalidades e IDs.
 */
export const NACIONALIDADES_OCEANIA_NEWGEN = Object.freeze(['FIJ','SOL','TAH','VAN','PNG','NCL','SAM']);
export function sortearNacionalidadeMundo(rng=Math.random) {
  const sorteio=Math.max(0,Math.min(0.999999999,Number(rng())||0));
  if(sorteio<0.995) return NACS_MUNDO[Math.min(NACS_MUNDO.length-1,Math.floor((sorteio/0.995)*NACS_MUNDO.length))];
  const fracao=(sorteio-0.995)/0.005;
  return NACIONALIDADES_OCEANIA_NEWGEN[Math.min(NACIONALIDADES_OCEANIA_NEWGEN.length-1,Math.floor(fracao*NACIONALIDADES_OCEANIA_NEWGEN.length))];
}
