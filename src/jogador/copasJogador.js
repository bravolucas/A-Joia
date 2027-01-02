import {perfilPenaltiDoCard} from '../competicoes/disputaPenaltis.js';
import {periodosPlacar} from '../comum/periodosPartida.js';
import {registrarPartidaH6} from './historia2/participacao.js';
import {partidaAutomaticaH6} from './historia2/copasAutomaticas.js';
import {partidaPlayoffH6,NOME_PLAYOFF_H6} from './historia2/playoffsH6.js';
import {perfilProrrogacaoH6,duracaoCopaH6,adaptarParticipacaoCopaH6,elegivelPenaltiCopaH6,intervaloCopaH6} from './historia2/prorrogacaoH6.js';
import {producaoAtivaH6} from './historia2/producaoPartida.js';
import {avaliarNotaH6} from './historia2/notaPartida.js';
import {estatisticasPosicionaisH6} from './historia2/estatisticasPosicionais.js';
import {reconciliarCopaEncerradaH6} from './historia2/coberturaCopas.js';
import {contextoEscalacaoH,decidirParticipacaoH} from './historia2/escalacaoLiga.js';
import {concluirMicrocicloH7} from './historia2/treinoCalendario.js';
import {concluirSaudeH7,disponibilidadeH7,concluirRetornoCopaH7} from './historia2/saudeLiga.js';
import {iniciarPlayoffInterativoSerieB,proximoPlayoffSerieB,avancarPlayoffSerieB} from '../simulacao/playoffsSerieB.js';
import {importanciaLiga} from '../simulacao/importanciaLiga.js';
import {ehClassico} from '../simulacao/classicos.js';
import {comCronologiaPartida} from '../comum/cronologiaPartida.js';
import {tabelaClubeSerieC,aplicarResultadoFinalSerieC,rodadasPrimeiraFase} from './serieCCalendario.js';
import {rodadasDoClube,avancarCalendarioLigasRapido,finalizarCalendarioLigasRapido,prepararPartidasDeCopa} from './ligasCalendarioRapido.js';
import {jogosDaEdicao} from '../simulacao/mundoVivo.js';
import {clubesDoMundo} from '../simulacao/mundoVivo.js';
import {criarAgenda,dataCopa,selecionarAgenda,avancarPausa,chaveAgenda} from '../competicoes/calendarioCopas.js';
import {clubesParaCopas,COPAS_NACIONAIS,vagaJogador,nomeVaga,regiaoDaLiga,calcularVagasRapidas} from '../competicoes/regrasCopasRapidas.js';
import {primeiraLiga} from '../competicoes/vagasInternacionais.js';
import {participantesEstadual} from '../competicoes/estaduaisRapidos.js';
import {participantesInternacionaisEdicao} from '../competicoes/clubesInternacionais.js';
import {eCampeaoPrincipal,criarMundialAnual,criarMundial32} from '../competicoes/mundialRapido.js';
import {criarRepescagemSulHistoria,simularCampanhaCopa,avancarCopaAutomatica,rodadaAutomaticaCopa,criarCampanhaCopa,decisaoCopa,escolherCopa,continuarCopa,resumoCampanhaCopa} from '../treinador/copasEscolha.js';
import {geradorTecnico} from '../treinador/momentosTecnico.js';
import {terceirosLibertadores,inscritosEdicao} from '../competicoes/repescagensPersistentes.js';
import {torneiosDoHistorico} from '../competicoes/sorteio.js';
import {janelaH8Ativa,eventoJanelaH8} from './historia2/janelaH8.js';

// Participação esperada em gols e assistências do time, por função.
const PESO_GOL={ATA:.36,SA:.3,PE:.24,PD:.24,ME:.18,MD:.18,MEI:.2,MC:.1,VOL:.06,ZAG:.05,LD:.04,LE:.04,GOL:0};
const PESO_ASSIST={MEI:.3,PE:.24,PD:.24,ME:.22,MD:.22,MC:.2,SA:.2,ATA:.14,LD:.12,LE:.12,VOL:.1,ZAG:.03,GOL:.01};
/**
 * Lances do atleta numa partida de copa, coerentes com a temporada: dependem da
 * participação (minutos), da produção do ano e dos gols do time no jogo, e nunca
 * ultrapassam os totais da temporada já contados em outras copas.
 */
