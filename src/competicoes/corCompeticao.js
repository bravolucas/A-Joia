import {LIGAS} from '../dados/data.js';
import {competicaoDoTitulo} from '../comum/tacas.js';
import {temaLiga} from './temasLigas.js';
import {temaCopa} from './temasCopas.js';
// As competições que dividem o mesmo calendário precisam de cores bem diferentes entre si.
const proprias=[[/^Brasileirão$/,'#b9ea1f'],[/^Brasileirão Série B$/,'#35d4b6'],[/Libertadores/i,'#e7b64c'],[/Copa do Brasil/i,'#4f8dff'],[/Sul-Americana/i,'#b48cff']];
const ESTADUAL='#ff8a4c',PADRAO='#9bdeff';
/** Cor que identifica a competição no calendário e na partida. Sem cor própria, usa o azul gelo. */
export function corCompeticao(nome='',ligaId=null,tipo=null){
 const propria=proprias.find(([re])=>re.test(nome));if(propria)return propria[1];
 const liga=temaLiga(nome,ligaId);if(liga.id!=='liga')return liga.cor;
 if(tipo==='estadual'||competicaoDoTitulo(nome).tipo==='estadual')return ESTADUAL;
 const copa=temaCopa({nome});return copa.id==='nacional'?PADRAO:copa.cor;
}
export const nomeDaLiga=id=>LIGAS[id]?.nome||id;
