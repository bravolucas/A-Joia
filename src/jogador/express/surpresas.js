import {IDS_SUL_2027} from '../../dados/ligasSul2027.js';
// Temporada mágica, Sul-Americana e taças de jogo único do Express.
import {rngExpress} from './motorAnual.js';
const limitar=(x,a,b)=>Math.max(a,Math.min(b,x));
/** Times sorteados em cada liga que, só naquele ano, jogam perto do nível dos favoritos.
 * Não entra nas fases plurianuais, no papel do atleta nem na força salva do clube. */
export function temporadaMagicaExpress({clubes,ligas,semente}){
 const ganhos={};
 for(const id of Object.keys(ligas)){
  if(ligas[id].naoJogavel)continue;
  const lista=clubes.filter(c=>c.liga===id).sort((a,b)=>b.forca-a.forca||a.nome.localeCompare(b.nome));
  if(lista.length<6)continue;
  const rng=rngExpress(semente+'|temporada-magica|'+id),topo=lista[0].forca,sorteio=lista.slice(2);
  for(let q=Math.max(1,Math.round(lista.length/9));q>0;q--){
   const [c]=sorteio.splice(Math.floor(rng()*sorteio.length),1);
   ganhos[c.nome]=Math.round(limitar((topo-c.forca)*(.6+rng()*.5),4,30)*10)/10;
  }
 }
 return ganhos;
}
export function aplicarMagiaExpress(c,ganhos){
 const g=ganhos[c.nome];if(!g)return c;
 const mais=v=>limitar(v+g,10,99);
 return {...c,forca:mais(c.forca),...(Number.isFinite(c.ataque)?{ataque:mais(c.ataque)}:{}),...(Number.isFinite(c.defesa)?{defesa:mais(c.defesa)}:{})};
}
/** Clubes sul-americanos que ficaram fora da Libertadores, pela classificação do ano. */
export function vagasSulAmericanaExpress({ranking,divisoes={},ligaDe,libertadores=[]}){
 const fora=new Set(libertadores),fila=id=>(ranking[id]||[]).filter(n=>!fora.has(n)&&(divisoes[n]||ligaDe(n))===id);
 const bra=fila('brasileirao'),arg=fila('argentina'),out=IDS_SUL_2027.flatMap(id=>fila(id).slice(0,2));
 for(let i=0;i<Math.max(bra.length,arg.length);i++)out.push(...[bra[i],arg[i]].filter(Boolean));
 // Em anos com poucas sobras na elite, os melhores da Série B completam a chave.
 out.push(...(ranking.serieB||[]).filter(n=>!fora.has(n)));
 const limite=IDS_SUL_2027.every(id=>ranking[id]?.length)?32:16;
 const unicos=[...new Set(out)];
 return unicos.length>=limite?unicos.slice(0,limite):[];
}
const SUPERCOPAS={brasileirao:['Copa do Brasil','Supercopa do Brasil'],argentina:['Copa Argentina','Supercopa Argentina'],inglaterra:['FA Cup','Community Shield'],espanha:['Copa del Rey','Supercopa de España'],italia:['Coppa Italia','Supercoppa Italiana'],alemanha:['DFB-Pokal','Supercopa da Alemanha'],franca:['Coupe de France','Trophée des Champions'],portugal:['Taça de Portugal','Supertaça'],holanda:['KNVB Cup','Johan Cruijff Schaal'],turquia:['Copa da Turquia','Supercopa da Turquia'],arabia:['Copa do Rei Saudita','Supercopa Saudita']};
const campeaoDe=(campeoes,nome)=>campeoes.find(t=>t.nome===nome)?.clube;
/** Finais da temporada seguinte. Quem ganhou liga e copa enfrenta o vice da liga. */
export function supercopasExpress({ranking,campeoes}){
 const out=[],por=(nome,tipo,a,b)=>{if(a&&b&&a!==b)out.push({nome,tipo,clubes:[a,b]});};
 for(const [liga,[copa,nome]] of Object.entries(SUPERCOPAS)){
  const [campeao,vice]=ranking[liga]||[],daCopa=campeaoDe(campeoes,copa);
  if(daCopa)por(nome,'supercopa',campeao,daCopa===campeao?vice:daCopa);
 }
 por('Recopa Sul-Americana','supercopa',campeaoDe(campeoes,'Libertadores'),campeaoDe(campeoes,'Copa Sul-Americana'));
 por('Supercopa da UEFA','supercopa',campeaoDe(campeoes,'Champions League'),campeaoDe(campeoes,'Europa League'));
 return out;
}
/** Fecha o ano: campeão da Europa contra campeão da América. */
export function intercontinentalExpress(campeoes){
 const a=campeaoDe(campeoes,'Champions League'),b=campeaoDe(campeoes,'Libertadores');
 return a&&b?[{nome:'Copa Intercontinental FIFA',tipo:'mundial',clubes:[a,b]}]:[];
}
