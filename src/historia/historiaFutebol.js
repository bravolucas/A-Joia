import {historiaV2Titulo,nomeSerieCHistoria,provaTituloSerieCHistoria} from '../simulacao/provaTituloSerieCHistoria.js';
import {CLUBES_REGIONAIS_EXTRAS} from '../competicoes/estaduaisRapidos.js';
import {HISTORICO_LIGAS,totalLigaHistorica} from '../dados/ligasHistoricas.js';
import {HISTORICO_COPAS_NACIONAIS,totalCopaNacionalHistorica} from '../dados/copasNacionaisHistoricas.js';
import {simularSelecoesMundo,simularMundiaisMundo,simularCopinhaMundo} from '../simulacao/copasExternasMundo.js';
import {historicosEstaduaisDoClube} from '../dados/estaduaisHistoricos.js';
import {HISTORICO_LIBERTADORES,totalLibertadoresHistoricas} from '../dados/libertadoresHistorica.js';
import {totalSulAmericanaHistoricas} from '../dados/sulamericanaHistorica.js';
import {totalChampionsHistoricas} from '../dados/championsHistorica.js';
import {totalEuropaLeagueHistoricas} from '../dados/europaLeagueHistorica.js';
import {totalConferenceHistoricas} from '../dados/conferenceHistorica.js';
import {HISTORICO_COPA_BRASIL,totalCopaBrasilHistoricas} from '../dados/copaBrasilHistorica.js';
import {HISTORICO_COPA_INTERCONTINENTAL,HISTORICO_MUNDIAL_CLUBES_FIFA,HISTORICO_COPA_INTERCONTINENTAL_FIFA} from '../dados/mundiaisHistoricos.js';
import {simularEstaduaisMundo} from '../simulacao/estaduaisMundo.js';
import {clubesDoMundo,compactarJogos,jogosDaEdicao} from '../simulacao/mundoVivo.js';
import {jogosDaCampanha} from '../competicoes/jogosCampanha.js';
import {simularClassificacoesMundoTecnico} from '../treinador/classificacoesMundoTecnico.js';
import {anoRegistroTemporada,CLUBES,LIGAS,NACIONALIDADES,ESTADUAIS,PALMARES_HISTORICO,nomeDosTitulos,palmaresInicialDe} from '../dados/data.js';
import {clubesParaCopas,copaNacionalMundo,COPAS_NACIONAIS,calcularVagasRapidas,nomeVaga,idContinental,classificacoesHistoricas} from '../competicoes/regrasCopasRapidas.js';
import {participantesInternacionaisEdicao,clubeInternacional} from '../competicoes/clubesInternacionais.js';
import {terceirosLibertadores,inscritosEdicao} from '../competicoes/repescagensPersistentes.js';
import {simularCampanhaCopa} from '../treinador/copasEscolha.js';
import {geradorTecnico} from '../treinador/momentosTecnico.js';
const clubeCanonico=nome=>({'Atlético Madrid':'Atlético de Madrid','Bayer Leverkusen':'Leverkusen'}[nome]||nome);
const n=x=>Number.isFinite(x)?Math.max(0,x):0;
const chave=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
export function nomeCanonico(nome){if(!nome)return nome;nome=nome.replace(/^Campeão(?:\s+d[ao])?\s+/i,'');return ({copabrasil:'Copa do Brasil',copadobrasil:'Copa do Brasil',copadorei:'Copa del Rey',copadafranca:'Coupe de France',copadaturquia:'Türkiye Kupası',uefachampionsleague:'Champions League',ligadoscampeoes:'Champions League',copadoscampeoeseuropeus:'Champions League',copadosclubescampeoeseuropeus:'Champions League',europeancup:'Champions League',copalibertadores:'Libertadores',uefaeuropaleague:'Europa League',copadauefa:'Europa League',uefacup:'Europa League',ligaeuropa:'Europa League',uefaconferenceleague:'Conference League',uefaeuropaconferenceleague:'Conference League',ligaconferencia:'Conference League',copasulamericana:'Copa Sul-Americana',sulamericana:'Copa Sul-Americana',copasudamericana:'Copa Sul-Americana',sudamericana:'Copa Sul-Americana',conmebolsudamericana:'Copa Sul-Americana',copaintercontinental:'Copa Intercontinental',intercontinentalcup:'Copa Intercontinental',toyotacup:'Copa Intercontinental',mundialdeclubesfifa:'Mundial de Clubes FIFA',fifaclubworldcup:'Mundial de Clubes FIFA',fifaclubworldchampionship:'Mundial de Clubes FIFA',mundialdeclubes:'Mundial de Clubes FIFA',copadomundodeclubesfifa:'Mundial de Clubes FIFA',copaintercontinentalfifa:'Copa Intercontinental FIFA',fifaintercontinentalcup:'Copa Intercontinental FIFA'})[chave(nome)]||nome;}
const idEdicao=(ano,nome)=>`${ano}|${chave(nomeCanonico(nome))}`;
const nacionais=new Set([...Object.values(COPAS_NACIONAIS),'Copa do Rei','Copa da França','Copa da Turquia']);
const regionais=new Set(Object.values(ESTADUAIS).map(x=>typeof x==='string'?x:x?.nome));
export const tipoTaca=nome=>regionais.has(nome)?'estadual':/Mundial|Intercontinental/i.test(nome)?'mundial':/Champions|Libertadores|Europa League|Conference|Sul-Americana|Concacaf/i.test(nome)?'continental':nacionais.has(nome)?'copa':'liga';
const historicosMundiaisDoClube = nome => [
 {nome:'Copa Intercontinental',edicoes:HISTORICO_COPA_INTERCONTINENTAL},
 {nome:'Mundial de Clubes FIFA',edicoes:HISTORICO_MUNDIAL_CLUBES_FIFA},
 {nome:'Copa Intercontinental FIFA',edicoes:HISTORICO_COPA_INTERCONTINENTAL_FIFA},
].flatMap(({nome:competencia,edicoes})=>{
 const anos=edicoes.filter(e=>e.campeoes.some(c=>c.clube===nome)).map(e=>e.ano).sort((a,b)=>a-b);
 return anos.length?[{nome:competencia,tipo:'mundial',inicial:anos.length,anosHistoricos:anos,historicoConhecido:true,
  fontes:['https://www.rsssf.org/tablest/toyota.html','https://rsssf.org/tablesf/fifawcc.html']}]:[];
});