export function lancesJogadorCopa(card,campanha,chave,contextoLiga=null){
 const r=campanha?.resultado;if(!r?.jogo||r.penaltisPendentes)return null;
 const j=r.jogoExibido||r.jogo,doTime=j.casa===campanha.usuario?j.golsCasa:j.golsFora;
 const fixada=perfilProrrogacaoH6(card)&&r.participacaoH6?.versao===1?r.participacaoH6:null;
 if(fixada){if(typeof fixada.chave!=='string'||!fixada.participacao||fixada.participacao.duracaoParticipacao!==duracaoCopaH6(j)||fixada.participacao.jogou&&!intervaloCopaH6(fixada.participacao,duracaoCopaH6(j)))return null;chave=fixada.chave;}
 const rng=geradorTecnico(`${card.ano}|${chave}|lances-jogador`);
 const usados=Object.values(card.copaLances||{}).reduce((s,x)=>({gols:s.gols+(x.gols||0),assist:s.assist+(x.assist||0)}),{gols:0,assist:0});
 const share=Number.isFinite(card.share)?card.share:.7;
 const dinamica=fixada?fixada.participacao:contextoLiga?decidirParticipacaoH(contextoLiga,rng):null;
 if(fixada&&!elegivelPenaltiCopaH6(dinamica)&&r.disputaPenaltis?.batidas?.some(b=>b.proprio))return null;
 const entrou=dinamica?dinamica.jogou:rng()<=Math.min(.98,share+.08);
 if(!entrou&&(dinamica?.motivoAusencia==='lesao-h7'||!r.disputaPenaltis?.batidas.some(b=>b.proprio)))return comCronologiaPartida(j,campanha.usuario,{jogou:false,minutos:0,gols:0,assist:0,eventos:[],...(fixada&&periodosPlacar(j)?{periodosH6:true}:{}),...(dinamica?{entrada:null,saida:null,...(dinamica.motivoAusencia?{motivoAusencia:dinamica.motivoAusencia}:{})}: {})},chave);
 const titular=dinamica?dinamica.titular:rng()<share,minutos=dinamica?dinamica.minutos:titular?90:15+Math.floor(rng()*30),fracao=minutos/90;
 const taxa=card.jogos>0?Math.min(1.2,(card.gols||0)/card.jogos):0,taxaA=card.jogos>0?Math.min(1.2,(card.assist||0)/card.jogos):0;
 const pg=Math.min(.85,Math.max(PESO_GOL[card.posicao]??.1,taxa/1.6))*fracao,pa=Math.min(.7,Math.max(PESO_ASSIST[card.posicao]??.1,taxaA/1.6))*fracao;
 const eventos=[];let gols=0,assist=0;
 const independente=producaoAtivaH6(card,j,campanha.usuario,chave,minutos,contextoLiga,fixada?dinamica:null);
 if(independente){
  gols=independente.gols;assist=independente.assistencias;
  if(independente.periodosH6)eventos.push(...independente.eventos);
  else{for(let g=0;g<gols;g++)eventos.push({tipo:'gol'});
   for(let g=0;g<assist;g++)eventos.push({tipo:'assistencia'});}
 }else for(let g=0;g<doTime;g++){
  const x=rng();
  if(x<pg&&usados.gols+gols<(card.gols||0)){gols++;eventos.push({tipo:'gol'});}
  else if(x<pg+pa&&usados.assist+assist<(card.assist||0)){assist++;eventos.push({tipo:'assistencia'});}
 }
 const intervalo=fixada?intervaloCopaH6(dinamica,duracaoCopaH6(j)):null;
 const inicio=intervalo?.inicio??(titular?1:91-minutos);
 const fim=intervalo?.fim??(dinamica?.saida??90);
 for(const e of eventos)if(!independente?.periodosH6)e.minuto=inicio+Math.floor(rng()*(fim-inicio+1));
 eventos.sort((a,b)=>a.minuto-b.minuto);
 const lances={jogou:true,titular,minutos,gols,assist,eventos,...(dinamica?{entrada:dinamica.entrada,saida:dinamica.saida}: {}),...(fixada?{duracaoParticipacao:dinamica.duracaoParticipacao}:{}),...(independente?.periodosH6?{periodosH6:true}:{})};
 const posicional=estatisticasPosicionaisH6(card,j,campanha.usuario,chave,lances);
 const fichaParaNota=posicional?{...lances,posicional}:lances;
 const nota=avaliarNotaH6(card,j,campanha.usuario,fichaParaNota);
 return comCronologiaPartida(j,campanha.usuario,{...fichaParaNota,...(nota||{})},chave);
}
export function prepararCopasJogador(c,card,{prepararCard}={}){
 if(card.calendarioCopas||(c.temporadas||[]).some(a=>a.ano===card.ano))return card;
 const clubes=clubesDoMundo(c,clubesParaCopas(c.ligas)),clube=clubes.find(x=>x.nome===card.clube);if(!clube)return card;
 const campeonatos=[],regiao=regiaoDaLiga(clube.liga),regional=participantesEstadual(clube),forca=Math.round(card.forcaClube??card.estadual?.forcaUsuario??clube.forca),historico=torneiosDoHistorico(c.temporadas),criar=o=>criarCampanhaCopa({usuario:clube.nome,forcaUsuario:forca,ano:card.ano,seed:`${c.codigo}|${card.ano}|${o.nome}|jogador`,historico,agendaIA:!!card.calendarioLigasExternas?.partilharCopas,...o});
 if(regional)campeonatos.push(criar({nome:regional.nome,tipo:'estadual',clubes:clubesDoMundo(c,regional.clubes),formato:'estadual',estado:regional.estado,interativoEstadual:true}));
 const nacional=COPAS_NACIONAIS[primeiraLiga(clube.liga)];if(nacional)campeonatos.push(criar({nome:nacional,tipo:'copa',clubes:clubes.filter(x=>x.pais===clube.pais),formato:'mata',entrada:nacional==='Copa do Brasil'?(clube.forca>=80?'principal':clube.forca>=65?'pre':'preliminar'):'principal'}));
 const vaga=vagaJogador(c,clube)||card.continental?.vaga||(card.continental?{competicao:regiao==='europa'?'champions':regiao==='sul'?'libertadores':regiao==='arabia'?'asia':'concacaf',entrada:'principal'}:null);
 let vagasSulJogador=null,torneiosMundo=card.torneiosMundo||[];
 if(vaga){
  const vagas={...(c.vagasInternacionaisAno===card.ano?c.vagasInternacionaisClubes:calcularVagasRapidas({ano:card.ano-1,ligasMundo:c.ligas})),[clube.nome]:{...vaga,ano:card.ano}};
  const pool=participantesInternacionaisEdicao(vagas,vaga.competicao,card.ano,clubes);
  let repescagem=[];
  if(['libertadores','sulamericana'].includes(vaga.competicao)){
   vagasSulJogador=participantesInternacionaisEdicao(vagas,'sulamericana',card.ano,clubes);
   if(vaga.competicao==='sulamericana'){
    const lib=participantesInternacionaisEdicao(vagas,'libertadores',card.ano,clubes);
    // Resolver exatamente uma Libertadores externa e guardar a edição, não
    // escolher repescados aleatórios e simular outra Libertadores no fim do ano.
    if(lib.length>=4){
     const externa=simularCampanhaCopa({nome:'Libertadores',tipo:'continental',usuario:lib[0].nome,forcaUsuario:lib[0].forca,clubes:lib,ano:card.ano,formato:'grupos',seed:`${c.codigo}|${card.ano}|libertadores-externa-jogador`,historico});
     const terceiros=terceirosLibertadores(externa,card.ano);
     repescagem=terceiros.map(n=>lib.find(x=>x.nome===n)).filter(Boolean);
     torneiosMundo=[...torneiosMundo.filter(t=>t.nome!=='Libertadores'),{...resumoCampanhaCopa(externa),jogosUsuario:[],origem:'edicao-externa-jogador'}];
    }
   }
  }
  const campanha=criar({nome:nomeVaga(vaga.competicao),tipo:'continental',clubes:pool,formato:regiao==='europa'?'liga':'grupos',entrada:vaga.entrada,repescagem,repescagemReal:vaga.competicao==='sulamericana'});
  if(repescagem.length===8)campanha.repescagemOrigemHistoria={ano:card.ano,nome:'Libertadores',terceiros:repescagem.map(x=>x.nome)};
  campeonatos.push(campanha);
 }
 const mundial=criarMundial32({usuario:clube.nome,forcaUsuario:forca,ano:card.ano,historico:c.lista||[],seed:c.codigo,agendaIA:!!card.calendarioLigasExternas?.partilharCopas});if(mundial)campeonatos.push(mundial);
 campeonatos.forEach(cp=>{cp.regiao=regiao;});
 const momentos=[card.pendente,...(card.filaMomentos||[])].filter(m=>m&&!['continental','copa','mundial','classico'].includes(m.tipo));
 const externos=momentos.map(m=>({tipo:'momento',momento:m,data:m.tipo==='selecao'?6.6:(regiao==='europa'?5.7:12)})).sort((a,b)=>a.data-b.data).map((x,i)=>({...x,id:`momento-${i}`,momento:{...x.momento,ordem:i+1,total:momentos.length}}));
 if(card.copa&&!card.copa.fim)externos.push({id:'copa-selecao',tipo:'selecao',data:6.5});
 // H8: janela do meio da temporada, só com liga no calendário e fora de empréstimo.
 if(janelaH8Ativa(c)&&card.ligaPropria&&!card.emprestado)externos.push(eventoJanelaH8(regiao==='europa'));
 let p=criarAgenda(campeonatos,{ano:card.ano,clube:clube.nome,liga:{nome:card.ligaNome,europa:regiao==='europa',brasil:clube.pais==='Brasil'},externos});
 // Liga no calendário: as rodadas já aparecem uma a uma; só o fim do campeonato vira marco.
 if(card.ligaPropria){const vistos=p.eventos.filter(e=>e.tipo==='liga'&&e.id!=='fim').map(e=>e.id);p=selecionarAgenda({...p,vistos:[...p.vistos,...vistos],pausa:null});}
 if(vagasSulJogador)p.vagasSulJogador=vagasSulJogador;
 const inicial={...card,torneiosMundo,titulos:(card.titulos||[]).filter(t=>!['estadual','copa','continental','mundial'].includes(t.tipo)),destaques:(card.destaques||[]).filter(x=>!/^Vice-campeão da |Perdeu a final do Mundial/.test(x)),continental:null,copaNac:null,mundialRes:null,pendente:null,filaMomentos:[],calendarioCopas:p,torneios:[],estadual:regional?{nome:regional.nome,estado:regional.estado,fase:'Em disputa'}:null};
 return sincronizarCard(typeof prepararCard==='function'?prepararCard(c,inicial):inicial);
}
// Recover only agendas whose saved lists explicitly confirm what remains.
// Never fabricate a finished tournament from an absent or malformed list.
export function recuperarAgendaEncerrada(card){
 const p=card?.calendarioCopas;
 if(!p||p.pausa||!Array.isArray(p.campeonatos)||!Array.isArray(p.concluidas)||!Array.isArray(p.eventos)||!Array.isArray(p.vistos)||!Number.isFinite(p.dataAtual))return card;
 if(p.campeonatos[p.indice]&&!p.concluidas.includes(p.indice))return card;
 const proxima=selecionarAgenda(p);
 return sincronizarCard({...card,calendarioCopas:proxima});
}
function sincronizarCard(card){
 for(;;){
  card=sincronizarData(card);
  const p=card.calendarioCopas, cp=p?.campeonatos[p.indice];
  // Não avance uma copa automática por cima de uma rodada ainda jogável.
  const liga=proximaRodadaPropria(card)||proximoPlayoffSerieB(card.playoffSerieBPendente);
  if(!rodadaAutomaticaCopa(cp)||liga&&liga.data<=p.dataAtual+1e-9)return card;
  const calendario=card.calendarioLigasExternas;
  const rodada=calendario&&prepararPartidasDeCopa(calendario,p.dataAtual,cp.nome);
  const nova=avancarCopaAutomatica(cp,rodada?.partida);
  if(rodada)card={...card,calendarioLigasExternas:{...calendario,memoria:rodada.memoria}};
  card=registrarCopaAutomaticaH6(card,cp,nova,p.dataAtual);
  card=registrarProgressoCopa(card,nova,true);
 }
}
// Gera a ficha no instante da simulação automática, nunca ao recuperar um arquivo.
export function registrarCopaAutomaticaH6(card,anterior,nova,data){
 const p=partidaAutomaticaH6(card,anterior,nova,data);
 if(!p)return card;
 const saude=disponibilidadeH7(card,data),share=Number.isFinite(card.share)?card.share:.7;
 const contexto={saude,titular:Math.max(0,Math.min(.94,share*(saude?.situacao==='retorno'?.65:1))),entrada:Math.max(0,Math.min(.98,share+.08)),carga:null};
 const lances=lancesJogadorCopa(card,{usuario:card.clube,resultado:{jogo:p.jogo}},p.origem,contexto);
 if(!lances)return card;
 const j=p.jogo,pro=j.casa===card.clube?j.golsCasa:j.golsFora,contra=j.casa===card.clube?j.golsFora:j.golsCasa;
 let k=registrarRecente(card,{ano:card.ano,data,competicao:p.competicao,tipoCompeticao:p.tipo,fase:j.fase,casa:j.casa,fora:j.fora,golsCasa:j.golsCasa,golsFora:j.golsFora,resultado:pro>contra?'V':pro<contra?'D':'E',lances},p.origem);
 if(!k.livroH6?.partidas.some(x=>x.id===p.id&&x.ficha))return card;
 const atual=card.copaLances?.[p.competicao]||{jogos:0,gols:0,assist:0};
 k={...k,copaLances:{...card.copaLances,[p.competicao]:{jogos:atual.jogos+(lances.jogou?1:0),gols:atual.gols+(lances.gols||0),assist:atual.assist+(lances.assist||0)}}};
 return concluirRetornoCopaH7(card,k,data,p.id);
}
function sincronizarData(card){
 const p=card.calendarioCopas,cp=p?.campeonatos?.[p.indice];
 const novo={...card,estadualEmJogo:cp?.tipo==='estadual'?cp:null,...(p?.pausa?.tipo==='momento'?{pendente:p.pausa.momento,filaMomentos:[]}: {})};
 if(card.calendarioLigasExternas){
  if(p){const rodada=proximaRodadaPropria(card),limite=rodada?Math.min(p.dataAtual,rodada.data-1e-6):p.dataAtual;novo.calendarioLigasExternas=avancarCalendarioLigasRapido(card.calendarioLigasExternas,limite);}
  else if(!proximaRodadaPropria(card)){
   novo.classificacoesMundo={...card.classificacoesMundo,...finalizarCalendarioLigasRapido(card.calendarioLigasExternas)};
   delete novo.calendarioLigasExternas;
   return aplicarResultadoFinalSerieC(novo);
  }
 }
 return novo;
}
export function chaveCopaJogador(card){const p=card.calendarioCopas;if(!p)return null;if(p.pausa)return chaveAgenda(p);const cp=p.campeonatos[p.indice];return decisaoCopa(cp)?.chave||`${cp.seed}|resultado|${cp.etapa}`;}
export function concluirEventoJogador(card){const p=card.calendarioCopas;if(!p?.pausa)return card;const pronto=card.copa?.fim?{...p,vistos:[...p.vistos,...p.eventos.filter(x=>x.tipo==='selecao').map(x=>x.id)]}:p;return sincronizarCard({...card,calendarioCopas:avancarPausa(pronto),pendente:null,...(p.pausa.tipo==='liga'&&p.pausa.id==='fim'?{ligaCelebrada:true}:{})});}
export function escolherCopaJogador(card,chave,opcao){
 const p=card.calendarioCopas;if(!p||chave!==chaveCopaJogador(card))return card;
 if(p.pausa)return opcao==='continuar'?concluirEventoJogador(card):card;
 const cp=p.campeonatos[p.indice],calendario=card.calendarioLigasExternas;
 const rodada=opcao!=='continuar'&&calendario?.partilharCopas&&['copa','estadual','continental','mundial'].includes(cp.tipo)
  ? prepararPartidasDeCopa(calendario,p.dataAtual,cp.nome) : null;
 const saude=disponibilidadeH7(card,p.dataAtual);
 const contextoPenalti=perfilPenaltiDoCard(card,decisaoCopa(cp)?.adversario);
 const restrito=saude&&saude.situacao!=='apto';
 const fixada=perfilProrrogacaoH6(card)?cp.resultado?.participacaoH6:null;
 const semCobrador=restrito||fixada?.versao===1&&!elegivelPenaltiCopaH6(fixada.participacao);
 const nova=opcao==='continuar'?continuarCopa(cp):escolherCopa(cp,chave,opcao,rodada?.partida,semCobrador?{...contextoPenalti,semCobradorUsuario:true}:contextoPenalti);if(nova===cp)return card;
 if(perfilProrrogacaoH6(card)&&!cp.resultado&&nova.resultado?.jogo){
  const share=Number.isFinite(card.share)?card.share:.7;
  const ctx={saude,titular:Math.max(0,Math.min(.94,share*(restrito?.65:1))),entrada:Math.max(0,Math.min(.98,share+.08)),carga:null};
  const base=decidirParticipacaoH(ctx,geradorTecnico(`${card.ano}|${chave}|participacao-copa-h6`));
  const participacao=adaptarParticipacaoCopaH6(base,duracaoCopaH6(nova.resultado.jogoExibido||nova.resultado.jogo),saude);
  if(participacao)nova.resultado={...nova.resultado,participacaoH6:{versao:1,chave,participacao}};
 }
 if(rodada)card={...card,calendarioLigasExternas:{...calendario,memoria:rodada.memoria}};
 // Partida decidida agora: registra os lances do atleta uma única vez.
 if(nova.resultado&&!nova.resultado.penaltisPendentes&&!nova.resultado.lancesJogador&&!cp.resultado?.lancesJogador&&nova.resultado!==cp.resultado){
  const antesFicha=card;
  const share=Number.isFinite(card.share)?card.share:.7;
  const contextoCopa=restrito?{saude,titular:Math.min(.94,share*.65),entrada:Math.min(.98,share+.08),carga:null}:null;
  const lances=lancesJogadorCopa(card,nova,chave,contextoCopa);
  if(lances){nova.resultado={...nova.resultado,lancesJogador:lances};
   const atual=card.copaLances?.[nova.nome]||{jogos:0,gols:0,assist:0};
   card={...card,copaLances:{...card.copaLances,[nova.nome]:{jogos:atual.jogos+(lances.jogou?1:0),gols:atual.gols+(lances.gols||0),assist:atual.assist+(lances.assist||0)}}};
   const r=nova.resultado,j=r.jogoExibido||r.jogo;
   const chaveFicha=perfilProrrogacaoH6(card)&&r.participacaoH6?.versao===1?r.participacaoH6.chave:chave;
   if(r.disputaPenaltis){const b=r.disputaPenaltis.batidas.find(x=>x.proprio);if(b)card={...card,penaltisIndividuais:[...(card.penaltisIndividuais||[]),{ano:card.ano,competicao:nova.nome,fase:r.fase,adversario:r.disputaPenaltis.adversario,...b}]};}
   card=registrarRecente(card,{ano:card.ano,data:p.dataAtual,competicao:nova.nome,tipoCompeticao:nova.tipo,fase:r.fase,casa:j.casa,fora:j.fora,golsCasa:j.golsCasa,golsFora:j.golsFora,resultado:r.venceu?'V':r.empate?'E':'D',lances,penaltis:!!r.jogo.penaltis,vencedor:r.jogo.vencedor,...(card.livroH6&&j.prorrogacao?{prorrogacao:true}:{})},`copa|${nova.seed}|${chaveFicha}`);
   card=concluirRetornoCopaH7(antesFicha,card,p.dataAtual,JSON.stringify([card.ano,nova.nome,`copa|${nova.seed}|${chaveFicha}`]));
  }
 }
 return sincronizarCard(registrarProgressoCopa(card,nova,opcao==='continuar'));
}

