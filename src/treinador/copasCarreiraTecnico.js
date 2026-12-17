import {escalacaoSelecaoF12} from './escalacaoSelecaoF12.js';
import {preferenciasBolasParadasHistoria} from './rotinasBolasParadasHistoria.js';
import {prepararPartidasCopaIAHistoria} from './copasEmergenciaIAHistoria.js';
import {folhaEmergencialAdversarioHistoria,totalElegiveisAdversarioHistoria} from './adversarioEmergencialHistoria.js';
import { registrosCopaDisciplinaHistoria } from './disciplinaEntrePartidasHistoria.js';
import {ajusteVestiarioHistoria} from './convivenciaHistoria.js';
import { escalacaoHistoricaTecnico, setoresDoOnzeHistoria } from './escalacaoHistoricaTecnico.js';
import { preparoVigenteHistoria } from './preparacaoHistoria.js';
import {estilosCopasIAHistoria} from './identidadeTaticaIAHistoria.js';
import {avaliarForcaEquipe} from '../simulacao/forcaEquipe.js';
import {perfilTaticoTecnico} from './taticasTecnico.js';
import {clubesDoMundo} from '../simulacao/mundoVivo.js';
import {criarAgenda,selecionarAgenda,chaveAgenda,avancarPausa} from '../competicoes/calendarioCopas.js';
import {eCampeaoPrincipal,criarMundialAnual,criarMundial32} from '../competicoes/mundialRapido.js';
import {congelarVagasSulHistoria,participantesSulHistoria,repescagemConfirmadaSulHistoria,torneiosAgendaSulHistoria} from '../competicoes/vagasSulHistoria.js';
import {participantesInternacionaisEdicao} from '../competicoes/clubesInternacionais.js';
import {chaveRodadaAutomaticaHistoria,avancarCopaAutomatica,criarLibertadoresPreliminarHistoria,criarRepescagemSulHistoria,criarCampanhaCopa,escolherCopa,continuarCopa,decisaoCopa,simularCampanhaCopa,resumoCampanhaCopa} from './copasEscolha.js';
import {clubesParaCopas,vagaTecnico,nomeVaga,regiaoDaLiga,COPAS_NACIONAIS,calcularVagasRapidas,classificacoesHistoricas} from '../competicoes/regrasCopasRapidas.js';
import {terceirosLibertadores,inscritosEdicao} from '../competicoes/repescagensPersistentes.js';
import {primeiraLiga} from '../competicoes/vagasInternacionais.js';
import {participantesEstadual} from '../competicoes/estaduaisRapidos.js';
import {torneiosDoHistorico} from '../competicoes/sorteio.js';
function contextoMotor(t,forca,folha){
 if(t.motorTecnicoVersao!==2)return {};
 const g=t.gestao?.clube===t.clube?t.gestao:null,elenco=g?.elenco||[],setores=setoresDoOnzeHistoria(t,forca,folha)??(elenco.length?avaliarForcaEquipe({base:forca,elenco,completo:true}):null);
 const tatica=perfilTaticoTecnico(t,elenco),preparo=preparoVigenteHistoria(t);
 return {motorTecnicoVersao:2,perfilTecnicoUsuario:{ataque:forca+(setores?setores.ataque-setores.forca:0)+(preparo?.ataque??0),defesa:forca+(setores?setores.defesa-setores.forca:0)+(preparo?.defesa??0),estilo:tatica.estilo,ajuste:Math.max(-3,Math.min(3,tatica.ajuste+((t.moral??50)-50)*.035+(t.preparacaoTemporada||0)+ajusteVestiarioHistoria(t,folha)))}};
}
export function prepararCopasTecnico(t,forca,folha){
 const clubes=clubesDoMundo({tecnico:t},clubesParaCopas(t.ligasMundo)),clube=clubes.find(c=>c.nome===t.clube);if(!clube||t.tipoEquipe==='selecao')return null;
 const campeonatos=[],regional=participantesEstadual(clube),historico=torneiosDoHistorico(t.temporadas),criar=o=>criarCampanhaCopa({usuario:t.clube,forcaUsuario:forca,ano:t.ano,historico,...contextoMotor(t,forca,folha),estilosIAHistoria:estilosCopasIAHistoria(t),...o});
 if(regional)campeonatos.push(criar({nome:regional.nome,tipo:'estadual',clubes:clubesDoMundo({tecnico:t},regional.clubes),formato:'estadual',estado:regional.estado,interativoEstadual:true}));
 const copa=COPAS_NACIONAIS[primeiraLiga(t.liga||clube.liga)];if(copa){const pool=clubes.filter(c=>c.pais===clube.pais);campeonatos.push(criar({nome:copa,tipo:'copa',clubes:pool,formato:'mata',entrada:copa==='Copa do Brasil'?(clube.forca>=80?'principal':clube.forca>=65?'pre':'preliminar'):'principal'}));}
 const vaga=vagaTecnico(t),historia=t.modalidade==='historia'&&t.motorTecnicoVersao===2;
 const anterior=[...(t.temporadas||[])].reverse().find(a=>a.ano===t.ano-1);
 let vagasSulHistoria=null,torneiosExternosSulHistoria=[];
 if(vaga){
  const regiao=regiaoDaLiga(clube.liga),vagas=anterior?.vagasInternacionaisProxima||(t.vagasInicioAno===t.ano?t.vagasInicio:null)||calcularVagasRapidas({ano:t.ano-1,classificacoesMundo:classificacoesHistoricas(anterior,t.ligasMundo),torneios:anterior?.torneios,ligasMundo:t.ligasMundo,seed:'treinador',historiaV2:historia});
  if(historia&&['libertadores','sulamericana'].includes(vaga.competicao)){
   vagasSulHistoria=congelarVagasSulHistoria(vagas,t.ano,clubes);
   const pool=participantesSulHistoria(vagasSulHistoria,vaga.competicao,t.ano);
   if(pool.some(x=>x.nome===t.clube)&&pool.length>=4){
    let repescagem=[];
    const estilos=estilosCopasIAHistoria(t),seedSul=`historia|sul|${t.ano}|${t.clube}`;
    if(vaga.competicao==='sulamericana'){
     const lib=participantesSulHistoria(vagasSulHistoria,'libertadores',t.ano);
     if(lib.length>=32&&pool.length>=32){
      const representante=lib.find(x=>x.entrada==='principal')||lib[0];
      const externa=criarLibertadoresPreliminarHistoria({clubes:lib,ano:t.ano,usuario:representante.nome,forcaUsuario:representante.forca,seed:seedSul+'|libertadores-externa',historico,estilosIAHistoria:estilos,externaSulHistoria:true})||criarCampanhaCopa({nome:'Libertadores',tipo:'continental',usuario:representante.nome,forcaUsuario:representante.forca,clubes:lib,ano:t.ano,formato:'grupos',entrada:'principal',seed:seedSul+'|libertadores-externa',historico,motorTecnicoVersao:2,gruposSincronizadosHistoria:true,externaSulHistoria:true,estilosIAHistoria:estilos});
      // Entra antes da Sul-Americana: em datas iguais a última rodada da
      // Libertadores confirma os terceiros antes de fechar os grupos da Sula.
      campeonatos.push(externa);
     }
    }
    const libLocal=vaga.competicao==='libertadores'?criarLibertadoresPreliminarHistoria({clubes:pool,ano:t.ano,usuario:t.clube,forcaUsuario:forca,seed:seedSul+'|libertadores-local',historico,estilosIAHistoria:estilos,...contextoMotor(t,forca,folha)}):null;
    campeonatos.push(libLocal||criar({nome:nomeVaga(vaga.competicao),tipo:'continental',clubes:pool,formato:'grupos',entrada:vaga.entrada,repescagem,repescagemReal:vaga.competicao==='sulamericana',gruposSincronizadosHistoria:true}));
    if(vaga.competicao==='libertadores'){
     const diretos=participantesSulHistoria(vagasSulHistoria,'sulamericana',t.ano);
     if(diretos.length>=32&&!diretos.some(x=>pool.some(y=>y.nome===x.nome))){
      const representante=diretos[0];
      campeonatos.push(criarCampanhaCopa({nome:'Copa Sul-Americana',tipo:'continental',usuario:representante.nome,forcaUsuario:representante.forca,clubes:diretos,ano:t.ano,formato:'grupos',seed:seedSul+'|sulamericana-externa',historico,motorTecnicoVersao:2,gruposSincronizadosHistoria:true,externaSulHistoria:true,repescagemReal:true,estilosIAHistoria:estilos}));
     }
    }
   }
  }else{
   const regiao=regiaoDaLiga(clube.liga),vagasEdicao={...vagas,[t.clube]:{...vaga,ano:t.ano}};
   const pool=participantesInternacionaisEdicao(vagasEdicao,vaga.competicao,t.ano,clubes);
   let repescagem=[];
   if(['libertadores','sulamericana'].includes(vaga.competicao))vagasSulHistoria=congelarVagasSulHistoria(vagasEdicao,t.ano,clubes);
   if(vaga.competicao==='sulamericana'){
    const lib=participantesInternacionaisEdicao(vagasEdicao,'libertadores',t.ano,clubes);
    if(lib.length>=4){
     const externa=simularCampanhaCopa({nome:'Libertadores',tipo:'continental',usuario:lib[0].nome,forcaUsuario:lib[0].forca,clubes:lib,ano:t.ano,formato:'grupos',seed:`tecnico|${t.clube}|${t.ano}|libertadores-externa`,historico});
     repescagem=terceirosLibertadores(externa,t.ano).map(n=>lib.find(x=>x.nome===n)).filter(Boolean);
     torneiosExternosSulHistoria.push({...resumoCampanhaCopa(externa),jogosUsuario:[],origem:'edicao-externa-tecnico'});
    }
   }
   const campanha=criar({nome:nomeVaga(vaga.competicao),tipo:'continental',clubes:pool,formato:regiao==='europa'?'liga':'grupos',entrada:vaga.entrada,repescagem,repescagemReal:vaga.competicao==='sulamericana'});
   if(repescagem.length===8)campanha.repescagemOrigemHistoria={ano:t.ano,nome:'Libertadores',terceiros:repescagem.map(x=>x.nome)};
   campeonatos.push(campanha);
  }
 }
 const mundial=criarMundial32({usuario:t.clube,forcaUsuario:forca,ano:t.ano,historico:(t.temporadas||[]),seed:`tecnico|${t.clube}`,...contextoMotor(t,forca,folha),estilosIAHistoria:estilosCopasIAHistoria(t)});if(mundial)campeonatos.push(mundial);
 for(const cp of campeonatos)cp.regiao=regiaoDaLiga(clube.liga);
 const agenda=criarAgenda(campeonatos,{ano:t.ano,clube:t.clube,liga:{nome:t.liga==='brasileirao'?'Brasileirão':t.liga==='serieB'?'Brasileirão Série B':'Campeonato nacional',europa:regiaoDaLiga(clube.liga)==='europa',brasil:clube.pais==='Brasil'}});
 return {...agenda,...(vagasSulHistoria?{vagasSulHistoria}:{}),...(torneiosExternosSulHistoria.length?{torneiosExternosSulHistoria}:{})};
}
/** A decisão aberta usa o mesmo onze na prévia e na resolução. */
export function prepararPartidaCopaHistoria(c, campanha) {
 const t=c.tecnico;
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2
  ||campanha?.motorTecnicoVersao!==2||campanha.usuario!==t.clube
  ||c.tecnico.copasEmJogo?.pausa)return {campanha};
 const decisao=decisaoCopa(campanha);
 if(!decisao||decisao.penaltis)return {campanha};
 // Seleções conservam seu perfil internacional; não usam gestão, treino ou elenco de clube.
 if(t.tipoEquipe==='selecao'){
  const folha=escalacaoSelecaoF12(t,campanha);
  return folha?{campanha,folha}:{campanha};
 }
 const folha=escalacaoHistoricaTecnico(c,t,{tipo:campanha.tipo??'copa',competicao:campanha.nome,registros:registrosCopaDisciplinaHistoria(campanha),inscricoesMercadoHistoria:campanha.inscricoesMercadoHistoria,data:t.copasEmJogo?.dataAtual});
 if(!folha)return {campanha};
 const {perfilTecnicoUsuario}=contextoMotor(t,campanha.forcaUsuario,folha);
 const folhaAdversaria=folhaEmergencialAdversarioHistoria(c,decisao.adversario),n=totalElegiveisAdversarioHistoria(folhaAdversaria);
 return {campanha:{...campanha,perfilTecnicoUsuario,woInicialHistoria:!!folha.cadastroConfirmadoHistoria&&folha.titulares.filter(x=>x.jogador?.id!=null).length<7,woAdversarioHistoria:n!==null&&n<7?decisao.adversario:null},folha,folhaAdversaria};
}