// O cadastro antigo misturava títulos continentais distintos. Não rotular UEFA como Champions.
const anosDocumentados=(edicoes,clube)=>edicoes.filter(e=>e.campeoes.some(c=>c.clube===clube)).map(e=>e.ano).sort((a,b)=>a-b);
const CONTINENTAIS={Sevilla:{'Europa League':7},'Athletico-PR':{'Copa Sul-Americana':2},Parma:{'Europa League':2},'Schalke 04':{'Europa League':1},'Atlético de Madrid':{'Europa League':3,'Champions League':0}};
export function acervoInicial(nome){
 nome=clubeCanonico(nome);
 const clube=CLUBES.find(x=>x.nome===nome),regional=CLUBES_REGIONAIS_EXTRAS.find(x=>x.nome===nome),estado=clube?.estado||regional?.estado;
 const estaduais=historicosEstaduaisDoClube(nome).map(h=>({nome:h.nome,tipo:'estadual',inicial:h.quantidade,anosHistoricos:[...h.anos],fontes:h.fontes,historicoConhecido:true}));
 // Copas nacionais documentadas: garante consulta mesmo para clubes que
 // não têm elenco no jogo (e.g. Torreense, Wigan Athletic, Patronato).
 const copasDocumentadas=Object.values(HISTORICO_COPAS_NACIONAIS).flatMap(reg=>{
  const anos=reg.edicoes.filter(e=>e.campeoes.some(c=>c.clube===nome)).map(e=>e.ano).sort((a,b)=>a-b);
  return anos.length?[{nome:reg.nome,tipo:'copa',inicial:anos.length,
   anosHistoricos:anos,fontes:reg.fontes,historicoConhecido:true,historicoParcial:true}]:[];
 });
 // Ligas oficiais documentadas: preserva campeões mesmo fora do elenco jogável
 // e inclui títulos de divisões inferiores na vitrine dos clubes promovidos.
 const ligasDocumentadas=Object.values(HISTORICO_LIGAS).flatMap(reg=>{
  const anos=reg.edicoes.filter(e=>e.campeoes.some(c=>c.clube===nome)).map(e=>e.ano).sort((a,b)=>a-b);
  if(!anos.length)return [];
  return [{nome:reg.nome,tipo:'liga',inicial:anos.length,anosHistoricos:anos,
   fontes:[reg.fonte],historicoConhecido:true,historicoParcial:reg.cobertura!=='completa'}];
 });
 if(!estaduais.length&&estado)estaduais.push({nome:ESTADUAIS[estado],tipo:'estadual',inicial:0,anosHistoricos:[],historicoConhecido:true});
 if(!clube){
  const total=totalLibertadoresHistoricas(nome);
  const libertadores=total?[{nome:'Libertadores',tipo:'continental',inicial:total,anosHistoricos:anosDocumentados(HISTORICO_LIBERTADORES,nome),historicoConhecido:true}]:[];
  const sulamericana=totalSulAmericanaHistoricas(nome);
  const copaSulamericana=sulamericana?[{nome:'Copa Sul-Americana',tipo:'continental',inicial:sulamericana,historicoConhecido:true}]:[];
  const champions=totalChampionsHistoricas(nome);
  const campeoesEuropa=champions?[{nome:'Champions League',tipo:'continental',inicial:champions,historicoConhecido:true}]:[];
  const europa=totalEuropaLeagueHistoricas(nome);
  const campeoesUEFA=europa?[{nome:'Europa League',tipo:'continental',inicial:europa,historicoConhecido:true}]:[];
  const conference=totalConferenceHistoricas(nome);
  const campeoesConference=conference?[{nome:'Conference League',tipo:'continental',inicial:conference,historicoConhecido:true}]:[];
  const brasil=totalCopaBrasilHistoricas(nome);
  const copaBrasil=brasil?[{nome:'Copa do Brasil',tipo:'copa',inicial:brasil,anosHistoricos:anosDocumentados(HISTORICO_COPA_BRASIL,nome),historicoConhecido:true}]:[];
  const mundiais=historicosMundiaisDoClube(nome);
  return {tacas:[...libertadores,...copaSulamericana,...campeoesEuropa,...campeoesUEFA,...campeoesConference,...copaBrasil,...mundiais,...copasDocumentadas,...ligasDocumentadas,...estaduais],conhecido:!!copasDocumentadas.length||!!ligasDocumentadas.length||!!estaduais.length||total>0||sulamericana>0||champions>0||europa>0||conference>0||brasil>0||mundiais.length>0};
 }
 const p=palmaresInicialDe(clube),nomes=nomeDosTitulos(clube.liga),itens=[];
 // O identificador oficial da copa deve ser igual ao usado pelos campeões da base.
 nomes.copa=nomeCanonico(nomes.copa);
 const temCadastroOficial=!!(PALMARES_HISTORICO[nome]||PALMARES_HISTORICO[{'Atlético de Madrid':'Atlético Madrid',Leverkusen:'Bayer Leverkusen'}[nome]]);
 for(const tipo of ['liga','copa','mundial'])if(nomes[tipo]){
  // O PALMARES_HISTORICO antigo guardava um total mundial agregado.
  // As competições abaixo substituem essa linha pela contagem por torneio.
  if(tipo==='mundial')continue;
  const ligaDoc=tipo==='liga'?ligasDocumentadas.find(t=>t.nome===nomes.liga):null;
  const copaDoc=tipo==='copa'?copasDocumentadas.find(t=>t.nome===nomes.copa):null;
  // O número cadastrado manualmente é do campeonato nacional completo;
  // para clubes sem esse registro, nunca exibir estimativas de força
  // como se fossem títulos reais: usar somente as edições comprovadas.
  // Nas divisões de acesso, o palmarés genérico baseado na força do clube
  // não é evidência de campeão. Usar apenas edições documentadas, inclusive
  // quando o clube tem cadastro manual de outros títulos (ex.: Ponte Preta).
  const divisaoAcesso=tipo==='liga'&&/^(Brasileirão Série [BCD]|Championship|LaLiga 2|Serie B \(Itália\)|2\. Bundesliga|Ligue 2|Liga Portugal 2)$/.test(nomes.liga);
  const inicial=tipo==='copa'&&nomes[tipo]==='Copa do Brasil'
   ?totalCopaBrasilHistoricas(nome):tipo==='copa'&&HISTORICO_COPAS_NACIONAIS[nomes.copa]
   ?(copaDoc?.inicial||0):divisaoAcesso
   ?(ligaDoc?.inicial||0):tipo==='liga'&&HISTORICO_LIGAS[nomes.liga]?.cobertura==='completa'
   ?(ligaDoc?.inicial||0):tipo==='liga'&&ligaDoc&&!temCadastroOficial
   ?ligaDoc.inicial:tipo==='liga'&&!temCadastroOficial?0:tipo==='liga'?Math.max(n(p[tipo]),ligaDoc?.inicial||0):n(p[tipo]);
  itens.push({nome:nomes[tipo],tipo,inicial,
   ...(ligaDoc?{anosHistoricos:ligaDoc.anosHistoricos,fontes:ligaDoc.fontes,
    historicoParcial:ligaDoc.historicoParcial,historicoConhecido:true}:{}),
   ...(tipo==='copa'&&nomes.copa==='Copa do Brasil'?{anosHistoricos:anosDocumentados(HISTORICO_COPA_BRASIL,nome),historicoConhecido:true}:{}),
   ...(copaDoc?{anosHistoricos:copaDoc.anosHistoricos,fontes:copaDoc.fontes,
    historicoParcial:true,historicoConhecido:true}:{})});
 }
 for(const ligaDoc of ligasDocumentadas)
  if(!itens.some(t=>t.nome===ligaDoc.nome))itens.push(ligaDoc);
 for(const copaDoc of copasDocumentadas)
  if(!itens.some(t=>t.nome===copaDoc.nome))itens.push(copaDoc);
 // Os títulos da antiga primeira divisão inglesa são distintos da Premier
 // League (iniciada em 1992/93); clubes conservam todo o palmarés nacional.
 if(clube.liga==='inglaterra'&&temCadastroOficial){
  const pl=totalLigaHistorica('Premier League',nome),anteriores=Math.max(0,n(p.liga)-pl);
  if(anteriores)itens.push({nome:'Football League First Division',tipo:'liga',
   inicial:anteriores,historicoConhecido:true,historicoParcial:true,
   fontes:['https://www.premierleague.com/en/premier-league-explained']});
 }
 const continentais={...(CONTINENTAIS[nome]||{[nomes.continental||'Títulos continentais']:n(p.continental)})};
 // A contagem da Libertadores é a oficial até 2026, não a estimativa
 // de força de um clube nem apenas os títulos brasileiros cadastrados.
 if(['brasileirao','serieB','serieC','serieD','argentina','sulamericano'].includes(clube.liga)){
  if(!CONTINENTAIS[nome])delete continentais[nomes.continental||'Títulos continentais'];
  if(!CONTINENTAIS[nome]||totalLibertadoresHistoricas(nome)>0)continentais.Libertadores=totalLibertadoresHistoricas(nome);
 }
 // O palmarés da Sul-Americana é independente da Libertadores e do total
 // continental genérico. Aplica-se inclusive a times sem títulos da Libertadores.
 const sulamericana=totalSulAmericanaHistoricas(nome);
 if(sulamericana||Object.hasOwn(continentais,'Copa Sul-Americana'))
   continentais['Copa Sul-Americana']=sulamericana;
 // Inclui o torneio desde 1956 e substitui totais antigos (ex.: PSG=1)
 // apenas para a Champions; demais continentais têm registro separado.
 const champions=totalChampionsHistoricas(nome);
 if(champions||nomes.continental==='Champions League'||Object.hasOwn(continentais,'Champions League'))
   continentais['Champions League']=champions;
 // A Copa UEFA/Europa League é outro torneio, não se soma na Champions.
 const europa=totalEuropaLeagueHistoricas(nome);
 if(europa||Object.hasOwn(continentais,'Europa League'))
   continentais['Europa League']=europa;
 // Conference independente das outras duas competições UEFA.
 const conference=totalConferenceHistoricas(nome);
 if(conference||Object.hasOwn(continentais,'Conference League'))
   continentais['Conference League']=conference;
 for(const [competicao,quantidade]of Object.entries(continentais))itens.push({nome:competicao,tipo:'continental',inicial:quantidade,...(competicao==='Libertadores'?{anosHistoricos:anosDocumentados(HISTORICO_LIBERTADORES,nome)}:{})});
 itens.push(...estaduais,...historicosMundiaisDoClube(nome));
 // Clubes promovidos ao catálogo jogável não perdem o reconhecimento dos
 // estaduais históricos: quando são suas únicas taças, mostre-as em primeiro lugar.
 if(estaduais.some(t=>t.inicial>0)&&!itens.some(t=>t.tipo!=='estadual'&&t.inicial>0))
  itens.splice(0,itens.length,...estaduais,...itens.filter(t=>t.tipo!=='estadual'));
 for(const t of itens)if(t.tipo!=='estadual')t.historicoConhecido=!!(t.historicoConhecido||PALMARES_HISTORICO[nome]||CONTINENTAIS[nome]||totalLibertadoresHistoricas(nome)>0||totalSulAmericanaHistoricas(nome)>0||totalChampionsHistoricas(nome)>0||totalEuropaLeagueHistoricas(nome)>0||totalConferenceHistoricas(nome)>0||totalCopaBrasilHistoricas(nome)>0||PALMARES_HISTORICO[{'Atlético de Madrid':'Atlético Madrid',Leverkusen:'Bayer Leverkusen'}[nome]]);
 return {tacas:itens,conhecido:!!(copasDocumentadas.length||ligasDocumentadas.length||estaduais.some(t=>t.inicial>0)||historicosMundiaisDoClube(nome).length>0||PALMARES_HISTORICO[nome]||totalLibertadoresHistoricas(nome)>0||totalSulAmericanaHistoricas(nome)>0||totalChampionsHistoricas(nome)>0||totalEuropaLeagueHistoricas(nome)>0||totalConferenceHistoricas(nome)>0||totalCopaBrasilHistoricas(nome)>0||PALMARES_HISTORICO[{"Atlético de Madrid":"Atlético Madrid",Leverkusen:"Bayer Leverkusen"}[nome]])};
}
function inserir(mapa,e){if(e?.clube&&e?.nome&&Number.isFinite(e.ano)&&!e.pendente)mapa.set(idEdicao(e.ano,e.nome),{ano:e.ano,nome:nomeCanonico(e.nome),clube:clubeCanonico(e.clube),tipo:e.tipo||tipoTaca(e.nome),...(e.voce?{voce:true}:{})});}
// No rápido antigo, campeaoLiga era o NOME do vencedor; no completo, é booleano.
export function vencedorLigaRegistrado(a,treinador=false){
 if(a?.interrompida)return null;
 const vencedor=typeof a?.vencedorLiga==='string'?a.vencedorLiga:typeof a?.campeaoLiga==='string'?a.campeaoLiga:null;
 if(vencedor)return clubeCanonico(vencedor);
 const clube=typeof a?.clube==='string'?a.clube:a?.clube?.nome;
 if(a?.campeaoLiga===true&&!(Number.isFinite(a.posLiga)&&a.posLiga!==1))return clubeCanonico(clube);
 if(treinador&&a?.posicao===1)return clubeCanonico(clube);
 return null;
}
export function conquistouLiga(a){const clube=typeof a?.clube==='string'?a.clube:a?.clube?.nome;return !!clube&&vencedorLigaRegistrado(a)===clubeCanonico(clube);}
export function normalizarCampeaoLiga(a){
 if(!a||typeof a.campeaoLiga!=='string')return a;
 const vencedor=vencedorLigaRegistrado(a),clube=clubeCanonico(typeof a.clube==='string'?a.clube:a.clube?.nome);
 const corrigido={...a,vencedorLiga:vencedor,campeaoLiga:!!vencedor&&vencedor===clube};
 if(!corrigido.campeaoLiga&&a.feitosHistoricos){const nome=nomeCanonico(a.ligaNome||LIGAS[a.ligaId||a.liga]?.nome);corrigido.feitosHistoricos=a.feitosHistoricos.filter(f=>nomeCanonico(f.nome)!==nome||f.clube&&clubeCanonico(f.clube)!==clube);}
 return corrigido;
}
function eventosTemporada(c,a,treinador=false){
 a={...a,ano:anoRegistroTemporada(c,a)??undefined};
 const out=[],clube=a.clube||c.clube?.nome||c.clubeNome,nomes=nomeDosTitulos(a.ligaId||a.liga||CLUBES.find(x=>x.nome===clube)?.liga);
 if(a.tipoEquipe==='selecao')return out;
 for(const t of a.torneios||[])if(t.campeao&&!t.finalPendente&&!tituloCopaInvalido(a,t.nome,t.campeao))out.push({ano:a.ano,nome:t.nome,tipo:t.tipo,clube:t.campeao,voce:tipoSelecao(t.tipo)?!!provaTituloSelecao(a,c)&&provaTituloSelecao(a,c).pais===t.campeao:t.campeao===clube});
 for(const t of a.titulos||[])if(typeof t==='object'&&!tituloCopaInvalido(a,t.nome,clube)&&!['bolaOuro','botaOuro','copaMundo','continentalSelecao','premio'].includes(t.tipo))out.push({ano:a.ano,nome:t.nome,tipo:t.tipo,clube,voce:true});
 for(const valor of [...(a.titulosConquistados||[]),...(a.titulosLista||[])]){const limpo=nomeCanonico(valor),nome=limpo==='Copa Nacional'?nomes.copa:limpo;if(!tituloCopaInvalido(a,nome,clube)&&!/Copa do Mundo|Eurocopa|Copa América|Bola de Ouro|Bota de Ouro/i.test(nome))out.push({ano:a.ano,nome,clube,voce:true});}
 const vencedor=vencedorLigaRegistrado(a,treinador);if(vencedor)out.push({ano:a.ano,nome:a.ligaNome||LIGAS[a.ligaId||a.liga]?.nome||nomes.liga,clube:vencedor,tipo:'liga',voce:clubeCanonico(clube)===vencedor});
 for(const [campo,tipo]of [['copaNacional','copa'],['continental','continental'],['mundial','mundial'],['estadual','estadual']])if(a[campo]?.titulo&&!tituloCopaInvalido(a,a[campo].nome||nomes[tipo],clube))out.push({ano:a.ano,nome:a[campo].nome||nomes[tipo]||(tipo==='estadual'?ESTADUAIS[CLUBES.find(cl=>cl.nome===clube)?.estado]:null),clube,tipo,voce:true});
 for(const [liga,t]of Object.entries(a.classificacoesMundo||{})){const campeao=historiaV2Titulo(c.tecnico)&&liga==='serieC'?provaTituloSerieCHistoria(t.edicaoSerieC)?.campeao:t.edicaoSerieC?.campeao||t.classificacao?.[0]?.nome;if(campeao)out.push({ano:a.ano,nome:LIGAS[liga]?.nome||liga,tipo:'liga',clube:campeao,voce:campeao===clube});}
 if(historiaV2Titulo(c.tecnico)&&a.classificacoesMundo?.serieC){const prova=provaTituloSerieCHistoria(a.classificacoesMundo.serieC.edicaoSerieC);return out.filter(e=>!nomeSerieCHistoria(e.nome)||(prova&&e.clube===prova.campeao));}
 return out;
}
/** Um título legado da liga não pode contrariar a posição efetiva do clube na edição. */
function tituloCopaInvalido(a,nome,clube){
 const t=(a.torneios||[]).find(t=>nomeCanonico(t.nome)===nomeCanonico(nome));
 if(!t)return false;
 const participante=tipoSelecao(t.tipo)?(t.selecao||a.copa?.label||a.copaCompartilhada?.usuario):(typeof a.clube==='string'?a.clube:a.clube?.nome);
 const eliminado=!!participante&&clubeCanonico(clube)===clubeCanonico(participante)&&/eliminad|\d+º na fase de grupos/i.test(t.faseUsuario||'');
 return eliminado||!!t.campeao&&clubeCanonico(t.campeao)!==clubeCanonico(clube);
}
function tituloLigaLegadoInvalido(c,e,temporadas=c.temporadas||[]){
 if([...(temporadas||[]),...(c.tecnico?.temporadas||[])].some(a=>a?.ano===e?.ano&&a&&tituloCopaInvalido(a,e.nome,e.clube)))return true;
 if(!e?.clube||!e?.nome||!Number.isFinite(e.ano))return false;
 return [...(temporadas||[]),...(c.tecnico?.temporadas||[])].some(a=>{
  if(!a||a.ano!==e.ano)return false;
  const clube=clubeCanonico(typeof a.clube==='string'?a.clube:a.clube?.nome||c.clubeNome);
  if(clube!==clubeCanonico(e.clube))return false;
  const nomeLiga=a.ligaNome||LIGAS[a.ligaId||a.liga]?.nome;
  if(!nomeLiga||chave(nomeCanonico(nomeLiga))!==chave(nomeCanonico(e.nome)))return false;
  return (Number.isFinite(a.posLiga)&&a.posLiga!==1)||a.campeaoLiga===false
   ||(typeof a.campeaoLiga==='string'&&clubeCanonico(a.campeaoLiga)!==clube)
   ||(typeof a.vencedorLiga==='string'&&clubeCanonico(a.vencedorLiga)!==clube);
 });
}
export function eventosConhecidos(c,temporadas=c.temporadas||[]){
 const mapa=new Map();for(const e of c.historiaFutebol?.titulos||[])if(!tituloLigaLegadoInvalido(c,e,temporadas))inserir(mapa,e);
 for(const a of temporadas)for(const e of eventosTemporada(c,a))inserir(mapa,e);
 for(const a of Array.isArray(c.tecnico?.temporadas)?c.tecnico.temporadas:[])for(const e of eventosTemporada(c,a,true))inserir(mapa,e);
 for(const t of c.lista||[])if(t.clube&&t.clube!=='Individual'&&CLUBES.some(x=>x.nome===clubeCanonico(t.clube))&&!tituloLigaLegadoInvalido(c,t,temporadas))inserir(mapa,t);
 return [...mapa.values()].sort((a,b)=>a.ano-b.ano||a.nome.localeCompare(b.nome));
}
/** Repara apenas a interpretação ambígua da liga, preservando as demais conquistas e estatísticas. */
export function corrigirCampeoesLiga(c){
 if(!Array.isArray(c?.temporadas))return c;
 const legado=c.temporadas.some(t=>typeof t.campeaoLiga==='string');
 const temporadas=legado?c.temporadas.map(normalizarCampeaoLiga):c.temporadas;
 const normalizado=legado?{...c,temporadas}:c;
 const titulos=c.historiaFutebol?.titulos;
 const corrigidos=Array.isArray(titulos)?titulos.filter(e=>!tituloLigaLegadoInvalido(normalizado,e,temporadas)):null;
 if(!legado&&(!corrigidos||corrigidos.length===titulos.length))return c;
 return {...normalizado,...(corrigidos?{historiaFutebol:{...c.historiaFutebol,titulos:corrigidos}}:{})};
}
const tipoSelecao=t=>t==='copaMundo'||t==='continentalSelecao';
const paisDoAtleta=(a,c={})=>a.copa?.label||a.copaCompartilhada?.usuario||NACIONALIDADES.find(n=>n.id===(a.copa?.nac||c.nac||c.nacionalidade))?.label;
/** A prova vem exclusivamente da campanha pessoal, nunca de uma edição simulada pela IA. */
export function provaTituloSelecao(a,c={}){
 if(!a)return null;
 const k=a.copa,s=a.selecao,p=a.copaCompartilhada;
 const tipo=k?.tipo||p?.tipo||s?.tipo||(k?.nome==='Copa do Mundo'?'copaMundo':null);
 if(!tipoSelecao(tipo))return null;
 const nome=k?.nome||p?.nome||s?.nome||(tipo==='copaMundo'?'Copa do Mundo':null),pais=paisDoAtleta(a,c);
 if(!nome||!pais)return null;
 const resumo=(a.torneios||[]).find(t=>tipoSelecao(t.tipo)&&nomeCanonico(t.nome)===nomeCanonico(nome)&&!t.finalPendente);
 // A confirmação explícita da campanha compartilhada prevalece sobre flags antigas.
 if(p?.fase==='fim'&&!p.resultado&&p.usuario&&p.campeao){
  return p.usuario===pais&&p.campeao===pais&&k?.convocado?{tipo,nome,pais,resumo}:null;
 }
 if(resumo?.campeao&&resumo.campeao!==pais)return null;
 const confirmou=k?.convocado&&k.fim&&k.campeao===true||s?.convocado&&s.campeao===true&&s.resultado==='Campeão';
 return confirmou?{tipo,nome,pais,resumo}:null;
}
/** Compare a seleção com sua própria edição; nunca com o clube do atleta. */
export function normalizarTitulosCopas(a,c={}){
 if(!a)return a;
 const clube=typeof a.clube==='string'?a.clube:a.clube?.nome,pais=paisDoAtleta(a,c);
 const orig=a.titulos||[];
 let titulos=orig.filter(t=>typeof t!=='object'||(tipoSelecao(t.tipo)?(!pais||!tituloCopaInvalido(a,t.nome,pais)):!tituloCopaInvalido(a,t.nome,clube)));
 const prova=provaTituloSelecao(a,c);
 if(prova&&!titulos.some(t=>t.tipo===prova.tipo&&nomeCanonico(t.nome)===nomeCanonico(prova.nome)))titulos=[...titulos,{tipo:prova.tipo,nome:prova.nome}];
 return titulos.length===orig.length&&titulos.every((t,i)=>t===orig[i])?a:{...a,titulos};
}
/** Recupera conquistas confirmadas de temporadas encerradas sem repetir a simulação. */
export function corrigirTitulosSelecaoLegados(c){
 if(!Array.isArray(c?.temporadas))return c;
 let mudou=false;
 const lista=[...(c.lista||[])],historicos=[...(c.historiaFutebol?.titulos||[])],titulos={...c.titulos},provas=new Map();
 const temporadas=c.temporadas.map(a=>{
  const prova=provaTituloSelecao(a,c);if(!prova||!Number.isFinite(a.ano))return a;
  const {tipo,nome,pais}=prova,mesma=e=>e.ano===a.ano&&nomeCanonico(e.nome)===nomeCanonico(nome);
  provas.set(idEdicao(a.ano,nome),prova);
  const anteriores=lista.filter(e=>mesma(e)&&e.tipo===tipo);
  const ordinal=lista.filter(e=>e.tipo===tipo&&nomeCanonico(e.nome)===nomeCanonico(nome)&&e.ano<a.ano).length+1;
  let k=normalizarTitulosCopas(a,c);
  if(k!==a){k={...k,titulos:k.titulos.map(t=>t.tipo===tipo&&nomeCanonico(t.nome)===nomeCanonico(nome)&&!t.n?{...t,n:ordinal,primeiro:lista.length===0}:t)};mudou=true;}
  if(anteriores.length===0){lista.push({ano:a.ano,nome,tipo,clube:pais});mudou=true;}
  else if(anteriores.length!==1||anteriores[0].clube!==pais){
   for(let i=lista.length-1;i>=0;i--)if(mesma(lista[i])&&lista[i].tipo===tipo)lista.splice(i,1);
   lista.push({ano:a.ano,nome,tipo,clube:pais});mudou=true;
  }
  const registros=historicos.filter(mesma);
  if(registros.length!==1||registros[0].clube!==pais||registros[0].voce!==true){
   for(let i=historicos.length-1;i>=0;i--)if(mesma(historicos[i]))historicos.splice(i,1);
   historicos.push({ano:a.ano,nome,tipo,clube:pais,voce:true});mudou=true;
  }
  return k;
 });
 for(const tipo of ['copaMundo','continentalSelecao']){
  const total=lista.filter(e=>e.tipo===tipo).length;
  if(total>(titulos[tipo]||0)){titulos[tipo]=total;mudou=true;}
 }
 // Reconcile a contradictory archived edition only from the actual saved final.
 // Never simulate a new final or overwrite a valid archive with an incomplete summary.
 let mudouArquivo=false;
 const edicoes=(c.universo?.edicoes||[]).map(e=>{
  const p=provas.get(idEdicao(e.ano,e.nome));if(!p||e.campeao===p.pais)return e;
  const t=p.resumo;if(!t||t.campeao!==p.pais)return e;
  const final=(t.fases||[]).filter(f=>/^final$/i.test(f.fase||'')).flatMap(f=>f.jogos||[]).find(j=>j.vencedor===p.pais&&[j.casa,j.fora].includes(p.pais)&&Number.isFinite(j.golsCasa)&&Number.isFinite(j.golsFora));
  if(!final)return e;
  const oficiais=jogosDaCampanha(t);
  // Preserve existing individual records for identical matches only.
  const chaveJogo=j=>JSON.stringify([j.casa,j.fora,j.golsCasa,j.golsFora,j.vencedor||null]);
  const antigos=new Map(jogosDaEdicao(e).map(j=>[chaveJogo(j),j]));
  const jogos=oficiais.map(j=>{const antigo=antigos.get(chaveJogo(j));return antigo?{...antigo,...j}:j;});
  mudouArquivo=true;
  return {...e,campeao:p.pais,vice:final.casa===p.pais?final.fora:final.casa,classificacao:t.classificacao||[],grupos:(t.grupos||[]).map(g=>({grupo:g.grupo,classificacao:g.classificacao||[]})),jogos:compactarJogos(jogos,{arquivarSumulas:true})};
 });
 if(!mudou&&!mudouArquivo)return c;
 return {...c,temporadas,lista:lista.sort((a,b)=>a.ano-b.ano),titulos,historiaFutebol:{...c.historiaFutebol,titulos:historicos},...(mudouArquivo?{universo:{...c.universo,edicoes}}:{})};
}
/** Repair only contradictions proven by a saved preliminary defeat. Never
 * invent a past champion or re-play an already closed season on loading. */