function registrarProgressoCopa(card,nova,selecionar){
 const p=card.calendarioCopas;
 const novo={...p,campeonatos:[...p.campeonatos],concluidas:[...p.concluidas]};
 const anterior=p.campeonatos[p.indice];
 if(nova.agendaIA&&(nova.pernaIda||nova.idaIA)){
  nova={...nova,dataMinimaVoltaIA:anterior.dataMinimaVoltaIA??p.dataAtual+.24};
 }else if(nova.dataMinimaVoltaIA!==undefined){
  nova={...nova};
  delete nova.dataMinimaVoltaIA;
 }
 novo.campeonatos[p.indice]=nova;
 let k={...card,calendarioCopas:novo};
 if(nova.fase==='fim'&&!nova.resultado){
  k=reconciliarCopaEncerradaH6(k,nova);
  const ganhou=nova.campeao===card.clube;k.torneios=[...(card.torneios||[]).filter(x=>x.nome!==nova.nome), {...resumoCampanhaCopa(nova),celebrado:ganhou}];
  if(ganhou&&!k.titulos.some(x=>x.nome===nova.nome))k.titulos=[...k.titulos,{tipo:nova.tipo,nome:nova.nome}];
  if(nova.tipo==='estadual')k.estadual={...card.estadual,disputado:true,fase:nova.faseUsuario,campeao:nova.campeao,vice:nova.vice,jogos:nova.jogosUsuario};
  if(nova.tipo==='copa')k.copaNac={nome:nova.nome,fase:nova.faseUsuario,campeao:nova.campeao,vice:nova.vice,jogos:nova.jogosUsuario};
  if(nova.tipo==='continental')k.continental={nome:nova.nome,faseNome:nova.faseUsuario,final:nova.campeao===card.clube||nova.vice===card.clube,campeao:nova.campeao,vice:nova.vice};
  if(nova.tipo==='mundial')k.mundialRes=nova.faseUsuario;
  if(eCampeaoPrincipal(nova)&&!novo.campeonatos.some(x=>x.nome==='Copa Intercontinental FIFA'))novo.campeonatos.push(criarMundialAnual(nova));
  if(nova.repescagemSulamericana&&!novo.campeonatos.some(x=>/Sul-Americana/i.test(x.nome))){
   const base=clubesParaCopas(),inscritos=inscritosEdicao(nova);
   const diretos=(p.vagasSulJogador||participantesInternacionaisEdicao(calcularVagasRapidas({ano:card.ano-1}),'sulamericana',card.ano,base)).filter(x=>!inscritos.has(x.nome));
   const sula=criarRepescagemSulHistoria({libertadores:nova,clubes:diretos,ano:card.ano,usuario:card.clube,forcaUsuario:nova.forcaUsuario,seed:`${nova.seed}|repescagem`});
   if(sula)novo.campeonatos.push({...sula,...(nova.agendaIA?{agendaIA:true}:{})});
  }
  novo.concluidas.push(p.indice);k.calendarioCopas=selecionarAgenda(novo);
 }else if(selecionar)k.calendarioCopas=selecionarAgenda(novo);
 return k;
}

