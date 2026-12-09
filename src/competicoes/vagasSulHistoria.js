import {CLUBES_SULAMERICANOS_EXTRAS} from './clubesInternacionais.js';
import {provaTerceirosLibertadoresHistoria,inscritosLibertadores} from './repescagensPersistentes.js';
const comps=['libertadores','sulamericana'];
// Materializa somente vagas da edição indicada. O catálogo extra resolve
// nomes, não recalcula classificação, e não sobrescreve clubes do universo.
export function congelarVagasSulHistoria(vagas,ano,catalogo=[]){
 if(!Number.isInteger(ano)||!vagas||typeof vagas!=='object')return null;
 const clubes=new Map([...CLUBES_SULAMERICANOS_EXTRAS,...catalogo].filter(c=>typeof c?.nome==='string'&&c.nome).map(c=>[c.nome,c]));
 const participantes={libertadores:[],sulamericana:[]},ausentes=[];
 for(const [nome,v] of Object.entries(vagas).sort(([a],[b])=>a.localeCompare(b))){
  if(!comps.includes(v?.competicao)||v.ano!==ano||!['principal','pre'].includes(v.entrada))continue;
  const c=clubes.get(nome),forca=c?.forca??c?.elenco;
  if(!c||!Number.isFinite(forca)){ausentes.push(nome);continue;}
  participantes[v.competicao].push({nome,forca,pais:c.pais??null,liga:c.liga??null,entrada:v.entrada});
 }
 return {versao:1,ano,participantes,ausentes};
}
export function participantesSulHistoria(s,comp,ano){
 if(s?.versao!==1||s.ano!==ano||!comps.includes(comp)||!Array.isArray(s.participantes?.[comp]))return [];
 return s.participantes[comp];
}
export function repescagemConfirmadaSulHistoria(lib,s){
 const terceiros=provaTerceirosLibertadoresHistoria(lib,s?.ano),diretos=participantesSulHistoria(s,'sulamericana',s?.ano),inscritos=inscritosLibertadores(lib);
 if(terceiros.length!==8||diretos.length<32||diretos.some(x=>inscritos.has(x.nome)))return null;
 const porNome=new Map(participantesSulHistoria(s,'libertadores',s.ano).map(x=>[x.nome,x]));
 if([...inscritos].some(n=>!porNome.has(n)))return null;
 const repescagem=terceiros.map(n=>porNome.get(n));
 return repescagem.every(Boolean)?repescagem:null;
}
// Um resumo externo é parte da mesma edição, não uma nova simulação.
export function torneiosAgendaSulHistoria(agenda,resumir){
 const locais=(agenda?.campeonatos||[]).map(resumir),chaves=new Set(locais.map(x=>JSON.stringify([x.ano,x.nome])));
 return [...locais,...(agenda?.torneiosExternosSulHistoria||[]).filter(x=>!chaves.has(JSON.stringify([x.ano,x.nome])))];
}