export function corrigirEliminacoesPreLegadas(c){
 if(!Array.isArray(c?.temporadas))return c;
 const provas=new Map(),retirados=new Map();
 const temporadas=c.temporadas.map(a=>{
  const clube=typeof a?.clube==='string'?a.clube:a?.clube?.nome;
  if(!clube)return a;
  let nova=a;
  for(const t of a.torneios||[]){
   if(!/eliminado na pré-classificação/i.test(t.faseUsuario||''))continue;
   const pre=(t.fases||[]).filter(f=>/pré-classificação continental/i.test(f.fase||'')).flatMap(f=>f.jogos||[]);
   if(!pre.some(j=>[j.casa,j.fora].includes(clube)&&j.vencedor&&j.vencedor!==clube))continue;
   const id=idEdicao(a.ano,t.nome),completo=!!t.campeao&&t.campeao!==clube&&(t.fases||[]).some(f=>f.fase==='Final'&&f.jogos?.some(j=>j.vencedor===t.campeao));
   provas.set(id,{a,t,clube,completo});
   const titulos=(nova.titulos||[]).filter(x=>typeof x!=='object'||idEdicao(a.ano,x.nome)!==id);
   for(const x of nova.titulos||[])if(typeof x==='object'&&idEdicao(a.ano,x.nome)===id)retirados.set(id,x.tipo);
   if(titulos.length!==(nova.titulos||[]).length)nova={...nova,titulos};
  }
  return nova;
 });
 if(!provas.size)return c;
 const invalido=e=>{const p=provas.get(idEdicao(e.ano,e.nome));return p&&(!p.completo||clubeCanonico(e.clube)!==clubeCanonico(p.t.campeao));};
 const lista=(c.lista||[]).filter(e=>!invalido(e));
 const titulos={...c.titulos};
 for(const e of c.lista||[])if(invalido(e)&&!retirados.has(idEdicao(e.ano,e.nome)))retirados.set(idEdicao(e.ano,e.nome),e.tipo);
 for(const tipo of retirados.values())if(Number.isFinite(titulos[tipo]))titulos[tipo]=Math.max(0,titulos[tipo]-1);
 const antigos=c.universo?.edicoes||[];
 let mudouArquivo=false;
 const edicoes=antigos.map(e=>{
  const p=provas.get(idEdicao(e.ano,e.nome));if(!p)return e;
  const oficiais=jogosDaCampanha(p.t),jogos=jogosDaEdicao(e,{incluirSumulas:false});
  const chaveJogo=j=>JSON.stringify([j.casa,j.fora,j.golsCasa,j.golsFora]);
  const chaves=new Set(oficiais.map(chaveJogo));
  const voltou=jogos.some(j=>[j.casa,j.fora].includes(p.clube)&&!chaves.has(chaveJogo(j)));
  if(!voltou&&e.campeao!==p.clube&&(!p.completo||e.campeao===p.t.campeao))return e;
  mudouArquivo=true;
  return {...e,campeao:p.completo?p.t.campeao:null,vice:p.completo?p.t.vice:null,classificacao:p.t.classificacao||[],grupos:(p.t.grupos||[]).map(g=>({grupo:g.grupo,classificacao:g.classificacao||[]})),jogos:compactarJogos(oficiais,{arquivarSumulas:true}),...(p.completo?{}:{historicoIncompleto:true,motivoHistoricoIncompleto:'Resultados posteriores à eliminação não são confiáveis'})};
 });
 const historicos=(c.historiaFutebol?.titulos||[]).filter(e=>!invalido(e));
 for(const [id,p] of provas)if(p.completo&&!historicos.some(e=>idEdicao(e.ano,e.nome)===id))historicos.push({ano:p.a.ano,nome:nomeCanonico(p.t.nome),tipo:p.t.tipo,clube:p.t.campeao});
 const mudou=temporadas.some((a,i)=>a!==c.temporadas[i])||lista.length!==(c.lista||[]).length||historicos.length!==(c.historiaFutebol?.titulos||[]).length||mudouArquivo||historicos.some((e,i)=>e!==c.historiaFutebol?.titulos?.[i]);
 if(!mudou)return c;
 return {...c,temporadas,lista,titulos,...(c.historiaFutebol?{historiaFutebol:{...c.historiaFutebol,titulos:historicos}}:{}),...(mudouArquivo?{universo:{...c.universo,edicoes}}:{})};
}
export function simularMundo(c,a,{preservarTorneios=false}={}){
 const ligas=c.tecnico?.ligasMundo||c.ligas,clubes=clubesDoMundo(c,clubesParaCopas(ligas)),anterior=c.tecnico?.temporadas?.find(t=>t.ano===a.ano-1);
 const vagas=(c.vagasInternacionaisAno===a.ano?c.vagasInternacionaisClubes:null)||anterior?.vagasInternacionaisProxima||(c.tecnico?.vagasInicioAno===a.ano?c.tecnico.vagasInicio:null)||calcularVagasRapidas({ano:a.ano-1,classificacoesMundo:classificacoesHistoricas(anterior,ligas),torneios:anterior?.torneios,ligasMundo:ligas,seed:c.tecnico?'treinador':'mundo',historiaV2:c.tecnico?.modalidade==='historia'&&c.tecnico?.motorTecnicoVersao===2}),out=[];
 a.torneiosMundo??=[];
 const conhecidos=new Map((a.torneios||[]).map(t=>[nomeCanonico(t.nome),t]));
 // Legacy quick-player seasons have a completed domestic cup summary but no full campaign.
 // Preserve its winner/runner-up and never simulate that edition again.
 const copa=a.copaNac;
 if(copa?.nome&&copa.campeao&&!copa.finalPendente&&!conhecidos.has(nomeCanonico(copa.nome))){
  const t={nome:copa.nome,tipo:'copa',ano:a.ano,campeao:copa.campeao,vice:copa.vice||null,faseUsuario:copa.fase,jogosUsuario:copa.jogos||[],historicoIncompleto:true};
  a.torneios=[...(a.torneios||[]),t];conhecidos.set(nomeCanonico(t.nome),t);
  a.torneiosMundo=a.torneiosMundo.filter(x=>nomeCanonico(x.nome)!==nomeCanonico(t.nome));
 }
 // A saved external edition is also authoritative on subsequent calls.
 for(const t of a.torneiosMundo)if(!conhecidos.has(nomeCanonico(t.nome))&&t.campeao&&!t.finalPendente)out.push({ano:a.ano,nome:t.nome,tipo:t.tipo,clube:t.campeao});
 const preservar=(nome)=>conhecidos.has(nomeCanonico(nome))||(a.torneiosMundo||[]).some(t=>nomeCanonico(t.nome)===nomeCanonico(nome))||preservarTorneios&&((a.competicoesPreservadas||[]).some(n=>nomeCanonico(n)===nomeCanonico(nome))||[a.copaNacional,a.continental,a.mundial].some(t=>t?.nome&&nomeCanonico(t.nome)===nomeCanonico(nome)));
 for(const [liga,nome]of Object.entries(COPAS_NACIONAIS)){
  const pool=clubes.filter(x=>x.pais===clubes.find(c=>c.liga===liga)?.pais);if(pool.length<2)continue;
  const rng=geradorTecnico(`mundo|${a.ano}|${liga}|tabela-anterior`),tabela=a.classificacoesMundo?.[liga]?.classificacao||(a.ligaId===liga&&a.tabelaLiga?.length?a.tabelaLiga.map(nome=>({nome})):null);
  const campeao=tabela?.[0]?.nome||clubes.filter(x=>x.liga===liga).map(x=>({...x,pontos:x.forca+(rng()+rng()-1)*8})).sort((x,y)=>y.pontos-x.pontos)[0]?.nome;
  if(campeao)out.push({ano:a.ano,nome:LIGAS[liga]?.nome||liga,tipo:'liga',clube:campeao});
  if(preservar(nome))continue;
  const camp=simularCampanhaCopa({nome,tipo:'copa',usuario:pool[0].nome,forcaUsuario:pool[0].forca,clubes:pool,ano:a.ano,formato:'mata',seed:`${c.codigo}|${a.ano}|mundo|${nome}`});
  a.torneiosMundo.push(camp);
  out.push({ano:a.ano,nome,tipo:'copa',clube:camp.campeao});
 }
 for(const comp of ['champions','europa','conference','libertadores','sulamericana','asia','concacaf']){
  const nome=nomeVaga(comp);if(preservar(nome))continue;
  const sul=['libertadores','sulamericana'].includes(comp),europa=['champions','europa','conference'].includes(comp);
  const edicoes=[...(a.torneiosMundo||[]),...(a.torneios||[])].filter(t=>t.ano==null||t.ano===a.ano);
  const bloqueados=new Set();
  for(const t of edicoes){
   const id=idContinental(nomeCanonico(t.nome));
   if(id!==comp&&(sul&&['libertadores','sulamericana'].includes(id)||europa&&['champions','europa','conference'].includes(id)))for(const n of inscritosEdicao(t))bloqueados.add(n);
  }
  // Campanha expressa antiga pode só ter um resumo pessoal; não deixar
  // o clube entrar em outro torneio pela classificação recalculada.
  const pessoal=idContinental(nomeCanonico(a.continental?.nome));
  if(pessoal&&pessoal!==comp&&(sul&&['libertadores','sulamericana'].includes(pessoal)||europa&&['champions','europa','conference'].includes(pessoal)))bloqueados.add(a.clube);
  let pool=participantesInternacionaisEdicao(vagas,comp,a.ano,clubes).filter(x=>!bloqueados.has(x.nome)&&(!preservarTorneios||x.nome!==a.clube));
  let repescagem=[];
  if(comp==='sulamericana'){
   const lib=edicoes.findLast(t=>nomeCanonico(t.nome)==='Libertadores');
   repescagem=terceirosLibertadores(lib,a.ano).filter(nome=>nome!==lib?.campeao&&!(pessoal==='libertadores'&&nome===a.clube&&(a.titulos||[]).some(t=>nomeCanonico(t.nome)==='Libertadores'))).map(nome=>clubes.find(x=>x.nome===nome)||clubeInternacional(nome)||{nome,forca:lib?.forcas?.[nome]??60});
  }
  if(pool.length<2)continue;
  const camp=simularCampanhaCopa({nome,tipo:'continental',usuario:pool[0].nome,forcaUsuario:pool[0].forca,clubes:pool,ano:a.ano,formato:['champions','europa','conference'].includes(comp)?'liga':'grupos',repescagem,repescagemReal:comp==='sulamericana',seed:`${c.codigo}|${a.ano}|historia|${nome}`});
  if(repescagem.length===8)camp.repescagemOrigemHistoria={ano:a.ano,nome:'Libertadores',terceiros:repescagem.map(x=>x.nome)};
  a.torneiosMundo.push(camp);
  out.push({ano:a.ano,nome,tipo:'continental',clube:camp.campeao});
 }
 for(const t of [...simularEstaduaisMundo(c,a),...simularSelecoesMundo(c,a),...simularMundiaisMundo(c,a,clubes),...simularCopinhaMundo(c,a,clubes)]){a.torneiosMundo.push(t);out.push({ano:a.ano,nome:t.nome,tipo:t.tipo,clube:t.campeao});}
 return out;
}
/** Um registro por edição; os campeões efetivos prevalecem sobre o restante do mundo. */
export function registrarAnoHistoria(c,a,{modo='rapido'}={}){
 if(!Number.isFinite(a?.ano)||c.historiaFutebol?.anos?.includes(a.ano))return;
 const mapa=new Map(eventosConhecidos(c).map(e=>[idEdicao(e.ano,e.nome),e]));
 const anteriores=[...mapa.values()];
 if(modo==='rapido'){
  if(!a.classificacoesMundo)a.classificacoesMundo=simularClassificacoesMundoTecnico({clubes:clubesDoMundo(c).filter(x=>x.liga==='serieC'||!LIGAS[x.liga]?.naoJogavel),ligasMundo:c.tecnico?.ligasMundo||c.ligas,ano:a.ano,rng:geradorTecnico(`${c.codigo}|${a.ano}|ligas-arquivo`)});
  a.torneiosMundo=(a.torneiosMundo||[]).filter(t=>!(a.torneios||[]).some(x=>nomeCanonico(x.nome)===nomeCanonico(t.nome)));
  for(const e of simularMundo(c,a))inserir(mapa,e);
 }
 else for(const t of c.campeoesDaTemporada||[])inserir(mapa,{ano:a.ano,nome:t.nome||nomeDosTitulos(t.liga||CLUBES.find(x=>x.nome===t.clube)?.liga)[t.tipo],...t});
 for(const e of anteriores)if(e.ano!==a.ano||!tituloCopaInvalido(a,e.nome,e.clube))inserir(mapa,e);
 for(const [id,e] of mapa)if(e.ano===a.ano&&tituloCopaInvalido(a,e.nome,e.clube))mapa.delete(id);
 for(const e of eventosTemporada(c,a))inserir(mapa,e);
 if(historiaV2Titulo(c.tecnico)&&a.classificacoesMundo?.serieC){const prova=provaTituloSerieCHistoria(a.classificacoesMundo.serieC.edicaoSerieC);for(const [id,e] of mapa)if(e.ano===a.ano&&nomeSerieCHistoria(e.nome)&&(!prova||e.clube!==prova.campeao))mapa.delete(id);}
 const novos=[...mapa.values()].filter(e=>e.ano===a.ano&&e.voce&&acervoInicial(e.clube).tacas.some(t=>chave(t.nome)===chave(e.nome)&&t.historicoConhecido&&t.inicial===0)&&!anteriores.some(t=>t.clube===e.clube&&chave(t.nome)===chave(e.nome)&&t.ano<e.ano));
 a.feitosHistoricos=novos.map(e=>({id:`primeiro|${e.clube}|${chave(e.nome)}`,titulo:`A primeira ${e.nome} do ${e.clube}`,texto:`Você participou do primeiro título desta competição no acervo do clube.`,ano:a.ano,clube:e.clube,nome:e.nome}));
 c.historiaFutebol={...(c.historiaFutebol||{}),versao:1,desde:c.historiaFutebol?.desde??a.ano,anos:[...(c.historiaFutebol?.anos||[]),a.ano],titulos:[...mapa.values()]};
}
export function galeriaClube(c,nome,temporadas){
 nome=clubeCanonico(nome);
 const inicial=acervoInicial(nome),eventos=eventosConhecidos(c,temporadas).filter(x=>x.clube===nome),mapa=new Map(inicial.tacas.map(t=>[chave(t.nome),{...t,anos:[],suas:[]} ]));
 for(const e of eventos){const k=chave(e.nome);if(!mapa.has(k))mapa.set(k,{nome:e.nome,tipo:e.tipo,inicial:0,anos:[],suas:[]});const t=mapa.get(k);t.anos.push(e.ano);if(e.voce)t.suas.push(e.ano);}
 // Saves do modo completo já têm totais absolutos: não somar esses totais outra vez.
 const legado=c.estadoClubes?.[nome]?.palmares,nomes=nomeDosTitulos(CLUBES.find(x=>x.nome===nome)?.liga);
 for(const tipo of ['liga','copa','continental','mundial','estadual'])if(legado){
  const base=n(palmaresInicialDe(CLUBES.find(x=>x.nome===nome)||{})[tipo]);
  const delta=tipo==='estadual'&&!c.estadoClubes[nome].historicoEstadualVersao?n(legado[tipo]):n(legado[tipo])-base;
  const registrados=[...mapa.values()].filter(t=>t.tipo===tipo).reduce((s,t)=>s+t.anos.length,0);
  if(delta>registrados){const nomeTaca=nomes[tipo]||(tipo==='estadual'?ESTADUAIS[CLUBES.find(cl=>cl.nome===nome)?.estado]:tipo),k=chave(nomeTaca),t=mapa.get(k)||{nome:nomeTaca,tipo,inicial:0,anos:[],suas:[]};t.legado=delta-registrados;mapa.set(k,t);}
 }
 const tacas=[...mapa.values()].map(t=>({...t,total:t.inicial+t.anos.length+(t.legado||0)}));
 return {nome,conhecido:inicial.conhecido,tacas,total:tacas.reduce((s,t)=>s+t.total,0),eventos:eventsOrdenados(eventos),primeiros:tacas.filter(t=>t.historicoConhecido&&t.inicial===0&&t.anos.length&&!t.legado).map(t=>({...t,ano:Math.min(...t.anos)}))};
}
const eventsOrdenados=e=>[...e].sort((a,b)=>b.ano-a.ano);