/** Discard only the disconnected derby event; never replay or change a saved match. */
export function limparClassicosAvulsos(estado){
 const {c,card,etapa}=estado||{};
 if(!c||!card||(c.temporadas||[]).some(a=>a.ano===card.ano)||!['estadual','copasClubes','calendarioLiga','calendario','momento','copa','retomarTemporada'].includes(etapa))return estado;
 const p=card.calendarioCopas, avulso=m=>m?.tipo==='classico', eventoAvulso=e=>e?.tipo==='momento'&&avulso(e.momento);
 const pendenteAvulso=avulso(card.pendente),pausaAvulsa=eventoAvulso(p?.pausa);
 const fila=card.filaMomentos||[],restantes=fila.filter(m=>!avulso(m));
 const eventos=p?.eventos||[],validos=eventos.filter(e=>!eventoAvulso(e));
 if(!pendenteAvulso&&!pausaAvulsa&&restantes.length===fila.length&&validos.length===eventos.length)return estado;
 let k={...card,filaMomentos:restantes};
 if(pendenteAvulso){k.pendente=restantes[0]||null;k.filaMomentos=restantes.slice(1);}
 if(p){
  const agenda={...p,eventos:validos};
  k.calendarioCopas=pausaAvulsa?avancarPausa(agenda):agenda;
  if(pausaAvulsa){k.pendente=null;k.filaMomentos=[];k=sincronizarCard(k);}
 }
 // Preserve a result modal currently being viewed, even if the next event was removed.
 if(estado.resultadoLiga)return {...estado,card:k};
 if(pausaAvulsa||pendenteAvulso&&etapa==='momento'){
  const proxima=etapaAgendaJogador(k)||(k.pendente?'momento':k.copa&&!k.copa.fim?'copa':'retomarTemporada');
  return {...estado,card:k,etapa:proxima,auto:false};
 }
 return {...estado,card:k};
}
/** Resume older player saves without rerolling played matches or the current legitimate minigame. */
export function atualizarFluxoCopasJogador(estado){
 estado=limparClassicosAvulsos(estado);
 const {c,card,etapa}=estado||{};
 // Saves antigos podem ter a tabela final gravada sem a confirmação da liga.
 if(c&&card&&['estadual','copasClubes','calendarioLiga','calendario'].includes(etapa)){
  let recuperado=recuperarAgendaEncerrada(recuperarLigaJogador(card));
  // Um save pode ter sido interrompido em uma rodada exclusiva da IA.
  const compromisso=proximoCompromissoJogador(recuperado);
  if(compromisso?.tipo==='copa'&&rodadaAutomaticaCopa(compromisso.campanha))recuperado=sincronizarCard(recuperado);
  const etapaCorreta=etapaAgendaJogador(recuperado)||(recuperado.ligaPropria?.concluida&&!proximoCompromissoJogador(recuperado)&&!recuperado.calendarioCopas?'retomarTemporada':recuperado.ligaPropria?'calendario':null);
  if(recuperado!==card||etapaCorreta&&etapaCorreta!==etapa){
   return {...estado,card:recuperado,etapa:etapaCorreta||etapa,auto:false};
  }
 }
 if(!c||!card||card.calendarioCopas||Object.hasOwn(card,'calendarioCopas')||!['estadual','momento','copa'].includes(etapa)||(c.temporadas||[]).some(a=>a.ano===card.ano))return estado;
 const preparado=prepararCopasJogador(c,card),p=preparado.calendarioCopas;if(!p)return estado;
 if(etapa==='estadual'&&card.estadualEmJogo){
  const indice=p.campeonatos.findIndex(cp=>cp.tipo==='estadual');if(indice<0)return estado;
  p.campeonatos[indice]=structuredClone(card.estadualEmJogo);p.indice=indice;p.pausa=null;p.dataAtual=dataCopa(card.estadualEmJogo);p.migrado=true;
  return {...estado,card:sincronizarCard({...preparado,estadual:card.estadual??preparado.estadual,calendarioCopas:p}),auto:false};
 }
 // Earlier versions had already resolved club cups before these screens. Keep those outcomes.
 const campeonatos=p.campeonatos.filter(cp=>cp.tipo!=='mundial');
 const eventos=[card.pendente,...(card.filaMomentos||[])].filter(m=>m&&m.tipo!=='classico').map((momento,i)=>({id:`legado-momento-${i}`,tipo:'momento',momento,data:12.1+i*.001}));
 if(card.copa&&!card.copa.fim)eventos.push({id:'copa-selecao',tipo:'selecao',data:etapa==='copa'?12.09:12.15});
 const agenda={...p,campeonatos,concluidas:campeonatos.map((_,i)=>i),eventos,vistos:[],dataAtual:12.09,indice:-1,pausa:null,migrado:true};
 // If an old cup was already won, its annual world qualification must also survive the update.
 const titulo=(card.titulos||[]).find(t=>t.tipo==='continental'&&eCampeaoPrincipal({nome:t.nome,usuario:card.clube,campeao:card.clube}));
 if(titulo&&!card.mundialRes&&!card.titulos.some(t=>t.tipo==='mundial')&&!card.momentos?.some(m=>m.tipo==='mundial'))agenda.campeonatos.push(criarMundialAnual({nome:titulo.nome,usuario:card.clube,campeao:card.clube,forcaUsuario:card.forcaClube||card.ovr,ano:card.ano,seed:`${c.codigo}|${card.ano}|legado`}));
 const proxima=selecionarAgenda(agenda);if(!proxima)return estado;
 const k=sincronizarCard({...card,calendarioCopas:proxima,pendente:null,filaMomentos:[]});
 return {...estado,card:k,etapa:etapaAgendaJogador(k),auto:false};
}
export function etapaAgendaJogador(card){const p=card.calendarioCopas;if(['liga','playoff'].includes(proximoCompromissoJogador(card)?.tipo))return 'calendario';if(!p)return null;return p.pausa?.tipo==='momento'?'momento':p.pausa?.tipo==='selecao'?'copa':p.pausa?.tipo==='janelaH8'?'janelaH8':p.pausa?'calendarioLiga':p.campeonatos?.[p.indice]?.tipo==='estadual'?'estadual':p.campeonatos?.[p.indice]?'copasClubes':'retomarTemporada';}
export function registrarLanceLegadoJogador(card,momento){
 const p=card.calendarioCopas;if(!p?.migrado||momento?.tipo!=='continental')return card;
 const titulo=card.titulos.find(t=>t.tipo==='continental'&&eCampeaoPrincipal({nome:t.nome,usuario:card.clube,campeao:card.clube}));
 if(!titulo||p.campeonatos.some(cp=>cp.nome==='Copa Intercontinental FIFA')||card.mundialRes||card.titulos.some(t=>t.tipo==='mundial')||card.momentos?.some(m=>m.tipo==='mundial'))return card;
 const mundial=criarMundialAnual({nome:titulo.nome,usuario:card.clube,campeao:card.clube,forcaUsuario:card.forcaClube||card.ovr,ano:card.ano,seed:`${p.clube}|${p.ano}|legado-final`});
 return {...card,calendarioCopas:{...p,campeonatos:[...p.campeonatos,mundial]}};
}