export function chaveCopaTecnico(t){if(t.copasEmJogo?.pausa)return chaveAgenda(t.copasEmJogo);const c=t.copasEmJogo?.campeonatos[t.copasEmJogo.indice];return c?(decisaoCopa(c)?.chave||chaveRodadaAutomaticaHistoria(c)||`${c.seed}|resultado|${c.etapa}`):null;}
// A agenda pode acabar antes da última rodada/ dos playoffs. Guarde seus
// resultados no estado da temporada, mesmo depois de copasEmJogo virar null.
function preservarAgendaFinalizada(c,agenda){
 const t=c.tecnico,p=t.temporadaPausada;
 if(t.copasEmJogo||t.fase!=='calendario'||p?.tipo!=='calendario')return c;
 return {...c,tecnico:{...t,temporadaPausada:{...p,torneiosCalendario:torneiosAgendaSulHistoria(agenda,resumoCampanhaCopa)}}};
}
export function aplicarCopaTecnico(c,chave,opcao,manual=null){
 const t=c?.tecnico,p=t?.copasEmJogo;if(!p||chaveCopaTecnico(t)!==chave)return c;
 if(p.pausa){if(opcao!=='continuar')return c;const proximo=avancarPausa(p),temporadas=t.temporadas.map(a=>a.ano===p.ano&&a.clube===p.clube?{...a,...(p.pausa.id==='fim'?{ligaCelebrada:true}:{}),...(!proximo?{vagasInternacionaisProxima:calcularVagasRapidas({ano:p.ano,classificacoesMundo:a.classificacoesMundo,torneios:a.torneios,ligasMundo:t.ligasMundo,historiaV2:t.modalidade==='historia'&&t.motorTecnicoVersao===2})}:{})}:a);return preservarAgendaFinalizada({...c,tecnico:{...t,temporadas,copasEmJogo:proximo}},p);}
 const original=p.campeonatos[p.indice];
 const {campanha:cp,folha,folhaAdversaria}=manual?{campanha:{...original,perfilTecnicoUsuario:manual.perfilTecnicoUsuario},folha:manual.sessao.estado.escalacao}:opcao==='continuar'?{campanha:original}:prepararPartidaCopaHistoria(c,original);
 const partidaIA=prepararPartidasCopaIAHistoria(c,cp);
 let nova=opcao==='continuar'?(chaveRodadaAutomaticaHistoria(cp)?avancarCopaAutomatica(cp,partidaIA):continuarCopa(cp,partidaIA)):escolherCopa(cp,chave,opcao,partidaIA,{escalacao:folha,escalacaoAdversariaHistoria:folhaAdversaria,...(manual?{sessaoManual:manual.sessao}:{}),...(t.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&t.clube===cp.usuario?{bolasParadasF46:preferenciasBolasParadasHistoria(t)}:{}),registroHistoria:t.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.clube===cp.usuario});
 if(nova===cp)return c;
 const copas=structuredClone(p);copas.campeonatos[p.indice]=nova;
 let tecnico={...t,copasEmJogo:copas};
 if(/Libertadores/i.test(nova.nome)&&nova.gruposSincronizadosHistoria&&!nova.resultado&&nova.rodada===nova.totalRodadas&&nova.fase!=='grupos'&&!nova.terceirosEntreguesHistoria){
  const i=copas.campeonatos.findIndex(x=>/Sul-Americana/i.test(x.nome)&&x.ano===nova.ano&&x.gruposSincronizadosHistoria&&x.fase==='grupos');
  if(i>=0){const sula=copas.campeonatos[i],terceiros=repescagemConfirmadaSulHistoria(nova,p.vagasSulHistoria);
   if(terceiros){const extras=terceiros.filter(x=>!sula.pool.some(y=>y.nome===x.nome));
    const usuarioClassificado=!nova.externaSulHistoria&&nova.repescagemSulamericana&&terceiros.some(x=>x.nome===p.clube)&&sula.externaSulHistoria;
    const forcas={...sula.forcas,...Object.fromEntries(extras.map(x=>[x.nome,nova.forcas?.[x.nome]??x.forca]))};
    copas.campeonatos[i]={...sula,pool:[...sula.pool,...extras],repescagem:terceiros.map(x=>x.nome),forcas,repescagemOrigemHistoria:{ano:nova.ano,nome:nova.nome,terceiros:terceiros.map(x=>x.nome)},...(usuarioClassificado?{usuarioRepescagemHistoria:{nome:p.clube,perfil:nova.perfilTecnicoUsuario},participantes:40}:{} )};
    nova={...nova,terceirosEntreguesHistoria:true,...(usuarioClassificado?{repescagemProcessadaHistoria:true}:{})};copas.campeonatos[p.indice]=nova;
   }
  }
 }
 // A repescagem nasce quando a última rodada dos grupos foi reconhecida,
 // não quando a final da Libertadores for disputada.
 if(nova.gruposSincronizadosHistoria&&nova.repescagemSulamericana&&!nova.resultado&&!nova.repescagemProcessadaHistoria&&t.modalidade==='historia'&&t.motorTecnicoVersao===2){
  const anterior=t.temporadas.find(a=>a.ano===p.ano-1),vagas=anterior?.vagasInternacionaisProxima||(t.vagasInicioAno===p.ano?t.vagasInicio:null);
  const snapshot=p.vagasSulHistoria||congelarVagasSulHistoria(vagas,p.ano,clubesParaCopas(t.ligasMundo));
  if(!copas.campeonatos.some(x=>/Sul-Americana/i.test(x.nome))){
   const novaSula=criarRepescagemSulHistoria({libertadores:nova,clubes:participantesSulHistoria(snapshot,'sulamericana',p.ano),ano:p.ano,usuario:p.clube,forcaUsuario:nova.forcaUsuario,historico:torneiosDoHistorico(t.temporadas),estilosIAHistoria:estilosCopasIAHistoria({...t,ano:p.ano})});
   if(novaSula)copas.campeonatos.push(novaSula);
   else nova={...nova,repescagemReal:true,repescagemIncompleta:true};
  }
  nova={...nova,repescagemProcessadaHistoria:true};
  copas.campeonatos[p.indice]=nova;
 }
 if(nova.fase==='fim'&&!nova.resultado){
  // Calendário contínuo: a copa pode terminar antes da liga, quando a temporada ainda não
  // tem registro. O resumo entra no fechamento da liga (torneios da agenda).
  const temporadas=[...t.temporadas],idx=temporadas.findIndex(a=>a.ano===p.ano&&a.clube===p.clube),emCurso=idx<0,temporada=emCurso?{torneios:[],titulosConquistados:[]}:{...temporadas[idx]};
  temporada.torneios=(temporada.torneios||[]).filter(x=>x.nome!==nova.nome).concat({...resumoCampanhaCopa(nova),celebrado:nova.campeao===p.clube});
  const ganhou=nova.campeao===p.clube,ja=(temporada.titulosConquistados||[]).includes(nova.nome);
  if(ganhou&&!ja){temporada.titulosConquistados=[...(temporada.titulosConquistados||[]),nova.nome];tecnico={...tecnico,titulos:(t.titulos||0)+1,reputacao:Math.min(99,t.reputacao+(nova.tipo==='estadual'?1:nova.tipo==='continental'?8:4)),diretoria:Math.min(100,(t.diretoria||0)+4),torcida:Math.min(100,(t.torcida||0)+5)};}
  if(temporada.tipoEquipe==='selecao'){
   const jogos=temporada.torneios.flatMap(x=>x.jogosUsuario||[]),v=jogos.filter(j=>j.vencedor===temporada.clube).length,e=jogos.filter(j=>!j.vencedor).length,d=jogos.length-v-e;
   tecnico={...tecnico,vitorias:(tecnico.vitorias||0)+v-(temporada.vitorias||0),empates:(tecnico.empates||0)+e-(temporada.empates||0),derrotas:(tecnico.derrotas||0)+d-(temporada.derrotas||0)};
   temporada.jogos=jogos.length;temporada.vitorias=v;temporada.empates=e;temporada.derrotas=d;temporada.pontos=v*3+e;
   if(ganhou||nova.tipo==='copaMundo'&&nova.posicaoInicial<=2)temporada.cumpriuObjetivo=true;
  }
  if(emCurso){tecnico={...tecnico,titulos:t.titulos,reputacao:t.reputacao,diretoria:t.diretoria,torcida:t.torcida};}
  else{temporadas[idx]=temporada;tecnico.temporadas=temporadas;}
  if(nova.repescagemSulamericana&&!nova.repescagemProcessadaHistoria&&t.modalidade==='historia'&&t.motorTecnicoVersao===2){
   const anterior=t.temporadas.find(a=>a.ano===p.ano-1),vagas=anterior?.vagasInternacionaisProxima||(t.vagasInicioAno===p.ano?t.vagasInicio:null);
   const snapshot=p.vagasSulHistoria||congelarVagasSulHistoria(vagas,p.ano,clubesParaCopas(t.ligasMundo));
   const diretos=participantesSulHistoria(snapshot,'sulamericana',p.ano);
   if(!copas.campeonatos.some(x=>/Sul-Americana/i.test(x.nome))){
    const novaSula=criarRepescagemSulHistoria({libertadores:nova,clubes:diretos,ano:p.ano,usuario:p.clube,forcaUsuario:nova.forcaUsuario,historico:torneiosDoHistorico(t.temporadas),estilosIAHistoria:estilosCopasIAHistoria({...t,ano:p.ano})});
    if(novaSula)copas.campeonatos.push(novaSula);
    else {temporada.torneios=temporada.torneios.map(x=>x.nome===nova.nome?{...x,repescagemIncompleta:true,motivoRepescagemIncompleta:'Classificação ou vagas da edição não comprovadas.'}:x);if(!emCurso)temporadas[idx]=temporada;copas.campeonatos[p.indice]={...nova,repescagemReal:true,repescagemIncompleta:true};}
   }
  }else if(nova.repescagemSulamericana&&!nova.repescagemProcessadaHistoria&&!copas.campeonatos.some(x=>/Sul-Americana/i.test(x.nome))){
   const base=clubesParaCopas(t.ligasMundo),inscritos=inscritosEdicao(nova);
   const diretos=(p.vagasSulHistoria?participantesSulHistoria(p.vagasSulHistoria,'sulamericana',p.ano):participantesInternacionaisEdicao(calcularVagasRapidas({ano:p.ano-1,ligasMundo:t.ligasMundo}),'sulamericana',p.ano,base)).filter(x=>!inscritos.has(x.nome));
   const sula=criarRepescagemSulHistoria({libertadores:nova,clubes:diretos,ano:p.ano,usuario:p.clube,forcaUsuario:nova.forcaUsuario,seed:`${nova.seed}|repescagem`,estilosIAHistoria:estilosCopasIAHistoria({...t,ano:p.ano})});
   if(sula)copas.campeonatos.push(sula);
  }
  if(temporada.tipoEquipe!=='selecao'&&!nova.externaSulHistoria&&eCampeaoPrincipal(nova)&&!copas.campeonatos.some(x=>x.tipo==='mundial'&&x.nome==='Copa Intercontinental FIFA'))copas.campeonatos.push(criarMundialAnual(nova,estilosCopasIAHistoria({...t,ano:p.ano})));
  if(copas.calendarioVersao){copas.concluidas.push(p.indice);tecnico.copasEmJogo=selecionarAgenda(copas);}else copas.indice++;
  if(!tecnico.copasEmJogo||(!copas.calendarioVersao&&copas.indice>=copas.campeonatos.length)){tecnico.copasEmJogo=null;temporada.vagasInternacionaisProxima=calcularVagasRapidas({ano:p.ano,classificacoesMundo:temporada.classificacoesMundo,torneios:temporada.torneios,ligasMundo:t.ligasMundo,historiaV2:t.modalidade==='historia'&&t.motorTecnicoVersao===2});}
 }else if(opcao==='continuar'&&copas.calendarioVersao)tecnico.copasEmJogo=selecionarAgenda(copas);
 if(!tecnico.copasEmJogo&&tecnico.temporadas.at(-1)?.avaliacaoSelecaoPendente){
  const temporadas=[...tecnico.temporadas],a={...temporadas.at(-1),avaliacaoSelecaoPendente:false},base=a.baseAvaliacaoSelecao;
  const diretoria=Math.max(0,Math.min(100,base.diretoria+(a.cumpriuObjetivo?5:-10))),torcida=Math.max(0,Math.min(100,base.torcida+(a.cumpriuObjetivo?5:-6)));
  temporadas[temporadas.length-1]=a;tecnico={...tecnico,temporadas,diretoria,torcida,demitido:diretoria<20,reputacao:Math.max(10,Math.min(99,tecnico.reputacao+(a.cumpriuObjetivo?3:-3)))};
 }
 return preservarAgendaFinalizada({...c,tecnico},copas);
}
export function estadualAutomaticoTecnico(t,forca,folha){const clube=clubesParaCopas(t.ligasMundo).find(c=>c.nome===t.clube),regional=participantesEstadual(clube);return regional?resumoCampanhaCopa(simularCampanhaCopa({nome:regional.nome,tipo:'estadual',usuario:t.clube,forcaUsuario:forca,ano:t.ano,clubes:clubesDoMundo({tecnico:t},regional.clubes),formato:'estadual',estado:regional.estado,interativoEstadual:true,...contextoMotor(t,forca,folha),estilosIAHistoria:estilosCopasIAHistoria(t)})):null;}
