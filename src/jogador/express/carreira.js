import {PILOTO_SUL,IDS_SUL_2027,LIGAS_SUL_2027} from '../../dados/ligasSul2027.js';
// Orquestrador anual independente do modo História.
// O catálogo é injetado para permitir testes e não carregar elencos completos.
import {precoTransferencia,saiLivre} from './economiaExpress.js';
import {FORCAS_2027} from '../../dados/forcas2027.js';
import {divisoesIniciaisPorAno,VAGAS_BRASIL_2027} from '../../dados/temporadaInicial2027.js';
import {premiacaoTecnicoExpress,premioPessoalTecnicoExpress,mudancaTecnicoExpress} from './premiosTecnico.js';
import {rngExpress,simularLigaExpress} from './motorAnual.js';
import {selecionarProjetosTecnico,reputacaoAposTemporadaTecnico} from '../../treinador/mercadoProfissionalV2.js';
import {criarMercadoTecnicosIA,avancarMercadoTecnicosIA,vagasMercadoTecnicosIA,trocarClubeMercadoIA,fecharJanelaMercadoIA} from '../../treinador/mercadoTecnicosIA.js';
import {selecoesExpressV2,ofertasSelecaoTecnicoExpress,simularSelecoesTecnicoExpress,merecimentoSelecaoExpress} from './selecoesTecnicoExpress.js';
import {iniciarUniversoTecnicoExpress,clubesUniversoTecnicoExpress,aplicarMomentoTecnicoExpress,atualizarUniversoTecnicoExpress,avaliarDiretoriaExpress} from './universoTecnico.js';
import {fasesClubesExpress,aplicarFasesClubesExpress} from './fasesClubes.js';
import {criarPerfilExpress,simularAtletaExpress,papelExpress} from './atleta.js';
import {clubesIniciaisExpress,ofertasTransferenciaExpress,interesseRenovacaoExpress,anosNoClubeExpress,ofertasEmprestimoExpress,mercadoOrigemExpress} from './mercado.js';
import {confronto,gruposExpress,faseLigaUefaExpress,playoffSerieBExpress,temporadaSelecaoExpress,copaNacionalExpress,estadualExpress,finalUnicaExpress} from './competicoes.js';
import {temporadaMagicaExpress,aplicarMagiaExpress,vagasSulAmericanaExpress,supercopasExpress,intercontinentalExpress} from './surpresas.js';
import {fecharHistoricoExpress,rankingPremioExpress,gerarRivaisPremiosExpress,premiosTemporadaExpress} from './legado.js';
import {selecaoComplementarExpress} from './selecoesJogadorExpress.js';