/* ---------- Calendário contínuo (Modo Rápido · jogador) ----------
   As rodadas da liga do clube do atleta entram nas mesmas datas das copas. Ele joga a
   próxima partida escolhendo a estratégia, pula a próxima (estratégia padrão) ou simula
   até um dia, sem paradas. O resto do mundo anda junto com o calendário. */
const totalFaseSerieC=card=>{const s=card?.ligaPropria?.liga==='serieC'&&card.calendarioLigasExternas?.serieC;return s?{total:rodadasPrimeiraFase(s)}:{};};
/** Rodadas da liga. Após a troca no meio do ano (H8), `rodadas` traz só as que faltam. */
const totalRodadasLiga=l=>l?.trechoH8?Math.max(l.rodadas.length,...l.rodadas.map(r=>r.rodada||0)):l?.rodadas.length;
function proximaRodadaPropria(card){const l=card?.ligaPropria;return l&&!l.concluida&&l.indice<l.rodadas.length?{...l.rodadas[l.indice],indice:l.indice,total:totalRodadasLiga(l)}:null;}
export function proximoCompromissoJogador(card){
 const rodada=proximaRodadaPropria(card),p=card?.calendarioCopas;
 let copa=null;
 if(p){
  if(p.pausa)copa={tipo:p.pausa.tipo==='liga'?'marco':p.pausa.tipo==='momento'?'momento':p.pausa.tipo==='selecao'?'selecao':p.pausa.tipo==='janelaH8'?'janela':'marco',data:p.dataAtual,marco:p.pausa,chave:chaveCopaJogador(card)};
  else{const campanha=p.campeonatos?.[p.indice];if(campanha)copa={tipo:'copa',data:p.dataAtual,campanha,decisao:decisaoCopa(campanha),chave:chaveCopaJogador(card)};}
 }
 const playoff=proximoPlayoffSerieB(card?.playoffSerieBPendente);
 if(playoff&&(!copa||playoff.data<=copa.data+1e-9)&&!rodada)return playoff;
 const liga=rodada?{tipo:'liga',...rodada,...totalFaseSerieC(card)}:null;
 if(liga&&card.ligaPropria?.simulacaoLiga==='principais'){const equipes=card.calendarioLigasExternas?.equipes||[],f=n=>{const e=equipes.find(x=>x.nome===n);return e?.elenco??e?.forca;};liga.motivoImportancia=liga.fase||importanciaLiga({...liga,clube:card.clube,tabela:tabelaLigaJogador(card),forca:f(card.clube),forcaAdv:f(liga.adversario),ligaId:card.ligaPropria.liga});liga.automatica=!liga.motivoImportancia;}
 if(liga&&(!copa||liga.data<=copa.data+1e-9))return liga;
 return copa;
}
/** Próximas rodadas da liga do atleta, com data. */
export function agendaLigaJogador(card,limite=60){const l=card?.ligaPropria;if(!l)return [];return l.rodadas.slice(l.indice,l.indice+limite).map((r,i)=>({...r,tipo:'liga',indice:l.indice+i}));}
/** Classificação atual da liga do atleta. */
export function tabelaLigaJogador(card){
 const l=card?.ligaPropria,ed=card?.calendarioLigasExternas?.ligas?.[l?.liga]||card?.classificacoesMundo?.[l?.liga];
 return (l?.liga==='serieC'?tabelaClubeSerieC(ed,card.clube).classificacao:ed?.classificacao||[]).map((x,i)=>({...x,posicao:x.posicao??i+1,meuClube:x.nome===card.clube}));
}
/** Bonus for a real derby victory with minutes played, not a synthetic action. */
export function classicoDaPartida(card,jogo){
 const rival=jogo.casa===card.clube?jogo.fora:jogo.fora===card.clube?jogo.casa:null;
 if(!ehClassico(card.clube,rival)||!jogo.lances?.jogou)return card.classico;
 const acertou=jogo.resultado==='V';
 if(card.classico?.acertou&&!acertou)return card.classico;
 return {rival,acertou,resultado:jogo.resultado,competicao:jogo.competicao,rodada:jogo.rodada,origem:'partida'};
}
function registrarRecente(card,jogo,idOrigem){
 const classico=classicoDaPartida(card,jogo);
 const recente={...card,...(classico?{classico}:{}),calendarioRecentes:[jogo,...(card.calendarioRecentes||[])].slice(0,8)};
 return registrarPartidaH6(recente,jogo,idOrigem);
}
// Série C: terminada uma fase, as rodadas da seguinte entram na agenda se o clube avançou.
function concluirLigaPropria(card){
 const cal=card.calendarioLigasExternas,atual=card.ligaPropria;
 if(atual.liga==='serieC'&&cal?.serieC){
  const ultima=atual.rodadas.at(-1)?.rodada??0,novas=rodadasDoClube(cal,card.clube,'serieC').filter(r=>r.rodada>ultima);
  if(novas.length)return {...card,ligaPropria:{...atual,rodadas:[...atual.rodadas,...novas]},
   destaques:[...(card.destaques||[]),novas.length>2?'Classificação para o quadrangular de acesso da Série C':'Vaga na final da Série C'],
  };
  return concluirSerieC(card);
 }
 return concluirLigaCorrida(card);
}
function concluirSerieC(card){
 const l=card.ligaPropria,ed=card.calendarioLigasExternas.ligas.serieC,tabela=tabelaClubeSerieC(ed,card.clube).classificacao;
 // Enquanto a final não acontece, a colocação é a da fase em que o clube parou e não há campeão.
 const k=aplicarResultadoFinalSerieC({...card,posLiga:tabela.find(x=>x.nome===card.clube)?.posicao||card.posLiga,totalLiga:ed.classificacao.length,
  tabelaLiga:ed.classificacao.map(x=>x.nome),vencedorLiga:null,campeaoLiga:false,ligaPropria:{...l,concluida:true},
  classificacoesMundo:{...(card.classificacoesMundo||{}),serieC:{...ed,jogos:jogosDaEdicao(ed).map(({vencedor,penaltis,...j})=>j)}}});
 const final=ed.edicaoSerieC?.final;
 if(final?.campeao===card.clube&&!k.titulos.some(t=>t.nome===l.nome)){
  k.titulos=[...k.titulos,{tipo:l.tituloTipo||'liga',nome:l.nome}];
  k.destaques=[...(k.destaques||[]),`Título do ${l.nome} na final contra o ${final.vice}${final.criterio==='penaltis'?', nos pênaltis':''}`];
 }else if(final?.vice===card.clube)k.destaques=[...(k.destaques||[]),`Vice-campeão do ${l.nome}`];
 return k;
}
function concluirLigaCorrida(card){
 const l=card.ligaPropria,ed=card.calendarioLigasExternas?.ligas?.[l.liga]||card.classificacoesMundo?.[l.liga];if(!ed)return card;
 const classificacao=ed.classificacao,ordem=classificacao.map(x=>x.nome),pos=ordem.indexOf(card.clube)+1;
 const k={...card,posLiga:pos||card.posLiga,totalLiga:ordem.length,tabelaLiga:ordem,vencedorLiga:ordem[0],campeaoLiga:pos===1,
  classificacoesMundo:{...(card.classificacoesMundo||{}),[l.liga]:{...ed,jogos:jogosDaEdicao(ed).map(({vencedor,penaltis,...j})=>j)}},
  ligaPropria:{...l,concluida:true}};
 if(l.liga==='serieB'&&pos>=3&&pos<=6&&!card.playoffsSerieB&&!card.playoffSerieBPendente&&classificacao.every(t=>t.jogos===38)){
  const forcas=Object.fromEntries((card.calendarioLigasExternas?.equipes||[]).map(t=>[t.nome,t.elenco??t.forca]));
  const playoff=iniciarPlayoffInterativoSerieB(classificacao,card.clube,forcas,`${card.calendarioLigasExternas?.seed||card.clube}|${card.ano}`);
  if(playoff)k.playoffSerieBPendente=playoff;
 }
 const titulo={tipo:l.tituloTipo||'liga',nome:l.nome};
 if(pos===1&&!k.titulos.some(t=>t.nome===l.nome)){
  k.titulos=[...k.titulos,titulo];
  const vice=classificacao[1];k.destaques=[...(k.destaques||[]),`Título do ${l.nome} com ${vice&&classificacao[0].pontos-vice.pontos<3?'emoção até o fim':'folga na tabela'}`];
 }
 return k;
}
// Reaproveite exclusivamente resultados já gravados; nunca sorteie novamente.
export function recuperarLigaJogador(card){
 const l=card?.ligaPropria;
 if(!l||l.concluida||card.calendarioLigasExternas&&l.indice<l.rodadas.length)return card;
 const ed=card.calendarioLigasExternas?.ligas?.[l.liga]||card.classificacoesMundo?.[l.liga];
 const jogos=ed&&jogosDaEdicao(ed);
 if(!jogos||!l.rodadas.every(r=>jogos.some(j=>j.rodada===r.rodada&&(j.casa===card.clube||j.fora===card.clube))))return card;
 return concluirLigaPropria({...card,ligaPropria:{...l,indice:l.rodadas.length}});
}
const ESTRATEGIAS_LIGA_JOGADOR=new Set(['manter','atacar','proteger']);
/** Um passo do calendário do atleta. Devolve {card, jogou} ou null quando depende de uma tela (desafio, seleção). */
function passoJogador(card,estrategia){
 const prox=proximoCompromissoJogador(card);if(!prox)return null;
 if(prox.tipo==='playoff'){
  const p=card.playoffSerieBPendente,passo=avancarPlayoffSerieB(p,prox.chave,ESTRATEGIAS_LIGA_JOGADOR.has(estrategia)?estrategia:'manter');
  if(!passo)return null;
  const j=passo.jogo,pro=prox.casa?j.golsCasa:j.golsFora,contra=prox.casa?j.golsFora:j.golsCasa;
  const confronto=passo.resultadoFinal?.confrontos[p.chave];
  const resultado={...j,ano:card.ano,data:prox.data,rodada:prox.rodada,competicao:'Playoffs da Série B',resultado:pro>contra?'V':pro<contra?'D':'E',forcaCasa:p.forcas[j.casa]??55,forcaFora:p.forcas[j.fora]??55,motivoImportancia:prox.motivoImportancia,playoff:{fase:prox.fase,melhorCampanha:prox.melhorCampanha,ida:prox.ida,confronto:confronto||null}};
  const ficha=partidaPlayoffH6(card,prox,passo);
  const saude=ficha?disponibilidadeH7(card,prox.data):null,share=Number.isFinite(card.share)?card.share:.7;
  const contexto={saude,titular:Math.max(0,Math.min(.94,share*(saude?.situacao==='retorno'?.65:1))),entrada:Math.max(0,Math.min(.98,share+.08)),carga:null};
  const lances=ficha?lancesJogadorCopa(card,{usuario:card.clube,resultado:{jogo:j}},ficha.origem,contexto):null;
  let k=registrarRecente({...card,playoffSerieBPendente:passo.estado},{...resultado,...(lances?{lances}:{})},`playoff|${prox.chave}`);
  if(lances&&k.livroH6?.partidas.some(x=>x.id===ficha.id&&x.ficha)){
   const atual=card.copaLances?.[NOME_PLAYOFF_H6]||{jogos:0,gols:0,assist:0};
   k={...k,copaLances:{...card.copaLances,[NOME_PLAYOFF_H6]:{jogos:atual.jogos+(lances.jogou?1:0),gols:atual.gols+lances.gols,assist:atual.assist+lances.assist}}};
   k=concluirRetornoCopaH7(card,k,prox.data,ficha.id);
  }
  if(passo.resultadoFinal){k={...k,playoffsSerieB:passo.resultadoFinal};delete k.playoffSerieBPendente;}
  return {card:sincronizarCard(k),jogou:true,data:prox.data,tipo:'playoff'};
 }
 if(prox.tipo==='liga'){
  const l=card.ligaPropria,cal=card.calendarioLigasExternas;
  if(!cal)return null;
  const estrategias={...(cal.estrategias||{})};
  if(ESTRATEGIAS_LIGA_JOGADOR.has(estrategia)&&estrategia!=='manter')estrategias[prox.rodada]=estrategia;
  const avancado=avancarCalendarioLigasRapido({...cal,estrategias},prox.data);
  let k={...card,calendarioLigasExternas:avancado,ligaPropria:{...l,indice:l.indice+1}};
  const ed=avancado.ligas[l.liga],jogo=ed&&jogosDaEdicao(ed).find(j=>j.rodada===prox.rodada&&(j.casa===card.clube||j.fora===card.clube));
  // Não consuma a rodada se a partida não foi realmente registrada.
  if(!jogo)return null;
  if(jogo){
   const doTime=jogo.casa===card.clube?jogo.golsCasa:jogo.golsFora,contra=jogo.casa===card.clube?jogo.golsFora:jogo.golsCasa;
   const usados={...(card.copaLances||{}),...(card.ligaLances?{_liga:card.ligaLances}:{})};
   const probabilidades=avancado.chancesUsuario?.[prox.rodada];
   const forcaDe=nome=>{const e=cal.equipes.find(t=>t.nome===nome);return e?.elenco??e?.forca;};
   const lances=lancesJogadorCopa({...card,copaLances:usados},{usuario:card.clube,resultado:{jogo}},`${card.ano}|liga|${prox.rodada}`,contextoEscalacaoH(card,prox));
   if(lances){const atual=card.ligaLances||{jogos:0,gols:0,assist:0};k.ligaLances={jogos:atual.jogos+(lances.jogou?1:0),gols:atual.gols+(lances.gols||0),assist:atual.assist+(lances.assist||0)};}
   k=registrarRecente(k,{ano:card.ano,data:prox.data,competicao:'liga',rodada:prox.rodada,casa:jogo.casa,fora:jogo.fora,golsCasa:jogo.golsCasa,golsFora:jogo.golsFora,
    ...(prox.fase?{fase:prox.fase}:{}),resultado:doTime>contra?'V':doTime<contra?'D':'E',forcaCasa:forcaDe(jogo.casa),forcaFora:forcaDe(jogo.fora),...(estrategias[prox.rodada]?{estrategia:estrategias[prox.rodada]}:{}),...(probabilidades?{probabilidades}:{}),...(lances?{lances}:{})},`liga|${l.liga}|${prox.rodada}`);
  }
  k=concluirMicrocicloH7(card,k,prox);
  k=concluirSaudeH7(card,k,prox,contextoEscalacaoH(card,prox));
  if(k.ligaPropria.indice>=l.rodadas.length)k=concluirLigaPropria(k);
  return {card:sincronizarCard(k),jogou:true,data:prox.data,tipo:'liga'};
 }
 if(prox.tipo==='momento'||prox.tipo==='selecao'||prox.tipo==='janela')return null;
 if(prox.tipo==='copa'&&rodadaAutomaticaCopa(prox.campanha)){
  const k=sincronizarCard(card);
  return k===card?null:{card:k,jogou:false,data:prox.data,tipo:'copa'};
 }
 if(prox.tipo==='marco')return {card:concluirEventoJogador(card),jogou:false,data:prox.data,tipo:'marco'};
 const d=prox.decisao,opcao=!d?'continuar':d.penaltis?(prox.campanha.resultado?.disputaPenaltis?.status==='escolher-zona'?'penalti-zona-direita_baixo':'canto'):(estrategia&&!ESTRATEGIAS_LIGA_JOGADOR.has(estrategia)?estrategia:'controlar');
 let k=escolherCopaJogador(card,prox.chave,opcao);if(k===card)return null;
 return {card:k,jogou:!!d&&!d.penaltis,data:prox.data,tipo:'copa'};
}
/**
 * Avança o calendário do atleta: {modo:'jogar',estrategia} | {modo:'pular'} | {modo:'ate',data}.
 * Para em desafios e jogos da seleção, que têm tela própria.
 */