// Referências datadas; não presumem atualização automática de recordes reais.
export const REFERENCIAS_INDIVIDUAIS=[
 {id:'ucl-gols',nome:'Artilheiro histórico da Champions',atleta:'Cristiano Ronaldo',valor:140,metrica:'gols',competicao:'Champions League',data:'2024-06',fonte:'https://www.uefa.com/uefachampionsleague/history/rankings/players/goals/'},
 {id:'ucl-jogos',nome:'Mais jogos na Champions',atleta:'Cristiano Ronaldo',valor:183,metrica:'jogos',competicao:'Champions League',data:'2024-06',fonte:'https://www.uefa.com/uefachampionsleague/history/rankings/players/appearances/'},
 {id:'bra-gols',nome:'Artilheiro histórico do Brasil',atleta:'Neymar',valor:80,metrica:'gols',nac:'BRA',data:'2026-11',fonte:'https://www.cbf.com.br/selecao-brasileira/noticias/noticias/selecao-masculina/selecao-brasileira-tem-2700-gols-marcados-na-historia'},
 {id:'ale-gols',nome:'Artilheiro histórico da Alemanha',atleta:'Miroslav Klose',valor:71,metrica:'gols',nac:'ALE',data:'2014-07',fonte:'https://www.dfb.de/'},
 {id:'ita-gols',nome:'Artilheiro histórico da Itália',atleta:'Luigi Riva',valor:35,metrica:'gols',nac:'ITA',data:'2024-06',fonte:'https://www.figc.it/'},
 {id:'esp-gols',nome:'Artilheiro histórico da Espanha',atleta:'David Villa',valor:59,metrica:'gols',nac:'ESP',data:'2024-06',fonte:'https://rfef.es/'},
 {id:'hol-gols',nome:'Artilheiro histórico dos Países Baixos',atleta:'Robin van Persie',valor:50,metrica:'gols',nac:'HOL',data:'2024-06',fonte:'https://www.knvb.com/'},
 {id:'bra-jogos',nome:'Mais jogos pelo Brasil',atleta:'Cafu',valor:142,metrica:'jogos',nac:'BRA',data:'2024-06',fonte:'https://www.fifa.com/'},
];
const campos=['jogos','gols','assist','cleanSheets','defesas'];
export function estatisticasHistoricas(c,temporadas=c.temporadas||[]){
 const comps=new Map(),clubes=new Map(),anos=new Set();let incompleto=false;
 const somar=(mapa,nome,r)=>{if(!nome)return;const t=mapa.get(nome)||{nome,jogos:0,gols:0,assist:0,cleanSheets:0,defesas:0,temDefesas:false};for(const k of campos)t[k]+=n(r[k]);if(Number.isFinite(r.defesas))t.temDefesas=true;mapa.set(nome,t);};
 for(const t of temporadas){const id=`${t.ano??t.idade}|${t.clube}`;if(anos.has(id))continue;anos.add(id);somar(clubes,t.clube,t);if(!t.porCompeticao?.length||(Number.isFinite(t.jogos)&&t.porCompeticao.reduce((s,r)=>s+n(r.jogos),0)<t.jogos))incompleto=true;for(const r of t.porCompeticao||[])somar(comps,nomeCanonico(r.nome),r);}
 const selecao={nome:NACIONALIDADES.find(x=>x.id===(c.nac||c.nacionalidade))?.label||c.nac||'Seleção',...Object.fromEntries(campos.map(k=>[k,n(c.selecao?.[k])])),temDefesas:Number.isFinite(c.selecao?.defesas)};
 const referencias=REFERENCIAS_INDIVIDUAIS.filter(r=>!r.nac||r.nac===(c.nac||c.nacionalidade)).map(r=>{const atual=r.nac?selecao[r.metrica]:comps.get(r.competicao)?.[r.metrica]||0;return {...r,atual,estado:atual>r.valor?'Superou na simulação':atual===r.valor?'Igualou na simulação':'Em busca'};});
 return {competicoes:[...comps.values()],clubes:[...clubes.values()],selecao,referencias,incompleto};
}
/** Distribuição da estatística simulada anual, conservando os totais do atleta. */
export function registrarEstatisticasCompeticoes(c,card){
 if(card.porCompeticao?.length)return;
 const campeonatos=card.torneios||[],linhas=[{nome:card.ligaNome||LIGAS[card.ligaId]?.nome||'Liga nacional',peso:Math.max(0,(card.tabelaLiga?.length||20)*2-2)},...campeonatos.map(t=>({nome:t.nome,peso:t.jogosUsuario?.length||0}))].filter(t=>t.peso>0);
 const totalPesos=linhas.reduce((s,t)=>s+t.peso,0);if(card.jogos>totalPesos)linhas.push({nome:'Outras partidas do clube',peso:card.jogos-totalPesos});
 const repartir=(total,pesos)=>{const soma=pesos.reduce((a,b)=>a+b,0);if(!soma)return pesos.map(()=>0);const bruto=pesos.map(p=>n(total)*p/soma),r=bruto.map(Math.floor),resto=Math.round(n(total))-r.reduce((a,b)=>a+b,0);bruto.map((x,i)=>({i,fracao:x-r[i]})).sort((a,b)=>b.fracao-a.fracao).slice(0,resto).forEach(x=>r[x.i]++);return r;};
 const jogos=repartir(card.jogos,linhas.map(t=>t.peso)),gols=repartir(card.gols,jogos),assist=repartir(card.assist,jogos),defesas=repartir(card.defesas,jogos),cs=repartir(card.cleanSheets,jogos);
 // Os números do atleta não podem ultrapassar os gols do seu clube naquela copa.
 for(let i=1;i<linhas.length;i++){const torneio=campeonatos.find(t=>t.nome===linhas[i].nome);if(!torneio?.jogosUsuario?.length)continue;const gp=torneio.jogosUsuario.reduce((s,j)=>s+n(j.casa===card.clube?j.golsCasa:j.golsFora),0);const excesso=Math.max(0,gols[i]-gp);gols[i]-=excesso;gols[0]+=excesso;const excessoA=Math.max(0,assist[i]-Math.max(0,gp-gols[i]));assist[i]-=excessoA;assist[0]+=excessoA;}
 card.porCompeticao=linhas.map((t,i)=>({nome:t.nome,jogos:jogos[i],gols:gols[i],assist:assist[i],...(Number.isFinite(card.defesas)?{defesas:defesas[i]}:{}),...(Number.isFinite(card.cleanSheets)?{cleanSheets:Math.min(jogos[i],cs[i])}:{}),origem:'distribuicao-simulada'}));
 // Defesas de lances efetivamente resolvidos; não estimar todos os chutes de uma partida.
 if(c.posicao==='GOL')card.defesasDecisivas=(card.momentos||[]).filter(m=>m.acertou&&(m.mini==='defesa'||m.decisaoJogo?.acao==='defender')).length;
}

