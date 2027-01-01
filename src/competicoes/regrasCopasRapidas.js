import {LIGAS_SUL_2027,vagasSulAbertura2027} from '../dados/ligasSul2027.js';
import {CLUBES_SULAMERICANOS_EXTRAS,paisClubeSul} from './clubesInternacionais.js';
import {campeoesSulComprovadosHistoria} from './provaTituloSulHistoria.js';
import {classificacaoInternacionalSul} from './clubesInternacionais.js';
import {simularCampanhaCopa} from '../treinador/copasEscolha.js';
import {divisoesIniciaisPorAno,vagasBrasileirasIniciais2027} from '../dados/temporadaInicial2027.js';
import {CLUBES} from '../dados/data.js';
import {vagasInternacionais,primeiraLiga,TORNEIOS_INTERNACIONAIS} from './vagasInternacionais.js';
import {geradorTecnico} from '../treinador/momentosTecnico.js';
export const PAIS_LIGA_COPAS={brasileirao:'Brasil',serieB:'Brasil',argentina:'Argentina',sulamericano:'América do Sul',inglaterra:'Inglaterra',espanha:'Espanha',italia:'Itália',alemanha:'Alemanha',franca:'França',portugal:'Portugal',holanda:'Países Baixos',turquia:'Turquia',arabia:'Arábia Saudita',mls:'Estados Unidos'};
export const COPAS_NACIONAIS={brasileirao:'Copa do Brasil',argentina:'Copa Argentina',inglaterra:'FA Cup',espanha:'Copa del Rey',italia:'Coppa Italia',alemanha:'DFB-Pokal',franca:'Coupe de France',portugal:'Taça de Portugal',holanda:'KNVB Beker',turquia:'Türkiye Kupası',arabia:"King's Cup",mls:'MLS Cup'};
export const idContinental=nome=>/AFC|Asiática|asiatica/i.test(nome||'')?'asia':/CONCACAF|Concacaf/i.test(nome||'')?'concacaf':/sul.?americana/i.test(nome||'')?'sulamericana':/libertadores/i.test(nome||'')?'libertadores':/conference/i.test(nome||'')?'conference':/europa league/i.test(nome||'')?'europa':/champions league/i.test(nome||'')&&!/AFC|asi/i.test(nome)?'champions':null;
export const clubesParaCopas=ligas=>CLUBES.map(c=>({...c,liga:ligas?.[c.nome]||c.liga,pais:PAIS_LIGA_COPAS[primeiraLiga(ligas?.[c.nome]||c.liga)]||c.liga,elenco:c.forca}));
const copaCanonica=nome=>({'Copa do Rei':'Copa del Rey','Copa da França':'Coupe de France','Copa da Turquia':'Türkiye Kupası'}[nome]||nome);
const copasMundoCache=new Map();
export function copaNacionalMundo(nome,pais,clubes,ano){
 const pool=clubes.filter(c=>c.pais===pais),eu=pool[0];
 const chave=JSON.stringify([ano,pais,nome,pool.map(c=>[c.nome,c.forca,c.elenco])]);if(copasMundoCache.has(chave))return copasMundoCache.get(chave);if(!eu||pool.length<2)return null;
 const camp=simularCampanhaCopa({nome,tipo:'copa',usuario:eu.nome,forcaUsuario:eu.forca,ano,clubes:pool,formato:'mata',seed:`mundo|${ano}|${pais}|${nome}`});
 const resultado={nome,campeao:camp.campeao,vice:camp.vice};if(copasMundoCache.size>=256)copasMundoCache.clear();copasMundoCache.set(chave,resultado);return resultado;
}
function viceDe(t){if(t?.vice)return t.vice;const j=t?.fases?.at(-1)?.jogos?.find(j=>!j.bye&&j.vencedor&&[j.casa,j.fora].includes(t.campeao));return j?(j.casa===t.campeao?j.fora:j.casa):null;}
/** Snapshot by club and year. Qualification survives a change of employee or manager. */
export function calcularVagasRapidas({ano,classificacoesMundo={},torneios=[],ligasMundo={},seed='mundo',extrasPorLiga={},historiaV2=false}){
 const clubes=clubesParaCopas(ligasMundo),resultado={};
 const atuais=torneios.filter(t=>t&&(t.ano==null||t.ano===ano));
 const campeoesSul=historiaV2?campeoesSulComprovadosHistoria(atuais,ano):[];
 const chaveTorneio=t=>idContinental(t.nome)||copaCanonica(t.nome);
 const edicoes=new Map();for(const t of atuais){const k=chaveTorneio(t),a=edicoes.get(k);if(!a||!t.finalPendente&&t.campeao)edicoes.set(k,t);}
 torneios=[...edicoes.values()];
 for(const liga of [...new Set(clubes.map(c=>c.liga))].filter(l=>l===primeiraLiga(l))){
  const rng=geradorTecnico(`${seed}|${ano}|${liga}|tabela-anterior`),reais=classificacoesMundo[liga]?.classificacao;
  const tabela=reais?.length?reais:clubes.filter(c=>c.liga===liga).map(c=>({...c,nota:c.forca+(rng()+rng()-1)*8})).sort((a,b)=>b.nota-a.nota);
  const pais=PAIS_LIGA_COPAS[liga],nacional=torneios.find(t=>copaCanonica(t.nome)===COPAS_NACIONAIS[liga]||(liga==='mls'&&t.nome==='US Open Cup'))||(COPAS_NACIONAIS[liga]?copaNacionalMundo(COPAS_NACIONAIS[liga],pais,clubes,ano):null);
  const doPais=nome=>clubes.find(c=>c.nome===nome)?.pais===pais;
  const sul=historiaV2&&['brasileirao','argentina','sulamericano'].includes(liga);
  const continentais=sul?campeoesSul.filter(doPais):torneios.filter(t=>!t.finalPendente&&['champions','libertadores','sulamericana'].includes(idContinental(t.nome))&&doPais(t.campeao)).map(t=>t.campeao);
  const campeaoEuropa=torneios.find(t=>!t.finalPendente&&idContinental(t.nome)==='europa'&&doPais(t.campeao))?.campeao;
  const campeaoConference=torneios.find(t=>!t.finalPendente&&idContinental(t.nome)==='conference'&&doPais(t.campeao))?.campeao;
  Object.assign(resultado,vagasInternacionais({liga,tabela,ano,campeaoCopa:nacional?.finalPendente?null:nacional?.campeao,viceCopa:nacional?.finalPendente?null:viceDe(nacional),campeoesContinentais:continentais,campeaoEuropa,campeaoConference,vagasExtrasChampions:extrasPorLiga[liga]||0}));
 }
 // As oito federações vizinhas têm classificação própria, sem liga doméstica jogável.
 for(const c of clubes.filter(c=>c.liga==='sulamericano'))delete resultado[c.nome];
 Object.assign(resultado,classificacaoInternacionalSul(ano,clubes,{campeoesContinentais:campeoesSul}));
 return resultado;
}
// Apenas para criar uma carreira nova na fotografia real. Nunca chamar ao avançar um save.
export function snapshotInicioReal2027(){
 const ligas=divisoesIniciaisPorAno(2027,CLUBES);
 const vagas=vagasBrasileirasIniciais2027(calcularVagasRapidas({ano:2026,ligasMundo:ligas}),CLUBES);
 const paises=new Set(Object.values(LIGAS_SUL_2027).map(l=>l.pais));
 for(const c of [...CLUBES,...CLUBES_SULAMERICANOS_EXTRAS]){
  if(paises.has(paisClubeSul(c.nome)||c.pais))delete vagas[c.nome];
 }
 Object.assign(vagas,vagasSulAbertura2027());
 return {ano:2027,ligas,vagasInternacionaisAno:2027,vagasInternacionaisClubes:vagas};
}
export function classificacoesHistoricas(a,ligasMundo={}){
 const mundo={...(a?.classificacoesMundo||{})};if(!a?.clube)return mundo;
 const liga=a.ligaId||a.liga||CLUBES.find(c=>c.nome===a.clube)?.liga;
 let tabela=a.classificacao?.length?a.classificacao:(a.tabelaLiga||[]).map(nome=>({nome}));
 const pos=a.posLiga||a.posicao;
 if(!tabela.length&&Number.isInteger(pos)&&pos>0){tabela=clubesParaCopas(ligasMundo).filter(c=>c.liga===liga&&c.nome!==a.clube).sort((x,y)=>y.forca-x.forca).map(c=>({nome:c.nome}));tabela.splice(Math.min(pos-1,tabela.length),0,{nome:a.clube});}
 if(liga&&tabela.length&&!mundo[liga]?.classificacao?.length)mundo[liga]={classificacao:tabela};return mundo;
}
export function vagaTecnico(t){const historiaV2=t.modalidade==='historia'&&t.motorTecnicoVersao===2,validar=v=>historiaV2&&v?.ano!==t.ano?null:v||null;if(!(t.temporadas||[]).length&&t.vagasInicioAno===t.ano)return validar(t.vagasInicio?.[t.clube]);const anterior=[...(t.temporadas||[])].reverse().find(a=>a.ano===t.ano-1);const vagas=anterior?.vagasInternacionaisProxima||calcularVagasRapidas({ano:t.ano-1,classificacoesMundo:classificacoesHistoricas(anterior,t.ligasMundo),torneios:anterior?.torneios,ligasMundo:t.ligasMundo,seed:'treinador',historiaV2});return validar(vagas[t.clube]);}
export function vagaJogador(c,clube){
 const registrada=c.vagasInternacionaisClubes?.[clube.nome];if(registrada?.ano===c.ano)return registrada;
 if(c.vagasInternacionaisAno===c.ano)return null;
 const anteriores=(c.temporadas||[]).filter(t=>t.ano===c.ano-1&&t.clube===clube.nome),ultima=anteriores.at(-1);
 if(ultima){const torneios=[...(ultima.copaNac?[{nome:ultima.copaNac.nome,campeao:ultima.copaNac.fase==='Campeão'?ultima.clube:ultima.copaNac.campeao,vice:ultima.copaNac.fase==='Vice-campeão'?ultima.clube:ultima.copaNac.vice}]:[]),...(ultima.titulos||[]).filter(x=>x.tipo==='continental').map(x=>({nome:x.nome,campeao:ultima.clube}))];
  return calcularVagasRapidas({ano:c.ano-1,classificacoesMundo:classificacoesHistoricas(ultima,c.ligas),torneios:[...torneios,...(ultima.torneiosMundo||[]),...(ultima.torneios||[])],ligasMundo:c.ligas})[clube.nome]||null;
 }
 return calcularVagasRapidas({ano:c.ano-1,ligasMundo:c.ligas})[clube.nome]||null;
}
export const nomeVaga=tipo=>TORNEIOS_INTERNACIONAIS[tipo]||tipo;
export function regiaoDaLiga(liga){const b=primeiraLiga(liga);return ['brasileirao','argentina','sulamericano'].includes(b)?'sul':['inglaterra','espanha','italia','alemanha','franca','portugal','holanda','turquia'].includes(b)?'europa':b;}