export function avancarCalendarioJogador(card,acao={}){
 if(acao.modo==='ritmoLiga'){
  if(!card.ligaPropria||!['principais','jogo-a-jogo'].includes(acao.ritmo))return card;
  return {...card,ligaPropria:{...card.ligaPropria,simulacaoLiga:acao.ritmo}};
 }
 let atual=recuperarAgendaEncerrada(recuperarLigaJogador(card)),jogou=false;const modo=acao.modo||'pular';
 for(let guarda=0;guarda<4000;guarda++){
  const prox=proximoCompromissoJogador(atual);
  if(!prox)break;
  if(modo==='principais'&&(prox.tipo!=='liga'||!prox.automatica))break;
  if(modo==='ate'&&prox.data>=acao.data)break;
  if(modo!=='ate'&&modo!=='principais'&&jogou&&!(prox.tipo==='copa'&&(!prox.decisao||prox.decisao.penaltis)))break;
  const passo=passoJogador(atual,modo==='jogar'&&!jogou?acao.estrategia:null);
  if(!passo)break;
  atual=passo.card;if(passo.jogou)jogou=true;
 }
 if(!proximoCompromissoJogador(atual)&&!atual.calendarioCopas&&atual.ligaPropria?.concluida&&atual.calendarioLigasExternas)atual=sincronizarData(atual);
 return atual;
}
function resumoFaseLiga(card){
 const l=card.ligaPropria,cal=card.calendarioLigasExternas,totalJogos=totalRodadasLiga(l);
 if(l?.liga!=='serieC'||!cal?.serieC)return {totalJogos};
 const {fase}=tabelaClubeSerieC(cal.ligas?.serieC,card.clube);
 return {faseLiga:fase,totalJogos:fase==='primeira-fase'?rodadasPrimeiraFase(cal.serieC):6};
}
/** Dados do calendário do atleta para o painel compartilhado com o treinador. */
export function dadosCalendarioJogador(card){
 const equipes=new Map((card.calendarioLigasExternas?.equipes||[]).map(x=>[x.nome,x]));
 const comAdv=r=>r&&['liga','playoff'].includes(r.tipo)?{...r,adversario:{nome:r.adversario,casa:r.casa,forca:equipes.get(r.adversario)?.elenco??equipes.get(r.adversario)?.forca??card.playoffSerieBPendente?.forcas?.[r.adversario]}}:r;
 return {ano:card.ano,clube:card.clube,simulacaoLiga:card.ligaPropria?.simulacaoLiga||'jogo-a-jogo',forca:equipes.get(card.clube)?.elenco??equipes.get(card.clube)?.forca??card.forcaClube,nomeLiga:card.ligaNome,ligaId:card.ligaPropria?.liga,proximo:comAdv(proximoCompromissoJogador(card)),agenda:agendaLigaJogador(card).map(comAdv),
  tabela:tabelaLigaJogador(card),copas:card.calendarioCopas?.campeonatos||[],lances:{liga:card.ligaLances,copas:card.copaLances},recentes:card.calendarioRecentes||[],...resumoFaseLiga(card),mundo:card.calendarioLigasExternas};
}