export function registrarAtletasObservados(c,card,mundoAntes){
 const h=c.historiaFutebol;if(!h||h.atletasAno===card.ano)return;
 const anteriores=new Map((mundoAntes?.jogadores||[]).map(p=>[String(p.id),p]));
 const atletas={...(h.atletas||{})};
 const somar=(id,p)=>{const r=atletas[id]||{id,nome:p.nome,nac:p.nac,clube:p.clubeNome||card.clube,jogos:0,gols:0,assist:0,defesasDecisivas:0,defesas:0};atletas[id]={...r,nome:p.nome,nac:p.nac,clube:p.clubeNome||r.clube,jogos:r.jogos+n(p.jogos),gols:r.gols+n(p.gols),assist:r.assist+n(p.assist),defesasDecisivas:r.defesasDecisivas+n(p.defesasDecisivas),defesas:(r.defesas||0)+n(p.defesas),voce:!!p.voce};};
 for(const p of c.mundo?.jogadores||[]){
  const anterior=anteriores.get(String(p.id));
  // Inclua a despedida, não os números congelados de aposentadorias antigas.
  if(anterior?.aposentado)continue;
  const temporadaAtual=Number.isFinite(c.mundo?.temporada)&&p.temporadaEstatisticas===c.mundo.temporada;
  if(p.aposentado&&!anterior&&!temporadaAtual)continue;
  const linha={...p,ano:card.ano};
  simularDefesas({...p,codigo:`${c.codigo}|${p.id}`},linha);
  somar(String(p.id),linha);
 }
 somar('voce',{nome:c.nome,nac:c.nac,clubeNome:card.clube,...card,voce:true});h.atletas=atletas;h.atletasAno=card.ano;
}
export function lideresObservados(c,{nac,metrica='gols'}={}){return Object.values(c.historiaFutebol?.atletas||{}).filter(p=>(!nac||p.nac===nac)&&n(p[metrica])>0).sort((a,b)=>n(b[metrica])-n(a[metrica])||a.nome.localeCompare(b.nome)).slice(0,10);}