import {participantesEstadual} from '../../competicoes/estaduaisRapidos.js';
import {resolverSituacaoExpress,situacaoExpress} from './situacoes.js';
import {dilemaExpress,resolverDilemaExpress} from './dilemas.js';
import {legadoTorcidas,reencontroExpress} from './torcida.js';
import {resolverDilemaTecnicoExpress} from './dilemasTecnico.js';
export const TREINOS_EXPRESS=[
 {id:'equilibrio',nome:'Temporada equilibrada',desc:'Desenvolvimento e desempenho sem especialização.'},
 {id:'evolucao',nome:'Evoluir o nível',desc:'Mais potencial de crescimento, com maior risco de lesão.'},
 {id:'ataque',nome:'Foco ofensivo',desc:'Maior participação nos gols.'},
 {id:'preservar',nome:'Preservar o físico',desc:'Menor risco de lesões e declínio.'}
];
const PARES=[['brasileirao','serieB',4],['inglaterra','inglaterra2',3],['espanha','espanha2',3],['italia','italia2',3],['alemanha','alemanha2',2],['franca','franca2',2],['portugal','portugal2',2]];
// Abaixo da segunda divisão: sem estes pares ninguém cai nas ligas inferiores.
const PARES_BASE=[['serieB','serieC',4],['serieC','serieD',4],['inglaterra2','inglaterra3',3],['espanha2','espanha3',4],['italia2','italia3',3],['alemanha2','alemanha3',2],['franca2','franca3',2],['portugal2','portugal3',2]];
// Empurrão pequeno na votação: a Bola de Ouro segue rara, mas alcançável no auge.
const BONUS_BOLA_DE_OURO=5;
const paisDaLiga=id=>id.replace(/[23]$/,'');
const UEFA=['inglaterra','espanha','italia','alemanha','franca','portugal','holanda','turquia'];
const COPAS={...Object.fromEntries(IDS_SUL_2027.map(id=>[id,LIGAS_SUL_2027[id].copa])),brasileirao:'Copa do Brasil',argentina:'Copa Argentina',inglaterra:'FA Cup',espanha:'Copa del Rey',italia:'Coppa Italia',alemanha:'DFB-Pokal',franca:'Coupe de France',portugal:'Taça de Portugal',holanda:'KNVB Cup',turquia:'Copa da Turquia',arabia:'Copa do Rei Saudita'};
const fase=n=>({64:'32 avos',32:'16 avos',16:'Oitavas de final',8:'Quartas de final',4:'Semifinal',2:'Final'})[n]||n;
const limitar=(x,a,b)=>Math.max(a,Math.min(b,x));
// A versão acompanha a carreira, nunca o ano corrente de um save legado.
export function clubesAtuais(estado,cat){
 const vistos=new Set(),out=[];
 for(const c of cat.clubes){
  if(!c.nome||!Number.isFinite(c.forca)||vistos.has(c.nome))continue;
  const legado=!estado.ligasSul2027||(!estado.conmebol2027&&!PILOTO_SUL.includes(c.liga));
  if(legado&&c.novoSul)continue;
  const liga=estado.divisoes?.[c.nome]||(legado&&c.ligaAnterior)||c.liga;
  if(!cat.ligas[liga])continue;
  vistos.add(c.nome);
  out.push({...c,liga,forca:estado.baseClubes===2027?(FORCAS_2027[c.nome]??c.forca):c.forca});
 }
 return out;
}
function rankingInicial(clubes,ligas){
 const out={};for(const id of Object.keys(ligas))out[id]=clubes.filter(c=>c.liga===id).sort((a,b)=>b.forca-a.forca||a.nome.localeCompare(b.nome)).map(c=>c.nome);
 return out;
}
export function vagasExpress(ranking,clubes,campeoes=[],divisoes={},semente="abertura"){
 const mapa=new Map(clubes.map(c=>[c.nome,c])),vistos=new Set(),out={};
 const permanece=(n,id)=>mapa.has(n)&&(divisoes[n]||mapa.get(n).liga)===id;
 const grupos=UEFA.map(id=>(ranking[id]||[]).filter(n=>permanece(n,id)));
 const fila=[];for(let i=0;i<24;i++)for(const g of grupos)if(g[i])fila.push(g[i]);
 for(const nome of ['Champions League','Europa League','Conference League']){
 const europeu=t=>mapa.has(t.clube)&&UEFA.includes(paisDaLiga(mapa.get(t.clube).liga));
 const titulares=campeoes.filter(t=>t.tipo==='continental'&&europeu(t)&&(nome==='Champions League'?['Champions League','Europa League'].includes(t.nome):nome==='Europa League'&&t.nome==='Conference League')).map(t=>t.clube);
 const copas=nome==='Europa League'?campeoes.filter(t=>t.tipo==='copa'&&europeu(t)).map(t=>t.clube):[];
 const reserva=[...titulares,...copas];
 out[nome]=[...new Set([...reserva,...fila])].filter(n=>!vistos.has(n)).slice(0,36);out[nome].forEach(n=>vistos.add(n));
 }
 // Reservas de título antes da distribuição pelas ligas.
 // Priorizar campeões de copas nacionais efetivamente registrados, inclusive da segunda divisão.
 const sulAmericano=t=>mapa.has(t.clube)&&['brasileirao','serieB','serieC','serieD','argentina','sulamericano',...IDS_SUL_2027].includes(mapa.get(t.clube).liga);
 const titularesSul=campeoes.filter(t=>t.tipo==='continental'&&['Libertadores','Sudamericana','Sul-Americana','Copa Sul-Americana'].includes(t.nome)&&sulAmericano(t)).map(t=>t.clube);
 const reservaSul=[...titularesSul,...campeoes.filter(t=>t.tipo==='copa'&&['Copa do Brasil','Copa Argentina'].includes(t.nome)&&sulAmericano(t)).map(t=>t.clube)];
 const bra=(ranking.brasileirao||[]).filter(n=>permanece(n,'brasileirao')),arg=(ranking.argentina||[]).filter(n=>permanece(n,'argentina')),outros=(ranking.sulamericano||[]).filter(n=>permanece(n,'sulamericano'));

 const filas=IDS_SUL_2027.filter(id=>ranking[id]?.length).map(id=>(ranking[id]||[]).filter(n=>permanece(n,id)));
 if(filas.length===IDS_SUL_2027.length&&filas.every(f=>f.length>=4)){
  // Uma equipe por país disputa as vagas restantes. O próximo colocado
  // sempre vem da tabela, mesmo que outro clube tenha maior força.
  const diretos=new Set([...reservaSul,...filas.flatMap(f=>f.slice(0,2)),...bra.slice(0,6),...arg.slice(0,5)]);
  const rng=rngExpress(semente+'|pre-libertadores');
  const vagas=Math.max(0,32-diretos.size);
  let vivos=[bra,arg,...filas].map(f=>f.find(n=>!diretos.has(n))).filter(Boolean);
  while(vagas>0&&vivos.length>vagas){
   const sorteio=vivos.map(n=>({n,s:rng()})).sort((a,b)=>a.s-b.s).map(x=>x.n);
   const jogos=Math.min(Math.floor(vivos.length/2),vivos.length-vagas);
   vivos=sorteio.slice(2*jogos);
   for(let i=0;i<2*jogos;i+=2){
    const r=confronto(mapa.get(sorteio[i]),mapa.get(sorteio[i+1]),rng,{pernas:2});
    vivos.push(r.vencedor.nome);
   }
  }
  out.Libertadores=[...diretos,...vivos].slice(0,32);
  return out;
 }
 if(filas.length===PILOTO_SUL.length&&filas.every(f=>f.length>=4)){
  const grupos=[bra,arg,...filas,outros];
  const ordem=[...reservaSul];
  for(let i=0;i<Math.max(...grupos.map(g=>g.length));i++){
   for(const [j,fila] of grupos.entries()){
    if(i<[8,7,4,4,4,5][j]&&fila[i])ordem.push(fila[i]);
   }
  }
  out.Libertadores=[...new Set([...ordem,...grupos.flat()])].slice(0,32);
  return out;
 }
 const sul=[...reservaSul,...bra.slice(0,9),...arg.slice(0,9),...outros,...bra.slice(9).flatMap((n,i)=>[n,arg[i+9]].filter(Boolean)),...arg.slice(9)];
 out.Libertadores=[...new Set(sul.filter(n=>mapa.has(n)))].slice(0,32);
 // Vagas são uma aproximação experimental do catálogo. Não representam os coeficientes oficiais.
 return out;
}
function torneiosNacionais(clubes,usuario,semente){
 const resultados=[];
 for(const [principal,nome] of Object.entries(COPAS)){
  const segundo=PARES.find(p=>p[0]===principal)?.[1];
  const equipes=clubes.filter(c=>c.liga===principal||c.liga===segundo||(principal==='brasileirao'&&['serieC','serieD'].includes(c.liga))||(c.nome===usuario&&paisDaLiga(c.liga)===principal));
  if(equipes.length<2)continue;
  resultados.push(copaNacionalExpress({equipes,usuario,semente:semente+'|'+principal,nome}));
 }
 return resultados;
}
function classificarMundial(selecoes,semente){
 const rng=rngExpress(semente),cotas={UEFA:16,CAF:9,AFC:8,CONMEBOL:6,CONCACAF:6,OFC:1};
 const ordenadas=[...selecoes].sort((a,b)=>a.nome.localeCompare(b.nome)).map(s=>({...s,nota:s.forca-4*Math.log(-Math.log(limitar(rng(),1e-9,1-1e-9)))})).sort((a,b)=>b.nota-a.nota);
 const vagas=[];for(const [conf,q] of Object.entries(cotas))vagas.push(...ordenadas.filter(n=>n.confederacao===conf).slice(0,q));
 for(const s of ordenadas){if(vagas.length>=48)break;if(!vagas.some(n=>n.nome===s.nome))vagas.push(s);}
 return vagas.slice(0,48);
}
// Abertura compacta. Os oito brasileiros já entram na chave. As 16 equipes
// da pré das outras oito ligas disputam duas vagas em três rodadas.
function aberturaConmebol(vagas,clubes,codigo){
 const mapa=new Map(clubes.map(c=>[c.nome,c]));
 const listas=Object.values(LIGAS_SUL_2027).map(l=>l.vagas);
 const arg=clubes.filter(c=>c.liga==='argentina').sort((a,b)=>b.forca-a.forca).map(c=>c.nome);
 const br=VAGAS_BRASIL_2027;
 const brasileiros=[...br.libertadores.principal,...br.libertadores.pre];
 if(arg.length<12||![...listas.flat(),...brasileiros,...br.sulamericana.principal].every(n=>mapa.has(n)))return;
 const rng=rngExpress(codigo+'|2027|pre');
 let fila=[...listas.map(f=>f[2]),...listas.map(f=>f[3])];
 let repescagem=[];
 while(fila.length>2){
  const rodada=fila.slice(0,fila.length/2).map((n,i)=>confronto(mapa.get(n),mapa.get(fila.at(-1-i)),rng,{pernas:2}));
  if(fila.length===8)repescagem=rodada.map(r=>r.perdedor.nome);
  fila=rodada.map(r=>r.vencedor.nome);
 }
 vagas.Libertadores=[...brasileiros,...arg.slice(0,6),...listas.flatMap(f=>f.slice(0,2)),...fila];
 if(!vagas['Copa Sul-Americana'])return;
 const vencedores=listas.flatMap(f=>[4,6].map(i=>confronto(mapa.get(f[i]),mapa.get(f[i+1]),
  rngExpress(codigo+'|2027|sula|'+f[i]),{pernas:2}).vencedor.nome));
 vagas['Copa Sul-Americana']=[...br.sulamericana.principal,...arg.slice(6,12),...vencedores,...repescagem];
}
export function criarCarreiraExpress(dados,cat){
 const perfil=criarPerfilExpress(dados),estado={versao:1,etapa:'clube',...(dados.fluxoDireto?{fluxoDireto:true}:{}),...(dados.experiencia===3?{experiencia:3}:{}),...(cat.anoInicio===2027?{baseClubes:2027}:{}),ano:cat.anoInicio??2026,perfil,clube:null,temporadas:[],divisoes:divisoesIniciaisPorAno(cat.anoInicio??2026,cat.clubes),transferencias:[],totais:{},recordes:{}};
 const presente=id=>cat.ligas[id]&&cat.clubes.some(c=>c.liga===id);
 if(estado.ano===2027&&PILOTO_SUL.every(presente))estado.ligasSul2027=true;
 if(estado.ligasSul2027&&IDS_SUL_2027.every(presente))estado.conmebol2027=true;
 const clubes=clubesAtuais(estado,cat);
 const vagas=vagasExpress(rankingInicial(clubes,cat.ligas),clubes);
 // Express não possui preliminar: mantém os oito classificados brasileiros no torneio simplificado.
 if(estado.ano===2027){
  const oficiais=[...VAGAS_BRASIL_2027.libertadores.principal,...VAGAS_BRASIL_2027.libertadores.pre];
  const bra=new Set(clubes.filter(c=>['brasileirao','serieB','serieC','serieD'].includes(c.liga)).map(c=>c.nome));
  const classificados=oficiais.filter(n=>bra.has(n));
  if(classificados.length===oficiais.length){
   const estrangeiros=clubes.filter(c=>['argentina','sulamericano',...IDS_SUL_2027].includes(c.liga)).sort((a,b)=>b.forca-a.forca||a.nome.localeCompare(b.nome)).map(c=>c.nome);
   vagas.Libertadores=[...new Set([...classificados,...vagas.Libertadores.filter(n=>!bra.has(n)),...estrangeiros])].slice(0,32);
  }
 }
 const iniciais=comSurpresas(estado)?comSulAmericana(vagas,rankingInicial(clubes,cat.ligas),clubes,estado.divisoes):vagas;
 if(estado.conmebol2027){
  aberturaConmebol(iniciais,clubes,perfil.codigo);
 }else if(estado.ligasSul2027){
  const locais=new Set(clubes.filter(c=>IDS_SUL_2027.includes(c.liga)).map(c=>c.nome));
  const listas=PILOTO_SUL.map(id=>LIGAS_SUL_2027[id].vagas);
  if(listas.flat().every(n=>locais.has(n))){
   const deFora=iniciais.Libertadores.filter(n=>!locais.has(n));
   iniciais.Libertadores=[...deFora.slice(0,20),...listas.flatMap(f=>f.slice(0,4))];
   // A chave de 16 recebe os dois vencedores dos confrontos nacionais de cada país.
   if(iniciais['Copa Sul-Americana']){
    const inscritos=new Set(iniciais.Libertadores);
    const outros=iniciais['Copa Sul-Americana'].filter(n=>!locais.has(n)&&!inscritos.has(n));
    const porNome=new Map(clubes.map(c=>[c.nome,c]));
    const classificados=listas.flatMap(f=>[4,6].map(i=>{
     const rng=rngExpress(perfil.codigo+'|2027|sula|'+f[i]);
     return confronto(porNome.get(f[i]),porNome.get(f[i+1]),rng,{pernas:2}).vencedor.nome;
    }));
    iniciais['Copa Sul-Americana']=[...outros.slice(0,10),...classificados];
   }
  }
 }
 return {...estado,vagas:iniciais,ofertas:clubesIniciaisExpress({perfil,clubes,ligas:cat.ligas})};
}
// Surpresas e taças novas: jogador no fluxo atual e treinador. O formato legado segue igual.
const comSurpresas=estado=>estado.experiencia===3||!!estado.tecnicoExpress;
function comSulAmericana(vagas,ranking,clubes,divisoes){
 const mapa=new Map(clubes.map(c=>[c.nome,c.liga])),sul=vagasSulAmericanaExpress({ranking,divisoes,ligaDe:n=>mapa.get(n),libertadores:vagas.Libertadores});
 return sul.length?{...vagas,'Copa Sul-Americana':sul}:vagas;
}
// Liga inferior sem o usuário: só a ordem final importa, então não joga partida a partida.
function tabelaResumidaExpress(equipes,semente){
 const rng=rngExpress(semente),classificacao=[...equipes].sort((a,b)=>a.nome.localeCompare(b.nome)).map(c=>({nome:c.nome,nota:c.forca+(rng()+rng()+rng()-1.5)*8})).sort((a,b)=>b.nota-a.nota).map(({nome},i)=>({nome,posicao:i+1}));
 return {campeao:classificacao[0].nome,classificacao};
}
function simularClubesAnoExpress({estado,cat,clubes,clube,efetiva,seed}){
 const surpresas=comSurpresas(estado);
 if(surpresas){const magia=temporadaMagicaExpress({clubes,ligas:cat.ligas,semente:seed});clubes=clubes.map(c=>aplicarMagiaExpress(c,magia));efetiva=aplicarMagiaExpress(efetiva,magia);}
 const torneios={},ranking={},titulos=[],campanhas=[],stats=[],campeoes=[],estatisticas={};
 for(const id of Object.keys(cat.ligas)){
 const equipes=clubes.filter(c=>c.liga===id);
 if(equipes.length<2)continue;
 if(surpresas&&cat.ligas[id].naoJogavel&&id!==clube.liga){const r=tabelaResumidaExpress(equipes,seed+'|liga|'+id);torneios[id]=r;ranking[id]=r.classificacao.map(c=>c.nome);continue;}
 const r=simularLigaExpress({clubes:equipes.map(c=>c.nome===clube.nome?efetiva:c),semente:seed+'|liga|'+id,criterios:['brasileirao','serieB'].includes(id)?['pontos','vitorias','saldo','golsPro']:['pontos','saldo','golsPro'],...(estado.experiencia===3&&id===clube.liga?{usuario:clube.nome}:{})});
 torneios[id]=r;ranking[id]=r.classificacao.map(c=>c.nome);
 for(const l of r.classificacao)estatisticas[l.nome]=[{nome:cat.ligas[id].nome,jogos:l.jogos,golsPro:l.golsPro,cleanSheets:l.cleanSheets}];
 if(!cat.ligas[id].naoJogavel)campeoes.push({tipo:'liga',nome:cat.ligas[id].nome,clube:r.campeao});
 }
 const liga=torneios[clube.liga],linha=liga?.classificacao.find(c=>c.nome===clube.nome);
 if(!linha)throw Error('Liga sem classificação.');
 const nomeLiga=cat.ligas[clube.liga].nome;
 stats.push({nome:nomeLiga,jogos:linha.jogos,golsPro:linha.golsPro,cleanSheets:linha.cleanSheets});
 campanhas.push({nome:nomeLiga,tipo:'liga',resultado:linha.posicao+'º lugar',campeao:liga.campeao});
 if(liga.campeao===clube.nome)titulos.push({tipo:'liga',nome:nomeLiga});
 for(const copa of torneiosNacionais(clubes.map(c=>c.nome===clube.nome?efetiva:c),clube.nome,seed+'|nacional')){
  campeoes.push({tipo:'copa',nome:copa.nome,clube:copa.campeao});
  for(const [nome,dados] of Object.entries(copa.estatisticas))(estatisticas[nome]??=[]).push(dados);
  if(!copa.participantes.includes(clube.nome))continue;
  const resumo={nome:copa.nome,campeao:copa.campeao,vice:copa.vice,resultado:fase(copa.faseUsuario)||'Eliminado',...copa.usuario,formato:copa.formato};
  campanhas.push({...resumo,tipo:'copa'});stats.push(resumo);
  if(copa.campeao===clube.nome)titulos.push({tipo:'copa',nome:copa.nome});
 }
 // Jogador e técnico de clube compartilham o estadual do clube que comandam.
 // A âncora usada para simular o mundo quando sem clube ou na seleção não representa o usuário.
 if(!estado.tecnicoExpress||(!estado.tecnicoExpress.selecao&&estado.tecnicoExpress.clube===clube.nome)){
  const regional=participantesEstadual(clube);
  if(regional){
   const atuais=new Map(clubes.map(c=>[c.nome,c]));
   const equipes=regional.clubes.map(c=>c.nome===clube.nome?efetiva:atuais.get(c.nome)||c);
   if(!equipes.some(c=>c.nome===clube.nome))equipes.push(efetiva);
   const r=estadualExpress({equipes,semente:seed+'|estadual|'+regional.estado,usuario:clube.nome,nome:regional.nome,estado:regional.estado,ano:estado.ano});
   campeoes.push({tipo:'estadual',nome:r.nome,clube:r.campeao});
   for(const [nome,dados] of Object.entries(r.estatisticas))(estatisticas[nome]??=[]).push(dados);
   campanhas.push({tipo:'estadual',nome:r.nome,resultado:fase(r.faseUsuario),campeao:r.campeao,vice:r.vice,formato:r.formato,...(estado.tecnicoExpress?{jogos:r.usuario.jogos,golsPro:r.usuario.golsPro,cleanSheets:r.usuario.cleanSheets}:{})});
   stats.push({...r.usuario,nome:r.nome});
   if(r.campeao===clube.nome)titulos.push({tipo:'estadual',nome:r.nome});
  }
 }
 const mapa=new Map(clubes.map(c=>[c.nome,c]));
 for(const [nome,nomes] of Object.entries(estado.vagas||{})){
 const participante=nomes.includes(clube.nome);
 const equipes=nomes.map(n=>mapa.get(n)).filter(Boolean).map(c=>c.nome===clube.nome?efetiva:c);
 const sul=nome==='Libertadores'&&equipes.length===32||nome==='Copa Sul-Americana'&&[16,32].includes(equipes.length);
 const r=sul?gruposExpress({equipes,semente:seed+'|'+nome,usuario:clube.nome,turnos:2,pernasMata:2,nome}):equipes.length===36?faseLigaUefaExpress({equipes,semente:seed+'|'+nome,usuario:clube.nome,nome}):null;
 if(!r)continue;
 campeoes.push({tipo:'continental',nome,clube:r.campeao});
 if(!participante)continue;
 campanhas.push({nome,tipo:'continental',resultado:fase(r.faseUsuario),campeao:r.campeao,vice:r.vice});
 stats.push({nome,...r.usuario});
 if(r.campeao===clube.nome)titulos.push({tipo:'continental',nome});
 }
 for(const final of surpresas?[...(estado.supercopas||[]),...intercontinentalExpress(campeoes)]:[]){
  const equipes=final.clubes.map(n=>n===clube.nome?efetiva:mapa.get(n));
  if(!equipes.every(Boolean))continue;
  const r=finalUnicaExpress({equipes,semente:seed+'|'+final.nome,usuario:clube.nome,nome:final.nome});
  campeoes.push({tipo:final.tipo,nome:final.nome,clube:r.campeao});
  for(const [nome,dados] of Object.entries(r.estatisticas))(estatisticas[nome]??=[]).push(dados);
  if(!final.clubes.includes(clube.nome))continue;
  const venceu=r.campeao===clube.nome;
  campanhas.push({nome:final.nome,tipo:final.tipo,resultado:venceu?'Campeão':'Vice-campeão',campeao:r.campeao,vice:r.vice});
  stats.push({nome:final.nome,...r.usuario});
  if(venceu)titulos.push({tipo:final.tipo,nome:final.nome});
 }
 const divisoes={...estado.divisoes};
 let acesso=null;
 for(const [a,b,q] of surpresas?[...PARES,...PARES_BASE]:PARES){
 const t1=torneios[a]?.classificacao,t2=torneios[b]?.classificacao;
 if(!t1||!t2||t1.length<=q||t2.length<=q)continue;
 const p=b==='serieB'&&t2.length===20?playoffSerieBExpress({classificacao:t2,semente:seed+'|playoff',usuario:clube.nome}):null;
 const sobem=p?p.promovidos:t2.slice(0,q).map(c=>c.nome),descem=t1.slice(-q).map(c=>c.nome);
 sobem.forEach(n=>divisoes[n]=a);descem.forEach(n=>divisoes[n]=b);
 if(sobem.includes(clube.nome))acesso='Acesso';
 if(descem.includes(clube.nome))acesso='Rebaixamento';
 if(p&&p.usuario.jogos){stats.push({nome:'Playoffs Série B',...p.usuario});campanhas.push({nome:'Playoffs Série B',tipo:'liga',resultado:sobem.includes(clube.nome)?'Acesso':'Eliminado'});}
 }
 const vagas=vagasExpress(ranking,clubes,campeoes,divisoes,seed);
 const virada=surpresas?{vagas:comSulAmericana(vagas,ranking,clubes,divisoes),supercopas:supercopasExpress({ranking,campeoes})}:{vagas};
 return {torneios,ranking,titulos,campanhas,stats,campeoes,estatisticas,divisoes,acesso,linha,nomeLiga,virada};
}
function simularAno(estado,cat,treino,situacao=null){
 const {perfil,ano}=estado,seed=perfil.codigo+'|'+ano,baseClubes=clubesAtuais(estado,cat);
 const fases=estado.equilibrioVersao===2?fasesClubesExpress({clubes:baseClubes,anterior:estado.fasesClubes,semente:seed}):null;
 const clubes=fases?aplicarFasesClubesExpress(baseClubes,fases):baseClubes,clube=clubes.find(c=>c.nome===estado.clube);
 if(!clube)throw Error('Clube da carreira não encontrado.');
 const papel=papelExpress(perfil.ovr,clube.forca,perfil.idade);
 // O atleta complementa o elenco; não recebe bônus coletivo gratuito por jogar.
 const impacto=estado.fluxoDireto?(perfil.ovr-clube.forca)*papel.share*.09:(perfil.ovr-clube.forca+5)*papel.share*.16;
 const efetiva={...clube,forca:limitar(clube.forca+impacto+(situacao?.titulo2||0),10,99)};
 const {torneios,ranking,titulos,campanhas,stats,campeoes,estatisticas,divisoes,acesso,linha,nomeLiga,virada}=simularClubesAnoExpress({estado,cat,clubes,clube,efetiva,seed});
 const selecao=cat.selecoes?.find(n=>n.nac===perfil.nac);
 const mundial=ano%4===2?classificarMundial(cat.selecoes||[],seed+'|eliminatorias'):[];
 const selecaoRes=mundial.length===48?temporadaSelecaoExpress({ano,perfil,selecao,equipes:mundial,ultima:estado.temporadas.at(-1),semente:seed+'|mundial'}):null;
 const complementar=estado.fluxoDireto?selecaoComplementarExpress({ano,perfil,selecao,catalogo:cat.selecoes,ultima:estado.temporadas.at(-1),semente:seed+'|internacional',mundial:selecaoRes}):null;
 // Suspenso não joga por ninguém: nem clube, nem seleção, nem taça.
 const fora=!!situacao?.suspenso,internacionais=[selecaoRes,complementar].filter(Boolean).map(r=>fora?{...r,convocado:false,titulo:false,usuario:null}:r);
 for(const r of internacionais)if(r.convocado&&r.usuario){
  campanhas.push({nome:r.nome,tipo:'selecao',resultado:fase(r.resultado),...(r.campeao?{campeao:r.campeao}:{})});
  stats.push({nome:r.nome,...r.usuario});
 }
 const atleta=simularAtletaExpress({perfil,clube,competicoes:stats,posicoes:cat.posicoes,semente:seed,treino,situacao,equilibrioVersao:estado.equilibrioVersao??1,fluxoDireto:estado.fluxoDireto,experiencia:estado.experiencia});
 // Título de seleção exige pelo menos um jogo do atleta; convocação sozinha não basta.
 for(const r of internacionais)if(r.titulo&&atleta.card.porCompeticao.find(x=>x.nome===r.nome)?.jogos>0)titulos.push({nome:r.nome,tipo:'selecao',clube:selecao.nome});
 const card={...atleta.card,...(fases?{forcaClube:clube.forca,faseClube:fases[clube.nome]}:{}),ano,idade:perfil.idade,clube:clube.nome,ligaId:clube.liga,ligaNome:nomeLiga,posLiga:linha.posicao,titulos:fora?[]:titulos,campanhas,acesso,selecao:fora&&selecaoRes?internacionais[0]:selecaoRes,...(estado.fluxoDireto?{selecoes:internacionais}:{}),treino,situacao:situacao?{id:situacao.id,titulo:situacao.titulo,opcao:situacao.opcao,nome:situacao.nome}:{id:situacaoExpress(estado)?.id||null,opcao:null},campeoes:campeoes.map(t=>({...t}))};
 const rivais=gerarRivaisPremiosExpress({clubes,ligas:cat.ligas,semente:seed,campeoes,posicoesCatalogo:cat.posicoes,estatisticas,fluxoDireto:!!estado.fluxoDireto});
 const premio=rankingPremioExpress({perfil,card,rivais,nivelLiga:cat.ligas[clube.liga].mult,semente:seed,bonus:estado.experiencia===3?BONUS_BOLA_DE_OURO:0});
 card.premios=premio.premios;card.bolaOuro=premio;
 if(estado.experiencia===3)card.premios=[...card.premios,...premiosTemporadaExpress({perfil,card,rivais,semente:seed,anteriores:estado.temporadas,liga:torneios[clube.liga].classificacao})];
 if(estado.experiencia===3){
  const reencontro=reencontroExpress({temporadas:estado.temporadas,card,partidas:torneios[clube.liga].partidas,dono:estado.emprestimo?.dono,legado:legadoDaCarreira(estado,cat),semente:seed});
  if(reencontro&&!fora)card.reencontro=reencontro;
  if(estado.chamado===clube.nome)card.volta=true;
 }
 const fechado=fecharHistoricoExpress({estado,card,perfilNovo:atleta.perfil});
 const limpo={...fechado};if(limpo.experiencia===3){delete limpo.janela;delete limpo.dilema;delete limpo.dono;delete limpo.holofote;delete limpo.chamado;if(!limpo.emprestimo)delete limpo.emprestimo;}
 return {...limpo,...(fases?{fasesClubes:fases}:{}),etapa:'resumo',divisoes,...virada,ofertas:[]};
}
// A profissão técnica do Express usa o mesmo universo anual, sem simular o ex-atleta.
export const PLANOS_TREINADOR_EXPRESS=[
 {id:'equilibrio',nome:'Manter o equilíbrio',desc:'Organização coletiva e ritmo de jogo equilibrado.'},
 {id:'preparacao',nome:'Priorizar o ataque',desc:'Mais oportunidades para os dois times; maior risco defensivo.'},
 {id:'continuidade',nome:'Priorizar a defesa',desc:'Menos oportunidades para os dois times; partidas mais fechadas.'}
];
function opcoesTreinadorExpress(estado,cat,atual=null){
 const clubes=clubesAtuais(estado,cat),t=estado.tecnicoExpress;
 const rep=t?.reputacao??limitar(Math.round(25+(estado.perfil.pico||estado.perfil.ovr||50)*.36+(estado.temporadas||[]).reduce((n,a)=>n+(a.titulos?.length||0),0)*.7),30,80);
 const fases=estado.fasesClubes||{},forcas=aplicarMomentoTecnicoExpress(clubesUniversoTecnicoExpress(clubes,t?.universoCompacto),fases),rng=rngExpress(estado.perfil.codigo+'|tecnico|ofertas|'+estado.ano);
 const candidatas=forcas.filter(c=>c.nome!==atual&&!cat.ligas[c.liga]?.naoJogavel&&clubes.filter(x=>x.liga===c.liga).length>=2).sort((a,b)=>a.nome.localeCompare(b.nome));
 const antigos=estado.temporadas.map(a=>a.clube),referencia=forcas.find(c=>c.nome===atual);
 const projetos=selecionarProjetosTecnico({tecnico:{...t,reputacao:rep,clube:atual},clubes:candidatas,referencia,antigos,recentes:t?.ofertasRecentes||[],vagas:t?.mercadoTecnicosIA?vagasMercadoTecnicosIA(t.mercadoTecnicosIA):null,rng});
 // Estreante desconhecido: completa a primeira janela com as vagas dos times mais modestos.
 if(t?.origem==='express-direto'&&!t.temporadas.length&&projetos.length<3){
  const vagas=t.mercadoTecnicosIA?vagasMercadoTecnicosIA(t.mercadoTecnicosIA):null,casa=mercadoOrigemExpress(estado.perfil.nac,clubes);
  for(const c of [...candidatas].filter(c=>(!vagas||vagas.has(c.nome))&&!['serieD','fora-piramide'].includes(c.liga)&&!projetos.some(p=>p.nome===c.nome)).sort((a,b)=>a.forca-b.forca||a.nome.localeCompare(b.nome)).slice(0,30).map(c=>({c,n:rng()-(casa.includes(c.liga)?.45:0)})).sort((a,b)=>a.n-b.n).slice(0,3-projetos.length).map(x=>x.c))projetos.push({...c,nivelProjeto:Math.round(c.forca),motivo:'Aposta em um nome novo'});
 }
 return projetos.map(c=>({clube:c.nome,ligaId:c.liga,ligaNome:cat.ligas[c.liga].nome,forca:c.forca,motivo:c.motivo,nivelProjeto:c.nivelProjeto,motivoVaga:t?.mercadoTecnicosIA?.postos[c.nome]?.motivoVaga}));
}
function iniciarTreinadorExpress(estado,cat){
 if(estado.etapa!=='fim'||estado.tecnicoExpress||!estado.temporadas?.length)return estado;
 const titulos=estado.temporadas.reduce((n,a)=>n+(a.titulos?.length||0),0);
 return assumirPrancheta(estado,cat,{reputacao:limitar(Math.round(25+(estado.perfil.pico||estado.perfil.ovr||50)*.36+titulos*.7),30,80),origem:'express-jogador'});
}
const VESTIMENTAS=['terno','jaqueta','agasalho'];
/** Começa direto no banco, sem carreira de jogador: jovem e pouco conhecido. */
export function criarTreinadorExpress(dados,cat){
 const base=criarCarreiraExpress({...dados,posicao:'MC',fluxoDireto:true},cat);
 return assumirPrancheta({...base,ofertas:[],perfil:{...base.perfil,idade:35,soloTecnico:true,vestimenta:VESTIMENTAS.includes(dados.vestimenta)?dados.vestimenta:'terno'}},cat,{reputacao:38,origem:'express-direto'});
}
// O mercado de técnicos cobre as ligas jogáveis e o clube do usuário, mesmo depois de cair.
const clubesDoMercado=(clubes,cat,meu)=>clubes.filter(c=>!cat.ligas[c.liga]?.naoJogavel||c.nome===meu).map(c=>c.nome===meu&&c.liga==='serieD'?{...c,liga:'serieC'}:c);
// Reservas que nunca subiram ficam fora do universo salvo, para o save não crescer.
const semReservas=(clubes,estado)=>clubes.filter(c=>!c.reserva||estado.divisoes?.[c.nome]);
const rankingUniverso=(ranking,cat,liga)=>Object.fromEntries(Object.entries(ranking).filter(([id])=>id===liga||!cat.ligas[id]?.reserva));
function assumirPrancheta(estado,cat,{reputacao,origem}){
 const mercadoTecnicosIA=criarMercadoTecnicosIA({clubes:clubesAtuais(estado,cat).filter(c=>!cat.ligas[c.liga]?.naoJogavel),ano:estado.ano,seed:estado.perfil.codigo,janelaInicial:true});
 const universoCompacto=iniciarUniversoTecnicoExpress({clubes:semReservas(clubesAtuais(estado,cat),estado),seed:estado.perfil.codigo});
 const tecnicoExpress={universoCompacto,mercadoTecnicosIA,movimentosProfissionais:[],premiacoesTecnicas:[],modalidade:'express',origem,idade:estado.perfil.idade,idadeInicio:estado.perfil.idade,anoInicio:estado.ano,clube:null,fase:'clube',temporadas:[],reputacao,ofertas:[]};
 const novo={...estado,etapa:'tecnico',tecnicoExpress};
 return {...novo,tecnicoExpress:{...tecnicoExpress,ofertas:opcoesTreinadorExpress(novo,cat)}};
}
function janelaSelecoes(estado,cat){const t=estado.tecnicoExpress;return t.idade>=85?[]:ofertasSelecaoTecnicoExpress({tecnico:t,selecoes:selecoesExpressV2(cat.selecoes||[],t.mundoSelecoes?.selecoes,estado.ano,estado.perfil.codigo),ano:estado.ano,seed:estado.perfil.codigo});}
/** Ano de estudo de quem ficou sem propostas: a reputação sobe só até o mínimo que o mercado daquele ano pede. */
function voltarDoEstudo(estado,cat,ano){
 const t=estado.tecnicoExpress,com=reputacao=>{const e={...estado,tecnicoExpress:{...t,reputacao,estudos:[...(t.estudos||[]),ano]}};return {...e,tecnicoExpress:{...e.tecnicoExpress,ofertas:opcoesTreinadorExpress(e,cat)}};};
 let melhor=null;
 for(let r=Math.min(99,t.reputacao+3);r<=99;r++){
  const e=com(r),n=e.tecnicoExpress.ofertas.length;
  if(!melhor||n>melhor.tecnicoExpress.ofertas.length)melhor=e;
  if(n>=2)break;
 }
 return {...melhor,tecnicoExpress:{...melhor.tecnicoExpress,ofertasSelecao:janelaSelecoes(melhor,cat)}};
}
function avancarTreinadorExpress(estado,acao,cat){
 const t=estado.tecnicoExpress;if(!t||t.fase==='fim')return estado;
 if(acao.tipo==='aposentar-tecnico'&&['clube','decisao','resumo'].includes(t.fase)){const mercadoTecnicosIA=t.mercadoTecnicosIA?trocarClubeMercadoIA(t.mercadoTecnicosIA,clubesAtuais(estado,cat),null,estado.ano):undefined;return {...estado,tecnicoExpress:{...t,mercadoTecnicosIA,mudanca:null,anoFim:estado.ano,clubeFinal:t.clube||t.selecao||null,fase:'fim',ofertas:[],ofertasSelecao:[]}};}
 if(acao.tipo==='dilema-tecnico'){
  const r=resolverDilemaTecnicoExpress(estado,acao.opcao);if(!r)return estado;
  const x=r.resultado,base=avancarTreinadorExpress(estado,{tipo:'clube-tecnico',clube:acao.clube??t.clube},cat),b=base.tecnicoExpress;
  if(b.fase!=='decisao')return estado;
  const pronto={...base,tecnicoExpress:{...b,diretoria:limitar((b.diretoria??60)+(x.dir||0),0,100),torcida:limitar((b.torcida??60)+(x.tor||0),0,100),reputacao:limitar(b.reputacao+(x.rep||0),10,99)}};
  const depois=avancarTreinadorExpress(pronto,{tipo:'simular-tecnico',plano:acao.plano,impacto:x.forca||0},cat),d=depois.tecnicoExpress;
  if(d.temporadas.length===t.temporadas.length)return estado;
  const card={...d.temporadas.at(-1),reputacaoAntes:t.reputacao,dilema:{id:r.dilema.id,titulo:r.dilema.titulo,opcao:r.opcao.id,nome:r.opcao.nome,resultado:r.indice,texto:x.texto,tom:x.tom}};
  return {...depois,tecnicoExpress:{...d,temporadas:[...d.temporadas.slice(0,-1),card]}};
 }
 if(acao.tipo==='selecao-tecnico'&&['clube','resumo'].includes(t.fase)&&t.idade<85){
  if(!acao.nac||!(t.selecao===acao.nac||(t.ofertasSelecao||[]).some(o=>o.nac===acao.nac)))return estado;
  const mercadoTecnicosIA=t.mercadoTecnicosIA?fecharJanelaMercadoIA(trocarClubeMercadoIA(t.mercadoTecnicosIA,clubesAtuais(estado,cat),null,estado.ano),clubesAtuais(estado,cat),estado.ano):undefined;
  const mudanca=mudancaTecnicoExpress(t,acao.nac,estado.ano);
  return {...estado,tecnicoExpress:{...t,mercadoTecnicosIA,mudanca,movimentosProfissionais:[...(t.movimentosProfissionais||[]),...(mudanca?[mudanca]:[])],clube:null,selecao:acao.nac,fase:'decisao',desempregado:false,demitido:false,anosDesempregado:0,ofertas:[],ofertasSelecao:[]}};
 }
 if(acao.tipo==='aguardar-tecnico'&&['clube','resumo'].includes(t.fase)&&!t.clube&&!t.selecao&&t.idade<85){
  const seed=estado.perfil.codigo+'|'+estado.ano,base=clubesAtuais(estado,cat),universo=iniciarUniversoTecnicoExpress({clubes:semReservas(base,estado),seed:estado.perfil.codigo,anterior:t.universoCompacto}),nominais=clubesUniversoTecnicoExpress(base,universo),fases=fasesClubesExpress({clubes:base,anterior:estado.fasesClubes,semente:seed}),clubes=aplicarMomentoTecnicoExpress(nominais,fases),jogaveis=clubes.filter(c=>!cat.ligas[c.liga]?.naoJogavel&&clubes.filter(x=>x.liga===c.liga).length>=2);
  const ancora=jogaveis[0];if(!ancora)return estado;
  const {ranking,campeoes,divisoes,virada}=simularClubesAnoExpress({estado,cat,clubes,clube:ancora,efetiva:ancora,seed});
  const mercadoTecnicosIA=avancarMercadoTecnicosIA({mercado:t.mercadoTecnicosIA,clubes:jogaveis,ranking,ano:estado.ano,seed:estado.perfil.codigo});
  const universoCompacto=atualizarUniversoTecnicoExpress({universo,clubes:semReservas(nominais,estado),ranking:rankingUniverso(ranking,cat),campeoes,divisoes,ano:estado.ano,seed:estado.perfil.codigo});
  const {mundo:mundoSelecoes}=simularSelecoesTecnicoExpress({catalogo:cat.selecoes||[],anterior:t.mundoSelecoes,ano:estado.ano,seed:estado.perfil.codigo,classificar:classificarMundial});
  const edicoes=premiacaoTecnicoExpress({ano:estado.ano,clubes,ranking,campeoes,mercado:mercadoTecnicosIA,nomeUsuario:estado.perfil.nome});
  const tecnicoExpress={...t,mudanca:null,premiacoesTecnicas:[...(t.premiacoesTecnicas||[]),{ano:estado.ano,ligas:edicoes}],universoCompacto,mundoSelecoes,fase:'clube',idade:t.idade+1,anosDesempregado:(t.anosDesempregado||0)+1,periodosSemClube:[...(t.periodosSemClube||[]),estado.ano],mercadoTecnicosIA,ofertas:[]};
  const novo={...estado,ano:estado.ano+1,divisoes,fasesClubes:fases,...virada,tecnicoExpress};
  if(acao.estudar&&!t.ofertas?.length&&!t.ofertasSelecao?.length&&tecnicoExpress.idade<85)return voltarDoEstudo(novo,cat,estado.ano);
  return {...novo,tecnicoExpress:{...tecnicoExpress,ofertasSelecao:janelaSelecoes(novo,cat),ofertas:tecnicoExpress.idade>=85?[]:opcoesTreinadorExpress(novo,cat)}};
 }
 if(acao.tipo==='clube-tecnico'&&['clube','resumo'].includes(t.fase)){
  if(t.idade>=85)return estado;
  const valido=acao.clube===t.clube||t.ofertas.some(o=>o.clube===acao.clube);
  if(!valido||!acao.clube)return estado;
  const clubes=clubesDoMercado(clubesAtuais(estado,cat),cat,t.clube),mercado=t.mercadoTecnicosIA;
  const troca=mercado?trocarClubeMercadoIA(mercado,clubes,acao.clube,estado.ano,estado.perfil.codigo):null;
  if(mercado&&troca===mercado&&acao.clube!==t.clube)return estado;
  const mercadoTecnicosIA=troca?fecharJanelaMercadoIA(troca,clubes,estado.ano,estado.perfil.codigo):undefined;
  const mudanca=mudancaTecnicoExpress(t,acao.clube,estado.ano);
  return {...estado,tecnicoExpress:{...t,...(mercadoTecnicosIA?{mercadoTecnicosIA}:{}),mudanca,movimentosProfissionais:[...(t.movimentosProfissionais||[]),...(mudanca?[mudanca]:[])],clube:acao.clube,selecao:null,ofertasSelecao:[],desempregado:false,demitido:false,anosDesempregado:0,diretoria:acao.clube===t.clube?t.diretoria:60,torcida:acao.clube===t.clube?t.torcida:60,fase:'decisao',ofertasRecentes:[...(t.ofertasRecentes||[]),...t.ofertas.map(o=>o.clube)].slice(-9),ofertas:[]}};
 }
 if(acao.tipo!=='simular-tecnico'||t.fase!=='decisao'||t.idade>=85||!PLANOS_TREINADOR_EXPRESS.some(p=>p.id===(acao.plano??'equilibrio')))return estado;
 if(t.temporadas.some(a=>a.ano===estado.ano))return estado;
 const seed=estado.perfil.codigo+'|'+estado.ano;
 const baseClubes=clubesAtuais(estado,cat),fases=fasesClubesExpress({clubes:baseClubes,anterior:estado.fasesClubes,semente:seed});
 const universo=iniciarUniversoTecnicoExpress({clubes:semReservas(baseClubes,estado),seed:estado.perfil.codigo,anterior:t.universoCompacto}),nominais=clubesUniversoTecnicoExpress(baseClubes,universo),clubes=aplicarMomentoTecnicoExpress(nominais,fases),clube=clubes.find(c=>c.nome===t.clube);
 if(t.selecao){
  const ancora=clubes.find(c=>!cat.ligas[c.liga]?.naoJogavel&&clubes.filter(x=>x.liga===c.liga).length>=2);if(!ancora)return estado;
  const {ranking,campeoes,divisoes,virada}=simularClubesAnoExpress({estado,cat,clubes,clube:ancora,efetiva:ancora,seed});
  const estilo=acao.plano==='preparacao'?'ofensivo':acao.plano==='continuidade'?'defensivo':'equilibrado';
  const {mundo:mundoSelecoes,card:n}=simularSelecoesTecnicoExpress({catalogo:cat.selecoes||[],anterior:t.mundoSelecoes,ano:estado.ano,seed:estado.perfil.codigo,classificar:classificarMundial,usuario:t.selecao,estilo});if(!n)return estado;
  const titulos=n.competicoes.filter(c=>c.titulo).map(c=>({nome:c.nome,tipo:'selecao'})),campanhas=n.competicoes.map(({titulo,...c})=>({...c,tipo:'selecao',resultado:fase(c.resultado)}));
  const reputacao=limitar(t.reputacao+merecimentoSelecaoExpress(n),10,99);
  const card={...n,ano:estado.ano,idade:t.idade,clube:n.nome,tipoEquipe:'selecao',ligaNome:'Seleção nacional',posLiga:null,pontos:0,forcaClube:n.forca,titulos,campanhas,estilo,reputacaoAntes:t.reputacao,reputacaoDepois:reputacao};
  const universoCompacto=atualizarUniversoTecnicoExpress({universo,clubes:semReservas(nominais,estado),ranking:rankingUniverso(ranking,cat,clube?.liga),campeoes,divisoes,ano:estado.ano,seed:estado.perfil.codigo});
  const mercadoTecnicosIA=avancarMercadoTecnicosIA({mercado:t.mercadoTecnicosIA,clubes:clubes.filter(c=>!cat.ligas[c.liga]?.naoJogavel),ranking,ano:estado.ano,seed:estado.perfil.codigo});
  const edicoes=premiacaoTecnicoExpress({ano:estado.ano,clubes,ranking,campeoes,mercado:mercadoTecnicosIA,nomeUsuario:estado.perfil.nome});
  const tecnicoExpress={...t,mudanca:null,premiacoesTecnicas:[...(t.premiacoesTecnicas||[]),{ano:estado.ano,ligas:edicoes}],mundoSelecoes,universoCompacto,mercadoTecnicosIA,idade:t.idade+1,reputacao,fase:'resumo',temporadas:[...t.temporadas,card],ofertas:[]};
  const novo={...estado,ano:estado.ano+1,divisoes,fasesClubes:fases,...virada,tecnicoExpress};
  return {...novo,tecnicoExpress:{...tecnicoExpress,ofertasSelecao:janelaSelecoes(novo,cat),ofertas:tecnicoExpress.idade>=85?[]:opcoesTreinadorExpress(novo,cat)}};
 }
 if(!clube)throw Error('Clube do treinador não encontrado.');
 // A estratégia muda o ritmo, não aumenta permanentemente a força do elenco.
 const efetiva={...clube,...(acao.impacto?{forca:limitar(clube.forca+acao.impacto,10,99)}:{}),estilo:acao.plano==='preparacao'?'ofensivo':acao.plano==='continuidade'?'defensivo':'equilibrado'};
 const {ranking,titulos,campanhas,campeoes,divisoes,acesso,linha,nomeLiga,virada}=simularClubesAnoExpress({estado,cat,clubes,clube,efetiva,seed});
 const card={ano:estado.ano,idade:t.idade,clube:clube.nome,ligaId:clube.liga,ligaNome:nomeLiga,posLiga:linha.posicao,pontos:linha.pontos,jogos:linha.jogos,vitorias:linha.vitorias,empates:linha.empates,derrotas:linha.derrotas,golsPro:linha.golsPro,golsContra:linha.golsContra,forcaClube:efetiva.forca,forcaNominal:nominais.find(c=>c.nome===clube.nome)?.forca,faseClube:fases[clube.nome],estilo:efetiva.estilo,motorTecnicoVersao:2,titulos,campanhas,campeoes,acesso,plano:acao.plano??'equilibrio',reputacaoAntes:t.reputacao};
 const esperado=clubes.filter(c=>c.liga===clube.liga).sort((a,b)=>b.forca-a.forca||a.nome.localeCompare(b.nome)).findIndex(c=>c.nome===clube.nome)+1;
 card.posicaoEsperada=esperado;card.cumpriuObjetivo=linha.posicao<=esperado;
 const avaliacao=avaliarDiretoriaExpress({clube,linha,esperado,acesso,titulos,dirAnterior:t.diretoria??60,torcidaAnterior:t.torcida??60,estreia:t.temporadas.at(-1)?.clube!==clube.nome});
 Object.assign(card,avaliacao);
 const reputacao=reputacaoAposTemporadaTecnico(t.reputacao,card);
 const universoCompacto=atualizarUniversoTecnicoExpress({universo,clubes:semReservas(nominais,estado),ranking:rankingUniverso(ranking,cat,clube?.liga),campeoes,divisoes,ano:estado.ano,seed:estado.perfil.codigo});
 const fin=universoCompacto.clubes[t.clube];card.balancoClube={caixa:fin.caixa,divida:fin.divida,resultado:fin.balanco.resultado,compras:fin.balanco.compras,vendas:fin.balanco.vendas,forcaProxima:fin.forca};
 const titulosPorClube={};for(const e of campeoes)(titulosPorClube[e.clube]??=[]).push(e.nome);
 const mercadoTecnicosIA=avancarMercadoTecnicosIA({mercado:t.mercadoTecnicosIA,clubes:clubesDoMercado(clubes,cat,t.clube),ranking,ano:estado.ano,seed:estado.perfil.codigo,clubeUsuario:t.clube,demitido:avaliacao.demitido,titulosPorClube});
 const {mundo:mundoSelecoes}=simularSelecoesTecnicoExpress({catalogo:cat.selecoes||[],anterior:t.mundoSelecoes,ano:estado.ano,seed:estado.perfil.codigo,classificar:classificarMundial});
 const edicoes=premiacaoTecnicoExpress({ano:estado.ano,clubes,ranking,campeoes,mercado:mercadoTecnicosIA,nomeUsuario:estado.perfil.nome});
 const premio=premioPessoalTecnicoExpress(edicoes,clube.liga);card.premiacaoTecnica=premio;card.premios=premio?.posicao===1?[{nome:'Treinador do ano · '+nomeLiga,tipo:'premio'}]:[];
 const tecnicoExpress={...t,mudanca:null,premiacoesTecnicas:[...(t.premiacoesTecnicas||[]),{ano:estado.ano,ligas:edicoes}],universoCompacto,mundoSelecoes,mercadoTecnicosIA,idade:t.idade+1,reputacao,diretoria:avaliacao.diretoria,torcida:avaliacao.torcida,demitido:avaliacao.demitido,desempregado:avaliacao.demitido,clube:avaliacao.demitido?null:t.clube,fase:'resumo',temporadas:[...t.temporadas,{...card,reputacaoDepois:reputacao}],ofertas:[]};
 const novo={...estado,ano:estado.ano+1,divisoes,fasesClubes:fases,...virada,tecnicoExpress};
 return {...novo,tecnicoExpress:{...tecnicoExpress,ofertasSelecao:janelaSelecoes(novo,cat),ofertas:tecnicoExpress.idade>=85?[]:opcoesTreinadorExpress(novo,cat,tecnicoExpress.clube)}};
}
function legadoDaCarreira(estado,cat,clubeAtual=null){
 return legadoTorcidas(estado.temporadas,{clubeAtual,posicao:estado.perfil.posicao,estados:Object.fromEntries(cat.clubes.filter(c=>c.estado).map(c=>[c.nome,c.estado]))});
}
/** Volta do ídolo: depois dos 32, um clube que ama o atleta pode chamar, mesmo longe do nível dele. */
function chamadoDaTorcida({estado,cat,clubes}){
 const {perfil}=estado;if(perfil.idade<32||estado.temporadas.some(t=>t.volta))return null;
 const casa=legadoDaCarreira(estado,cat,estado.clube).filter(c=>!c.atual&&c.pontos>=70).sort((a,b)=>b.pontos-a.pontos)
  .map(c=>({...clubes.find(x=>x.nome===c.nome),apelido:c.status})).find(c=>c.liga&&!cat.ligas[c.liga]?.naoJogavel);
 if(!casa||rngExpress(`${perfil.codigo}|${estado.ano}|volta-do-idolo`)()>=(perfil.idade>=36?.7:.45))return null;
 return {clube:casa.nome,forca:casa.forca,cor:casa.cor,ligaId:casa.liga,ligaNome:cat.ligas[casa.liga].nome,status:papelDoChamado(perfil,casa).nome,tipo:'Volta do ídolo',chamado:true,apelido:casa.apelido};
}
// Quem volta como ídolo joga: no mínimo, a rotação.
const papelDoChamado=(perfil,clube)=>{const p=papelExpress(perfil.ovr,clube.forca,perfil.idade);return p.share<.6?{nome:'Rotação',share:.6}:p;};
function dilemaDaJanela(estado,cat){
 const clubes=clubesAtuais(estado,cat);
 return dilemaExpress({estado,atual:clubes.find(c=>c.nome===estado.clube),nacional:mercadoOrigemExpress(estado.perfil.nac,clubes)});
}
/** Convite para o banco com o atleta ainda em atividade: fica mais provável perto do fim. */
export function propostaTecnicoExpress(estado,cat){
 const idade=estado?.perfil?.idade;
 if(estado?.experiencia!==3||estado.etapa!=='resumo'||estado.emprestimo||!(idade>=33&&idade<40))return null;
 if(rngExpress(`${estado.perfil.codigo}|${estado.ano}|convite-tecnico`)()>=.3+(idade-33)*.12)return null;
 return iniciarTreinadorExpress({...estado,etapa:'fim'},cat).tecnicoExpress?.ofertas[0]||null;
}
/** Preço pago ao dono do passe; zero quando ele sai livre. */
function valorDaSaida(estado,janela,destino,cat){
 if(saiLivre(janela.permanencia,janela.janela,estado.perfil.idade))return 0;
 const clubes=clubesAtuais(estado,cat),liga=nome=>clubes.find(c=>c.nome===nome)?.liga,{codigo,ovr,idade}=estado.perfil;
 return precoTransferencia({codigo,ano:estado.ano,ovr,idade,origem:liga(estado.emprestimo?.dono||estado.clube),destino:liga(destino),clube:destino});
}
/** Recusou o empréstimo: pode conquistar espaço no elenco ou passar o ano quase sem jogar. */
function brigaPorVaga({perfil,ano}){
 const ganhou=rngExpress(`${perfil.codigo}|${ano}|briga-por-vaga`)()<.4;
 return {id:'briga-por-vaga',titulo:'Brigar por vaga',opcao:ganhou?'ganhou':'banco',nome:ganhou?'Ganhou espaço no elenco':'Seguiu no banco',share:0,risco:0,moral:0,titulo2:0,...(ganhou?{papel:.55}:{})};
}
export function avancarCarreiraExpress(estado,acao,cat){
 if(!estado||estado.versao!==1)return estado;
 if(acao.tipo==='iniciar-tecnico')return iniciarTreinadorExpress(estado,cat);
 if(estado.etapa==='tecnico')return avancarTreinadorExpress(estado,acao,cat);
 const {etapa,perfil}=estado;
 if((acao.tipo==='clube'||acao.tipo==='clube-e-simular')&&!acao.clube)return estado;
 if(acao.tipo==='clube-e-simular'&&['clube','mercado','resumo'].includes(etapa)){
  const base=estado.fluxoDireto?estado:{...estado,fluxoDireto:true};
  const escolhido=avancarCarreiraExpress(base,{tipo:'clube',clube:acao.clube},cat);
  if(escolhido===base)return estado;
  const c=escolhido.chamado&&clubesAtuais(escolhido,cat).find(x=>x.nome===escolhido.chamado);
  if(acao.clube===estado.clube&&etapa==='resumo'&&avancarCarreiraExpress(estado,{tipo:'continuar'},cat).janela==='emprestimo')return simularAno(escolhido,cat,'equilibrio',brigaPorVaga(estado));
  return simularAno(escolhido,cat,'equilibrio',c?{id:'volta-idolo',titulo:'Volta do ídolo',opcao:'voltar',nome:'Voltar para casa',share:0,risco:0,moral:0,titulo2:0,papel:papelDoChamado(escolhido.perfil,c).share}:null);
 }
 if(acao.tipo==='dilema'&&etapa==='resumo'&&estado.experiencia===3){
  const janela=avancarCarreiraExpress(estado,{tipo:'continuar'},cat);
  if(!janela.dilema)return estado;
  const dilema=dilemaDaJanela(estado,cat),r=resolverDilemaExpress({estado,dilema,opcao:acao.opcao});
  if(!r)return estado;
  // A escolha vale para o clube indicado; sem indicação, fica (ou aceita a primeira proposta possível).
  const {resultado:x,opcao}=r,possiveis=janela.dilema.opcoes.find(o=>o.id===opcao.id).clubes,destino=acao.clube??possiveis[0];
  if(!possiveis.includes(destino))return estado;
  const chamado=janela.ofertas.find(o=>o.clube===destino&&o.chamado);
  const base={...janela,etapa:'decisao',clube:destino,ofertas:[],dilema:undefined,emprestimo:undefined,...(chamado?{chamado:destino}:{}),
   ...(destino!==estado.clube?{perfil:{...perfil,exClubes:[...new Set([...(perfil.exClubes||[]),estado.clube])]},transferencias:[...estado.transferencias,{ano:estado.ano,clube:destino,origem:estado.clube,valor:valorDaSaida(estado,janela,destino,cat)}]}:{})};
  // O efeito permanente entra antes da temporada; o de fase sai quando ela termina.
  // A nota vai de 40 a 97: só sai no fim o que de fato entrou.
  const permanente=limitar(base.perfil.ovr+(x.ovr||0),40,97),fase=limitar(permanente+(x.fase||0),40,97)-permanente;
  const pronto={...base,perfil:{...base.perfil,ovr:permanente+fase,potencial:limitar(Math.max(base.perfil.potencial+(x.teto||0),permanente),40,97)}};
  const depois=simularAno(pronto,cat,'equilibrio',{id:'dilema:'+dilema.id,titulo:dilema.titulo,opcao:opcao.id,nome:opcao.nome,share:x.share||0,risco:x.risco||0,moral:0,...(x.papel||chamado?{papel:Math.max(x.papel||0,chamado?papelDoChamado(perfil,chamado).share:0)}:{}),...(x.lesao?{lesao:true}:{}),...(x.suspenso?{suspenso:true}:{}),...(x.encerra?{encerra:true}:{}),titulo2:x.titulo||0});
  const card=depois.temporadas.at(-1),ovr=limitar(depois.perfil.ovr-fase,40,97);
  const novo={...card,ovrAntes:perfil.ovr,ovrDepois:ovr,dilema:{id:dilema.id,titulo:dilema.titulo,opcao:opcao.id,nome:opcao.nome,resultado:r.indice,texto:x.texto,tom:x.tom,...(x.torcida?{torcida:x.torcida}:{}),...(x.legenda?{legenda:x.legenda}:{}),...(Math.abs(x.fase||0)>=5?{ovrAno:permanente+fase}:{})}};
  return {...depois,dilema:undefined,...(x.holofote?{holofote:x.holofote}:{}),perfil:{...depois.perfil,ovr,potencial:fase>0?Math.min(depois.perfil.potencial,pronto.perfil.potencial+1):depois.perfil.potencial,pico:Math.max(perfil.pico||0,permanente,ovr)},temporadas:[...depois.temporadas.slice(0,-1),novo]};
 }
 if(acao.tipo==='emprestimo'&&etapa==='resumo'&&estado.experiencia===3){
  const janela=avancarCarreiraExpress(estado,{tipo:'continuar'},cat);
  if(!['emprestimo','retorno'].includes(janela.janela)||!janela.ofertas.some(o=>o.clube===acao.clube&&o.emprestimo))return estado;
  const dono=estado.emprestimo?.dono||estado.clube;
  const depois=simularAno({...janela,etapa:'decisao',clube:acao.clube,ofertas:[],emprestimo:{dono}},cat,'equilibrio');
  return {...depois,temporadas:[...depois.temporadas.slice(0,-1),{...depois.temporadas.at(-1),emprestimo:dono}]};
 }
 if(etapa==='clube'&&acao.tipo==='clube'){
 const o=estado.ofertas.find(x=>x.clube===acao.clube);if(!o)return estado;
 return {...estado,situacoesVersao:2,equilibrioVersao:estado.equilibrioVersao??2,clube:o.clube,etapa:'decisao',ofertas:[],transferencias:[{ano:estado.ano,clube:o.clube,origem:null}]};
 }
 if(etapa==='decisao'&&acao.tipo==='situacao'){
 const situacao=resolverSituacaoExpress(estado,acao.opcao);return situacao?simularAno(estado,cat,situacao.treino,situacao):estado;
 }
 if(etapa==='decisao'&&acao.tipo==='simular'&&TREINOS_EXPRESS.some(x=>x.id===acao.treino))return simularAno(estado,cat,acao.treino);
 // V6: propostas visíveis no resumo e aceitas em uma transação; fluxo antigo preservado.
 if(etapa==='resumo'&&acao.tipo==='clube'){
  const janela=avancarCarreiraExpress(estado,{tipo:'continuar'},cat);
  if(janela.etapa!=='mercado')return estado;
  const escolhido=avancarCarreiraExpress(janela,acao,cat);
  return escolhido===janela?estado:escolhido;
 }
 if(etapa==='resumo'&&(acao.tipo==='continuar'||acao.tipo==='aposentar')){
 if(perfil.idade>=40||(acao.tipo==='aposentar'&&perfil.idade>=33))return {...estado,etapa:'fim'};
 if(acao.tipo==='aposentar')return estado;
 const clubes=clubesAtuais(estado,cat),atual=clubes.find(c=>c.nome===estado.clube);
 const mercado={perfil,atual,clubes,ligas:cat.ligas,ano:estado.ano,ultima:estado.temporadas.at(-1),recentes:estado.ultimasOfertas||[],fluxoDireto:!!estado.fluxoDireto};
 if(estado.experiencia===3){
  const dono=estado.emprestimo&&clubes.find(c=>c.nome===estado.emprestimo.dono);
  const lembrar=o=>[...(estado.ultimasOfertas||[]),...o.map(x=>x.clube)].slice(-9);
  if(dono){
   // Volta do empréstimo: ficar de vez, novo empréstimo ou, se já cabe no elenco, o clube de origem.
   const cabe=perfil.ovr>=dono.forca-5;
   // Repetir o empréstimo no mesmo clube ou ficar de vez: um dos dois, sorteado, até três anos seguidos.
   let seguidos=0;for(const t of [...estado.temporadas].reverse()){if(t.clube!==atual.nome||!t.emprestimo)break;seguidos++;}
   const renova=seguidos<3&&perfil.idade<=24&&rngExpress(`${perfil.codigo}|${estado.ano}|renovar-emprestimo`)()<(cabe?.35:.6);
   const novos=cabe?[]:ofertasEmprestimoExpress({...mercado,fora:[dono.nome],limite:1});
   const mesma=renova?[{clube:atual.nome,forca:atual.forca,cor:atual.cor,ligaId:atual.liga,ligaNome:cat.ligas[atual.liga].nome,status:papelExpress(perfil.ovr,atual.forca,perfil.idade).nome,tipo:'Empréstimo',emprestimo:true,renovacao:true}]:[];
   const ofertas=[...mesma,...novos,...ofertasTransferenciaExpress({...mercado,atual,limite:1})];
   return {...estado,etapa:'mercado',janela:'retorno',ofertas,dono:cabe?dono.nome:null,permanencia:renova?null:'definitivo',ultimasOfertas:lembrar(ofertas)};
  }
  const u=estado.temporadas.at(-1);
  if(perfil.idade>=17&&perfil.idade<=21&&atual&&u.jogos<14&&atual.forca>=perfil.ovr+7){
   const ofertas=ofertasEmprestimoExpress({...mercado,limite:3});
   if(ofertas.length>=2){const duas=ofertas.slice(0,2);return {...estado,etapa:'mercado',janela:'emprestimo',ofertas:duas,permanencia:'briga',ultimasOfertas:lembrar(duas)};}
  }
 }
 const interesse=estado.fluxoDireto?interesseRenovacaoExpress({...mercado,anosNoClube:anosNoClubeExpress(estado.temporadas,estado.clube)}):true;
 const holofote=estado.holofote||0;
 const ofertas=ofertasTransferenciaExpress({...mercado,...(holofote?{perfil:{...perfil,ovr:Math.min(97,perfil.ovr+holofote)}}:{}),limite:estado.fluxoDireto?(interesse?2:3):null}).map(o=>holofote?{...o,status:papelExpress(perfil.ovr,o.forca,perfil.idade).nome}:o);
 if(estado.experiencia===3){
  const chamado=chamadoDaTorcida({estado,cat,clubes});
  if(chamado){const i=ofertas.findIndex(o=>o.clube===chamado.clube);ofertas.splice(i>=0?i:Math.max(0,ofertas.length-1),1,chamado);}
 }
 // Sem destino elegível, o vínculo atual continua para manter a carreira jogável.
 const permanencia=interesse?'renovacao':ofertas.length?null:'contrato';
 // Dilema: divide a tela com a janela normal. Algumas respostas só valem ficando; outras, só saindo.
 const dilema=estado.experiencia===3&&permanencia!==null?dilemaDaJanela(estado,cat):null;
 if(dilema){
  if(dilema.destino==='casa'){
   const casa=mercadoOrigemExpress(perfil.nac,clubes),volta=ofertasTransferenciaExpress({...mercado,clubes:clubes.filter(c=>casa.includes(c.liga)),limite:1})[0];
   if(volta&&!ofertas.some(o=>casa.includes(o.ligaId)))ofertas.splice(Math.max(0,ofertas.length-1),1,volta);
   if(volta)ofertas.forEach(o=>{o.casa=casa.includes(o.ligaId);});
  }
  const fora=ofertas.filter(o=>dilema.destino!=='casa'||o.casa).map(o=>o.clube),todos=[estado.clube,...ofertas.map(o=>o.clube)];
  if(fora.length||!dilema.opcoes.some(o=>o.sair))return {...estado,etapa:'mercado',janela:'dilema',ofertas,permanencia,ultimasOfertas:[...(estado.ultimasOfertas||[]),...ofertas.map(o=>o.clube)].slice(-9),dilema:{id:dilema.id,titulo:dilema.titulo,texto:dilema.texto,...(dilema.raro?{raro:dilema.raro}:{}),opcoes:dilema.opcoes.map(o=>({id:o.id,nome:o.nome,clubes:o.sair?fora:o.fica?[estado.clube]:todos,resultados:o.resultados.map(({p,texto,extra,tom})=>({p,texto,extra,tom}))}))}};
 }
 return {...estado,etapa:'mercado',...(estado.experiencia===3?{janela:permanencia===null?'fim':'mercado'}:{}),ofertas,permanencia,ultimasOfertas:estado.fluxoDireto?[...(estado.ultimasOfertas||[]),...ofertas.map(o=>o.clube)].slice(-9):ofertas.map(o=>o.clube)};
 }
 if(etapa==='mercado'&&acao.tipo==='clube'){
 if(acao.clube===estado.clube&&(!estado.fluxoDireto||estado.permanencia!==null))return {...estado,situacoesVersao:2,equilibrioVersao:estado.equilibrioVersao??2,etapa:'decisao',ofertas:[],...(estado.emprestimo?{emprestimo:undefined}:{})};
 const o=estado.ofertas.find(x=>x.clube===acao.clube&&!x.emprestimo)||(estado.dono===acao.clube?{clube:estado.dono}:null);if(!o)return estado;
 return {...estado,...(o.chamado?{chamado:o.clube}:{}),situacoesVersao:2,equilibrioVersao:estado.equilibrioVersao??2,clube:o.clube,perfil:{...perfil,exClubes:[...new Set([...(perfil.exClubes||[]),estado.clube])]},etapa:'decisao',ofertas:[],...(estado.emprestimo?{emprestimo:undefined}:{}),transferencias:[...estado.transferencias,{ano:estado.ano,clube:o.clube,origem:estado.clube,...(o.clube===estado.emprestimo?.dono?{}:{valor:valorDaSaida(estado,estado,o.clube,cat)})}]};
 }
 return estado;
}