/**
 * H8 — o atleta trocou de clube no meio da temporada. As copas que o clube de
 * origem ainda disputa seguem sem ele: são concluídas pela IA, com a força do
 * clube sem o atleta, e saem da agenda. Ele fica inscrito nelas pelo clube de
 * origem (regra de inscrição única), então não disputa as copas do clube novo
 * nesta temporada. Títulos conquistados depois da saída não são creditados.
 */
export function encerrarCopasClubeH8(card,forcaSemAtleta){
 const p=card?.calendarioCopas;
 const marcar=t=>t&&t.trechoH8==null?{...t,trechoH8:0}:t;
 let torneios=(card?.torneios||[]).map(marcar);
 if(!p)return {...card,torneios};
 const novo={...p,campeonatos:[...p.campeonatos],concluidas:[...p.concluidas]};
 p.campeonatos.forEach((cp,i)=>{
  if(novo.concluidas.includes(i)||!['estadual','copa','continental','mundial'].includes(cp?.tipo))return;
  let x=structuredClone(cp);
  if(Number.isFinite(forcaSemAtleta)){x.forcaUsuario=forcaSemAtleta;if(x.forcas&&x.usuario)x.forcas={...x.forcas,[x.usuario]:forcaSemAtleta};}
  for(let k=0;(x.fase!=='fim'||x.resultado)&&k<400;k++){
   if(rodadaAutomaticaCopa(x)){x=avancarCopaAutomatica(x);continue;}
   const d=decisaoCopa(x);x=d?escolherCopa(x,d.chave,d.penaltis?'canto':'controlar'):continuarCopa(x);
  }
  novo.campeonatos[i]=x;novo.concluidas.push(i);
  torneios=[...torneios.filter(t=>t.nome!==x.nome),{...resumoCampanhaCopa(x),celebrado:false,trechoH8:0,semAtletaH8:true}];
 });
 // A pausa atual (a própria janela) continua pendente até a decisão ser registrada.
 const agenda=selecionarAgenda({...novo,pausa:null});
 return {...card,torneios,calendarioCopas:agenda};
}