/** Novo atributo de temporada do goleiro, simulado uma vez e persistido. */
export function simularDefesas(c,card){
 if(c.posicao!=='GOL'||Number.isFinite(card.defesas))return;
 const rng=geradorTecnico(`${c.codigo||c.nome}|${card.ano??card.idade??c.ano??c.idade}|${card.clube||card.nome||'selecao'}|defesas`),nivel=c.attrs?.defesa??card.ovr??c.ovr??70;
 card.defesas=Array.from({length:Math.floor(n(card.jogos))},()=>Math.max(0,Math.floor(1+rng()*6+(nivel-70)/20))).reduce((a,b)=>a+b,0);
 card.origemDefesas='simulacao-temporada';
}

export function novosMarcosIndividuais(antes,c,card){
 const velhas=estatisticasHistoricas(antes),novas=estatisticasHistoricas(c,[...(c.temporadas||[]),card]);
 return novas.referencias.flatMap(r=>{const anterior=velhas.referencias.find(v=>v.id===r.id)?.atual||0;const superou=r.atual>r.valor&&anterior<=r.valor,igualou=r.atual===r.valor&&anterior<r.valor;if(!superou&&!igualou)return [];return [{id:`${r.id}|${superou?'superou':'igualou'}`,ano:card.ano,titulo:`${superou?'Superou':'Igualou'} ${r.atleta}: ${r.atual} ${r.metrica==='jogos'?'jogos':'gols'}`,texto:`${r.nome}. Marca de referência: ${r.valor} (${r.data}). Feito alcançado nesta simulação.`}];});
}
