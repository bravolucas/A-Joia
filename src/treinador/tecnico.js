import {consolidarReforcosF11} from './aproveitamentoReforcosF11.js';
import {consolidarPromocoesF11} from './aproveitamentoBaseF11.js';
import {registrarNegociacaoF11} from './negociacoesProfissionaisF11.js';
import {aplicarConvocacaoConfirmadaF12} from './convocacaoConfirmadaF12.js';
import {preferenciasBolasParadasHistoria} from './rotinasBolasParadasHistoria.js';
import {aplicarMandatoTrocasSessaoHistoria} from './delegacaoHistoria.js';
import {registrarContratacaoHistoria,desvincularAnoSemClubeHistoria} from './transicoesProfissionaisHistoria.js';
import {negociacaoAtualF11,registrarDesfechoNegociacaoF11,registrosNegociacaoF11,validarCondicoesF11,ativarRenovacaoF11,vigenciaContratoF11,liquidarRescisaoF11,registrarEntrevistaF11,perfilDiretoriaF11,criarMetasContratoF11,arquivarMetasF11,fecharMetasTemporadaF11,registrarInicioFormacaoF11,apurarEvolucaoJovensF11,avaliarMetaEvolucaoF11,proporMetasFormacaoDiretoriaF11,liquidarBonusContratoF11,impactoMetasDiretoriaF11,parecerContinuidadeF11,sugerirOfertaRenovacaoF11,movimentoConfirmadoF11} from './negociacoesF11.js';
import {iniciarSessaoPartidaHistoria,decidirSessaoPartidaHistoria,avancarSessaoPartidaHistoria,resultadoSessaoPartidaHistoria,iniciarProrrogacaoManualHistoria} from './sessaoPartidaHistoria.js';
import {registrarAcompanhamentoMensalF2} from './acompanhamentoMensalF2.js';
import {registrarSaldoMensalF2} from './saldoMensalF2.js';
import {avancarMissoesScoutingF7} from './scoutingHistoria.js';
import {avancarMandatoDiretorF7} from './mandatoDiretorF7.js';
import {aplicarPilotoEvolucaoMensalF2} from './sincronizarEvolucaoMensalF2.js';
import {registrarExposicaoIndividualF5,focosEvolucaoF5,posicoesEvolucaoF5} from './focoIndividualF5.js';
import {registrarConfrontoTecnicoF15} from './confrontosTecnicosF15.js';
import {definirPlanoTreinoHistoria,aplicarTreinoProjetadoHistoria} from './treinamentoHistoria.js';
import {registrarConvivenciaHistoria,ajusteVestiarioHistoria} from './convivenciaHistoria.js';
import {registrarLesoesHistoria} from './departamentoMedicoHistoria.js';
import {cargaDaPartidaHistoria} from './condicaoFisicaHistoria.js';
import {folhaEmergencialAdversarioHistoria,totalElegiveisAdversarioHistoria,ajusteAdversarioEmergencialHistoria} from './adversarioEmergencialHistoria.js';
import {placarDinamicoHistoria} from '../simulacao/dinamicaPartidaHistoria.js';
import { registrarLigaHistoria } from './registroPartidaHistoria.js';
import { preparoVigenteHistoria, preparoAdversarioHistoria } from './preparacaoHistoria.js';
import {perfilAdversarioIAHistoria} from './identidadeTaticaIAHistoria.js';
import {iniciarPlayoffInterativoSerieB,proximoPlayoffSerieB,avancarPlayoffSerieB} from '../simulacao/playoffsSerieB.js';
import {importanciaLiga} from '../simulacao/importanciaLiga.js';
import {contratarComissoesIAHistoria} from './comissaoIAHistoria.js';
import {contatosComissaoPessoalF7,reservadosComissaoPessoalF7} from './comissaoPessoalF7.js';
import {prepararGestaoTecnico} from './mercadoTecnico.js';
import {recuperarExClubeAntesDaTemporadaF8} from './recuperacaoTransicaoF8.js';
import {manchetesDoTecnico} from '../jogador/manchetesJogador.js';
import {atualizarProjecaoGestao,migrarEconomiaMundo} from '../simulacao/elencoUnificado.js';
import {clonarEstado} from '../simulacao/clonarEstado.js';
import {gerarMundoJogadores,simularTemporadaMundo} from '../comum/lib.js';
import {participacaoDesenvolvimentoHistoria} from '../simulacao/desenvolvimentoAtletaHistoria.js';
import {estatisticasDasPartidas} from '../simulacao/estatisticasMundo.js';
import {exigenciaClubeTecnico,avaliarDiretoriaTemporada,reavaliarDiretoriaTecnico,pactoDiretoriaHistoria,fixarPactoDiretoriaHistoria,meritoEsportivoHistoria} from './exigenciasTecnico.js';
import {ampliarParticipantesInternacionais} from '../competicoes/clubesInternacionais.js';
import {IDADE_MAXIMA_TECNICO,idadeTecnico,carreiraTecnicoEncerrada} from './longevidadeTecnico.js';
export {IDADE_MAXIMA_TECNICO,idadeTecnico,carreiraTecnicoEncerrada} from './longevidadeTecnico.js';
import {avaliarForcaEquipe} from '../simulacao/forcaEquipe.js';
import {selecionarProjetosTecnico,reputacaoAposTemporadaTecnico,perfilMercadoTecnico,avaliarCandidaturaTecnico} from './mercadoProfissionalV2.js';
import {candidatosTransicaoHistoria} from './transicaoAtletaHistoria.js';
import {avancarMercadoTecnicosIA,vagasMercadoTecnicosIA,trocarClubeMercadoIA,fecharJanelaMercadoIA,rankingMercadoIA} from './mercadoTecnicosIA.js';
import {placarMotorTecnico,probabilidadesMotorTecnico,atualizarFormaTecnico,taxasPartidaTecnico} from '../simulacao/motorPartidaTecnico.js';
import {forcasDoMundo,clubesDoMundo,registrarMundoVivo,resumirTabelas} from '../simulacao/mundoVivo.js';
import {registrarAnoHistoria} from '../historia/historiaFutebol.js';
import {compactarTemporadasArquivadasTecnico} from './compactarTemporadasTecnico.js';
import {detectarQuebrasRecordesFutebol,escoposRecordesDaTemporada,guardarQuebrasRecordesFutebol} from '../historia/noticiasRecordes.js';
import {resumoCampanhaCopa} from './copasEscolha.js';
import {torneiosAgendaSulHistoria} from '../competicoes/vagasSulHistoria.js';
import {prepararCopasTecnico,aplicarCopaTecnico,estadualAutomaticoTecnico,chaveCopaTecnico,prepararPartidaCopaHistoria} from './copasCarreiraTecnico.js';
import {rodadaAutomaticaCopa,decisaoCopa,iniciarSessaoCopaHistoria,copaExigeProrrogacaoHistoria} from './copasEscolha.js';
import {selecionarAgenda} from '../competicoes/calendarioCopas.js';
import {criarCalendarioLigasRapido,avancarCalendarioLigasRapido,finalizarCalendarioLigasRapido} from '../jogador/ligasCalendarioRapido.js';
import {elencosParaLigasRapidas,prepararPartidasLigasRapidas} from '../jogador/escalacoesLigasRapido.js';
import {vagaTecnico,nomeVaga,calcularVagasRapidas,idContinental,classificacoesHistoricas} from '../competicoes/regrasCopasRapidas.js';
import {atualizarSelecoesDinamicasV2,catalogoSelecoesV2} from './selecoesDinamicasV2.js';
import {classificadosCopaDoMundo} from '../competicoes/copaDoMundo.js';
import { SELECOES_TECNICO, propostasSelecoesTecnico, simularAnoSelecaoTecnico, equipeTituloTecnico } from './selecoesTecnico.js';
import {legadoNarrativo} from '../jogador/jornadaJogador.js';
import {bonusForcaLoja,creditarSalarioTecnico,comprarItemLojaTecnico} from "./lojaTecnico.js";
import {salarioBaseClubeTecnico,bonusTemporadaTecnico,reajusteTituloTecnico,migrarSalarioTecnico,DESCONTO_CLAUSULA_REBAIXAMENTO,MESES_INDENIZACAO_REBAIXAMENTO,VERSAO_SALARIO_TECNICO} from "./contratoTecnico.js";
import {aplicarPretemporadaRapida,planoPretemporadaRapida,renovarVerbaPretemporada} from './pretemporadaRapida.js';
import { vinculoAtivoTecnico, riscosIdolatriaTecnico, registrarRupturasTecnico } from './idolatriaTecnico.js';
import { FORMACOES_TECNICO, perfilTaticoTecnico, riscoEstiloTecnico } from './taticasTecnico.js';
import {elencoTaticoRapidoDoMundo} from './elencoRapidoMundo.js';
import {janelaIntermediariaAtivaHistoria,pausaJanelaIntermediariaHistoria,fecharJanelaIntermediariaHistoria} from './janelaRecrutamentoHistoria.js';
import {escalacaoHistoricaTecnico,setoresDoOnzeHistoria} from './escalacaoHistoricaTecnico.js';
import { CLUBES, CLASSICOS } from '../dados/data.js';
import { EVENTOS_CONTEXTO_TECNICO } from './eventosTecnico.js';
import { competicaoDoTitulo } from '../comum/tacas.js';
import { simularCopaNacionalTecnico, simularCopaContinentalTecnico, classificarVagasContinentalTecnico } from './competicoesTecnico.js';
import { atualizarLigasMundoTecnico, simularClassificacoesMundoTecnico } from './classificacoesMundoTecnico.js';
import { ordenarTabelaBrasileira } from '../simulacao/desempateBrasileiro.js';
import { regulamentoSerieC, calendarioSerieCClubes } from '../simulacao/serieC.js';
import { reconciliarClubeLegadoTecnico } from './compatibilidadeDivisoes.js';
import { FINAIS_TECNICO, chanceFinalTecnico, finalDoUsuarioTecnico, aplicarResultadoFinalTecnico, paradasDoRitmoTecnico, OPCOES_PARADA_TECNICO,
  ANO_SEM_CLUBE_TECNICO, evoluirPersonagensTecnico, definirRivalTecnico, atualizarRivalTecnico,
  metasCarreiraTecnico, registrarMetasTecnico, geradorTecnico } from './momentosTecnico.js';
export { FINAIS_TECNICO, chanceFinalTecnico, OPCOES_PARADA_TECNICO, ANO_SEM_CLUBE_TECNICO } from './momentosTecnico.js';
// Continuação da mesma carreira, sem alterar o histórico do atleta.
export const ESTILOS_TECNICO = [
  { id: 'ofensivo', nome: 'Ofensivo', descricao: 'Mais gols e menos empates. Favorece equipes superiores, mas expõe as mais fracas.' },
  { id: 'equilibrado', nome: 'Equilibrado', descricao: 'Consistência ao longo da temporada.' },
  { id: 'defensivo', nome: 'Defensivo', descricao: 'Menos gols e mais empates. Ajuda a resistir a rivais superiores, mas reduz a vantagem contra os mais fracos.' },
];
const limitar = (n, min, max) => Math.max(min, Math.min(max, n));
const sorteio = () => Math.random();
export const DECISOES_TECNICO = [
  { id: 'reforcos', titulo: 'Mercado de transferências', texto: 'A diretoria quer saber sua prioridade.', opcoes: [
    { id: 'pedir', nome: 'Pedir reforços', detalhe: 'Elenco +8 · diretoria -6', elenco: 8, diretoria: -6 },
    { id: 'base', nome: 'Apostar na base', detalhe: 'Elenco +3 · diretoria +5', elenco: 3, diretoria: 5 },
    { id: 'manter', nome: 'Manter o grupo', detalhe: 'Moral +5 · diretoria +2', moral: 5, diretoria: 2 }
  ] },
  { id: 'vestiario', titulo: 'Clima no vestiário', texto: 'O elenco questiona a intensidade dos treinos.', opcoes: [
    { id: 'intenso', nome: 'Cobrar mais intensidade', detalhe: 'Elenco +5 · moral -6', elenco: 5, moral: -6 },
    { id: 'dialogo', nome: 'Conversar com o grupo', detalhe: 'Moral +8 · diretoria +2', moral: 8, diretoria: 2 },
    { id: 'descanso', nome: 'Reduzir a carga', detalhe: 'Moral +5 · elenco -2', moral: 5, elenco: -2 }
  ] },
  { id: 'craque', titulo: 'O craque quer privilégios', texto: 'O principal jogador ameaça pedir transferência.', opcoes: [
    { id: 'apoiar', nome: 'Dar liberdade ao craque', detalhe: 'Moral +7 · diretoria -5', moral: 7, diretoria: -5 },
    { id: 'cobrar', nome: 'Exigir disciplina', detalhe: 'Diretoria +5 · moral -7', diretoria: 5, moral: -7 },
    { id: 'negociar', nome: 'Conversar reservadamente', detalhe: 'Resultado incerto', moral: 3, risco: 0.45, riscoMoral: -8, riscoDiretoria: -4 }
  ] },
  { id: 'classico', titulo: 'Semana de clássico', texto: 'A imprensa exige uma vitória contra o rival.', opcoes: [
    { id: 'atacar', nome: 'Prometer vitória', detalhe: 'Moral +5 · pressão maior', moral: 5, risco: 0.5, riscoDiretoria: -9 },
    { id: 'prudente', nome: 'Diminuir expectativas', detalhe: 'Diretoria +3 · moral -2', diretoria: 3, moral: -2 },
    { id: 'foco', nome: 'Blindar o elenco', detalhe: 'Elenco +3 · moral +2', elenco: 3, moral: 2 }
  ] },
  { id: 'lesoes', titulo: 'Departamento médico em alerta', texto: 'Os jogadores reclamam de desgaste.', opcoes: [
    { id: 'rodizio', nome: 'Rodar o elenco', detalhe: 'Moral +5 · elenco -3', moral: 5, elenco: -3 },
    { id: 'arriscar', nome: 'Manter os titulares', detalhe: 'Elenco +5 · risco de queda de moral', elenco: 5, risco: 0.55, riscoMoral: -9 },
    { id: 'preparacao', nome: 'Reforçar preparação física', detalhe: 'Elenco +3 · diretoria -3', elenco: 3, diretoria: -3 }
  ] },
  { id: 'diretoria', titulo: 'Ultimato da diretoria', texto: 'Os dirigentes cobram uma resposta à pressão.', opcoes: [
    { id: 'ambicioso', nome: 'Prometer classificação', detalhe: 'Diretoria +7 · risco de cobrança', diretoria: 7, risco: 0.5, riscoDiretoria: -12 },
    { id: 'realista', nome: 'Defender o projeto', detalhe: 'Diretoria +2 · moral +2', diretoria: 2, moral: 2 },
    { id: 'confrontar', nome: 'Exigir apoio público', detalhe: 'Moral +6 · diretoria -8', moral: 6, diretoria: -8 }
  ] },
  { id: 'jovem', titulo: 'Uma promessa pede espaço', texto: 'Um jovem da base impressiona nos treinos.', opcoes: [
    { id: 'titular', nome: 'Promover a titular', detalhe: 'Elenco +5 · risco de pressão', elenco: 5, risco: 0.4, riscoMoral: -5 },
    { id: 'gradual', nome: 'Integrar aos poucos', detalhe: 'Elenco +2 · moral +3', elenco: 2, moral: 3 },
    { id: 'emprestar', nome: 'Emprestar para evoluir', detalhe: 'Diretoria +4 · elenco -2', diretoria: 4, elenco: -2 }
  ] }
];
export const QUANTIDADE_DECISOES_TECNICO = 4;
const idadeAtualTecnico=c=>Number.isFinite(c?.idade)?c.idade:idadeTecnico(c?.tecnico);
export function aposentarTecnico(c){
 if(!c?.tecnico||c.tecnico.aposentado||c.tecnico.partidaManualHistoria)return c;
 const novo=clonarEstado(c),t=novo.tecnico;
 const pendencias={andamento:t.andamento||t.temporadaPausada||null,copas:t.copasEmJogo||null,finais:t.finaisPendentes||[]};
 novo.tecnico={...t,...arquivarMetasF11(t),idade:idadeAtualTecnico(c),aposentado:true,fase:'aposentado',aposentadoria:{idade:idadeAtualTecnico(c),ano:t.ano,motivo:'voluntaria',pendencias},copasEmJogo:null,finaisPendentes:[],andamento:null,temporadaPausada:null,paradaPendente:null,intervencaoPendente:null,conviteSelecao:null,propostas:[]};
 return registrarHistoriaTecnico(novo);
}
/** Rescisão voluntária: preserva o que foi jogado e não resolve partidas pendentes. */
export function pedirDemissaoTecnico(c,rng){
 const atual=c?.tecnico;
 if(!atual)throw new Error('Carreira de treinador não iniciada.');
 if(atual.partidaManualHistoria)return c;
 if(carreiraTecnicoEncerrada(atual,idadeAtualTecnico(c)))throw new Error('A carreira de treinador já foi encerrada.');
 if(atual.desempregado&&atual.ultimaSaida?.motivo==='pedido-demissao')return c;
 if(!atual.clube||atual.demitido||atual.desempregado||(!atual.clubeInicialEscolhido&&atual.opcoesInicio?.length))throw new Error('Você precisa estar empregado para pedir demissão.');
 const novo=registrarHistoriaTecnico(clonarEstado(c)),t=novo.tecnico,clube=t.clube;
 const andamento=t.andamento||t.temporadaPausada,confrontos=andamento?.confrontos||[];
 const quantidade=(campo,resultado)=>Number.isFinite(andamento?.[campo])?andamento[campo]:confrontos.filter(j=>j.resultado===resultado).length;
 const vitorias=quantidade('vitorias','V'),empates=quantidade('empates','E'),derrotas=quantidade('derrotas','D'),jogos=vitorias+empates+derrotas;
 const parcial=jogos>0&&['pretemporada','parada','calendario'].includes(t.fase);
 // Cláusula de rebaixamento: depois de uma queda, sair é previsto em contrato e rende indenização.
 const ultima=(t.temporadas||[]).at(-1);
 const clausula=t.fase==='resultado'&&t.clausulaRebaixamento?.clube===clube&&ultima?.clube===clube&&!!ultima?.rebaixado;
 if(clausula){const valor=Math.round((t.salario??salarioTecnico(t))*MESES_INDENIZACAO_REBAIXAMENTO),carteira=t.carteiraTecnico||{saldo:0,pagamentos:[],compras:[]};
  t.carteiraTecnico={...carteira,saldo:carteira.saldo+valor,pagamentos:[...carteira.pagamentos,{chave:`${t.ano}|${clube}|clausula`,ano:t.ano,clube,valor,meses:0,clausula:true}]};}
 const saida={motivo:'pedido-demissao',...(clausula?{clausulaRebaixamento:true}:{}),clube,tipoEquipe:t.tipoEquipe||'clube',ano:t.ano,idade:idadeAtualTecnico(c),jogos:parcial?jogos:0,pendencias:{andamento:parcial?{jogos,rodadas:andamento.rodadas??andamento.indice??null}:null,copas:(t.copasEmJogo?.campeonatos||[]).map(x=>({nome:x.nome,fase:x.faseUsuario||null})),finais:(t.finaisPendentes||[]).map(x=>({nome:x.nome,adversario:x.adversario||null}))}};
 if(parcial){
  const minha=andamento.classificacao?.find(x=>x.meuClube);
  const registro={ano:t.ano,clube,liga:t.liga,tipoEquipe:t.tipoEquipe||'clube',jogos,vitorias,empates,derrotas,pontos:3*vitorias+empates,posicao:minha?.posicao??null,objetivo:objetivoTecnico(t).nome,interrompida:true,pediuDemissao:true,confrontos,classificacao:andamento.classificacao||[],titulosConquistados:[],torneios:[]};
  t.temporadas=[...(t.temporadas||[]),registro];t.vitorias=(t.vitorias||0)+vitorias;t.empates=(t.empates||0)+empates;t.derrotas=(t.derrotas||0)+derrotas;
  const total=andamento.calendario?.filter(x=>!x.folga).length||38;
  t.carteiraTecnico=creditarSalarioTecnico(t,t.ano,t.salario??salarioTecnico(t),Math.min(12,Math.ceil(jogos/total*12)));
  // O ciclo incompleto segue a mesma passagem anual de uma saída forçada no meio da temporada.
  novo.idade=idadeAtualTecnico(c)+1;novo.ano=c.ano+1;t.idade=novo.idade;t.ano++;
 }
 novo.tecnico={...t,...liquidarRescisaoF11(t,'pedido-demissao',{clausulaRebaixamento:clausula}),clube:null,clubeReferencia:clube,tipoEquipe:null,selecao:null,classificacaoSelecao:null,pais:null,liga:null,salario:0,desempregado:true,demitido:false,clubeInicialEscolhido:true,fase:'resultado',anosDesempregado:0,ultimaSaida:saida,saidasVoluntarias:[...(t.saidasVoluntarias||[]),saida],andamento:null,temporadaPausada:null,paradaPendente:null,intervencaoPendente:null,reuniaoPendente:false,copasEmJogo:null,finaisPendentes:[],conviteSelecao:null,ultimaFinal:null,ultimaNegociacao:null,promessaContrato:null,contratoCurto:null,participantesLiga:null,personagens:[],noticiasElenco:[],rivalTecnico:null,retornoIdolo:false,decisoes:[],cartas:[],efeitosPendentes:[],efeitosRecebidos:[],ajusteTurno:null,planoRapido:null,propostas:[],propostasCoerentesVersao:4};
 if(t.modoTreinadorRapido)novo.tecnico.verbaRapida=undefined;
 if(t.mercadoTecnicosIA)novo.tecnico.mercadoTecnicosIA=trocarClubeMercadoIA(t.mercadoTecnicosIA,clubesMercadoHistoria(t),null,t.ano);
 novo.tecnico.propostas=gerarPropostasTecnico(novo.tecnico,rng||geradorTecnico(`${saida.ano}|${clube}|pedido-demissao|${novo.tecnico.saidasVoluntarias.length}`)).filter(p=>p.nome!==clube);
 return novo;
}
function clubesMercadoHistoria(t){return CLUBES_CONVITES_TECNICO.map(x=>({...x,liga:t.ligasMundo?.[x.nome]||x.liga,elenco:t.forcasMundo?.[x.nome]??x.elenco}));}
function atualizarMercadoHistoria(c,a){
 const t=c.tecnico;if(t.motorTecnicoVersao!==2||t.mercadoTecnicosIA?.ultimoAno>=a.ano)return c;
 const seed=String(c.codigo||c.nome||'historia'),clubes=clubesMercadoHistoria(t);
 const titulosPorClube={};for(const e of c.historiaFutebol?.titulos||[])if(e.ano===a.ano&&e.clube)(titulosPorClube[e.clube]??=[]).push(e.nome);
 const mercadoTecnicosIA=avancarMercadoTecnicosIA({mercado:t.mercadoTecnicosIA,clubes,ranking:rankingMercadoIA(a.classificacoesMundo),ano:a.ano,seed,clubeUsuario:a.tipoEquipe==='selecao'?null:a.clube||null,demitido:!!t.demitido,titulosPorClube,...(t.modalidade==='historia'?{transicoes:candidatosTransicaoHistoria(c.mundo?.jogadores,a.ano,seed),confianca:contatosComissaoPessoalF7(t).map(p=>p.id)}:{})});
 const novo={...t,mercadoTecnicosIA};novo.propostas=gerarPropostasTecnico(novo,geradorTecnico(seed+'|vagas|'+a.ano));
 const mundo=t.modalidade==='historia'?contratarComissoesIAHistoria({mundo:c.mundo,mercado:mercadoTecnicosIA,clubes,ano:a.ano+1,clubeControlado:a.tipoEquipe==='selecao'?null:a.clube,clubeGestao:t.gestao?.clube,seed,reservados:a.tipoEquipe==='selecao'?[]:reservadosComissaoPessoalF7(c,a.clube,a.ano)}):c.mundo;
 return {...c,mundo,tecnico:novo};
}
function registrarHistoriaTecnico(c){
 const t=c?.tecnico,a=t?.temporadas?.at(-1);if(!a||t.fase!=='resultado'||t.copasEmJogo||t.finaisPendentes?.length)return c;
 if(c.historiaFutebol?.anos?.includes(a.ano)&&!(c.tecnico?.universo||c.universo)?.anos?.includes(a.ano))return c;
 const anual={...a};
 // Reaproveita fichas canônicas antes da compactação anual; não gera minutos.
 const temPromocoes=t.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.promocoesAcompanhadasF11?.some(x=>!x.resultado&&x.ano===a.ano&&x.clube===a.clube);
 const temReforcos=t.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.reforcosF11?.some(x=>!x.resultado&&x.ano===a.ano&&x.clube===a.clube);
 const participacaoF11=temPromocoes||temReforcos?participacaoDesenvolvimentoHistoria(a,c.mundo?.jogadores||[]):null;
 const baseAcompanhada=temPromocoes?consolidarPromocoesF11(t,a,participacaoF11):t;
 const acompanhado=temReforcos?consolidarReforcosF11(baseAcompanhada,a,participacaoF11):baseAcompanhada;
 const novo=atualizarMercadoHistoria(registrarUniversoAno(acompanhado===t?c:{...c,tecnico:acompanhado},anual),anual);
 const temporadas=[...novo.tecnico.temporadas];const {partidasLiga:placaresArquivados,...resumoAno}=a;temporadas[temporadas.length-1]={...resumoAno,...(anual.vagasInternacionaisProxima?{vagasInternacionaisProxima:anual.vagasInternacionaisProxima}:{}),...(anual.formacaoF11?{formacaoF11:anual.formacaoF11}:{}),classificacoesMundo:resumirTabelas(anual.classificacoesMundo),...(anual.movimentosMundo?{movimentosMundo:anual.movimentosMundo}:{}),...(anual.feitosHistoricos?{feitosHistoricos:anual.feitosHistoricos}:{}),...(anual.recordesEventos?{recordesEventos:anual.recordesEventos}:{})};
 return {...novo,tecnico:{...novo.tecnico,temporadas}};
}
function registrarUniversoAno(c,ano){
 if((c.tecnico?.universo||c.universo)?.anos?.includes(ano.ano))return c;
 const a=ano,novo={...c};
 if(c.tecnico?.motorTecnicoVersao===2){const t=c.tecnico,sementeSelecoesV2=String(c.codigo||c.nome||'mundo'),selecoesV2=t.selecoesV2?.ano===a.ano?t.selecoesV2:atualizarSelecoesDinamicasV2({jogadores:c.mundo?.jogadores,catalogo:SELECOES_TECNICO,ano:a.ano,anterior:t.selecoesV2});novo.tecnico={...t,sementeSelecoesV2,selecoesV2};}
 registrarAnoHistoria(novo,ano);
 // A classificação do ano seguinte deve considerar também as finais externas.
 if(c.tecnico?.modalidade==='historia'&&c.tecnico.motorTecnicoVersao===2)a.vagasInternacionaisProxima=calcularVagasRapidas({ano:a.ano,classificacoesMundo:a.classificacoesMundo,torneios:[...(a.torneiosMundo||[]),...(a.torneios||[])],ligasMundo:c.tecnico.ligasMundo,historiaV2:true});
 // O treinador utiliza o mesmo crédito individual que o modo jogador:
 // campeões oficiais já consolidados, nunca títulos de um clube por associação.
 const campeoesCalendarioMundo=(novo.historiaFutebol?.titulos||[]).filter(t=>t.ano===a.ano&&t.clube&&t.nome&&['liga','copa','continental','mundial','estadual'].includes(t.tipo)).map(({ano,nome,clube,tipo})=>({ano,nome,clube,tipo}));
 if(a.tipoEquipe==='selecao'&&a.classificacoesMundo){const progressao=atualizarLigasMundoDaTemporada(c.tecnico,null,a.classificacoesMundo);novo.tecnico={...novo.tecnico,ligasMundo:progressao.ligasMundo};a.movimentosMundo=progressao.movimentos;}
 const mundoOriginal=c.mundo||gerarMundoJogadores(geradorTecnico(`${c.codigo||c.nome}|${a.ano}|origem-mundo`));
 const antesMundo=c.tecnico?.motorTecnicoVersao===2?migrarEconomiaMundo(mundoOriginal):mundoOriginal;
 // A população avança uma única vez por temporada concluída, depois de todas as copas.
 if(!(c.tecnico?.universo||c.universo)?.anos?.includes(a.ano))novo.mundo=estatisticasDasPartidas(simularTemporadaMundo(antesMundo,geradorTecnico(`${c.codigo||c.nome}|${a.ano}|evolucao-mundo`),{clubes:clubesDoMundo({...c,mundo:antesMundo}),perfis:(c.universo||c.tecnico?.universo)?.clubes,treinoClube:c.tecnico?.gestao?.cadastroUnificado&&c.tecnico.gestao.comissao?.some(p=>p.id==='preparador'&&p.ano===a.ano)?1:0,clubeControlado:a.tipoEquipe==='selecao'?null:a.clube||null,ano:a.ano,mercadoTreinadorV2:c.tecnico?.motorTecnicoVersao===2,temporadaFinanceira:a,gestaoFinanceira:c.tecnico?.gestao,...(c.tecnico?.modalidade==='historia'&&c.tecnico?.motorTecnicoVersao===2?{desenvolvimentoHistoria:{seed:String(c.codigo||c.nome||'mundo'),participacao:participacaoDesenvolvimentoHistoria(a,antesMundo.jogadores),focosIndividuais:focosEvolucaoF5(c.tecnico,antesMundo.jogadores,a.ano,a.clube),posicoesAprendidas:posicoesEvolucaoF5(c.tecnico,antesMundo.jogadores,a.ano,a.clube)}}:{})}),antesMundo,{...ano,campeoesCalendarioMundo},c.codigo,{arquivarLances:true,separarClubesHistoria:c.tecnico?.modalidade==='historia'&&c.tecnico?.motorTecnicoVersao===2});
 const inicioF11=c.tecnico?.inicioFormacaoF11;
 if(!a.interrompida&&a.tipoEquipe!=='selecao'&&inicioF11?.ano===a.ano&&inicioF11.clube===a.clube&&Array.isArray(novo.mundo?.jogadores)){
  const fim={clube:a.clube,ano:a.ano,completo:true,atletas:novo.mundo.jogadores.filter(p=>p.clubeNome===a.clube&&!p.aposentado)};
  const apuracao=apurarEvolucaoJovensF11({...c.tecnico,clube:a.clube,ano:a.ano},inicioF11,fim);
  if(apuracao){
   ano.formacaoF11=apuracao;
   if(Array.isArray(novo.tecnico.metasContratoF11))novo.tecnico={...novo.tecnico,metasContratoF11:novo.tecnico.metasContratoF11.map(m=>avaliarMetaEvolucaoF11(m,{...apuracao,encerrado:true}))};
  }
 }
 if(a.tipoEquipe==='selecao')novo.mundo={...novo.mundo,jogadores:novo.mundo.jogadores.map(p=>p.clubeNome&&novo.tecnico.ligasMundo?.[p.clubeNome]?{...p,liga:novo.tecnico.ligasMundo[p.clubeNome]}:p)};
 if(c.tecnico?.motorTecnicoVersao===2){const t=novo.tecnico,catalogo=catalogoSelecoesV2(SELECOES_TECNICO,t.selecoesV2),qual=t.classificacaoSelecao,fixa=a.ano%4===1,garantidas=qual?.copa===a.ano+1&&qual.classificado?[qual.nac]:[],fora=qual?.copa===a.ano+1&&!qual.classificado?[qual.nac]:[];const vagasCopaV2=fixa?{ano:a.ano+1,ids:classificadosCopaDoMundo(a.ano+1,{semente:t.sementeSelecoesV2,selecoes:catalogo,garantidas,fora}).classificadas.map(n=>n.nac)}:t.vagasCopaV2;novo.tecnico={...t,vagasCopaV2,selecoesV2:atualizarSelecoesDinamicasV2({jogadores:novo.mundo?.jogadores,catalogo:SELECOES_TECNICO,ano:a.ano+1,anterior:t.selecoesV2})};}
 if(!ano.manchetes)ano.manchetes=manchetesDoTecnico(c.nome||'O técnico',ano);
 if(c.tecnico?.motorTecnicoVersao===2){const atualizado=atualizarMercadoHistoria(novo,a);novo.tecnico=atualizado.tecnico;novo.mundo=atualizado.mundo;}
 registrarMundoVivo(novo,ano,{antesMundo,selecoesDaTemporada:c.tecnico?.motorTecnicoVersao===2?(c.tecnico.selecoesV2?.ano===a.ano?c.tecnico.selecoesV2:atualizarSelecoesDinamicasV2({jogadores:antesMundo.jogadores,catalogo:SELECOES_TECNICO,ano:a.ano})):null});
 const eventos=detectarQuebrasRecordesFutebol(c,novo,{
  ano:ano.ano,escopos:escoposRecordesDaTemporada(c,{...ano,ligaNome:competicaoTemporadaTecnico(ano)}),
  temporadasAntes:c.tecnico?.temporadas||[],
  temporadasDepois:novo.tecnico?.temporadas||[]
 });
 if(eventos.length){
  novo.recordesEventos=guardarQuebrasRecordesFutebol(c,eventos).recordesEventos;
  ano.recordesEventos=eventos;
 }
 if(c.tecnico?.motorTecnicoVersao===2&&novo.tecnico?.gestao&&novo.tecnico.gestao.clube===novo.tecnico.clube){const g=novo.tecnico.gestao,fin=novo.mundo?.financasClubesV2?.[g.clube];if(fin?.ultimoAno===a.ano)novo.tecnico={...novo.tecnico,gestao:{...g,saldo:fin.saldo,tetoSalarial:fin.tetoSalarial,orcamentoInicial:fin.saldo,financasAno:a.ano}};}
 const impactoF11=impactoMetasDiretoriaF11(novo.tecnico,a);
 if(Object.keys(impactoF11).length)novo.tecnico={...novo.tecnico,...impactoF11};
 const parecerF11=parecerContinuidadeF11(novo.tecnico);
 if(parecerF11&&parecerF11.clube===a.clube&&!a.interrompida)novo.tecnico={...novo.tecnico,parecerContinuidadeF11:{...parecerF11,temporadaAvaliada:a.ano}};
 if(!a.interrompida&&novo.tecnico.clube===a.clube){
  const oferta=sugerirOfertaRenovacaoF11(novo.tecnico),anterior=novo.tecnico.ofertaRenovacaoF11;
  if(oferta&&!(anterior?.clube===oferta.clube&&anterior.ano===oferta.ano))novo.tecnico={...novo.tecnico,ofertaRenovacaoF11:oferta};
 }
 return atualizarProjecaoGestao(novo);
}
const NOMES_COMPETICOES_TECNICO = { brasileirao: 'Brasileirão', serieB: 'Brasileirão Série B', serieC: 'Brasileirão Série C', serieD: 'Brasileirão Série D', argentina: 'Liga Profesional', portugal: 'Liga Portugal', portugal2: 'Liga Portugal 2', espanha: 'La Liga', espanha2: 'LaLiga 2', inglaterra: 'Premier League', inglaterra2: 'Championship', italia: 'Serie A', italia2: 'Serie B (Itália)', alemanha: 'Bundesliga', alemanha2: '2. Bundesliga', franca: 'Ligue 1', franca2: 'Ligue 2', arabia: 'Saudi Pro League', holanda: 'Eredivisie', mls: 'MLS', turquia: 'Süper Lig', sulamericano: 'Campeonato Sul-Americano' };
export function competicaoTemporadaTecnico(a = {}) {
  if (a.competicao) return a.competicao;
  if (a.liga?.startsWith('selecao:')) return `Calendário internacional · ${a.liga.split(':')[1]}`;
  const liga = a.liga || CLUBES.find(clube => clube.nome === a.clube)?.liga;
  return NOMES_COMPETICOES_TECNICO[liga] || (liga ? String(liga) : 'Campeonato nacional');
}
export const titulosConquistadosTecnico = (t) => (t?.temporadas || []).flatMap(a => (Array.isArray(a.titulosConquistados) && a.titulosConquistados.length ? a.titulosConquistados : (a.campeao ? [competicaoTemporadaTecnico(a)] : [])).map(nome => ({ ano: a.ano, clube: equipeTituloTecnico(a, nome), nome, tipo: competicaoDoTitulo(nome).tipo })));
export const TODAS_CARTAS_TECNICO = [...DECISOES_TECNICO, ...EVENTOS_CONTEXTO_TECNICO];
export function elegivelTecnico(carta, t) {
  switch (carta.contexto) {
    case 'inicio': return (t.temporadas?.length || 0) <= 2;
    case 'crise': return (t.diretoria ?? 60) < 52 || (t.moral ?? 50) < 40 || (t.temporadas?.at(-1)?.posicao ?? 1) >= 15;
    case 'lider': return (t.temporadas?.at(-1)?.posicao ?? 20) <= 4 || (t.titulos || 0) >= 1;
    case 'prestigio': return (t.reputacao ?? 25) >= 65 || (t.titulos || 0) >= 2;
    case 'experiente': return (t.temporadas?.length || 0) >= 4;
    default: return true;
  }
}
export function sortearCartasTecnico(t = {}, rng = sorteio) {
  // Compatibilidade com chamadas antigas que passavam somente o gerador aleatório.
  if (typeof t === 'function') { rng = t; t = {}; }
  const recentes = new Set((t.historicoCartas || []).slice(-16));
  const candidatas = TODAS_CARTAS_TECNICO.filter(x => elegivelTecnico(x, t));
  const novas = candidatas.filter(x => !recentes.has(x.id));
  const pool = novas.length >= QUANTIDADE_DECISOES_TECNICO ? novas : candidatas;
  const cartas = [...pool];
  for (let i = cartas.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(rng() * (i + 1)));
    [cartas[i], cartas[j]] = [cartas[j], cartas[i]];
  }
  return cartas.slice(0, QUANTIDADE_DECISOES_TECNICO).map(x => x.id);
}
export function cartaAtualTecnico(t) {
  const ids = t.cartas || DECISOES_TECNICO.slice(0, QUANTIDADE_DECISOES_TECNICO).map(x => x.id);
  const carta=TODAS_CARTAS_TECNICO.find(x => x.id === ids[t.decisoes?.length || 0]) || null;
  if(t.motorTecnicoVersao!==2||!carta)return carta;
  return {...carta,opcoes:carta.opcoes.map(o=>({...o,detalhe:o.detalhe?.replace(/elenco\s*[+−-]\s*\d+/gi,'preparação temporária')}))};
}
export function tomarDecisaoTecnico(c, opcaoId, rng = sorteio) {
  if (!c?.tecnico || c.tecnico.fase !== 'pretemporada') throw new Error('Decisão indisponível.');
  const t = c.tecnico;
  if(carreiraTecnicoEncerrada(t,idadeAtualTecnico(c)))throw new Error('Carreira de treinador encerrada.');
  const carta = cartaAtualTecnico(t);
  if (!carta) throw new Error('Todas as decisões já foram tomadas.');
  const op = carta.opcoes.find(x => x.id === opcaoId);
  if (!op) throw new Error('Opção inválida.');
  const riscoAtivado = !!op.risco && rng() < op.risco;
  const modoNovo=t.motorTecnicoVersao===2;
  const resultado = riscoAtivado ? 'A aposta trouxe consequências inesperadas.' : 'O plano foi recebido como esperado.';
  const impacto = { elenco: modoNovo?0:(op.elenco || 0), torcida: (op.moral || 0) + (riscoAtivado ? (op.riscoMoral || 0) : 0), moral: (op.moral || 0) + (riscoAtivado ? op.riscoMoral || 0 : 0), diretoria: (op.diretoria || 0) + (riscoAtivado ? op.riscoDiretoria || 0 : 0) };
  // Uma fração do impacto permanece no início do próximo ano, para decisões acumulativas.
  const heranca = Object.fromEntries(Object.entries(impacto).map(([k, v]) => [k, Math.trunc(v * 0.4)]));
  return { ...c, tecnico: {
    ...t, elenco: modoNovo?t.elenco:limitar((t.elenco ?? 50) + (op.elenco || 0), 10, 99),
    ...(modoNovo?{preparacaoTemporada:limitar((t.preparacaoTemporada||0)+(op.elenco||0)*.2,-2,2)}:{}),
    moral: limitar((t.moral ?? 50) + (op.moral || 0) + (riscoAtivado ? op.riscoMoral || 0 : 0), 10, 95),
    diretoria: limitar((t.diretoria ?? 60) + (op.diretoria || 0) + (riscoAtivado ? op.riscoDiretoria || 0 : 0), 0, 100),
    torcida: limitar((t.torcida ?? 55) + Math.round(impacto.torcida * 0.5), 0, 100),
    efeitosPendentes: [...(t.efeitosPendentes || []), { carta: carta.id, opcao: op.id, heranca, aplicarEm: t.ano + 1 }],
    decisoes: [...(t.decisoes || []), { carta: carta.id, opcao: op.id, nome: op.nome, resultado, riscoAtivado }]
  }};
}
export function calcularOvrTecnico(t) {
  // OVR é habilidade profissional; aprovação e confiança são avaliações locais.
  const temporadas = t.temporadas || [];
  const experiencia = Math.min(12, temporadas.length * 2);
  const titulos = Math.min(12, (t.titulos || 0) * 4);
  const aproveitamento = (t.vitorias || 0) + (t.empates || 0) + (t.derrotas || 0) > 0
    ? (3 * (t.vitorias || 0) + (t.empates || 0)) / (3 * ((t.vitorias || 0) + (t.empates || 0) + (t.derrotas || 0))) : 0.45;
  const desempenho = Math.round((aproveitamento - 0.45) * 22);
  return limitar(Math.round(30 + (t.reputacao || 25) * 0.36 + experiencia + titulos + desempenho + Math.min(5,t.formacaoLoja||0)), 25, 99);
}
const contarTitulosTemporadaTecnico = temporada => Array.isArray(temporada?.titulosConquistados) && temporada.titulosConquistados.length
  ? temporada.titulosConquistados.length
  : temporada?.campeao ? 1 : 0;

export function historicoProfissionalTecnico(t = {}) {
  const temporadas = t.temporadas || [];
  const clubes = [];
  for (const temporada of temporadas) {
    const clube = temporada.clube || 'Sem clube';
    let registro = clubes.find(x => x.nome === clube);
    if (!registro) {
      registro = { nome: clube, temporadas: 0, jogos: 0, vitorias: 0, empates: 0, derrotas: 0, titulos: 0, demissoes: 0, melhorPosicao: null, anos: [] };
      clubes.push(registro);
    }
    registro.temporadas++;
    registro.jogos += (temporada.vitorias || 0) + (temporada.empates || 0) + (temporada.derrotas || 0);
    registro.vitorias += temporada.vitorias || 0;
    registro.empates += temporada.empates || 0;
    registro.derrotas += temporada.derrotas || 0;
    registro.titulos += titulosConquistadosTecnico({temporadas:[temporada]}).filter(x=>x.clube===clube).length;
    for(const titulo of titulosConquistadosTecnico({temporadas:[temporada]}).filter(x=>x.clube!==clube)){
      let n=clubes.find(x=>x.nome===titulo.clube);
      if(!n){n={nome:titulo.clube,temporadas:0,jogos:0,vitorias:0,empates:0,derrotas:0,titulos:0,demissoes:0,melhorPosicao:null,anos:[]};clubes.push(n);}
      n.titulos++;if(!n.anos.includes(temporada.ano))n.anos.push(temporada.ano);
    }
    registro.demissoes += !temporada.pediuDemissao&&(temporada.interrompida||temporada.demitido)?1:0;
    if (Number.isFinite(temporada.posicao)) registro.melhorPosicao = registro.melhorPosicao === null ? temporada.posicao : Math.min(registro.melhorPosicao, temporada.posicao);
    registro.anos.push(temporada.ano);
  }
  const jogos = temporadas.reduce((n, x) => n + (x.vitorias || 0) + (x.empates || 0) + (x.derrotas || 0), 0);
  const vitorias = temporadas.reduce((n, x) => n + (x.vitorias || 0), 0);
  const empates = temporadas.reduce((n, x) => n + (x.empates || 0), 0);
  const derrotas = temporadas.reduce((n, x) => n + (x.derrotas || 0), 0);
  return { clubes, temporadas: temporadas.length, jogos, vitorias, empates, derrotas,
    aproveitamento: jogos ? Math.round((vitorias * 3 + empates) / (jogos * 3) * 100) : 0,
    titulos: temporadas.reduce((total, temporada) => total + contarTitulosTemporadaTecnico(temporada), 0),
    demissoes: temporadas.filter(x => !x.pediuDemissao&&(x.interrompida||x.demitido)).length,
    reunioes: (t.reunioes || []).length };
}
export function painelEstabilidadeTecnico(t = {}) {
  const objetivo = objetivoTecnico(t);
  const perfil = perfilClubeTecnico(t);
  const pressao = riscoDemissaoTecnico(t);
  const promessa = t.promessaContrato?.clube === t.clube ? t.promessaContrato : null;
  const ult = (t.temporadas || []).at(-1);
  return {
    objetivo: objetivo.nome,
    perfil: perfil.perfil, expectativa: perfil.expectativa,
    posicaoMeta: objetivo.posicao,
    promessa: promessa ? { posicaoMaxima: promessa.posicaoMaxima, descricao: 'Terminar entre os 4 primeiros' } : null,
    torcida: limitar(t.torcida ?? 55, 0, 100),
    diretoria: limitar(t.diretoria ?? 60, 0, 100),
    pressao: pressao.pressao,
    situacao: t.demitido ? 'Demitido' : t.desempregado ? 'Sem clube' : pressao.situacao,
    ultimaTemporada: ult ? { posicao: ult.posicao, cumpriuObjetivo: !!ult.cumpriuObjetivo, promessaDescumprida: !!ult.promessaDescumprida } : null,
    ...(t.modalidade==='historia'&&t.motorTecnicoVersao===2?{pacto:pactoDiretoriaHistoria(t),meritoUltimaTemporada:meritoEsportivoHistoria(ult)}:{})
  };
}
export function riscoDemissaoTecnico(t) {
  const torcida = t.torcida ?? 55;
  const diretoria = t.diretoria ?? 60;
  const pressao = limitar(Math.round((100 - diretoria) * 0.58 + (100 - torcida) * 0.42), 0, 100);
  return { pressao, situacao: pressao >= 75 ? 'Crítica' : pressao >= 55 ? 'Instável' : pressao >= 35 ? 'Em observação' : 'Segura' };
}
export const OBJETIVOS_TECNICO = [
  { id: 'campeao', nome: 'Ser campeão', posicao: 1 },
  { id: 'titulo', nome: 'Disputar o título', posicao: 2 },
  { id: 'continental', nome: 'Conquistar vaga continental', posicao: 6 },
  { id: 'meio', nome: 'Terminar na metade de cima', posicao: 10 },
  { id: 'permanencia', nome: 'Evitar rebaixamento', posicao: 16 }
];
export function perfilClubeTecnico(t = {}) {
  const cadastro = CLUBES_CONVITES_TECNICO.find(x => x.nome === t.clube);
  const forca = cadastro?.elenco ?? t.elenco ?? 50;
  const liga = t.liga || t.ligasMundo?.[t.clube] || cadastro?.liga || null;
  const segundaDivisao = !!liga && /(?:2|serieB)$/i.test(liga);
  const perfil = forca >= 82 ? 'elite' : forca >= 69 ? 'competitivo' : forca >= 57 ? 'intermediario' : 'reconstrucao';
  const expectativa = perfil === 'elite' ? 'Cobrança por títulos e desempenho imediato' :
    perfil === 'competitivo' ? 'Buscar as primeiras posições' :
    perfil === 'intermediario' ? 'Consolidar campanha competitiva' : 'Construir elenco e evitar crise';
  return { perfil, forca, liga, segundaDivisao, expectativa };
}
/** Posição do clube na liga pela força-base do elenco (1 = mais forte). */
export function rankingForcaLigaTecnico(t = {}) {
  const perfil = perfilClubeTecnico(t);
  if (!perfil.liga) return { rank: null, total: 1, forcas: [] };
  const rivais = CLUBES_CONVITES_TECNICO.filter(x => x.nome !== t.clube && (t.ligasMundo?.[x.nome] || x.liga) === perfil.liga).map(x => x.elenco);
  return { rank: rivais.filter(f => f > perfil.forca).length + 1, total: rivais.length + 1, forcas: rivais };
}
export function objetivoTecnico(t) {
   const pacto=pactoDiretoriaHistoria(t);if(pacto)return pacto.objetivo;
  if(t.tipoEquipe==='selecao') return {id:'selecao',nome:t.ano%4===2?'Avançar na Copa do Mundo':'Conquistar uma vaga na Copa',posicao:2};
  const perfil = perfilClubeTecnico(t);
  let i = perfil.perfil === 'elite' ? 1 : perfil.perfil === 'competitivo' ? 2 : perfil.perfil === 'intermediario' ? 3 : 4;
  // Com a liga conhecida, a meta segue o tamanho do elenco entre os rivais (a mesma régua da previsão).
  const { rank, total } = rankingForcaLigaTecnico(t);
  if (rank) i = rank === 1 && perfil.perfil === 'elite' ? 0 : rank <= 3 ? 1 : rank <= Math.ceil(total * 0.3) ? 2 : rank <= Math.ceil(total * 0.65) ? 3 : 4;
  const exigencia=exigenciaClubeTecnico(t);
  if(exigencia.grande)i=exigencia.meta===1?0:1;
  return OBJETIVOS_TECNICO[i];
}
/** Previsão para a temporada: força atual comparada às forças-base dos rivais da liga. */
export function previsaoTemporadaTecnico(t = {}) {
  if(t.tipoEquipe==='selecao'){const forca=Math.round(forcaClubeTecnico(t));return {forca,media:75,total:SELECOES_TECNICO.length,rank:SELECOES_TECNICO.filter(n=>n.elenco>forca).length+1,rotulo:forca>=85?'Seleção candidata a títulos':forca>=73?'Projeto internacional competitivo':'Construir uma geração',tom:forca>=85?'alto':forca>=73?'medio':'baixo'};}
  const { forcas } = rankingForcaLigaTecnico(t);
  const forca = Math.round(forcaClubeTecnico(t));
  const total = forcas.length + 1, rank = forcas.filter(f => f > forca).length + 1;
  const media = forcas.length ? Math.round(forcas.reduce((n, f) => n + f, 0) / forcas.length) : forca;
  const rotulo = rank === 1 ? 'Favorito ao título' : rank <= 3 ? 'Candidato ao título' : rank <= Math.ceil(total * 0.3) ? 'Briga por vaga continental'
    : rank <= Math.ceil(total * 0.65) ? 'Meio de tabela' : 'Luta contra o rebaixamento';
  return { rank, total, forca, media, rotulo, tom: rank <= 3 ? 'alto' : rank <= Math.ceil(total * 0.65) ? 'medio' : 'baixo' };
}
export function vinculosComoJogador(c) {
  const porClube = new Map();
  for (const temporada of c?.temporadas || []) {
    if (!temporada?.clube) continue;
    const anterior = porClube.get(temporada.clube) || { clube: temporada.clube, temporadas: 0, jogos: 0, titulos: 0, nota: 0 };
    anterior.temporadas++;
    anterior.jogos += temporada.jogos || 0;
    anterior.titulos += (temporada.titulos || []).length;
    anterior.nota += temporada.nota || 0;
    porClube.set(temporada.clube, anterior);
  }
  return [...porClube.values()].map(v => {
    const torcida = c?.torcida?.[v.clube] ?? 0;
    const idolatria = torcida >= 75 || (v.temporadas >= 5 && v.titulos >= 2);
    const afinidade = limitar(Math.round(v.temporadas * 8 + v.titulos * 7 + torcida * 0.35 + (idolatria ? 20 : 0)), 0, 100);
    return { ...v, torcida, idolatria, afinidade };
  }).sort((a,b) => b.afinidade - a.afinidade);
}
export function opcoesInicioTecnico(c) {
  // As divisões são as da carreira (acessos e quedas já ocorridos), não as do cadastro.
  const clubes = CLUBES_CONVITES_TECNICO.map(x => ({...x, liga: c.ligas?.[x.nome] || x.liga}));
  const vinculos = vinculosComoJogador(c);
  const reputacao = limitar(Math.round(25 + (c.legado?.pontos || 0) / 22), 25, 85);
  const teto = calcularOvrTecnico({ reputacao }) + 18;
  const elegiveis = vinculos.filter(v => v.torcida >= 90 && v.temporadas >= 4 && v.titulos >= 2 &&
    !['serieD', 'fora-piramide'].includes(clubes.find(x => x.nome === v.clube)?.liga)).slice(0, 2);
  const opcoes = elegiveis.map(v => {
    const dados = clubes.find(x => x.nome === v.clube);
    // Clube grande dá ao ídolo novato só um contrato de um ano: a meta precisa vir.
    return { ...v, pais:dados?.pais, liga:dados?.liga, elenco:dados?.elenco, salario:dados?.salario, contratoCurto: (dados?.elenco ?? 0) >= CONTRATO_CURTO_ELENCO, motivo: v.idolatria ? 'Ídolo do clube' : 'Ex-jogador com vínculo forte' };
  });
  const pais = c.paisInicioTecnico || CLUBES_CONVITES_TECNICO.find(x => x.nome === c.clubeNome)?.pais || 'Brasil';
  const candidatos = clubes.filter(x => !['serieD', 'fora-piramide'].includes(x.liga) &&
    x.elenco <= teto && x.exigencia <= reputacao + 8 && !opcoes.some(o => o.clube === x.nome));
  const rng = geradorTecnico(`${c.nome}|${c.ano}|inicio-tecnico`);
  const ordem = candidatos.map(x => ({...x, ordem: rng() + (x.pais === pais ? 1 : 0)})).sort((a,b) => b.ordem-a.ordem);
  for (const x of ordem) {
    if (opcoes.length >= 3) break;
    opcoes.push({clube:x.nome,pais:x.pais,liga:x.liga,elenco:x.elenco,salario:x.salario,afinidade:0,menor:true,motivo:'Projeto compatível com seu nível'});
  }
  return opcoes;
}
export const CONTRATO_CURTO_ELENCO = 80;
/** O que a carreira de jogador deixa para o banco: o rival de geração vira técnico rival e um ex-parceiro vira auxiliar. */
export function memoriaJogadorTecnico(c) {
  const duplas = (c?.jornada?.duplas || []).filter(d => d?.nome).sort((a, b) => (b.conexao || 0) - (a.conexao || 0) || (b.temporadas || 0) - (a.temporadas || 0));
  const parceiro = duplas[0];
  const mentor = c?.jornada?.mentor;
  const auxiliar = parceiro ? { nome: parceiro.nome, clube: parceiro.clube, origem: 'dupla' } : mentor?.nome ? { nome: mentor.nome, clube: mentor.clube || mentor.clubeAtual || null, origem: 'mentor' } : null;
  return { rival: c?.rival?.nome ? { nome: c.rival.nome } : null, auxiliar };
}
export function iniciarNoClubeIdolo(c, clube) {
  if (!c?.tecnico || c.tecnico.temporadas.length || c.tecnico.fase !== 'pretemporada') throw new Error('Escolha disponível somente no início da carreira.');
  const opcao = (c.tecnico.opcoesInicio || []).find(x => x.clube === clube);
  if (!opcao) throw new Error('Clube sem vínculo suficiente.');
  const dadosClube = CLUBES_CONVITES_TECNICO.find(x => x.nome === clube);
  const idoloMaximo=vinculosComoJogador(c).some(v=>v.clube===clube&&v.torcida>=90&&v.temporadas>=4&&v.titulos>=2);
  const nivelCompativel=dadosClube&&dadosClube.elenco<=calcularOvrTecnico(c.tecnico)+18&&dadosClube.exigencia<=c.tecnico.reputacao+8;
  if(!idoloMaximo&&!nivelCompativel) throw new Error('Clube incompatível com seu nível e sua história.');
  return { ...c, tecnico: { ...c.tecnico, clube, pais: dadosClube?.pais || c.tecnico.pais, liga: c.tecnico.ligasMundo?.[clube] || dadosClube?.liga || c.tecnico.liga, elenco: dadosClube?.elenco || c.tecnico.elenco, salario: dadosClube?.salario || c.tecnico.salario, versaoSalario: VERSAO_SALARIO_TECNICO, torcida: limitar(55 + Math.round(opcao.afinidade * 0.35), 0, 100),
    diretoria: limitar(60 + Math.round(opcao.afinidade * 0.15), 0, 100), clubeInicialEscolhido: true, retornoIdolo: !!opcao.idolatria,
    contratoCurto: opcao.contratoCurto ? { clube, ano: c.tecnico.ano } : null } };
}
const PAIS_LIGA_TECNICO = { brasileirao: 'Brasil', serieB: 'Brasil', serieC: 'Brasil', serieD: 'Brasil', argentina: 'Argentina', portugal: 'Portugal', portugal2: 'Portugal', espanha: 'Espanha', espanha2: 'Espanha', inglaterra: 'Inglaterra', inglaterra2: 'Inglaterra', italia: 'Itália', italia2: 'Itália', alemanha: 'Alemanha', alemanha2: 'Alemanha', franca: 'França', franca2: 'França', arabia: 'Arábia Saudita', holanda: 'Países Baixos', mls: 'Estados Unidos', turquia: 'Turquia', sulamericano: 'América do Sul' };
export const CLUBES_CONVITES_TECNICO = CLUBES.map(x => ({
  nome: x.nome, pais: PAIS_LIGA_TECNICO[x.liga] || x.liga, liga: x.liga,
  exigencia: limitar(Math.round(25 + (x.forca - 45) * 1.12), 25, 94),
  elenco: x.forca, salario: salarioBaseClubeTecnico(x)
}));
/** Salário de um clube na escala antiga (R$ mil), usado só na conversão de saves. */
const salarioAntigoClube = forca => Math.max(5, Math.round(forca * forca / 85));
/** Metas da carreira com o país de cada clube e o tipo de cada taça. */
export const metasDoTecnico = t => metasCarreiraTecnico(t, nome => CLUBES_CONVITES_TECNICO.find(x => x.nome === nome)?.pais, nome => competicaoDoTitulo(nome).tipo);
/** Legado completo: a carreira de jogador e a de treinador lado a lado, com uma régua única. */
export const NIVEIS_LEGADO_COMPLETO = [
  { min: 0, nome: 'Uma vida no futebol', icone: '⚽' },
  { min: 250, nome: 'Nome respeitado', icone: '🎖️' },
  { min: 550, nome: 'Referência dentro e fora do campo', icone: '⭐' },
  { min: 900, nome: 'Lenda em duas eras', icone: '🏆' },
  { min: 1400, nome: 'A Joia eterna', icone: '💎' },
];
export function legadoCompletoTecnico(c) {
  const t = c?.tecnico || {};
  const temporadasJ = c?.temporadas || [];
  const titulosJ = (c?.lista || []).filter(x => !['bolaOuro', 'botaOuro'].includes(x.tipo)).length;
  const pontosJ = Math.round(c?.legado?.pontos ?? 0);
  const jogador = { temporadas: temporadasJ.length, gols: c?.totais?.gols ?? 0, assist: c?.totais?.assist ?? 0, titulos: titulosJ, bolaOuro: c?.titulos?.bolaOuro ?? 0,
    clubes: new Set(temporadasJ.map(x => x.clube).filter(Boolean)).size, pontos: pontosJ, nivel: c?.legado?.nivel?.nome || null };
  const temporadasT = t.temporadas || [];
  const titulosT = titulosConquistadosTecnico(t);
  const metas = metasDoTecnico(t);
  const pesoTitulo = nome => { const tipo = competicaoDoTitulo(nome).tipo; return tipo === 'copaMundo' ? 45 : tipo === 'continental' ? 18 : tipo === 'liga' ? 9 : 4; };
  const vitorias = temporadasT.reduce((n, a) => n + (a.vitorias || 0), 0);
  const pontosT = Math.round(titulosT.reduce((n, x) => n + pesoTitulo(x.nome || x), 0) + metas.filter(m => m.feito).length * 15 + vitorias * 0.2 + temporadasT.length * 2);
  const treinador = { temporadas: temporadasT.length, vitorias, titulos: titulosT.length, metas: metas.filter(m => m.feito).length, totalMetas: metas.length,
    clubes: new Set(temporadasT.map(x => x.clube).filter(Boolean)).size, pontos: pontosT };
  const total = pontosJ + pontosT;
  const nivel = [...NIVEIS_LEGADO_COMPLETO].reverse().find(n => total >= n.min);
  const proximo = NIVEIS_LEGADO_COMPLETO.find(n => n.min > total) || null;
  // Os mesmos clubes nas duas fases da vida contam a história de quem voltou para casa.
  const clubesDuasEras = [...new Set(temporadasJ.map(x => x.clube))].filter(n => temporadasT.some(a => a.clube === n));
  return { jogador, treinador, total, nivel, proximo, clubesDuasEras };
}
const comMetas = t => ({ ...t, metasConcluidas: registrarMetasTecnico(t, metasDoTecnico(t), t.temporadas?.at(-1)?.ano ?? t.ano) });
/** Salário do ano e bônus por desempenho, creditados uma única vez por temporada. */
function creditarTemporadaTecnico(t,temporada){
  const mensal=t.salario??salarioTecnico(t),carteira=creditarSalarioTecnico(t,t.ano,mensal);
  const bonus=bonusTemporadaTecnico(mensal,temporada),chave=`${t.ano}|${t.clube}|bonus`;
  if(temporada&&bonus.valor)temporada.bonusTecnico=bonus;
  if(!t.clube||!bonus.valor||carteira.pagamentos.some(p=>p.chave===chave))return carteira;
  return {...carteira,saldo:carteira.saldo+bonus.valor,pagamentos:[...carteira.pagamentos,{chave,ano:t.ano,clube:t.clube,valor:bonus.valor,meses:0,bonus:bonus.itens}]};
}
export function salarioTecnico(t) {
  const clube = [...CLUBES_CONVITES_TECNICO,...SELECOES_TECNICO].find(x => x.nome === t.clube);
  const base = clube?.salario ?? 12;
  return Math.round(base * (0.65 + limitar(t.reputacao ?? 40, 10, 99) / 140));
}
export function gerarPropostasTecnico(t, rng = sorteio) {
  if(t.motorTecnicoVersao===2){
    const clubes=CLUBES_CONVITES_TECNICO.map(x=>({...x,liga:t.ligasMundo?.[x.nome]||x.liga,elenco:t.forcasMundo?.[x.nome]??x.elenco,idolo:!!vinculoAtivoTecnico(t,x.nome)?.idolatria&&!(t.rupturasIdolo||[]).some(r=>r.clube===x.nome)}));
    const ref=clubes.find(x=>x.nome===(t.clube||t.clubeReferencia||t.temporadas?.at(-1)?.clube));
    // O perfil de mercado V2 já incorpora mérito, forma e títulos; não duplicar o peso na reputação.
    const ofertas=selecionarProjetosTecnico({tecnico:t,clubes,referencia:ref,antigos:(t.temporadas||[]).map(a=>a.clube),recentes:[...(t.ofertasRecentes||[]).slice(-9),...(t.propostas||[]).map(x=>x.nome)],vagas:t.mercadoTecnicosIA?vagasMercadoTecnicosIA(t.mercadoTecnicosIA):null,rng});
    const candidaturas=(t.candidaturasTecnico||[]).filter(a=>a.ano===t.ano&&a.aceito);
    const anteriores=(t.propostas||[]).filter(p=>candidaturas.some(a=>a.clube===p.nome)&&t.mercadoTecnicosIA?.postos[p.nome]?.tecnicoId===null);
    const recusados=new Set([...(t.candidaturasTecnico||[]).filter(a=>a.ano===t.ano&&!a.aceito).map(a=>a.clube),...registrosNegociacaoF11(t).filter(a=>a.ano===t.ano&&a.status==='recusada').map(a=>a.clube)]);
    return [...anteriores.filter(p=>!recusados.has(p.nome)),...ofertas.filter(x=>!anteriores.some(p=>p.nome===x.nome)&&!recusados.has(x.nome)).map(x=>({...x,tipo:'clube',...(t.mercadoTecnicosIA?{motivoVaga:t.mercadoTecnicosIA.postos[x.nome]?.motivoVaga}:{}),retorno:(t.temporadas||[]).some(a=>a.clube===x.nome),rival:CLASSICOS.some(derby=>Array.isArray(derby)&&derby.includes(t.clube)&&derby.includes(x.nome)),objetivo:objetivoTecnico({...t,clube:x.nome,liga:x.liga,elenco:x.elenco}).nome})),...propostasSelecoesTecnico(t,calcularOvrTecnico(t),rng).filter(p=>!recusados.has(p.nome))];
  }
  const reputacao = limitar(t.reputacao ?? 40, 10, 99);
  const clubesPassados = new Set((t.temporadas || []).map(x => x.clube));
  const vinculosJogador = new Map((t.vinculosJogador || []).map(x => [x.clube, vinculoAtivoTecnico(t,x.clube)]));
  const clubesMundo = CLUBES_CONVITES_TECNICO.map(x => ({
    ...x,
    liga: x.nome === t.clube ? (t.liga || t.ligasMundo?.[x.nome] || x.liga) : (t.ligasMundo?.[x.nome] || x.liga),
  })).filter(x => !['serieD', 'fora-piramide'].includes(x.liga));
  const referencia=clubesMundo.find(c=>c.nome===(t.clube||t.clubeReferencia))||clubesMundo.find(c=>c.nome===t.temporadas?.at(-1)?.clube);
  const anterior=t.temporadas?.at(-1),nTemp=(t.temporadas||[]).length;
  const acesso=!!anterior?.acesso,campeaoLiga=!!anterior?.campeao;
  const titulos=anterior?.titulosConquistados||[];
  const campeaoAnt=campeaoLiga||titulos.some(n=>competicaoDoTitulo(n.nome||n).tipo!=='estadual');
  const boa=!!(anterior?.cumpriuObjetivo||campeaoAnt||acesso||(Number.isFinite(anterior?.posicao)&&anterior.posicao<=4));
  const ovr=calcularOvrTecnico(t);
  const ligaRef=referencia&&referencia.nome===t.clube?(t.liga||referencia.liga):(t.ligasMundo?.[referencia?.nome]||anterior?.acesso?.para||referencia?.liga);
  const nivel=referencia?.elenco??t.elenco??50,pais=referencia?.pais||t.pais;
  const pesoLiga=liga=>['inglaterra','espanha','italia','alemanha','franca'].includes(liga)?18:['brasileirao','argentina','portugal','holanda','turquia','arabia','mls'].includes(liga)?10:liga==='serieC'?0:4;
  const segundaOuInferior=liga=>['serieB','serieC','serieD','fora-piramide'].includes(liga)||/2$/.test(liga||'');
  const pesoProjeto=x=>x.elenco+pesoLiga(x.liga);
  const patamar=nivel+pesoLiga(ligaRef);
  const tituloGrande=(t.temporadas||[]).slice(-3).some(a=>(a.campeao&&pesoLiga(a.liga)===18)||(a.titulosConquistados||[]).some(n=>/^(Champions League|UEFA Champions League|Libertadores|Copa Libertadores|Copa do Mundo|Mundial de Clubes|Copa Intercontinental)$/i.test(n.nome||n)));
  const elite=!!referencia&&(tituloGrande||ovr>=90||(reputacao>=90&&nTemp>=4));
  const livre=!t.clube||t.desempregado||t.demitido;
  const repEfetiva=reputacao+(tituloGrande?22:campeaoAnt?15:acesso?12:boa?6:0);
  const pisoNivel=livre?(elite?Math.max(0,12+(t.anosDesempregado||0)*3):99):(campeaoAnt||acesso?3:boa?8:99);
  const tetoNivel=elite?99:nivel+(campeaoLiga||acesso?20:boa?14:anterior?.posicao>=15?0:6)+(reputacao>=85&&nTemp>=4?Math.min(20,5+(t.titulos||0)*2):0);
  const internacional=elite||(nTemp>=2&&ovr>=55&&reputacao>=55&&boa)||(nTemp>=3&&ovr>=60&&reputacao>=65)||!!t.estagioExterior;
  const tetoOvr=ovr+18+(boa?6:0)+(tituloGrande?10:0);
  const pisoElite=Math.max(74,Math.min(86,ovr-17),nivel-(livre?12:3));
  const eliteAtiva=elite&&(t.anosDesempregado||0)<2;
  const ascensao=!!referencia&&boa&&!livre&&!anterior?.rebaixado;
  const elegiveis = clubesMundo.filter(x => x.nome !== t.clube && (repEfetiva >= x.exigencia || (vinculosJogador.get(x.nome)?.idolatria && repEfetiva >= x.exigencia - 16)))
    .filter(x=>(x.elenco<=tetoOvr||vinculosJogador.get(x.nome)?.idolatria)&&(!referencia||x.elenco<=tetoNivel||vinculosJogador.get(x.nome)?.idolatria)&&(!pais||x.pais===pais||internacional||vinculosJogador.get(x.nome)?.idolatria))
    .filter(x=>!eliteAtiva||(!segundaOuInferior(x.liga)&&x.elenco>=pisoElite))
    .filter(x=>!referencia||pesoProjeto(x)>=patamar-pisoNivel||(!eliteAtiva&&vinculosJogador.get(x.nome)?.idolatria))
    .filter(x=>!ascensao||!acesso||segundaOuInferior(ligaRef)||!segundaOuInferior(x.liga))
    .map(x => {
      const mesmoPais = x.pais === pais;
      const retorno = clubesPassados.has(x.nome);
      const vinculo = vinculosJogador.get(x.nome);
      const rompido=(t.rupturasIdolo||[]).some(r=>r.clube===x.nome);
      const bonusIdolo = rompido?0:vinculo?.idolatria ? 0.32 : (vinculo?.temporadas || 0) >= 3 ? 0.17 : 0;
      const rival = (CLASSICOS || []).some(derby => {
        const nomes = Array.isArray(derby) ? derby : [derby.a, derby.b, derby.casa, derby.fora, derby.clube1, derby.clube2];
        return nomes.includes(x.nome) && nomes.includes(t.clube);
      });
      const chance = limitar(0.38 + (repEfetiva - x.exigencia) / 160 + (mesmoPais ? 0.15 : -0.06)
        + (retorno ? 0.12 : 0) + bonusIdolo - (rival ? 0.30 : 0) + ((t.temporadas || []).length >= 4 ? 0.08 : 0), 0.06, 0.90);
      const progresso=pesoProjeto(x)>=patamar+3;
      const motivo=progresso&&boa?(tituloGrande?'Interesse pelo título de alto nível':acesso?'Interesse pelo acesso conquistado':'Interesse pela boa campanha'):vinculo?.idolatria?'Retorno de ídolo':retorno?'Clube que conhece seu trabalho':x.elenco>nivel+3&&boa?'Interesse pela boa campanha':x.pais===pais&&x.elenco<nivel-4?'Projeto de reconstrução no seu país':x.pais===pais?'Projeto compatível no seu país':`Projeto internacional compatível com OVR ${ovr}${boa?' e sua boa campanha':''}`;
      const alvo=elite?Math.max(patamar+5,pisoElite+14):patamar+(boa?8:0);
      const coerencia=(x.pais===pais?(elite?20:30):0)+(x.liga===ligaRef?12:0)+Math.max(0,26-Math.abs(pesoProjeto(x)-alvo)*1.4)+(progresso&&boa?20:0)+(vinculo?.idolatria?30:0)+(retorno?10:0)+(pais==='Brasil'&&x.pais==='Portugal'?10:0)-(rival?15:0);
      return { ...x, chance, rival, retorno, motivo,coerencia, progresso, objetivo: objetivoTecnico({ ...t, clube: x.nome, liga: x.liga, elenco: x.elenco }).nome };
    });
  const ligasRecentes=new Set((t.propostas||[]).map(p=>p.liga));
  const recentes = new Set([...(t.propostas||[]).map(p=>p.nome), ...(t.ofertasRecentes||[]).slice(-9)]);
  const selecionados=elegiveis.filter(x=>rng()<x.chance).map(x=>({...x,prioridade:Math.log(Math.max(1e-9,Math.min(.999999,rng())))/Math.max(.001,x.chance*(1+x.coerencia/80)*(recentes.has(x.nome)?.12:1)*(ligasRecentes.has(x.liga)?.75:1))})).sort((a,b)=>b.prioridade-a.prioridade||a.nome.localeCompare(b.nome,'pt-BR'));
  const ofertas=selecionados.slice(0,1);
  // Bons resultados abrem ao menos uma oportunidade de progressão elegível, sem garantir um gigante específico.
  if((ascensao||eliteAtiva)&&!ofertas.some(p=>p.progresso)){
    const candidatos=elegiveis.filter(p=>p.progresso&&(!acesso||pesoLiga(p.liga)>=pesoLiga(ligaRef)));
    const upgrade=selecionados.find(p=>candidatos.some(x=>x.nome===p.nome))||candidatos.map(p=>({...p,prioridade:Math.log(Math.max(1e-9,rng()))/Math.max(.001,p.chance*(1+p.coerencia/80)*(recentes.has(p.nome)?.15:1))})).sort((a,b)=>b.prioridade-a.prioridade)[0];
    if(upgrade)ofertas.splice(0,ofertas.length,upgrade);
  }
  if(internacional){
    const exterior=selecionados.filter(x=>x.pais!==pais&&x.elenco>=Math.max(35,nivel-20));
    for(const x of exterior){if(ofertas.length>=3)break;if(!ofertas.some(p=>p.liga===x.liga||p.pais===x.pais))ofertas.push(x);}
  }
  for(const x of selecionados){if(ofertas.length>=3)break;if(!ofertas.some(p=>p.nome===x.nome)&&!ofertas.some(p=>p.liga===x.liga))ofertas.push(x);}
  for(const x of selecionados){if(ofertas.length>=3)break;if(!ofertas.some(p=>p.nome===x.nome))ofertas.push(x);}
  // O clube do coração lembra do ídolo: depois de um bom trabalho em outro lugar, o convite chega (no 2º ano e a cada três).
  const idolo=boa&&nTemp>=2&&nTemp%3===2?elegiveis.find(x=>vinculosJogador.get(x.nome)?.idolatria&&!clubesPassados.has(x.nome)&&!(t.rupturasIdolo||[]).some(r=>r.clube===x.nome)):null;
  if(idolo){const i=ofertas.findIndex(p=>p.nome===idolo.nome);if(i>=0)ofertas.splice(i,1);if(ofertas.length>=3)ofertas.pop();ofertas.unshift({...idolo,motivo:'Convite do clube onde você é ídolo',conviteIdolo:true});}
  return [...ofertas.map(p=>({...p,tipo:'clube'})), ...propostasSelecoesTecnico(t, ovr, rng)];
}
/** Consulta de vagas e candidaturas. Não altera o estado ao navegar. */
export function consultarVagasTecnico(t){
 if(t?.motorTecnicoVersao!==2||!t.mercadoTecnicosIA)return [];
 const clubes=clubesMercadoHistoria(t),referencia=clubes.find(x=>x.nome===(t.clube||t.clubeReferencia||t.temporadas?.at(-1)?.clube)),vagas=vagasMercadoTecnicosIA(t.mercadoTecnicosIA);
 return clubes.filter(x=>t.mercadoTecnicosIA.postos[x.nome]).map(x=>{
  const posto=t.mercadoTecnicosIA.postos[x.nome],idolo=!!vinculoAtivoTecnico(t,x.nome)?.idolatria&&!(t.rupturasIdolo||[]).some(r=>r.clube===x.nome);
  const avaliacao=avaliarCandidaturaTecnico({tecnico:t,clube:{...x,idolo},referencia,vagas});
  const candidatura=(t.candidaturasTecnico||[]).find(a=>a.ano===t.ano&&a.clube===x.nome);
  return {...x,posto,avaliacao,candidatura,tecnico:t.mercadoTecnicosIA.tecnicos[posto.tecnicoId]};
 });
}
export function candidatarTecnico(c,nome,respostasEntrevista={}){
 const t=c?.tecnico;
 if(t?.motorTecnicoVersao!==2||t.fase!=='resultado'||t.copasEmJogo||t.finaisPendentes?.length||carreiraTecnicoEncerrada(t,idadeAtualTecnico(c)))return c;
 const vaga=consultarVagasTecnico(t).find(x=>x.nome===nome);
 if(!vaga||vaga.candidatura||negociacaoAtualF11(t,nome)?.status==='recusada'||vaga.avaliacao.status!=='elegivel'||(t.propostas||[]).some(p=>p.nome===nome))return c;
 const tentativas=(t.candidaturasTecnico||[]).filter(x=>x.ano===t.ano);
 if(t.modalidade!=='historia'&&tentativas.length>=5)return c;
 const ultimaDoClube=(t.temporadas||[]).filter(a=>a.clube===nome&&a.ano===t.ano-1&&!a.interrompida).at(-1);
 const perfil=t.modalidade==='historia'?perfilDiretoriaF11(vaga,{acesso:movimentoConfirmadoF11(ultimaDoClube?.acesso),rebaixamento:movimentoConfirmadoF11(ultimaDoClube?.rebaixado)}):{};
 const entrevista=registrarEntrevistaF11(t,{...vaga,...perfil},respostasEntrevista);
 const nota=entrevista.entrevista?.nota;
 const chance=Number.isFinite(nota)?Math.max(0.01,Math.min(0.99,vaga.avaliacao.chance*(0.5+nota/100))):vaga.avaliacao.chance;
 const aceito=geradorTecnico(String(c.codigo||c.nome)+'|candidatura|'+t.ano+'|'+nome)()<chance;
 const registro={ano:t.ano,clube:nome,aceito,...(vaga.avaliacao.criteriosF11?{criteriosF11:vaga.avaliacao.criteriosF11}:{}),motivo:aceito?'Diretoria interessada. Proposta disponível para negociação.':vaga.avaliacao.compatibilidade==='fora-da-faixa'?'A diretoria considerou o perfil pouco adequado ao projeto e preferiu outros candidatos.':'A diretoria preferiu avaliar outros candidatos.'};
 const proposta={...vaga.avaliacao.projeto,tipo:'clube',motivo:'Candidatura aceita',motivoVaga:vaga.posto.motivoVaga,rival:CLASSICOS.some(d=>Array.isArray(d)&&d.includes(t.clube)&&d.includes(nome)),objetivo:objetivoTecnico({...t,clube:nome,liga:vaga.liga,elenco:vaga.elenco}).nome};
 return {...c,tecnico:{...t,...entrevista.patch,candidaturasTecnico:[...(t.candidaturasTecnico||[]),registro],propostas:aceito?[...(t.propostas||[]),proposta]:t.propostas}};
}
/** Saves anteriores à economia em euros: salário e carteira convertidos uma única vez. */
export function migrarSalarioDoSaveTecnico(c){
 const t=c?.tecnico;if(!t||t.versaoSalario===VERSAO_SALARIO_TECNICO)return c;
 const nome=t.clube||t.clubeReferencia,clube=CLUBES.find(x=>x.nome===nome);
 if(!clube){return {...c,tecnico:{...t,versaoSalario:VERSAO_SALARIO_TECNICO}};}
 const fator=salarioBaseClubeTecnico(clube)/salarioAntigoClube(clube.forca);
 const novo=migrarSalarioTecnico(t,t.salario>0?Math.round(t.salario*fator):0);
 return {...c,tecnico:{...novo,carteiraTecnico:t.carteiraTecnico?{...t.carteiraTecnico,saldo:Math.round((t.carteiraTecnico.saldo||0)*fator)}:t.carteiraTecnico}};
}
export function atualizarPropostasCoerentesTecnico(c){
 c=migrarSalarioDoSaveTecnico(c);
 const t=c?.tecnico;
 if(!t||t.propostasCoerentesVersao===4)return c;
 if(t.motorTecnicoVersao===2&&t.propostasCoerentesVersao===3)return {...c,tecnico:{...t,propostasCoerentesVersao:4}};
 // Versão 3 já corrigiu cadastros. Só reabrir uma janela antiga quando houver mérito
 // comprovado no último ano; não ressuscitar proposta recusada nem trocar um contrato aceito.
 if(t.propostasCoerentesVersao===3){
   const a=t.temporadas?.at(-1),mesmoClube=!!a?.clube&&(t.clube===a.clube||(!t.clube&&t.clubeReferencia===a.clube));
   if(t.fase!=='resultado'||!mesmoClube||!a.liga||t.copasEmJogo||t.finaisPendentes?.length||t.ultimaNegociacao?.aceita===false||t.ultimaSaida?.motivo==='pedido-demissao'||a.interrompida||a.pediuDemissao)return c;
   if(!(a.campeao||a.acesso||a.cumpriuObjetivo||a.posicao<=4||(a.titulosConquistados||[]).length))return c;
   const rng=geradorTecnico(`${t.clube||t.clubeReferencia}|${t.ano}|mercado-merito-v4`);
   return {...c,tecnico:{...t,propostasCoerentesVersao:4,propostas:gerarPropostasTecnico(t,rng)}};
 }
 if(!t.temporadas?.length&&!t.clubeInicialEscolhido&&t.fase==='pretemporada'){
   const opcoesInicio=opcoesInicioTecnico(c), dados=CLUBES_CONVITES_TECNICO.find(x=>x.nome===opcoesInicio[0]?.clube);
   return {...c,tecnico:{...t,opcoesInicio,...(dados?{clube:dados.nome,pais:dados.pais,liga:dados.liga,elenco:dados.elenco,salario:dados.salario}:{}),propostasCoerentesVersao:4}};
 }
 if(t.fase!=='resultado')return c;
 let estado=[...(String(t.clube)+'|'+t.ano)].reduce((n,x)=>Math.imul(n^x.charCodeAt(0),16777619)>>>0,2166136261);
 const rng=()=>((estado=(Math.imul(estado,1664525)+1013904223)>>>0)/4294967296);
 return {...c,tecnico:{...t,propostasCoerentesVersao:4,conviteSelecao:null,propostas:gerarPropostasTecnico(t,rng)}};
}
export const ENTREVISTAS_TECNICO = [
  { id: 'prudente', nome: 'Aceitar o projeto', multiplicador: 1, bonusDiretoria: 8, bonusTorcida: 0, exigenciaExtra: 0, risco: 0 },
  { id: 'salario', nome: 'Negociar salário maior (+20%)', multiplicador: 1.2, bonusDiretoria: -5, bonusTorcida: 0, exigenciaExtra: 6, risco: 0.18 },
  { id: 'ambicioso', nome: 'Prometer grandes resultados (+10%)', multiplicador: 1.1, bonusDiretoria: 10, bonusTorcida: 6, exigenciaExtra: 2, risco: 0.12 }
];
/** Risco de a diretoria recusar as condições pedidas (0 a 0,9). */
export function riscoNegociacaoTecnico(t, proposta, estrategia = 'prudente') {
  const opcao = ENTREVISTAS_TECNICO.find(x => x.id === estrategia);
  if (!proposta || !opcao) return 0;
  const reputacao = t?.motorTecnicoVersao===2?Math.max(t.reputacao??40,perfilMercadoTecnico(t).prestigio):limitar(t?.reputacao ?? 40, 10, 99);
  return limitar(opcao.risco + Math.max(0, proposta.exigencia + opcao.exigenciaExtra - reputacao) / 100, 0, 0.9);
}
/** Salário mensal resultante da estratégia escolhida e da cláusula de rebaixamento. */
export const salarioNegociadoTecnico = (proposta, estrategia = 'prudente', clausula = false) =>
  Math.round((proposta?.salario || 0) * (ENTREVISTAS_TECNICO.find(x => x.id === estrategia)?.multiplicador || 1) * (clausula ? 1 - DESCONTO_CLAUSULA_REBAIXAMENTO : 1));
export function negociarContratoTecnico(c, clube, estrategia = 'prudente', rng = sorteio, {clausula = false} = {}) {
  if(c?.tecnico?.copasEmJogo)throw new Error('Conclua as copas antes de negociar.');
  c = concluirFinaisPendentesTecnico(c);
  const t = c?.tecnico;
  if (!t || (t.fase !== 'resultado' && !t.desempregado)) throw new Error('Negociação indisponível nesta fase.');
  const proposta = (t.propostas || []).find(p => p.nome === clube);
  const opcao = ENTREVISTAS_TECNICO.find(x => x.id === estrategia);
  if (!proposta || !opcao || negociacaoAtualF11(t,clube)?.status==='recusada') throw new Error('Proposta ou estratégia inválida.');
  const risco = riscoNegociacaoTecnico(t, proposta, estrategia);
  const termosF11={proposta,estrategia,risco,salarioPedido:salarioNegociadoTecnico(proposta,estrategia,clausula&&proposta.tipo!=='selecao'),clausula};
  if (rng() < risco) {
    return { ...c, tecnico: { ...t, propostas: t.propostas.filter(p => p.nome !== clube),
      ...registrarDesfechoNegociacaoF11(t,proposta,{status:'recusada',estrategia}),
      ultimaNegociacao: { clube, estrategia, aceita: false, motivo: 'A diretoria recusou suas condições.' }, ...registrarNegociacaoF11(t,{...termosF11,aceita:false}) } };
  }
  const contratado = aceitarPropostaTecnico(c, clube);
  const novo = contratado.tecnico;
  const contratadoFinal={ ...novo,
    salario: salarioNegociadoTecnico(proposta, estrategia, clausula && proposta.tipo !== 'selecao'), versaoSalario: VERSAO_SALARIO_TECNICO,
    clausulaRebaixamento: clausula && proposta.tipo !== 'selecao' ? { clube, ano: t.ano } : null,
    diretoria: limitar(novo.diretoria + opcao.bonusDiretoria, 0, 100),
    torcida: limitar(novo.torcida + opcao.bonusTorcida, 0, 100),
    promessaContrato: estrategia === 'ambicioso' ? { clube, posicaoMaxima: 4, temporada: t.ano } : null,
    ...registrarDesfechoNegociacaoF11(novo,proposta,{status:'assinada',estrategia,salario:salarioNegociadoTecnico(proposta,estrategia,clausula&&proposta.tipo!=='selecao'),clausula:clausula&&proposta.tipo!=='selecao'}),
    ultimaNegociacao: { clube, estrategia, aceita: true, clausula: !!clausula } };
  return {...contratado,tecnico:{...contratadoFinal,...registrarNegociacaoF11(t,{...termosF11,aceita:true,contratado:contratadoFinal})}};
}
// Assinatura explícita de uma mesa concluída; usa as verificações de vaga existentes.
export function assinarMesaF11(c, clube) {
  const t=c?.tecnico;
  if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2)throw new Error('Negociação personalizada indisponível.');
  const chave=t.ano+'|'+clube,mesa=t.mesasF11?.[chave];
  const proposta=(t.propostas||[]).find(p=>p.nome===clube);
  if(mesa?.status!=='pronta'||mesa.ano!==t.ano||mesa.clube!==clube||negociacaoAtualF11(t,clube))throw new Error('Mesa não está pronta para assinatura.');
  const termos=validarCondicoesF11(t,proposta,mesa.condicoes);
  if(!termos.valida)throw new Error(termos.motivo);
  const contratado=aceitarPropostaTecnico(c,clube),novo=contratado.tecnico;
  const contrato={clube,anoInicio:t.ano,anoFimExclusivo:t.ano+termos.duracao,duracao:termos.duracao,salario:termos.salario,clausula:termos.clausula};
  return {...contratado,tecnico:{...novo,salario:termos.salario,contratoF11:contrato,historicoMetasF11:[...(Array.isArray(t.historicoMetasF11)?t.historicoMetasF11:[]),...(Array.isArray(t.metasContratoF11)?t.metasContratoF11:[]).map(m=>({...m,status:m.status==='pendente'?'encerrada-sem-avaliacao':m.status}))],metasContratoF11:criarMetasContratoF11({...novo,contratoF11:contrato},proposta),clausulaRebaixamento:termos.clausula?{clube,ano:t.ano}:null,
    ...registrarDesfechoNegociacaoF11(novo,proposta,{status:'assinada',estrategia:'personalizada',salario:termos.salario,clausula:termos.clausula}),
    mesasF11:{...t.mesasF11,[chave]:{...mesa,status:'assinada'}}}};
}
export function aceitarPropostaTecnico(c, clube) {
  if(c?.tecnico?.copasEmJogo)throw new Error('Conclua as copas antes de trocar de trabalho.');
  c = concluirFinaisPendentesTecnico(c);
  const t = c.tecnico;
  if (!t || (t.fase !== 'resultado' && !t.desempregado)) throw new Error('Propostas só podem ser aceitas entre temporadas.');
  const proposta = (t.propostas || []).find(x => x.nome === clube);
  if (!proposta || negociacaoAtualF11(t,clube)?.status==='recusada') throw new Error('Proposta indisponível.');
  const ruptura=riscosIdolatriaTecnico(t,proposta.nome).length>0;
  const nacional = proposta.tipo === 'selecao';
  const trocaClubePorSelecao = nacional && t.modalidade === 'historia' && t.motorTecnicoVersao === 2
    && t.clube && t.tipoEquipe !== 'selecao' && !t.demitido && !t.desempregado;
  const origem = trocaClubePorSelecao ? pedirDemissaoTecnico(c) : c;
  const mercado=t.mercadoTecnicosIA;
  const mercadoTecnicosIA=mercado?trocarClubeMercadoIA(mercado,clubesMercadoHistoria(t),nacional?null:proposta.nome,t.ano):undefined;
  if(mercado&&!nacional&&mercadoTecnicosIA===mercado)throw new Error('A vaga não está mais disponível.');
  return { ...origem, tecnico: { ...origem.tecnico, ...registrarContratacaoHistoria(t,proposta), ...registrarDesfechoNegociacaoF11(t,proposta,{status:'assinada',salario:proposta.salario}), ...(mercado?{mercadoTecnicosIA}:{}), ...(t.modoTreinadorRapido?{verbaRapida:undefined,planoRapido:null}:{}), rupturasIdolo:registrarRupturasTecnico(t,proposta.nome), clube: proposta.nome, tipoEquipe: nacional ? 'selecao' : 'clube', selecao: nacional ? proposta.nac : null, classificacaoSelecao: proposta.classificacaoSelecao || null, rivalTecnico: nacional || t.tipoEquipe==='selecao' ? null : t.rivalTecnico, conviteSelecao: null, personagens: nacional || t.tipoEquipe==='selecao' ? [] : t.personagens, participantesLiga: null, contratoCurto: null, clubeReferencia: nacional ? null : proposta.nome, pais: proposta.pais, liga: proposta.liga, elenco: proposta.elenco, ofertasRecentes: [...(t.ofertasRecentes||[]),...(t.propostas||[]).map(p=>p.nome)].slice(-18),
    moral: 50, diretoria: proposta.rival || ruptura ? 48 : 65, torcida: proposta.rival || ruptura ? 35 : 55,
    demitido: false, desempregado: false, ultimaSaida:trocaClubePorSelecao ? origem.tecnico.ultimaSaida : null, anosDesempregado: 0, estagioExterior: false, promessaContrato: null, retornoIdolo: !!vinculoAtivoTecnico(t,proposta.nome)?.idolatria, propostas: [], salario: proposta.salario, versaoSalario: VERSAO_SALARIO_TECNICO } };
}
export function passarAnoDesempregado(c, rng = sorteio, escolha = 'esperar') {
  if(c?.tecnico?.copasEmJogo)throw new Error('Conclua as copas antes de avançar.');
  if (!c?.tecnico || c.tecnico.fase !== 'resultado') throw new Error('Só é possível aguardar entre temporadas.');
  c = concluirFinaisPendentesTecnico(c);
  const t = c.tecnico;
  if(carreiraTecnicoEncerrada(t,idadeAtualTecnico(c)))throw new Error('Carreira de treinador encerrada.');
  if (!t.demitido && !t.desempregado) throw new Error('O treinador ainda tem contrato.');
  c=recuperarExClubeAntesDaTemporadaF8(c,CLUBES);
  const op = ANO_SEM_CLUBE_TECNICO.find(x => x.id === escolha) || ANO_SEM_CLUBE_TECNICO.at(-1);
  const carteira = t.carteiraTecnico || { saldo: 0, pagamentos: [], compras: [] };
  const extras = op.id === 'curso' ? { formacaoLoja: Math.min(5, (t.formacaoLoja || 0) + 1), reputacao: limitar(t.reputacao - 1, 10, 99) }
    : op.id === 'comentarista' ? { reputacao: limitar(t.reputacao + 3, 10, 99), carteiraTecnico: { ...carteira, saldo: carteira.saldo + 480, pagamentos: [...carteira.pagamentos, { chave: `${t.ano}|TV`, ano: t.ano, clube: 'TV', valor: 480, meses: 12 }] } }
    : op.id === 'estagio' ? { reputacao: limitar(t.reputacao + 1, 10, 99), estagioExterior: true }
    : { reputacao: limitar(t.reputacao - 2, 10, 99) };
  const proximo = { ...t, ...desvincularAnoSemClubeHistoria(t), idade:(idadeAtualTecnico(c))+1, ano: t.ano + 1, desempregado: true, demitido: false, clube: null,
    pais: null, salario: 0, propostas: [], ...extras, anoSabatico: [...(t.anoSabatico || []), { ano: t.ano, escolha: op.id, nome: op.nome }],
    anosDesempregado: (t.anosDesempregado || 0) + 1 };
  const novo={ ...c, idade: idadeAtualTecnico(c) + 1, ano: c.ano + 1, tecnico: {
    ...proximo, propostasCoerentesVersao:4, propostas: gerarPropostasTecnico(proximo, rng)
  }};
  const anual={ano:t.ano,tipoEquipe:'selecao',clube:null};return atualizarMercadoHistoria(registrarUniversoAno(novo,anual),anual);
}
export function iniciarCarreiraTecnico(c) {
  if (!c?.aposentado) throw new Error('O jogador precisa se aposentar primeiro.');
  return montarCarreiraTecnico(c);
}
export function iniciarCarreiraTecnicoDireta(c, estilo) {
  const carreira = montarCarreiraTecnico(c, {direta: true});
  return definirEstiloTecnico(carreira, estilo);
}
function montarCarreiraTecnico(c, {direta = false} = {}) {
  if (c.tecnico) return c;
  const legado = c.legado?.pontos || 0;
  const reputacao = limitar(Math.round(25 + (Number.isFinite(legado) ? legado : 0) / 22), 25, 85);
  const vinculosJogador = direta ? [] : vinculosComoJogador(c);
  const opcoesInicio = opcoesInicioTecnico(c);
  const clubeInicial = opcoesInicio[0]?.clube || CLUBES_CONVITES_TECNICO.slice().sort((a,b)=>a.elenco-b.elenco)[0].nome;
  const dadosClubeInicial = CLUBES_CONVITES_TECNICO.find(x => x.nome === clubeInicial);
  const afinidadeInicial = opcoesInicio[0]?.afinidade || 0;
  const memoriaJogador = direta ? {} : memoriaJogadorTecnico(c);
  return { ...c, tecnico: {
    modalidade:'historia',origem:direta?'treinador-independente':'historia-jogador',
    ...(Object.keys(c.ligas||{}).length?{ligasMundo:{...c.ligas}}:{}),
    sementeDiretoria:String(c.codigo||`${c.nome||'treinador'}|${c.ano}|${c.idade}`),
    simulacaoLiga:c.simulacaoLiga==='principais'?'principais':'jogo-a-jogo', idadeInicio: c.idade, idade:c.idade, anoInicio:c.ano, ano: c.ano, vagasInicio:c.vagasInternacionaisClubes||null,vagasInicioAno:c.vagasInternacionaisAno||null, clube: clubeInicial, vinculosJogador, opcoesInicio, clubeInicialEscolhido: false, memoriaJogador,
    ...(direta ? {} : {herancaJogador:{rotulos:legadoNarrativo(c),reputacaoInicial:reputacao,explicacao:'Seu legado de jogador orienta a reputação inicial. Afinidade pode abrir portas, mas o nível esportivo continua limitando os convites.'}}),
    reputacao, pais: dadosClubeInicial?.pais || 'Brasil', salario: dadosClubeInicial?.salario || 12, versaoSalario: VERSAO_SALARIO_TECNICO, desempregado: false, anosDesempregado: 0, estilo: 'equilibrado', temporadas: [], vitorias: 0, empates: 0,
    derrotas: 0, titulos: 0, elenco: dadosClubeInicial?.elenco || 50, moral: memoriaJogador.auxiliar ? 53 : 50, diretoria: limitar(60 + Math.round(afinidadeInicial * 0.15), 0, 100), torcida: limitar(55 + Math.round(afinidadeInicial * 0.35), 0, 100), decisoes: [], demitido: false, propostas: [], historicoCartas: [], cartas: sortearCartasTecnico({ reputacao, temporadas: [], diretoria: 60, moral: 50 }), fase: 'pretemporada'
  }};
}
export function definirEstiloTecnico(c, estilo) {
  if (!ESTILOS_TECNICO.some(x => x.id === estilo)) throw new Error('Estilo inválido.');
  if (!c?.tecnico) throw new Error('Carreira técnica não iniciada.');
  validarMudancaTatica(c.tecnico);
  return { ...c, tecnico: { ...c.tecnico, estilo } };
}
function validarMudancaTatica(t){
 if(!t||t.fase!=='pretemporada'||t.demitido||t.desempregado||t.andamento?.jogos||t.andamento?.rodadas||carreiraTecnicoEncerrada(t))throw new Error('Altere a tática antes do início da temporada, enquanto estiver empregado.');
}
export function definirFormacaoTecnico(c,formacao){
 if(!FORMACOES_TECNICO.some(f=>f.id===formacao))throw new Error('Formação inválida.');
 validarMudancaTatica(c?.tecnico);
 return {...c,tecnico:{...c.tecnico,formacao}};
}
export function probabilidadesTecnico(t = {}) {
  const forca = limitar(forcaClubeTecnico(t), 10, 99);
  const moral = limitar(t.moral ?? 50, 10, 95);
  const reputacao = limitar(t.reputacao ?? 40, 10, 99);
  const bonusEstilo = t.estilo === 'equilibrado' ? 0.015 : t.estilo === 'ofensivo' ? 0.025 : -0.015;
  const vitoria = limitar(0.16 + (forca - 35) * 0.0075 + (moral - 50) * 0.0015 +
    (reputacao - 50) * 0.001 + bonusEstilo, 0.16, 0.69);
  const empate = t.estilo === 'defensivo' ? 0.29 : t.estilo === 'ofensivo' ? 0.18 : 0.24;
  return { vitoria, empate: Math.min(empate, 0.94 - vitoria), derrota: Math.max(0.06, 1 - vitoria - empate) };
}
export function forcaClubeTecnico(t = {}) {
  if(t.motorTecnicoVersao===2&&t.tipoEquipe==='selecao'&&t.selecoesV2?.selecoes?.[t.selecao])return t.selecoesV2.selecoes[t.selecao].forca;
  const base=t.elenco ?? CLUBES_CONVITES_TECNICO.find(x=>x.nome===t.clube)?.elenco ?? 50;
  const perfil=t.tipoEquipe==='selecao'?{}:t.universo?.clubes?.[t.clube]||{};
  // A gestão já reflete as compras/vendas em t.elenco; apenas a diferença entre
  // a escalação real e a referência da gestão entra aqui, evitando bônus duplicado.
  const g=t.tipoEquipe==='selecao'?null:t.gestao?.clube===t.clube?t.gestao:null;
  const ajuste=g?avaliarForcaEquipe({base:g.forcaReferencia??g.forcaMercado??base,elenco:g.elenco,completo:true}).forca-(g.forcaReferencia??g.forcaMercado??base)-(g.ajusteNumerico||0):0;
  return limitar(base+ajuste+(perfil.fase||0)+bonusForcaLoja(t)+(t.ajusteTurno?.forca||0),10,99);
}
function participantesDaLigaLegadaTecnico(t, liga) {
  const calendario = ['brasileirao', 'serieB'].includes(liga)
    ? calendarioLigaTecnico({ ...t, liga }) : null;
  const nomesCalendario = calendario
    ? [...new Set(calendario.flatMap(rodada => rodada.flatMap(jogo => [jogo.casa, jogo.fora])))]
    : [];
  return reconciliarClubeLegadoTecnico({
    clubes: CLUBES_CONVITES_TECNICO.map(x=>({...x,elenco:t.forcasMundo?.[x.nome]??x.elenco})),
    ligasMundo: t.ligasMundo || {},
    ligaTreinador: liga,
    clubeTreinador: t.clube,
    elencoTreinador: forcaClubeTecnico(t),
    nomesCalendario,
  });
}
function classificacoesMundoDaTemporada(t, liga, classificacao, rng, jogosTreinador = [], soLigaDoTreinador = false) {
  const { clubes, ligasMundo } = participantesDaLigaLegadaTecnico(t, liga);
  return simularClassificacoesMundoTecnico({
    clubes: soLigaDoTreinador ? clubes.filter(x => (ligasMundo[x.nome] || x.liga) === liga) : clubes,
    ligasMundo,
    ligaTreinador: liga,
    clubeTreinador: t.clube,
    forcaTreinador: forcaClubeTecnico(t),
    classificacaoTreinador: classificacao,
    jogosTreinador,
    ano: t.ano,
    rng,
  });
}
const DIVISOES_TECNICO = [
  { baixo: 'serieB', cima: 'brasileirao', vagas: 4 },
  { baixo: 'inglaterra2', cima: 'inglaterra', vagas: 3 },
  { baixo: 'espanha2', cima: 'espanha', vagas: 3 },
  { baixo: 'italia2', cima: 'italia', vagas: 3 },
  { baixo: 'alemanha2', cima: 'alemanha', vagas: 2 },
  { baixo: 'franca2', cima: 'franca', vagas: 2 },
  { baixo: 'portugal2', cima: 'portugal', vagas: 2 },
];
function atualizarLigasMundoDaTemporada(t, liga, classificacoesMundo, rng) {
  const { clubes, ligasMundo } = participantesDaLigaLegadaTecnico(t, liga);
  return atualizarLigasMundoTecnico({
    clubes,
    classificacoesMundo,
    ligasMundo,
    clubeTreinador: t.clube,
    ligaTreinador: liga,
    divisoes: DIVISOES_TECNICO,
    ano: t.ano,
    rng,
  });
}
function movimentoDivisaoTecnico(liga, posicao, total) {
  const piramide = DIVISOES_TECNICO.find(x => x.baixo === liga || x.cima === liga);
  if (!piramide || total < 10) return null;
  if (liga === piramide.cima && posicao > total - piramide.vagas) return { tipo: 'rebaixado', de: liga, para: piramide.baixo };
  if (liga === piramide.baixo && posicao <= piramide.vagas) return { tipo: 'acesso', de: liga, para: piramide.cima };
  return null;
}
export function calendarioLigaTecnico(t = {}) {
  const clube = [...CLUBES_CONVITES_TECNICO,...SELECOES_TECNICO].find(x => x.nome === t.clube);
  const liga = t.liga || clube?.liga;
  // Carreiras antigas podem apontar para um clube removido sem guardar a liga.
  // Nesse caso, mantenha o calendário de compatibilidade em vez de tratar o
  // banco inteiro como uma divisão nacional.
  if (!liga) return null;
  const clubesBase = CLUBES_CONVITES_TECNICO.filter(x => !liga || (t.ligasMundo?.[x.nome] || x.liga) === liga)
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  // Congela a composição da liga durante a temporada; saves antigos continuam
  // usando a lista original caso ainda não tenham um elenco de participantes.
  const nomesPersistidos = !t.ligasMundo && t.participantesLiga && t.participantesLiga.liga === liga ? t.participantesLiga.nomes : null;
  const participantes = Array.isArray(nomesPersistidos) && nomesPersistidos.length >= 2
    ? nomesPersistidos.map(nome => CLUBES_CONVITES_TECNICO.find(x => x.nome === nome) ||
        { nome, elenco: nome === t.clube ? forcaClubeTecnico(t) : 50 })
    : clubesBase.slice();
  if (!participantes.some(x => x.nome === t.clube)) {
    // Carreiras legadas podem já ter uma vaga livre: não remover mais um clube.
    // Nos brasileiros, completar 19 + o treinador até os 20 oficiais.
    const brasil = liga === 'brasileirao' || liga === 'serieB';
    if (participantes.length >= 2 && (!brasil || participantes.length >= 20)) {
      const maisFraco = participantes.reduce((menor, atual, indice, lista) => atual.elenco < lista[menor].elenco ? indice : menor, 0);
      participantes.splice(maisFraco, 1);
    }
    participantes.unshift({ nome: t.clube || 'Meu clube', elenco: forcaClubeTecnico(t) });
  }
  // Saves anteriores ao cadastro da Série C podem manter um clube da C na
  // Série B por mapeamento legado, produzindo 21 participantes. O campeonato
  // brasileiro continua com 20; removemos provisoriamente o excedente menos
  // forte (nunca o usuário), e a reconciliação mundial registra essa troca.
  if ((liga === 'brasileirao' || liga === 'serieB') && participantes.length > 20) {
    const excedentes = participantes.length - 20;
    const remover = [...participantes].filter(x => x.nome !== t.clube)
      .sort((a, b) => a.elenco - b.elenco || a.nome.localeCompare(b.nome, 'pt-BR'))
      .slice(0, excedentes);
    for (const clubeRemover of remover) {
      const indice = participantes.findIndex(x => x.nome === clubeRemover.nome);
      if (indice >= 0) participantes.splice(indice, 1);
    }
  }
  // A Série C não segue o turno/returno das Séries A e B.
  // Em 2026/2027 existe apenas um turno (19/23 rodadas); de 2028 em
  // diante, os 28 clubes são distribuídos em dois grupos de 14 (26 jogos).
  if (liga === 'serieC' && regulamentoSerieC(t.ano ?? 2026).formato === 'dois-grupos' && participantes.length === 28) {
    const porNivel = [...participantes].sort((a, b) =>
      (b.elenco ?? 50) - (a.elenco ?? 50) || a.nome.localeCompare(b.nome, 'pt-BR'));
    const grupoA = [], grupoB = [];
    porNivel.forEach((clubeC, i) => ((i % 4 === 0 || i % 4 === 3) ? grupoA : grupoB).push(clubeC));
    const grupo = grupoA.some(clubeC => clubeC.nome === t.clube) ? grupoA : grupoB;
    participantes.splice(0, participantes.length, ...grupo);
  }
  if (participantes.length < 2) return null;
  if (liga === 'serieC') {
    const turnoEVolta = regulamentoSerieC(t.ano ?? 2026).formato === 'dois-grupos';
    return calendarioSerieCClubes(participantes.map(clubeC => clubeC.nome), turnoEVolta)
      .map(rodada => rodada.map(({ casa, fora }) => ({ casa, fora })));
  }
  // Método de círculo: ligas ímpares recebem uma vaga de folga por rodada.
  const times = [...participantes];
  if (times.length % 2) times.push(null);
  const tamanho = times.length;
  const rodadas = [];
  for (let r = 0; r < tamanho - 1; r++) {
    const jogos = [];
    for (let i = 0; i < tamanho / 2; i++) {
      const a = times[i], b = times[tamanho - 1 - i];
      if (!a || !b) continue;
      const casa = (r + i) % 2 === 0 ? a : b;
      const fora = casa === a ? b : a;
      jogos.push({ casa: casa.nome, fora: fora.nome });
    }
    rodadas.push(jogos);
    times.splice(1, 0, times.pop());
  }
  if (liga === 'serieC' && regulamentoSerieC(t.ano ?? 2026).formato === 'grupo-unico') return rodadas;
  return [...rodadas, ...rodadas.map(jogos => jogos.map(j => ({ casa: j.fora, fora: j.casa })))];
}
export function calendarioAdversariosTecnico(t = {}) {
  const liga = calendarioLigaTecnico(t);
  if (liga) return liga.map((jogos, i) => {
    const nomeMeuClube = t.clube || 'Meu clube';
    const partida = jogos.find(j => j.casa === nomeMeuClube || j.fora === nomeMeuClube);
    if (!partida) return { rodada: i + 1, nome: 'Folga', forca: 0, casa: false, folga: true };
    const nome = partida.casa === nomeMeuClube ? partida.fora : partida.casa;
    return { rodada: i + 1, nome, forca: t.forcasMundo?.[nome] ?? CLUBES_CONVITES_TECNICO.find(x => x.nome === nome)?.elenco ?? 50,
      casa: partida.casa === nomeMeuClube };
  });
  const clube = [...CLUBES_CONVITES_TECNICO,...SELECOES_TECNICO].find(x => x.nome === t.clube);
  const ligaAtual = t.liga || clube?.liga;
  const candidatos = CLUBES_CONVITES_TECNICO.filter(x => x.nome !== t.clube && (!ligaAtual || (t.ligasMundo?.[x.nome] || x.liga) === ligaAtual))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  if (!candidatos.length) return Array.from({ length: 38 }, (_, i) => ({ rodada: i + 1, nome: 'Adversário', forca: 50, casa: i % 2 === 0 }));
  return Array.from({ length: 38 }, (_, i) => {
    const rival = candidatos[i % candidatos.length];
    return { rodada: i + 1, nome: rival.nome, forca: rival.elenco, casa: i < 19 };
  });
}
function perfisConfrontoMotorTecnico(t,adversario,elencoMundoRapido=null,folha=null,folhaAdversaria=null){
 const tatica=perfilTaticoTecnico(t,elencoMundoRapido),forca=forcaClubeTecnico(t);
 const g=t.gestao?.clube===t.clube?t.gestao:null;
 const elenco=elencoMundoRapido?.length?elencoMundoRapido:g?.elenco;
 const setores=setoresDoOnzeHistoria(t,forca,folha)??(elenco?.length?avaliarForcaEquipe({base:forca,elenco,completo:true}):null);
 const preparo=preparoVigenteHistoria(t),preparoRodada=preparoAdversarioHistoria(t,forca,adversario);
 const ajuste=Math.max(-3,Math.min(3,tatica.ajuste+((t.moral??50)-50)*.035+(t.preparacaoTemporada||0)+ajusteVestiarioHistoria(t,folha)));
 const perfilRival=perfilAdversarioIAHistoria(t,adversario),ajusteRival=ajusteAdversarioEmergencialHistoria(folhaAdversaria);
 if(ajusteRival){perfilRival.ataque=(perfilRival.ataque??perfilRival.forca)+ajusteRival;perfilRival.defesa=(perfilRival.defesa??perfilRival.forca)+ajusteRival;}
 return [{forca,...(t.modalidade==='historia'&&t.motorTecnicoVersao===2?{calibracaoHistoria:t.liga}:{}),ataque:forca+(setores?setores.ataque-setores.forca:0)+(preparo?.ataque??0)+(preparoRodada?.ataque??0),defesa:forca+(setores?setores.defesa-setores.forca:0)+(preparo?.defesa??0)+(preparoRodada?.defesa??0),estilo:tatica.estilo,ajuste,forma:t.formaPartidaTecnico??0},perfilRival,adversario?.casa ? .13 : -.13];
}
export function probabilidadesConfrontoTecnico(t, adversario, elencoMundoRapido=null, folha=null,folhaAdversaria=null) {
  const n=totalElegiveisAdversarioHistoria(folhaAdversaria),meu=totalElegiveisAdversarioHistoria(folha);
  if(t.modalidade==='historia'&&t.motorTecnicoVersao===2){const woMeu=meu!==null&&meu<7,woRival=n!==null&&n<7;if(woMeu||woRival)return {vitoria:Number(!woMeu&&woRival),empate:Number(woMeu&&woRival),derrota:Number(woMeu&&!woRival)};}
  if(t.motorTecnicoVersao===2)return probabilidadesMotorTecnico(...perfisConfrontoMotorTecnico(t,adversario,elencoMundoRapido,folha,folhaAdversaria));
  const tatica=perfilTaticoTecnico(t,elencoMundoRapido);
  const bruta = forcaClubeTecnico(t) + tatica.ajuste - (adversario?.forca ?? 50);
  // Favoritismo enorme rende menos: o pequeno se fecha e o gigante não vence sempre.
  const diferenca = bruta > 12 ? 12 + (bruta - 12) * 0.6 : bruta;
  const mando = adversario?.casa ? 0.035 : -0.035;
  const risco=riscoEstiloTecnico(tatica.estilo,diferenca);
  const bonusMoral=limitar(((t.moral??50)-50)*.001,-.025,.025);
  const vitoria = limitar(0.40 + diferenca * 0.0065 + mando + risco + bonusMoral, 0.16, 0.70);
  const empateBase=limitar(0.27-Math.abs(diferenca)*.002,0.16,0.27);
  const empate=Math.min(1-vitoria-.06,Math.max(.1,empateBase+(tatica.estilo==='defensivo'?.05:tatica.estilo==='ofensivo'?-.05:0)));
  return { vitoria, empate, derrota: 1 - vitoria - empate };
}

export function placarTecnico(resultado, rng = sorteio, estilo = 'equilibrado') {
  if (resultado === 'E') { const gols = Math.floor(rng() * (estilo === 'defensivo' ? 2 : estilo === 'ofensivo' ? 4 : 3)); return { pro: gols, contra: gols }; }
  const vencedor = 1 + Math.floor(rng() * (estilo === 'defensivo' ? 2 : estilo === 'ofensivo' ? 4 : 3));
  const perdedor = Math.floor(rng() * vencedor);
  return resultado === 'V' ? { pro: vencedor, contra: perdedor } : { pro: perdedor, contra: vencedor };
}
export function registrarGolsTecnico(linha, pro, contra) {
  linha.golsPro = (linha.golsPro || 0) + pro;
  linha.golsContra = (linha.golsContra || 0) + contra;
  linha.saldoGols = linha.golsPro - linha.golsContra;
}
// Mesma escalação emergencial das ligas externas; a memória local é restrita
// à partida nesta entrega, sem alterar ou ressortear rodadas já registradas.
export function prepararRivaisLocaisHistoria(c,t=c?.tecnico){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!c.mundo?.elencosCompletos)return null;
 const {clubes,ligasMundo}=participantesDaLigaLegadaTecnico(t,t.liga);
 const nomes=new Set(clubes.filter(x=>(ligasMundo[x.nome]||x.liga)===t.liga).map(x=>x.nome));
 const elencos=elencosParaLigasRapidas(c.mundo.jogadores.filter(p=>nomes.has(p.clubeNome)),{atributosHistoria:true});
 const ids=new Set(c.mundo.jogadores.map(p=>String(p.id)));
 const baseTemporaria=elencosParaLigasRapidas(Object.entries(c.mundo.academiasV2||{}).filter(([nome])=>nomes.has(nome)).flatMap(([nome,a])=>(a.candidatos||[]).filter(p=>p.clubeNome===nome&&p.idade>=16&&p.idade<=20&&!p.emprestimo&&!ids.has(String(p.id)))),{atributosHistoria:true});
 for(const nome of nomes)if(c.mundo.academiasV2?.[nome])elencos[nome]??=[];
 const tecnicos=t.universo?.tecnicos||c.universo?.tecnicos||{};
 return (a,b,fa,fb,rodada,rng)=>{
  const motor=prepararPartidasLigasRapidas(elencos,JSON.stringify(['historia-rivais-locais',c.codigo||c.nome,t.ano,t.liga,rodada]),{},tecnicos,null,{emergenciaHistoria:true,baseTemporaria});
  return motor.jogar({nome:a,liga:t.liga,elenco:fa},{nome:b,liga:t.liga,elenco:fb},rodada,rodada,(x,y)=>{
   const r=placarMotorTecnico({forca:fa,ataque:x.ataque,defesa:x.defesa},{forca:fb,ataque:y.ataque,defesa:y.defesa},.13,rng);
   return {golsCasa:r.pro,golsFora:r.contra};
  });
 };
}
export function simularRodadaRivaisTecnico(t, classificacaoAnterior, adversario, resultado, rng = sorteio, rodada = 1, placarTreinador = null, registrarJogo = null, disputarRivais = null) {
  const linhas = classificacaoAnterior.map(x => ({ ...x }));
  const calendario = calendarioLigaTecnico(t);
  const partidas = calendario?.[rodada - 1];
  if (partidas) {
    for (const partida of partidas) {
      const casa = linhas.find(x => x.nome === partida.casa);
      const fora = linhas.find(x => x.nome === partida.fora);
      if (!casa || !fora) continue;
      const envolveTreinador = casa.meuClube || fora.meuClube;
      const forcaCasa = t.forcasMundo?.[casa.nome] ?? CLUBES_CONVITES_TECNICO.find(x => x.nome === casa.nome)?.elenco ?? t.elenco ?? 50;
      const forcaFora = t.forcasMundo?.[fora.nome] ?? CLUBES_CONVITES_TECNICO.find(x => x.nome === fora.nome)?.elenco ?? t.elenco ?? 50;
      const chanceCasa = limitar(0.42 + (forcaCasa - forcaFora) * 0.007, 0.16, 0.69);
      const rivalSimulado=!envolveTreinador&&disputarRivais?disputarRivais(casa.nome,fora.nome,forcaCasa,forcaFora,rodada,rng):null;
      const novoPlacar=rivalSimulado?{pro:rivalSimulado.golsCasa,contra:rivalSimulado.golsFora,resultado:rivalSimulado.golsCasa>rivalSimulado.golsFora?'V':rivalSimulado.golsCasa<rivalSimulado.golsFora?'D':'E'}:!envolveTreinador&&t.motorTecnicoVersao===2?placarMotorTecnico({forca:forcaCasa},{forca:forcaFora},.13,rng):null;
      const r = envolveTreinador||novoPlacar ? null : rng();
      const desfecho = envolveTreinador
        ? (casa.meuClube ? resultado : resultado === 'V' ? 'D' : resultado === 'D' ? 'V' : 'E')
        : novoPlacar?.resultado??(r < chanceCasa ? 'V' : r < chanceCasa + 0.25 ? 'E' : 'D');
      if (envolveTreinador) {
        const rival = casa.meuClube ? fora : casa;
        const placar = placarTreinador || placarTecnico(resultado, rng);
        registrarGolsTecnico(rival, placar.contra, placar.pro);
        registrarJogo?.({rodada,casa:casa.nome,fora:fora.nome,
          golsCasa:casa.meuClube?placar.pro:placar.contra,
          golsFora:casa.meuClube?placar.contra:placar.pro});
        rival.jogos++;
        if (resultado === 'E') { rival.empates++; rival.pontos++; }
        else if (resultado === 'V') rival.derrotas++;
        else { rival.vitorias++; rival.pontos += 3; }
      } else {
        const placar = novoPlacar||placarTecnico(desfecho, rng);
        registrarGolsTecnico(casa, placar.pro, placar.contra);
        registrarGolsTecnico(fora, placar.contra, placar.pro);
        registrarJogo?.({rodada,casa:casa.nome,fora:fora.nome,
          golsCasa:placar.pro,golsFora:placar.contra,...(rivalSimulado?.sumula?{sumula:rivalSimulado.sumula}:{}),...(rivalSimulado?.lancesAtletas?{lancesAtletas:rivalSimulado.lancesAtletas}:{})});
        casa.jogos++; fora.jogos++;
        if (desfecho === 'V') { casa.vitorias++; fora.derrotas++; casa.pontos += 3; }
        else if (desfecho === 'E') { casa.empates++; fora.empates++; casa.pontos++; fora.pontos++; }
        else { fora.vitorias++; casa.derrotas++; fora.pontos += 3; }
      }
    }
    return linhas;
  }
  // Compatibilidade com ligas de tamanho diferente ou carreiras antigas.
  const rivalDireto = linhas.find(x => !x.meuClube && x.nome === adversario);
  if (rivalDireto) {
    const placar = placarTreinador || placarTecnico(resultado, rng);
    registrarGolsTecnico(rivalDireto, placar.contra, placar.pro);
    rivalDireto.jogos++;
    if (resultado === 'V') rivalDireto.derrotas++;
    else if (resultado === 'E') { rivalDireto.empates++; rivalDireto.pontos++; }
    else { rivalDireto.vitorias++; rivalDireto.pontos += 3; }
  }
  // Alterna a folga nas ligas de quantidade ímpar, evitando favorecer sempre o mesmo clube.
  const rivais = linhas.filter(x => !x.meuClube && x.nome !== adversario);
  if (rivais.length % 2 === 1) rivais.splice((rodada - 1) % rivais.length, 1);
  for (let i = 0; i + 1 < rivais.length; i += 2) {
    const a = rivais[i], b = rivais[i + 1];
    const forcaA = t.forcasMundo?.[a.nome] ?? CLUBES_CONVITES_TECNICO.find(x => x.nome === a.nome)?.elenco ?? 50;
    const forcaB = t.forcasMundo?.[b.nome] ?? CLUBES_CONVITES_TECNICO.find(x => x.nome === b.nome)?.elenco ?? 50;
    const chanceA = limitar(0.38 + (forcaA - forcaB) * 0.007, 0.16, 0.68);
    const rivalSimulado=disputarRivais?.(a.nome,b.nome,forcaA,forcaB,rodada,rng);
    const novoPlacar=rivalSimulado?{pro:rivalSimulado.golsCasa,contra:rivalSimulado.golsFora,resultado:rivalSimulado.golsCasa>rivalSimulado.golsFora?'V':rivalSimulado.golsCasa<rivalSimulado.golsFora?'D':'E'}:t.motorTecnicoVersao===2?placarMotorTecnico({forca:forcaA},{forca:forcaB},.13,rng):null;
    const r=novoPlacar?null:rng();
    const desfecho=novoPlacar?.resultado??(r<chanceA?'V':r<chanceA+.25?'E':'D');
    const placar=novoPlacar||placarTecnico(desfecho,rng);
    registrarGolsTecnico(a, placar.pro, placar.contra);
    registrarGolsTecnico(b, placar.contra, placar.pro);
    registrarJogo?.({rodada,casa:a.nome,fora:b.nome,golsCasa:placar.pro,golsFora:placar.contra,...(rivalSimulado?.sumula?{sumula:rivalSimulado.sumula}:{}),...(rivalSimulado?.lancesAtletas?{lancesAtletas:rivalSimulado.lancesAtletas}:{})});
    if (desfecho==='V') { a.vitorias++; b.derrotas++; a.pontos += 3; }
    else if (desfecho==='E') { a.empates++; b.empates++; a.pontos++; b.pontos++; }
    else { b.vitorias++; a.derrotas++; b.pontos += 3; }
    a.jogos++; b.jogos++;
  }
  return linhas;
}
export function tabelaClassificacaoTecnico(t, andamento, rng = sorteio) {
  const jogos = andamento?.jogos || 0;
  const clube = [...CLUBES_CONVITES_TECNICO,...SELECOES_TECNICO].find(x => x.nome === t.clube);
  const liga = t.liga || clube?.liga;
  // A classificação precisa conter exatamente os clubes do calendário.
  // Após acesso/rebaixamento, o clube do treinador pode substituir outro participante.
  const partidas = calendarioLigaTecnico(t);
  const nomesParticipantes = partidas
    ? [...new Set(partidas.flatMap(rodada => rodada.flatMap(jogo => [jogo.casa, jogo.fora])))]
    : null;
  const rivais = (nomesParticipantes
    ? nomesParticipantes.filter(nome => nome !== t.clube).map(nome =>
      CLUBES_CONVITES_TECNICO.find(x => x.nome === nome) || { nome, elenco: 50 })
    : CLUBES_CONVITES_TECNICO.filter(x => x.nome !== t.clube && (!liga || (t.ligasMundo?.[x.nome] || x.liga) === liga)))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
    .slice(0, nomesParticipantes ? undefined : 19);
  const pontos = andamento?.pontos || 0;
  const linhas = [{ nome: t.clube || 'Meu clube', jogos, pontos, vitorias: andamento?.vitorias || 0,
    empates: andamento?.empates || 0, derrotas: andamento?.derrotas || 0, golsPro: andamento?.golsPro || 0, golsContra: andamento?.golsContra || 0, saldoGols: (andamento?.golsPro || 0) - (andamento?.golsContra || 0), meuClube: true }];
  for (const rival of rivais) {
    const forca = rival.elenco;
    // Rivais fortes precisam disputar o título com pontuações competitivas.
    const expectativa = limitar(0.29 + (forca - 45) * 0.007, 0.21, 0.61);
    const empates = Math.min(jogos, Math.round(jogos * 0.24));
    const variacao = jogos >= 30 && t.simulacaoExpressa ? Math.round((rng() + rng() + rng() - 1.5) * 10) : 0;
    const vitorias = Math.max(0, Math.min(jogos - empates, Math.round(jogos * expectativa) + variacao));
    const derrotas = jogos - vitorias - empates;
    linhas.push({ nome: rival.nome, jogos, pontos: vitorias * 3 + empates, vitorias, empates, derrotas, golsPro: 0, golsContra: 0, saldoGols: 0, meuClube: false });
  }
  return ordenarClassificacaoTecnico(linhas);
}
export function zonaClassificacaoTecnico(posicao, total = 20) {
  if (posicao === 1) return 'campeao';
  if (posicao <= 4) return 'continental';
  if (posicao > total - 4) return 'rebaixamento';
  return 'meio';
}
export function ordenarClassificacaoTecnico(linhas, jogos = [], liga = null) {
  const ordenadas = liga === 'serieB' || liga === 'brasileirao'
    ? ordenarTabelaBrasileira(linhas, jogos)
    : [...linhas].sort((a, b) => b.pontos - a.pontos || b.vitorias - a.vitorias ||
        b.saldoGols - a.saldoGols || (b.golsPro ?? 0) - (a.golsPro ?? 0) || a.nome.localeCompare(b.nome, 'pt-BR'));
  return ordenadas.map((x, i, todos) => ({ ...x, posicao: i + 1, zona: zonaClassificacaoTecnico(i + 1, todos.length) }));
}
export const ETAPAS_TEMPORADA_TECNICO = [10, 19, 29, 38];
function etapasCalendarioTecnico(t, calendario) {
  const total = calendario?.length || 38;
  if (total === 38) return ETAPAS_TEMPORADA_TECNICO;
  const etapas = [...new Set(ETAPAS_TEMPORADA_TECNICO.map(x => Math.max(1, Math.ceil(total * x / 38))))];
  if (etapas.at(-1) !== total) etapas.push(total);
  return etapas;
}
export const OPCOES_REUNIAO_TECNICO = [
  { id: 'responsabilidade', nome: 'Assumir responsabilidade', descricao: 'Confiança +12 · moral -4; compromete-se a reagir.' },
  { id: 'reforcos', nome: 'Exigir reforços', descricao: 'Elenco +5 · confiança -6 · torcida +3.' },
  { id: 'defesa', nome: 'Defender o trabalho', descricao: 'Moral +6 · risco de perder confiança da diretoria.' }
];
export function reuniaoEmergenciaTecnico(c, escolha, rng = sorteio) {
  const t = c?.tecnico;
  if (!t || t.fase !== 'pretemporada' || !t.reuniaoPendente || !t.andamento) throw new Error('Nenhuma reunião de emergência disponível.');
  if (!OPCOES_REUNIAO_TECNICO.some(x => x.id === escolha)) throw new Error('Resposta inválida.');
  let diretoria = t.diretoria, torcida = t.torcida, moral = t.moral, elenco = t.elenco;
  if (escolha === 'responsabilidade') { diretoria += 12; moral -= 4; }
  if (escolha === 'reforcos') { diretoria -= 6; if(t.motorTecnicoVersao!==2)elenco += 5; torcida += 3; }
  if (escolha === 'defesa') { moral += 6; diretoria += rng() < 0.4 ? 5 : -9; }
  const nova = { ...t, diretoria: limitar(diretoria, 0, 100), torcida: limitar(torcida, 0, 100),
    moral: limitar(moral, 10, 95), elenco: t.motorTecnicoVersao===2?t.elenco:limitar(elenco, 10, 95),
    reuniaoPendente: false, reunioes: [...(t.reunioes || []), { ano: t.ano, rodada: t.andamento.rodadas ?? t.andamento.jogos, escolha }] };
  return { ...c, tecnico: nova };
}
export function simularEtapaTecnico(c, rng = sorteio) {
  const t = c?.tecnico;
  // Projeção local; jamais adicionada a c.tecnico, andamento ou save.
  const elencoRapido=t?.modoTreinadorRapido?elencoTaticoRapidoDoMundo(c.mundo,t.clube):null;
  if (!t || t.fase !== 'pretemporada') throw new Error('Etapa indisponível.');
  if(carreiraTecnicoEncerrada(t,idadeAtualTecnico(c)))throw new Error('Carreira de treinador encerrada.');
  if ((t.decisoes?.length || 0) < QUANTIDADE_DECISOES_TECNICO) throw new Error('Conclua as decisões antes de jogar.');
  if (t.reuniaoPendente) throw new Error('Responda à reunião com a diretoria antes de avançar.');
  const folhaJogo=escalacaoHistoricaTecnico(c,t);
  const anterior = t.andamento || { jogos: 0, rodadas: 0, vitorias: 0, empates: 0, derrotas: 0, pontos: 0, avaliacoes: [] };
  const calendario = anterior.calendario || calendarioAdversariosTecnico(t);
  const totalRodadas = calendario?.length || 38;
  const rodadasAnteriores = anterior.rodadas ?? anterior.jogos;
  const limite = etapasCalendarioTecnico(t, calendario).find(n => n > rodadasAnteriores);
  if (!limite) throw new Error('Temporada já concluída.');
  // Copia cada partida para não alterar saves anteriores por referência.
  const confrontos = (anterior.confrontos || []).map(jogo => ({ ...jogo }));
  const partidasLiga = [...(anterior.partidasLiga || [])];
  let v = anterior.vitorias, e = anterior.empates, d = anterior.derrotas;
  for (let i = rodadasAnteriores; i < limite; i++) {
    const adversario = calendario?.[i] || { rodada: i + 1, nome: 'Adversário', forca: 50, casa: i % 2 === 0 };
    if (adversario.folga) {
      confrontos.push({ ...adversario });
      continue;
    }
    const folhaRodada=t.modalidade==='historia'&&t.motorTecnicoVersao===2?escalacaoHistoricaTecnico(c,t,{registros:confrontos}):folhaJogo;
    const folhaAdversaria=folhaEmergencialAdversarioHistoria(c,adversario.nome);
    const odds=probabilidadesConfrontoTecnico(t,adversario,elencoRapido,folhaRodada,folhaAdversaria);
    const novoPlacar=t.motorTecnicoVersao===2?(t.modalidade==='historia'?placarDinamicoHistoria:placarMotorTecnico)(...perfisConfrontoMotorTecnico(t,adversario,elencoRapido,folhaRodada,folhaAdversaria),rng,{...(t.modalidade==='historia'&&t.tipoEquipe!=='selecao'?{bolasParadasF46:preferenciasBolasParadasHistoria(t)}:{}),escalacao:folhaRodada,escalacaoAdversariaHistoria:folhaAdversaria,pro:t.clube,contra:adversario.nome,semente:JSON.stringify(['historia','liga',t.ano,t.liga,i+1,adversario.casa?t.clube:adversario.nome,adversario.casa?adversario.nome:t.clube])}):null;
    const r=novoPlacar?null:rng();
    const resultado=novoPlacar?.resultado??(r<odds.vitoria?'V':r<odds.vitoria+odds.empate?'E':'D');
    if (resultado === 'V') v++; else if (resultado === 'E') e++; else d++;
    const placar=novoPlacar||placarTecnico(resultado,rng,t.estilo);
    const registroPartida=registrarLigaHistoria(t,adversario,i+1,placar,folhaRodada);
    confrontos.push({ ...adversario, ...(registroPartida?{registroPartida}:{}), estilo: perfilTaticoTecnico(t).estilo, formacao: perfilTaticoTecnico(t).formacao, ...(folhaRodada?{escalacao:folhaRodada}:{}), resultado, golsPro: placar.pro, golsContra: placar.contra });
  }
  const pontos = v * 3 + e;
  const jogosDisputados = confrontos.filter(j => !j.folga).length;
  const aproveitamento = jogosDisputados ? pontos / (jogosDisputados * 3) : 0;
  const expectativa = objetivoTecnico(t).posicao;
  const ruim = aproveitamento < (expectativa <= 4 ? 0.44 : expectativa <= 8 ? 0.35 : 0.25);
  const otimo = aproveitamento > (expectativa <= 4 ? 0.72 : 0.62);
  const ajuste = otimo ? 6 : ruim ? -9 : 1;
  const diretoria = limitar((t.diretoria ?? 60) + ajuste, 0, 100);
  const torcida = limitar((t.torcida ?? 55) + (otimo ? 7 : ruim ? -8 : 1), 0, 100);
  const pressao = riscoDemissaoTecnico({ ...t, diretoria, torcida }).pressao;
  const demitido = (diretoria < 18 || pressao >= 85) && limite < totalRodadas;
  const reuniaoPendente = !demitido && limite < totalRodadas && (pressao >= 55 || diretoria <= 45);
  const avaliacao = { rodada: limite, pontos, aproveitamento: Math.round(aproveitamento * 100),
    situacao: demitido ? 'Demitido durante a temporada' : ruim ? 'Diretoria insatisfeita' : otimo ? 'Diretoria satisfeita' : 'Diretoria acompanha os resultados',
    diretoria, torcida, pressao };
  const andamento = { jogos: jogosDisputados, rodadas: limite, calendario, confrontos, partidasLiga, vitorias: v, empates: e, derrotas: d, pontos,
    avaliacoes: [...anterior.avaliacoes, avaliacao] };
  // Saves anteriores à introdução dos placares preservam resultados e recebem gols coerentes.
  for (const jogo of confrontos) {
    if (!Number.isFinite(jogo.golsPro) || !Number.isFinite(jogo.golsContra)) {
      const placar = placarTecnico(jogo.resultado, rng);
      jogo.golsPro = placar.pro;
      jogo.golsContra = placar.contra;
    }
  }
  // Mantém os resultados dos rivais entre etapas; saves antigos iniciam pela tabela estimada.
  const disputarRivais=prepararRivaisLocaisHistoria(c,t);
  const base = anterior.classificacao || tabelaClassificacaoTecnico(t, { jogos: anterior.jogos, pontos: anterior.pontos, vitorias: anterior.vitorias, empates: anterior.empates, derrotas: anterior.derrotas });
  let classificacao = base;
  for (let rodada = rodadasAnteriores; rodada < limite; rodada++) {
    classificacao = simularRodadaRivaisTecnico(t, classificacao, confrontos[rodada]?.nome, confrontos[rodada]?.resultado, rng, rodada + 1, { pro: confrontos[rodada]?.golsPro, contra: confrontos[rodada]?.golsContra }, jogo => partidasLiga.push(jogo),disputarRivais);
  }
  const golsPro = confrontos.reduce((n, j) => n + (j.golsPro || 0), 0);
  const golsContra = confrontos.reduce((n, j) => n + (j.golsContra || 0), 0);
  classificacao = classificacao.map(x => x.meuClube ? { ...x, jogos: jogosDisputados, pontos, vitorias: v, empates: e, derrotas: d, golsPro, golsContra, saldoGols: golsPro - golsContra } : x);
  andamento.classificacao = ordenarClassificacaoTecnico(classificacao);
  if (demitido) {
    const posicao = andamento.classificacao.find(x => x.meuClube)?.posicao || 18;
    const temporada = { ano: t.ano, clube: t.clube, ...(CLUBES_CONVITES_TECNICO.find(x => x.nome === t.clube)?.liga || t.liga ? { liga: CLUBES_CONVITES_TECNICO.find(x => x.nome === t.clube)?.liga || t.liga } : {}), objetivo: objetivoTecnico(t).nome,
      cumpriuObjetivo: false, posicao, pontos, vitorias: v, empates: e, derrotas: d,
      jogos: jogosDisputados, interrompida: true, demitido: true, confrontos, partidasLiga, classificacao: andamento.classificacao, avaliacoes: andamento.avaliacoes };
    const novo = { ...t, idade:idadeAtualTecnico(c)+1, carteiraTecnico:creditarSalarioTecnico(t,t.ano,t.salario??salarioTecnico(t),Math.max(1,Math.ceil(jogosDisputados/totalRodadas*12))), ...liquidarRescisaoF11({...t,carteiraTecnico:creditarSalarioTecnico(t,t.ano,t.salario??salarioTecnico(t),Math.max(1,Math.ceil(jogosDisputados/totalRodadas*12)))},'demissao'), diretoria, torcida, demitido: true, reuniaoPendente: false, andamento: null,
      propostasCoerentesVersao:4, fase: 'resultado', temporadas: [...t.temporadas, temporada], ...fecharMetasTemporadaF11(t,temporada),
      vitorias: t.vitorias + v, empates: t.empates + e, derrotas: t.derrotas + d,
      propostas: gerarPropostasTecnico({ ...t, diretoria, torcida, clube: null,clubeReferencia:t.clube,temporadas:[...t.temporadas,temporada] }, rng),
      promessaContrato: null, ano: t.ano + 1 };
    return { ...c, idade: idadeAtualTecnico(c) + 1, ano: c.ano + 1, tecnico: novo };
  }
  if (limite < totalRodadas) return { ...c, tecnico: { ...t, diretoria, torcida, andamento, reuniaoPendente } };
  // Finalizar usando os resultados já disputados, sem sortear partidas novamente.
  return finalizarTemporadaTecnico(c, { ...andamento, diretoria, torcida }, rng);
}
export const INTERVENCOES_TECNICO=[
 {id:'manter',nome:'Manter o plano',descricao:'Confie no estilo preparado para a temporada.'},
 {id:'atacar',nome:'Buscar a vitória',descricao:'Estilo ofensivo neste jogo: mais gols e mais riscos.'},
 {id:'proteger',nome:'Proteger a equipe',descricao:'Estilo defensivo neste jogo: menos gols e mais empates.'}
];
function planoDaRodadaTecnico(t, estrategia, confrontos) {
 const estilo=estrategia==='atacar'?'ofensivo':estrategia==='proteger'?'defensivo':t.estilo;
 const formaPartidaTecnico=t.motorTecnicoVersao===2
  ?confrontos.filter(j=>!j.folga).slice(-6).reduce((forma,j)=>atualizarFormaTecnico(forma,j.golsPro,j.golsContra),0):0;
 return {...t,estilo,formaPartidaTecnico,estrategiaRodada:estrategia};
}

export function prepararRodadaHistoria(c, proximo) {
 const t=c.tecnico;
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||proximo?.tipo!=='liga'
  ||proximo.adversario?.folga||!Number.isFinite(proximo.adversario?.forca))return null;
 const elenco=t.modoTreinadorRapido?elencoTaticoRapidoDoMundo(c.mundo,t.clube):null;
 const folha=escalacaoHistoricaTecnico(c,t,{data:proximo.data});
 const base={...t,forcasMundo:forcasDoMundo(c)};
 const confrontos=t.temporadaPausada?.confrontos||[];
 return Object.fromEntries(INTERVENCOES_TECNICO.map(({id})=>[
  id,probabilidadesConfrontoTecnico(planoDaRodadaTecnico(base,id,confrontos),proximo.adversario,elenco,folha),
 ]));
}

const chaveLigaManualHistoria=(t,p)=>`${t.ano}|${t.clube}|${p.rodada}`;
export function prepararSessaoLigaHistoria(c,proximo=proximoCompromissoTecnico(c.tecnico)){
 const t=c.tecnico;
 if(t.modalidade!=='historia'||t.motorTecnicoVersao!==2||!temCalendarioTecnico(t)||t.resultadoLigaPendente||
  proximo?.tipo!=='liga'||proximo.adversario?.folga||!Number.isFinite(proximo.data)||!Number.isFinite(proximo.adversario?.forca))return null;
 const confrontos=t.temporadaPausada.confrontos||[],base={...t,forcasMundo:forcasDoMundo(c)};
 const plano=planoDaRodadaTecnico(base,undefined,confrontos);
 const folha=escalacaoHistoricaTecnico(c,plano,{registros:confrontos,data:proximo.data});
 // Primeira entrega interativa exige um onze completo, inclusive goleiro.
 if(folha?.titulares?.length!==11||(!folha.cadastroConfirmadoHistoria&&folha.titulares.some(x=>!x.jogador)))return null;
 const elenco=t.modoTreinadorRapido?elencoTaticoRapidoDoMundo(c.mundo,t.clube):null;
 const folhaAdversaria=folhaEmergencialAdversarioHistoria(c,proximo.adversario.nome);
 const perfis=perfisConfrontoMotorTecnico(plano,proximo.adversario,elenco,folha,folhaAdversaria);
 const chave=chaveLigaManualHistoria(t,proximo);
 const sessao=iniciarSessaoPartidaHistoria(taxasPartidaTecnico(...perfis),{escalacao:folha,escalacaoAdversariaHistoria:folhaAdversaria,pro:t.clube,contra:proximo.adversario.nome,calibracaoHistoria:t.liga,semente:JSON.stringify(['historia-manual-liga',c.codigo||c.nome||'carreira',t.ano,t.liga,proximo.rodada,t.clube,proximo.adversario.nome])});
 return {chave,ano:t.ano,clube:t.clube,rodada:proximo.rodada,data:proximo.data,estrategia:'manter',probabilidades:probabilidadesConfrontoTecnico(plano,proximo.adversario,elenco,folha,folhaAdversaria),sessao:aplicarMandatoTrocasSessaoHistoria(t,{...sessao,estado:{...sessao.estado,bolasParadasF46:preferenciasBolasParadasHistoria(t)}})};
}
export function prepararSessaoCopaTecnicoHistoria(c,prox=proximoCompromissoTecnico(c.tecnico)){
 const t=c.tecnico;
 if(t.modalidade!=='historia'||t.motorTecnicoVersao!==2||!temCalendarioTecnico(t)||t.resultadoLigaPendente||prox?.tipo!=='copa'||!prox.decisao||prox.decisao.penaltis||!Number.isFinite(prox.data))return null;
 const {campanha,folha,folhaAdversaria}=prepararPartidaCopaHistoria(c,prox.campanha),sessao=iniciarSessaoCopaHistoria(campanha,folha,folhaAdversaria);
 return sessao?{tipo:'copa',chave:prox.chave,ano:t.ano,clube:t.clube,data:prox.data,estrategia:'controlar',perfilTecnicoUsuario:campanha.perfilTecnicoUsuario,sessao:aplicarMandatoTrocasSessaoHistoria(t,{...sessao,estado:{...sessao.estado,bolasParadasF46:preferenciasBolasParadasHistoria(t)}})}:null;
}
export function definirAcompanhamentoTecnico(c,ativo){
 validarMudancaTatica(c?.tecnico);
 return {...c,tecnico:{...c.tecnico,acompanharJogo:!!ativo}};
}
export function responderIntervencaoTecnico(c,chave,escolha,rng=sorteio){
 const t=c?.tecnico,p=t?.intervencaoPendente;
 // Cliques repetidos ou callbacks de uma tela antiga não simulam outra temporada.
 if(t?.fase!=='intervencao'||!p||p.chave!==chave)return c;
 if(!INTERVENCOES_TECNICO.some(x=>x.id===escolha))throw new Error('Intervenção inválida.');
 if(!t.temporadaPausada||t.temporadaPausada.ano!==t.ano||t.temporadaPausada.clube!==t.clube)throw new Error('Temporada pendente incompatível.');
 return simularTemporadaTecnico({...c,tecnico:{...t,fase:'pretemporada',temporadaPausada:{...t.temporadaPausada,escolha}}},rng);
}
export function simularTemporadaTecnico(c, rng = sorteio, opcoes = {}) {
  if (!c?.tecnico) throw new Error('Carreira técnica não iniciada.');
  if (c.tecnico.fase !== 'pretemporada' && c.tecnico.fase !== 'calendario') throw new Error('Conclua a temporada anterior antes de simular.');
  if(c.tecnico.aposentado||(idadeAtualTecnico(c))>=IDADE_MAXIMA_TECNICO)throw new Error('Carreira de treinador encerrada aos 85 anos ou por aposentadoria.');
  const pausa=c.tecnico.temporadaPausada;
  if(pausa&&!pausa.escolha&&pausa.tipo!=='calendario')throw new Error('Escolha uma intervenção para continuar.');
  // Calendário contínuo (Modo Rápido): liga e copas dividem as mesmas datas e a temporada
  // avança jogo a jogo. O estado da liga fica em temporadaPausada {tipo:'calendario'}.
  const modoCalendario = pausa?.tipo === 'calendario' || (!!opcoes.calendario && c.tecnico.tipoEquipe !== 'selecao');
  const t = {...c.tecnico,fase:'pretemporada',forcasMundo:forcasDoMundo(c),copasEscolhaHabilitadas:c.tecnico.copasEscolhaHabilitadas||!!opcoes.copasInterativas||modoCalendario,temporadaPausada:null,intervencaoPendente:null};
  const elencoRapido=t.modoTreinadorRapido?elencoTaticoRapidoDoMundo(c.mundo,t.clube):null;
  const folhaJogo=escalacaoHistoricaTecnico(c,t);
  if ((t.decisoes?.length || 0) < QUANTIDADE_DECISOES_TECNICO) throw new Error('Tome as decisões da temporada antes de simular.');
  if (t.andamento?.rodadas || t.andamento?.jogos) throw new Error('Temporada em andamento: avance pelas etapas.');
  if (t.tipoEquipe === 'selecao') {
    if(t.motorTecnicoVersao===2){t.sementeSelecoesV2=String(c.codigo||c.nome||'mundo');t.selecoesV2=atualizarSelecoesDinamicasV2({jogadores:c.mundo?.jogadores,catalogo:SELECOES_TECNICO,ano:t.ano,anterior:t.selecoesV2});t.selecoesV2=aplicarConvocacaoConfirmadaF12(c,t.selecoesV2,SELECOES_TECNICO);}
    const resultado = simularAnoSelecaoTecnico(t, calcularOvrTecnico(t), forcaClubeTecnico(t), rng, {...opcoes,copasInterativas:t.copasEscolhaHabilitadas});
    const novo = {...t, ...resultado, idade:idadeAtualTecnico(c)+1, carteiraTecnico:creditarSalarioTecnico(t,t.ano,t.salario??salarioTecnico(t))};
    novo.propostas = gerarPropostasTecnico(novo,rng);
    return registrarHistoriaTecnico({...c, idade:idadeAtualTecnico(c)+1,ano:c.ano+1,tecnico:comMetas(novo)});
  }
  const ligaAtual = t.liga || CLUBES_CONVITES_TECNICO.find(x => x.nome === t.clube)?.liga;
  if(!pausa&&t.modalidade==='historia'&&t.motorTecnicoVersao===2&&ligaAtual){
    Object.assign(t,fixarPactoDiretoriaHistoria({...t,liga:ligaAtual},objetivoTecnico({...t,liga:ligaAtual})));
  }
  const participantesLiga = calendarioLigaTecnico({ ...t, liga: ligaAtual });
  const nomesLiga = participantesLiga ? [...new Set(participantesLiga.flatMap(r => r.flatMap(j => [j.casa, j.fora])))] : null;
  const calendario = pausa?.calendario || calendarioAdversariosTecnico({ ...t, liga: ligaAtual });
  let {vitorias=0,empates=0,derrotas=0,golsPro=0,golsContra=0}=pausa||{};
  let classificacao = pausa?structuredClone(pausa.classificacao):tabelaClassificacaoTecnico({ ...t, liga: ligaAtual }, { jogos: 0 });
  const confrontos = pausa?structuredClone(pausa.confrontos):[];
  const partidasLiga = pausa?.partidasLiga?[...pausa.partidasLiga]:[];
  const chaveJogo=calendario.map((j,i)=>({...j,indice:i})).filter(j=>!j.folga&&j.indice>=Math.floor(calendario.length/2)).sort((a,b)=>b.forca-a.forca||a.indice-b.indice)[0];
  // Paradas da temporada (só na tela do jogo): metade no ritmo normal, dois terços no intenso, nenhuma no expresso.
  const paradas = opcoes.interativo && !t.copasEscolhaHabilitadas ? paradasDoRitmoTecnico(c.ritmo, calendario.length) : [];
  const clubesLiga = CLUBES_CONVITES_TECNICO.filter(x => (t.ligasMundo?.[x.nome] || x.liga) === ligaAtual);
  const rivalInicial = definirRivalTecnico(t, clubesLiga);
  // Clássico contra o técnico rival: o último encontro na liga vira um momento próprio (fora do ritmo expresso).
  const rodadaClassico = opcoes.interativo && !t.copasEscolhaHabilitadas && c.ritmo !== 'expresso' && rivalInicial
    ? calendario.map((j, i) => (!j.folga && j.nome === rivalInicial.clube ? i : -1)).filter(i => i >= 0).at(-1) ?? -1 : -1;
  let classico = pausa?.classico || null;
  const pausaComum = { ...(classico ? { classico } : {}), ...(pausa?.classicoFeito ? { classicoFeito: true } : {}) };
  let copasCalendario = modoCalendario ? (pausa ? t.copasEmJogo || null : iniciarAgendaCalendarioTecnico(t,folhaJogo)) : null;
  const datasCalendario = modoCalendario ? (pausa?.datas || datasRodadasTecnico(copasCalendario, ligaAtual, calendario.length)) : null;
  const disputarRivais=prepararRivaisLocaisHistoria(c,{...t,liga:ligaAtual});
  const mundoCalendario = modoCalendario ? (pausa ? pausa.mundo || null : criarMundoCalendarioTecnico(c, t, ligaAtual)) : null;
  for (let rodada = pausa?.indice ?? 0; rodada < calendario.length; rodada++) {
    if (modoCalendario && rodada >= (opcoes.pararNaRodada ?? 0)) {
      return { ...c, tecnico: { ...t, fase: 'calendario', copasEmJogo: copasCalendario,
        temporadaPausada: { tipo: 'calendario', ano: t.ano, clube: t.clube, indice: rodada, calendario: pausa ? calendario : structuredClone(calendario), datas: datasCalendario,
          confrontos, partidasLiga, classificacao, vitorias, empates, derrotas, golsPro, golsContra, mundo: mundoCalendario, ...(pausa?.torneiosCalendario?{torneiosCalendario:pausa.torneiosCalendario}:{}), ...(classico ? { classico } : {}) } } };
    }
    const adversario = calendario[rodada];
    if (adversario.folga) {
      confrontos.push({ ...adversario });
      classificacao = simularRodadaRivaisTecnico({ ...t, liga: ligaAtual }, classificacao, null, null, rng, rodada + 1, null, jogo=>partidasLiga.push(jogo),disputarRivais);
      continue;
    }
    if (paradas.includes(rodada) && !(pausa?.paradasFeitas || []).includes(rodada)) {
      const jogosAte = confrontos.filter(j => !j.folga).length, pontosAte = vitorias * 3 + empates;
      const tabela = ordenarClassificacaoTecnico(classificacao.map(x => x.meuClube ? { ...x, jogos: jogosAte, pontos: pontosAte, vitorias, empates, derrotas, golsPro, golsContra, saldoGols: golsPro - golsContra } : x));
      const minha = tabela.find(x => x.meuClube);
      const objetivoAtual = objetivoTecnico({ ...t, liga: ligaAtual });
      const crise = (minha?.posicao || tabela.length) > objetivoAtual.posicao + 3 || riscoDemissaoTecnico(t).pressao >= 55;
      const chave = `${t.clube}|${t.ano}|parada|${rodada}`;
      return { ...c, tecnico: { ...t, fase: 'parada',
        paradaPendente: { chave, rodada, total: calendario.length, jogos: jogosAte, pontos: pontosAte, vitorias, empates, derrotas, golsPro, golsContra,
          posicao: minha?.posicao || tabela.length, objetivo: objetivoAtual.nome, objetivoPosicao: objetivoAtual.posicao, crise, tabela: tabela.slice(0, 5), minha },
        temporadaPausada: { tipo: 'parada', ano: t.ano, clube: t.clube, indice: rodada, calendario: structuredClone(calendario), confrontos, partidasLiga, classificacao, vitorias, empates, derrotas, golsPro,
          paradasFeitas: [...(pausa?.paradasFeitas || []), rodada], ...pausaComum, ...(classico ? { classico } : {}) } } };
    }
    if (rodada === rodadaClassico && !pausa?.classicoFeito && !(pausa?.tipo === 'rival' && pausa.indice === rodada)) {
      const jogosAte = confrontos.filter(j => !j.folga).length, pontosAte = vitorias * 3 + empates;
      const tabela = ordenarClassificacaoTecnico(classificacao.map(x => x.meuClube ? { ...x, jogos: jogosAte, pontos: pontosAte, vitorias, empates, derrotas, golsPro, golsContra, saldoGols: golsPro - golsContra } : x));
      const minha = tabela.find(x => x.meuClube), dele = tabela.find(x => x.nome === rivalInicial.clube);
      const chave = `${t.clube}|${t.ano}|classico|${rodada}`;
      return { ...c, tecnico: { ...t, fase: 'parada',
        paradaPendente: { chave, tipo: 'rival', rodada: rodada + 1, total: calendario.length, jogos: jogosAte, pontos: pontosAte, posicao: minha?.posicao || tabela.length,
          rival: { nome: rivalInicial.nome, clube: rivalInicial.clube, rivalDeGeracao: !!rivalInicial.rivalDeGeracao, v: rivalInicial.v, e: rivalInicial.e, d: rivalInicial.d, posicao: dele?.posicao, pontos: dele?.pontos },
          casa: !!adversario.casa, forca: Math.round(forcaClubeTecnico(t)), forcaAdv: adversario.forca, tabela: tabela.slice(0, 5), minha },
        temporadaPausada: { tipo: 'rival', ano: t.ano, clube: t.clube, indice: rodada, calendario: structuredClone(calendario), confrontos, partidasLiga, classificacao, vitorias, empates, derrotas, golsPro,
          paradasFeitas: [...(pausa?.paradasFeitas || [])], ...(classico ? { classico } : {}), classicoFeito: true } } };
    }
    if(t.acompanharJogo&&!t.copasEscolhaHabilitadas&&!pausa&&rodada===chaveJogo?.indice){
      const chave=`${t.clube}|${t.ano}|${rodada}`;
      return {...c,tecnico:{...t,fase:'intervencao',intervencaoPendente:{chave,adversario,rodada:rodada+1,pontos:vitorias*3+empates,jogos:confrontos.filter(j=>!j.folga).length},
        temporadaPausada:{ano:t.ano,clube:t.clube,indice:rodada,calendario:structuredClone(calendario),confrontos,partidasLiga,classificacao,vitorias,empates,derrotas,golsPro,golsContra}}};
    }
    const intervencao=pausa&&pausa.tipo!=='parada'&&rodada===pausa.indice?pausa.escolha:null;
    const planoJogo=planoDaRodadaTecnico({...t,liga:ligaAtual},intervencao,confrontos);
    const estiloJogo=planoJogo.estilo;
    const manual=modoCalendario&&t.modalidade==='historia'&&t.motorTecnicoVersao===2&&opcoes.manualLigaHistoria?.ano===t.ano&&opcoes.manualLigaHistoria?.clube===t.clube&&opcoes.manualLigaHistoria?.rodada===rodada+1?opcoes.manualLigaHistoria:null;
    const folhaRodada=manual?manual.sessao.estado.escalacao:t.modalidade==='historia'&&t.motorTecnicoVersao===2?escalacaoHistoricaTecnico(c,planoJogo,{registros:confrontos,data:datasCalendario?.[rodada]}):folhaJogo;
    const folhaAdversaria=manual?null:folhaEmergencialAdversarioHistoria(c,adversario.nome);
    const odds = manual?manual.probabilidades:probabilidadesConfrontoTecnico(planoJogo, adversario, elencoRapido, folhaRodada,folhaAdversaria);
    const novoPlacar=manual?resultadoSessaoPartidaHistoria(manual.sessao):t.motorTecnicoVersao===2?(t.modalidade==='historia'?placarDinamicoHistoria:placarMotorTecnico)(...perfisConfrontoMotorTecnico(planoJogo,adversario,elencoRapido,folhaRodada,folhaAdversaria),rng,{...(t.modalidade==='historia'&&t.tipoEquipe!=='selecao'?{bolasParadasF46:preferenciasBolasParadasHistoria(t)}:{}),escalacao:folhaRodada,escalacaoAdversariaHistoria:folhaAdversaria,pro:t.clube,contra:adversario.nome,semente:JSON.stringify(['historia','liga',t.ano,planoJogo.liga,rodada+1,adversario.casa?t.clube:adversario.nome,adversario.casa?adversario.nome:t.clube])}):null;
    const sorteioResultado=novoPlacar?null:rng();
    const resultado=novoPlacar?.resultado??(sorteioResultado<odds.vitoria?'V':sorteioResultado<odds.vitoria+odds.empate?'E':'D');
    if (resultado === 'V') vitorias++;
    else if (resultado === 'E') empates++;
    else derrotas++;
    const placar = novoPlacar||placarTecnico(resultado, rng, estiloJogo);
    golsPro += placar.pro;
    golsContra += placar.contra;
    const registroPartida=registrarLigaHistoria(planoJogo,adversario,rodada+1,placar,folhaRodada);
    confrontos.push({ ...adversario, ...(registroPartida?{registroPartida}:{}), estilo: perfilTaticoTecnico(planoJogo).estilo, formacao: perfilTaticoTecnico(planoJogo).formacao, ...(folhaRodada?{escalacao:folhaRodada}:{}), ...(intervencao?{intervencao}:{}), ...(modoCalendario?{probabilidades:odds,forcaUsuario:forcaClubeTecnico(planoJogo)}:{}), resultado, golsPro: placar.pro, golsContra: placar.contra });
    if (pausa?.tipo === 'rival' && rodada === pausa.indice) classico = { rodada: rodada + 1, rival: rivalInicial?.nome, clube: adversario.nome, escolha: pausa.escolha, resultado, golsPro: placar.pro, golsContra: placar.contra };
    classificacao = simularRodadaRivaisTecnico({ ...t, liga: ligaAtual }, classificacao, adversario.nome, resultado, rng, rodada + 1, placar, jogo=>partidasLiga.push(jogo),disputarRivais);
  }
  const pontos = vitorias * 3 + empates;
  const jogosDisputados = confrontos.filter(j => !j.folga).length;
  classificacao = ordenarClassificacaoTecnico(classificacao.map(x => x.meuClube
    ? { ...x, jogos: jogosDisputados, pontos, vitorias, empates, derrotas, golsPro, golsContra, saldoGols: golsPro - golsContra }
    : x), partidasLiga, ligaAtual);
  const posicao = classificacao.find(x => x.meuClube)?.posicao || classificacao.length;
  // The regular table is fixed. Promotion is not computed until both playoff legs exist.
  if(modoCalendario&&ligaAtual==='serieB'&&posicao>=3&&posicao<=6&&!pausa?.playoffsSerieB&&classificacao.every(x=>x.jogos===38)){
    const forcas=Object.fromEntries(classificacao.map(x=>[x.nome,x.nome===t.clube?forcaClubeTecnico(t):t.forcasMundo?.[x.nome]??CLUBES_CONVITES_TECNICO.find(y=>y.nome===x.nome)?.elenco??55]));
    const playoff=pausa?.playoffSerieBPendente||iniciarPlayoffInterativoSerieB(classificacao,t.clube,forcas,`${c.codigo||c.nome}|${t.ano}|treinador`);
    if(playoff)return {...c,tecnico:{...t,fase:'calendario',copasEmJogo:copasCalendario,temporadaPausada:{tipo:'calendario',ano:t.ano,clube:t.clube,indice:calendario.length,calendario,datas:datasCalendario,confrontos,partidasLiga,classificacao,vitorias,empates,derrotas,golsPro,golsContra,mundo:mundoCalendario,playoffSerieBPendente:playoff,...(pausa?.torneiosCalendario?{torneiosCalendario:pausa.torneiosCalendario}:{}),...(classico?{classico}:{})}}};
  }
  let campeao = posicao === 1;
  const objetivo = objetivoTecnico({ ...t, liga: ligaAtual });
  const vinculoAtual = vinculoAtivoTecnico(t,t.clube);
  const idoloEmCasa = !!vinculoAtual?.idolatria;
  const cumpriuObjetivo = posicao <= objetivo.posicao;
  const promessaDescumprida = !!(t.promessaContrato && t.promessaContrato.clube === t.clube && posicao > t.promessaContrato.posicaoMaxima);
  const classificacoesMundo = mundoCalendario
    ? { ...finalizarCalendarioLigasRapido(mundoCalendario), ...classificacoesMundoDaTemporada({ ...t, liga: ligaAtual }, ligaAtual, classificacao, rng, partidasLiga, true) }
    : classificacoesMundoDaTemporada({ ...t, liga: ligaAtual }, ligaAtual, classificacao, rng, partidasLiga);
  if (ligaAtual === 'serieC' && classificacoesMundo.serieC?.edicaoSerieC) {
    campeao = classificacoesMundo.serieC.edicaoSerieC.campeao === t.clube;
  }
  if(pausa?.playoffsSerieB&&classificacoesMundo.serieB)classificacoesMundo.serieB={...classificacoesMundo.serieB,playoffs:pausa.playoffsSerieB};
  const progressaoMundo = atualizarLigasMundoDaTemporada({ ...t, liga: ligaAtual }, ligaAtual, classificacoesMundo, rng);
  // O acesso do técnico é definido pelos confrontos efetivos, não pela posição 3º/4º.
  const movimentoReal = progressaoMundo.movimentos.find(m => m.clube === t.clube && m.de === ligaAtual);
  const movimento = movimentoReal ? {
    tipo: movimentoReal.tipo === 'rebaixamento' ? 'rebaixado' : 'acesso',
    de: movimentoReal.de, para: movimentoReal.para
  } : null;
  const ligaSeguinte = progressaoMundo.ligasMundo[t.clube] || ligaAtual;
  const playoffsAcesso = ligaAtual === 'serieB'
    ? progressaoMundo.playoffsSerieB?.confrontos.find(chave => chave.melhorCampanha === t.clube || chave.adversario === t.clube)
    : null;
  const temporada = {
    ano: t.ano, clube: t.clube, liga: ligaAtual, idoloEmCasa,
    objetivo: objetivo.nome, objetivoPosicao:objetivo.posicao, cumpriuObjetivo, promessaDescumprida, estilo: t.estilo, formacao: perfilTaticoTecnico(t).formacao,
    decisoes: t.decisoes, jogos: jogosDisputados, vitorias, empates, derrotas, pontos, posicao, campeao,
    classificacao, classificacoesMundo,
    ...(progressaoMundo.playoffsSerieB ? { playoffsSerieB: progressaoMundo.playoffsSerieB } : {}),
    ...(playoffsAcesso ? { playoffsAcesso } : {}),
    ...(progressaoMundo.movimentos.length ? { movimentosMundo: progressaoMundo.movimentos } : {}),
    confrontos, partidasLiga, golsPro, golsContra, paradas: t.paradasTemporada || [], ...(classico ? { classico } : {}),
    ...(movimento?.tipo === 'rebaixado' ? { rebaixado: { de: movimento.de, para: movimento.para } } : {}),
    ...(movimento?.tipo === 'acesso' ? { acesso: { de: movimento.de, para: movimento.para } } : {})
  };
  const copasPorLiga = {
    brasileirao: 'Copa do Brasil', serieB: 'Copa do Brasil',
    argentina: 'Copa Argentina', portugal: 'Taça de Portugal', portugal2: 'Taça de Portugal',
    arabia: "King's Cup", holanda: 'KNVB Beker', mls: 'MLS Cup', turquia: 'Türkiye Kupası',
    espanha: 'Copa del Rey', espanha2: 'Copa del Rey', inglaterra: 'FA Cup', inglaterra2: 'FA Cup',
    italia: 'Coppa Italia', italia2: 'Coppa Italia', alemanha: 'DFB-Pokal', franca: 'Coupe de France', franca2: 'Coupe de France'
  };
  const continentaisPorLiga = {
    brasileirao: 'Copa Libertadores', serieB: null, argentina: 'Copa Libertadores', sulamericano: 'Copa Libertadores',
    portugal: 'UEFA Champions League', portugal2: null, espanha: 'UEFA Champions League', espanha2: null,
    inglaterra: 'UEFA Champions League', inglaterra2: null, italia: 'UEFA Champions League', italia2: null,
    alemanha: 'UEFA Champions League', franca: 'UEFA Champions League', franca2: null,
    alemanha2: null, arabia: 'AFC Champions League Elite', holanda: 'UEFA Champions League', mls: 'CONCACAF Champions Cup', turquia: 'UEFA Champions League'
  };
  const bonusTecnico = ((t.moral ?? 50) - 50) * 0.06 + 1;
  const tatica=perfilTaticoTecnico(t,elencoRapido);
  const torneios = [];
  // No calendário contínuo, o único resultado válido vem da agenda disputada.
  // Não simule copas paralelas nem consuma sorteios do fluxo legado.
  if(!modoCalendario){
  const copaNome = copasPorLiga[ligaAtual];
  if (copaNome) torneios.push(simularCopaNacionalTecnico({
    clubes: CLUBES_CONVITES_TECNICO, nomeUsuario: t.clube, pais: t.pais,
    forcaUsuario: forcaClubeTecnico(t), nome: copaNome, bonusTecnico, tatica,
    formato: t.regrasCompeticoes?.[copaNome]?.formato || {}, rng
  }));
  const torneioAnterior = t.temporadas?.at(-1);
  const vagaCompartilhada=vagaTecnico(t);
  const continentalNome = vagaCompartilhada?(['libertadores','champions'].includes(vagaCompartilhada.competicao)?continentaisPorLiga[ligaAtual]||nomeVaga(vagaCompartilhada.competicao):nomeVaga(vagaCompartilhada.competicao)):continentaisPorLiga[ligaAtual];
  const configuracaoContinental = t.regrasCompeticoes?.[continentalNome] || {};
  const formatoContinental = configuracaoContinental.formato || {};
  const vagasAnteriores=torneioAnterior?.vagasInternacionaisProxima||calcularVagasRapidas({ano:t.ano-1,classificacoesMundo:classificacoesHistoricas(torneioAnterior,t.ligasMundo),torneios:torneioAnterior?.torneios,ligasMundo:t.ligasMundo});
  const participantesQualificados = configuracaoContinental.qualificacao ? classificarVagasContinentalTecnico({clubes:CLUBES_CONVITES_TECNICO,classificacoesMundo:torneioAnterior?.classificacoesMundo||{},pais:t.pais,limite:formatoContinental.totalParticipantes??16,regra:configuracaoContinental.qualificacao}) : !torneioAnterior ? [] : CLUBES_CONVITES_TECNICO.filter(clube=>vagasAnteriores[clube.nome]?.competicao===idContinental(continentalNome));
  if(!configuracaoContinental.qualificacao&&participantesQualificados.some(x=>x.nome===t.clube)){
    participantesQualificados.splice(0,participantesQualificados.length,...ampliarParticipantesInternacionais(participantesQualificados,idContinental(continentalNome),t.ano,CLUBES_CONVITES_TECNICO));
    const notas=new Map(participantesQualificados.map(x=>[x.nome,(x.forca??x.elenco??60)+rng()*12]));
    participantesQualificados.sort((a,b)=>notas.get(b.nome)-notas.get(a.nome));
  }
  // O limite do quadro não pode eliminar a vaga que o clube do usuário já conquistou.
  if(!configuracaoContinental.qualificacao&&participantesQualificados.some(x=>x.nome===t.clube))participantesQualificados.sort((a,b)=>(b.nome===t.clube)-(a.nome===t.clube));
  if(!configuracaoContinental.qualificacao&&participantesQualificados.length>=2){
    const limite=Math.min(16,2**Math.floor(Math.log2(participantesQualificados.length)));
    participantesQualificados.splice(limite);
    if(!configuracaoContinental.formato){formatoContinental.totalParticipantes=limite;formatoContinental.grupos=limite>=4?limite/4:0;}
  }
  if (continentalNome && participantesQualificados.some(clube => clube.nome === t.clube)) {
    const continental = simularCopaContinentalTecnico({
      clubes: CLUBES_CONVITES_TECNICO, nomeUsuario: t.clube, pais: t.pais,
      forcaUsuario: forcaClubeTecnico(t), nome: continentalNome,
      participantesQualificados, bonusTecnico, tatica, formato: formatoContinental, rng
    });
    if (continental) torneios.push(continental);
  }
  }
  const copasEmJogo=modoCalendario?copasCalendario:t.copasEscolhaHabilitadas?prepararCopasTecnico(t,forcaClubeTecnico(t),folhaJogo):null;
  if(copasEmJogo)torneios.splice(0,torneios.length,...torneiosAgendaSulHistoria(copasEmJogo,resumoCampanhaCopa));
  else if(modoCalendario)torneios.push(...(pausa?.torneiosCalendario||[]));
  else {const estadual=estadualAutomaticoTecnico(t,forcaClubeTecnico(t),folhaJogo);if(estadual)torneios.push(estadual);}
  temporada.torneios = torneios;
  // Finais em que o clube chegou viram decisão do treinador na tela; até lá, a taça fica em aberto.
  const finaisPendentes = opcoes.interativo&&!modoCalendario&&!copasEmJogo ? torneios.filter(x=>x.tipo!=='estadual').map(x => finalDoUsuarioTecnico(x, t.clube)).filter(Boolean).map(f => ({ ...f, ano: t.ano,
    forcaUsuario: Math.round(forcaClubeTecnico(t)), forcaAdv: CLUBES_CONVITES_TECNICO.find(x => x.nome === f.adversario)?.elenco ?? 70, dado: rng() })) : [];
  for (const x of torneios) if (finaisPendentes.some(f => f.nome === x.nome)) { x.finalPendente = true; x.faseUsuario = 'Final'; x.campeao = null; }
  temporada.titulosConquistados = [
    ...(campeao ? [competicaoTemporadaTecnico(temporada)] : []),
    ...torneios.filter(x => x.campeao === t.clube).map(x => x.nome)
  ];
  temporada.vagasInternacionaisProxima=calcularVagasRapidas({ano:t.ano,classificacoesMundo,torneios,ligasMundo:t.ligasMundo,historiaV2:t.modalidade==='historia'&&t.motorTecnicoVersao===2});
  const rivalTecnico = atualizarRivalTecnico(rivalInicial, temporada);
  if (rivalTecnico?.ultimo) temporada.rival = { nome: rivalTecnico.nome, clube: rivalTecnico.clube, ...rivalTecnico.ultimo };
  temporada.avaliacaoDiretoria=avaliarDiretoriaTemporada(t,temporada,{pendente:!!copasEmJogo||finaisPendentes.length>0});
  const {diretoria:novaConfianca,torcida:novaTorcida,demitido}=temporada.avaliacaoDiretoria;
  temporada.demitido=demitido;
  if(!temporada.avaliacaoDiretoria.pendente)temporada.cumpriuObjetivo=temporada.avaliacaoDiretoria.cumpriuObjetivo;
  if(t.contratoCurto?.clube===t.clube&&t.contratoCurto.ano===t.ano)temporada.contratoCurto=temporada.avaliacaoDiretoria.pendente?'em avaliação':temporada.cumpriuObjetivo?'renovado':'encerrado';
  const mentor=c.jornada?.mentor;
  if(mentor?.promovido&&c.idade<49&&(temporada.confrontos||[]).some(j=>j.nome===mentor.clubeAtual))temporada.reencontroMentor={nome:mentor.nome,clube:mentor.clubeAtual,texto:'Seu primeiro orientador está registrado no banco adversário. Duas trajetórias se encontram.',ficticio:true};
  temporada.filosofia=t.filosofia||null;
  const primeiraDivisao = !/(?:2|serieB)$/i.test(ligaAtual || '');
  const reputacaoNova = t.motorTecnicoVersao===2?reputacaoAposTemporadaTecnico(t.reputacao,temporada):limitar((t.reputacao ?? 50) + (campeao ? (primeiraDivisao ? 16 : 8) : cumpriuObjetivo ? 4 : -3)
    + torneios.filter(x => x.campeao === t.clube).reduce((n, x) => n + (x.tipo === 'continental' ? 12 : x.tipo==='estadual'?1:5), 0), 10, 99);
  const propostas = gerarPropostasTecnico({ ...t, clube: demitido ? null : t.clube,clubeReferencia:t.clube,temporadas:[...t.temporadas,temporada],titulos:(t.titulos||0)+temporada.titulosConquistados.length, liga: ligaSeguinte,
    ligasMundo: progressaoMundo.ligasMundo, reputacao: reputacaoNova }, rng);
  const conviteSelecao = null;
  return registrarHistoriaTecnico({ ...c, idade: idadeAtualTecnico(c) + 1, ano: c.ano + 1, tecnico: comMetas({
    ...t, carteiraTecnico:creditarTemporadaTecnico(t,temporada), ...liquidarBonusContratoF11({...t,carteiraTecnico:creditarTemporadaTecnico(t,temporada)},temporada), ...(demitido?liquidarRescisaoF11({...t,...fecharMetasTemporadaF11(t,temporada),ano:t.ano+1,carteiraTecnico:creditarTemporadaTecnico(t,temporada),...liquidarBonusContratoF11({...t,carteiraTecnico:creditarTemporadaTecnico(t,temporada)},temporada)},'demissao'):{}), idade:idadeAtualTecnico(c)+1, salario:demitido?t.salario:reajusteTituloTecnico(t.salario??salarioTecnico(t),temporada), ano: t.ano + 1, liga: ligaSeguinte,
    copasEmJogo, finaisPendentes, conviteSelecao, ofertasRecentes:[...(t.ofertasRecentes||[]),...(t.propostas||[]).map(p=>p.nome)].slice(-18), rivalTecnico, temporadaPausada: null, paradaPendente: null, ultimaFinal: null, contratoCurto: null,
    ligasMundo: progressaoMundo.ligasMundo,
    participantesLiga: ligaSeguinte === ligaAtual && nomesLiga
      ? { liga: ligaAtual, nomes: nomesLiga } : null,
    propostasCoerentesVersao:4, fase: 'resultado', temporadas: [...t.temporadas, temporada], ...(!demitido?fecharMetasTemporadaF11(t,temporada):{}),
    vitorias: (t.vitorias ?? 0) + vitorias, empates: (t.empates ?? 0) + empates, derrotas: (t.derrotas ?? 0) + derrotas,
    titulos: (t.titulos ?? 0) + temporada.titulosConquistados.length, demitido, propostas,
    promessaContrato: null, objetivoAtual: objetivo.nome, reputacao: reputacaoNova,
    diretoria: novaConfianca, torcida: novaTorcida
  })});
}

/** Resposta à parada da temporada: aplica o efeito e continua de onde parou. */
export function responderParadaTecnico(c, chave, escolha, rng = sorteio) {
  const t = c?.tecnico, p = t?.paradaPendente;
  if (t?.fase !== 'parada' || !p || p.chave !== chave) return c;
  const op = OPCOES_PARADA_TECNICO[p.tipo === 'rival' ? 'rival' : p.crise ? 'crise' : 'normal'].find(o => o.id === escolha);
  if (!op) throw new Error('Escolha inválida.');
  if (p.tipo === 'rival') return simularTemporadaTecnico({ ...c, tecnico: { ...t, fase: 'pretemporada', paradaPendente: null,
    moral: limitar((t.moral ?? 50) + (op.moral || 0), 10, 95), temporadaPausada: { ...t.temporadaPausada, escolha: op.id } } }, rng, { interativo: true });
  const deuCerto = op.aposta ? geradorTecnico(chave)() < 0.4 : null;
  const diretoria = (op.diretoria || 0) + (op.aposta ? (deuCerto ? 5 : -9) : 0);
  const registro = { rodada: p.rodada, total: p.total, posicao: p.posicao, pontos: p.pontos, escolha: op.id, nome: op.nome, crise: p.crise, ...(op.aposta ? { apostaDeuCerto: deuCerto } : {}) };
  const novo = { ...t, fase: 'pretemporada', paradaPendente: null,
    ajusteTurno: { forca: limitar((t.ajusteTurno?.forca || 0) + (op.forca || 0), -4, 6) },
    moral: limitar((t.moral ?? 50) + (op.moral || 0), 10, 95), diretoria: limitar((t.diretoria ?? 60) + diretoria, 0, 100),
    paradasTemporada: [...(t.paradasTemporada || []), registro], temporadaPausada: { ...t.temporadaPausada, escolha: op.id } };
  return simularTemporadaTecnico({ ...c, tecnico: novo }, rng, { interativo: true });
}

/** Final decidida pelo treinador: a escolha muda a chance; o sorteio já está guardado no save. */
export function resolverFinalTecnico(c, nome, opcaoId) {
  const t = c?.tecnico, f = (t?.finaisPendentes || []).find(x => x.nome === nome);
  if (!f) return c;
  const op = FINAIS_TECNICO.find(o => o.id === opcaoId) || FINAIS_TECNICO[1];
  const chance = chanceFinalTecnico(f, op.id, t.moral);
  const venceu = f.dado < chance;
  const temporadas = [...t.temporadas];
  const idx = temporadas.map((a, i) => ({ a, i })).filter(({ a }) => a.ano === f.ano && (a.torneios || []).some(x => x.nome === f.nome)).at(-1)?.i ?? temporadas.length - 1;
  const a = { ...temporadas[idx] };
  let placar = '';
  a.torneios = (a.torneios || []).map(x => { if (x.nome !== f.nome) return x; const r = aplicarResultadoFinalTecnico(x, f, venceu, geradorTecnico(`${f.ano}|${f.nome}|${f.lado}|placar`)); placar = r.placar; return r.torneio; });
  if (venceu) a.titulosConquistados = [...(a.titulosConquistados || []), f.nome];
  a.finais = [...(a.finais || []), { nome: f.nome, tipo: f.tipo, adversario: f.adversario, lado: f.lado, escolha: op.id, escolhaNome: op.nome, chance, venceu, placar }];
  let correcao = {};
  if(a.tipoEquipe==='selecao'){
    const jogos=a.torneios.flatMap(x=>x.jogosUsuario||[]),v=jogos.filter(x=>x.vencedor===a.clube).length,e=jogos.filter(x=>!x.vencedor).length,d=jogos.length-v-e;
    correcao={vitorias:(t.vitorias||0)+v-a.vitorias,empates:(t.empates||0)+e-a.empates,derrotas:(t.derrotas||0)+d-a.derrotas};
    a.vitorias=v;a.empates=e;a.derrotas=d;a.jogos=jogos.length;a.pontos=v*3+e;
    if(venceu)a.cumpriuObjetivo=true;
  }
  if(a.tipoEquipe!=='selecao')a.vagasInternacionaisProxima=calcularVagasRapidas({ano:a.ano,classificacoesMundo:a.classificacoesMundo,torneios:a.torneios,ligasMundo:t.ligasMundo,historiaV2:t.modalidade==='historia'&&t.motorTecnicoVersao===2});
  temporadas[idx] = a;
  const restantes = t.finaisPendentes.filter(x => x.nome !== nome);
  const ganho = venceu ? (f.tipo === 'continental' ? 12 : f.tipo === 'copaMundo' ? 15 : 5) : 1;
  const novo = { ...t, ...correcao, temporadas, finaisPendentes: restantes, titulos: (t.titulos || 0) + (venceu ? 1 : 0),
    reputacao: limitar((t.reputacao ?? 40) + ganho, 10, 99), torcida: f.tipo === 'copaMundo' ? t.torcida : limitar((t.torcida ?? 55) + (venceu ? 6 : -3), 0, 100),
    ultimaFinal: { nome: f.nome, tipo: f.tipo, adversario: f.adversario, lado: f.lado, escolha: op.nome, chance, venceu, placar, ano: f.ano, dado: f.dado } };
  let resultado=reavaliarDiretoriaTecnico({ ...c, tecnico: novo });
  resultado={...resultado,tecnico:comMetas(resultado.tecnico)};
  if (!restantes.length && !novo.desempregado) resultado.tecnico.propostas = gerarPropostasTecnico({ ...resultado.tecnico, clube: resultado.tecnico.demitido ? null : resultado.tecnico.clube, clubeReferencia: a.clube }, geradorTecnico(`${f.ano}|${a.clube}|propostas-final`));
  return registrarHistoriaTecnico(resultado);
}
/** Saves antigos ou atalhos: finais ainda abertas são decididas com o jogo controlado. */
export function concluirFinaisPendentesTecnico(c) {
  let atual = c;
  for (const f of c?.tecnico?.finaisPendentes || []) atual = resolverFinalTecnico(atual, f.nome, 'controlar');
  return atual;
}

/** Convite para comandar a seleção na Copa do Mundo, entre uma temporada e outra. */
export function responderConviteSelecaoTecnico(c, aceitar, opcoes = {}) {
  const t = c?.tecnico, conv = t?.conviteSelecao;
  if (!conv || conv.status !== 'pendente' || t.fase !== 'resultado') return c;
  if (!aceitar) return { ...c, tecnico: { ...t, conviteSelecao: { ...conv, status: 'recusado' } } };
  const proposta = SELECOES_TECNICO.find(x=>x.nac===conv.nac);
  if (!proposta) return {...c,tecnico:{...t,conviteSelecao:null}};
  return aceitarPropostaTecnico({...c,tecnico:{...t,propostas:[...(t.propostas||[]),proposta]}},proposta.nome);
}
function finalizarTemporadaTecnico(c, andamento, rng = sorteio) {
  const t = c.tecnico;
  const { vitorias, empates, derrotas, pontos } = andamento;
  const ligaAtual = t.liga || CLUBES_CONVITES_TECNICO.find(x => x.nome === t.clube)?.liga;
  const classificacao = ordenarClassificacaoTecnico(andamento.classificacao || tabelaClassificacaoTecnico(t, andamento), andamento.partidasLiga || [], ligaAtual);
  const classificacoesMundo = classificacoesMundoDaTemporada(t, ligaAtual, classificacao, rng, andamento.partidasLiga || []);
  const progressaoMundo = atualizarLigasMundoDaTemporada(t, ligaAtual, classificacoesMundo, rng);
  const movimentoReal = progressaoMundo.movimentos.find(m => m.clube === t.clube && m.de === ligaAtual);
  const ligaSeguinte = progressaoMundo.ligasMundo[t.clube] || ligaAtual;
  const playoffsAcesso = ligaAtual === 'serieB'
    ? progressaoMundo.playoffsSerieB?.confrontos.find(chave => chave.melhorCampanha === t.clube || chave.adversario === t.clube)
    : null;
  const posicao = classificacao.find(x => x.meuClube)?.posicao || 18;
  const campeao = ligaAtual === 'serieC' && classificacoesMundo.serieC?.edicaoSerieC
    ? classificacoesMundo.serieC.edicaoSerieC.campeao === t.clube : posicao === 1;
  const objetivo = objetivoTecnico(t);
  const idoloEmCasa = !!vinculoAtivoTecnico(t,t.clube)?.idolatria;
  const cumpriuObjetivo = posicao <= objetivo.posicao;
  const promessaDescumprida = !!(t.promessaContrato?.clube === t.clube && posicao > t.promessaContrato.posicaoMaxima);
  const avaliacao=avaliarDiretoriaTemporada({...t,diretoria:andamento.diretoria,torcida:andamento.torcida},{ano:t.ano,clube:t.clube,liga:ligaAtual,posicao,cumpriuObjetivo,idoloEmCasa,titulosConquistados:campeao?[competicaoTemporadaTecnico({liga:ligaAtual})]:[]});
  const {diretoria:novaConfianca,torcida:novaTorcida,demitido}=avaliacao;
  const temporada = { ano: t.ano, clube: t.clube, objetivo: objetivo.nome, objetivoPosicao:objetivo.posicao, cumpriuObjetivo,
    promessaDescumprida, idoloEmCasa, estilo: t.estilo, formacao: perfilTaticoTecnico(t).formacao, decisoes: t.decisoes,
    jogos: vitorias + empates + derrotas, vitorias, empates, derrotas, pontos, posicao, campeao, classificacao, classificacoesMundo,
    ...(progressaoMundo.playoffsSerieB ? { playoffsSerieB: progressaoMundo.playoffsSerieB } : {}),
    ...(playoffsAcesso ? { playoffsAcesso } : {}),
    ...(movimentoReal?.tipo === 'acesso' ? { acesso: { de: movimentoReal.de, para: movimentoReal.para } } : {}),
    ...(movimentoReal?.tipo === 'rebaixamento' ? { rebaixado: { de: movimentoReal.de, para: movimentoReal.para } } : {}),
    ...(progressaoMundo.movimentos.length ? { movimentosMundo: progressaoMundo.movimentos } : {}),
    confrontos: andamento.confrontos || [], partidasLiga: andamento.partidasLiga||[], avaliacoes: andamento.avaliacoes };
  temporada.demitido = demitido;temporada.avaliacaoDiretoria=avaliacao;temporada.liga=ligaAtual;
  const proximo = { ...t, carteiraTecnico:creditarTemporadaTecnico(t,temporada), ...liquidarBonusContratoF11({...t,carteiraTecnico:creditarTemporadaTecnico(t,temporada)},temporada), ...(demitido?liquidarRescisaoF11({...t,...fecharMetasTemporadaF11(t,temporada),ano:t.ano+1,carteiraTecnico:creditarTemporadaTecnico(t,temporada),...liquidarBonusContratoF11({...t,carteiraTecnico:creditarTemporadaTecnico(t,temporada)},temporada)},'demissao'):{}), idade:idadeAtualTecnico(c)+1, salario:demitido?t.salario:reajusteTituloTecnico(t.salario??salarioTecnico(t),temporada), ano: t.ano + 1, fase: 'resultado', andamento: null,
    liga: ligaSeguinte, ligasMundo: progressaoMundo.ligasMundo,
    temporadas: [...t.temporadas, temporada], ...(!demitido?fecharMetasTemporadaF11(t,temporada):{}), reuniaoPendente: false, vitorias: t.vitorias + vitorias,
    empates: t.empates + empates, derrotas: t.derrotas + derrotas,
    titulos: t.titulos + (campeao ? 1 : 0), demitido, promessaContrato: null,
    objetivoAtual: objetivo.nome, diretoria: novaConfianca, torcida: novaTorcida,
    reputacao: t.motorTecnicoVersao===2?reputacaoAposTemporadaTecnico(t.reputacao,temporada):limitar(t.reputacao + (campeao ? 9 : posicao <= 4 ? 5 : posicao >= 15 ? -5 : 1), 10, 99) };
  proximo.propostasCoerentesVersao=4;
  proximo.propostas = gerarPropostasTecnico({ ...proximo, clube: demitido ? null : t.clube,clubeReferencia:t.clube }, rng);
  return registrarHistoriaTecnico({ ...c, idade: idadeAtualTecnico(c) + 1, ano: c.ano + 1, tecnico: proximo });
}
export function proximaTemporadaTecnico(c) {
  if(c?.tecnico?.copasEmJogo)throw new Error('Conclua as copas antes de avançar.');
  if (!c?.tecnico || c.tecnico.fase !== 'resultado') throw new Error('Nenhum resultado pendente.');
  c = concluirFinaisPendentesTecnico(c);
  c=clonarEstado(c);
  c.tecnico={...c.tecnico,...ativarRenovacaoF11(c.tecnico)};
  const t = c.tecnico;
  if(vigenciaContratoF11(t)?.status==='vencido'){
    const clube=t.clube,saida={motivo:'fim-contrato',clube,tipoEquipe:t.tipoEquipe||'clube',ano:t.ano,idade:idadeAtualTecnico(c)};
    const mercado=t.mercadoTecnicosIA?trocarClubeMercadoIA(t.mercadoTecnicosIA,clubesMercadoHistoria(t),null,t.ano):undefined;
    const livre={...t,...liquidarRescisaoF11(t,'fim-contrato'),...desvincularAnoSemClubeHistoria(t),...(mercado?{mercadoTecnicosIA:mercado}:{}),clube:null,clubeReferencia:clube,tipoEquipe:null,selecao:null,pais:null,liga:null,salario:0,desempregado:true,demitido:false,anosDesempregado:0,ultimaSaida:saida,contratoF11:null,renovacaoF11:null,clausulaRebaixamento:null,promessaContrato:null,contratoCurto:null,participantesLiga:null,andamento:null,personagens:[],noticiasElenco:[],rivalTecnico:null,propostas:[],propostasCoerentesVersao:4};
    livre.propostas=gerarPropostasTecnico(livre,geradorTecnico(`${t.ano}|${clube}|fim-contrato`));
    return {...c,tecnico:livre};
  }
  const ultima=t.temporadas?.at(-1);if(ultima&&ultima.tipoEquipe!=='selecao')registrarAnoHistoria(c,{...ultima});
  if (t.demitido || t.desempregado) throw new Error('Aceite uma proposta antes de começar a próxima temporada.');
  if(carreiraTecnicoEncerrada(t,idadeAtualTecnico(c)))throw new Error('Carreira de treinador encerrada aos 85 anos ou por aposentadoria.');
  c=recuperarExClubeAntesDaTemporadaF8(c,CLUBES);
  const mercadoTecnicosIA=t.mercadoTecnicosIA?fecharJanelaMercadoIA(t.mercadoTecnicosIA,clubesMercadoHistoria(t),t.ano,String(c.codigo||c.nome||'historia')):undefined;
  const historicoCartas = [...(t.historicoCartas || []), ...(t.cartas || [])].slice(-32);
  const vencidos = (t.efeitosPendentes || []).filter(e => e.aplicarEm <= t.ano&&(!e.clube||e.clube===t.clube));
  const pendentes = (t.efeitosPendentes || []).filter(e => e.aplicarEm > t.ano);
  const soma = (atributo) => vencidos.reduce((acc, e) => acc + (e.heranca?.[atributo] || 0), 0);
  // Os bônus de uma temporada não se acumulam para sempre: a força volta para perto
  // da base do clube (35% do ganho fica, de −6 a +8) e diretoria, torcida e moral
  // esquecem parte do passado — o título de ontem não garante o emprego amanhã.
  const base = (t.tipoEquipe!=='selecao'?(t.gestao?.clube===t.clube?(t.gestao.forcaReferencia??t.gestao.forcaMercado):t.forcasMundo?.[t.clube]):undefined) ?? (t.tipoEquipe === 'selecao' ? SELECOES_TECNICO.find(x=>x.nac===t.selecao) : CLUBES_CONVITES_TECNICO.find(x => x.nome === t.clube))?.elenco ?? t.elenco ?? 50;
  const herdado = limitar(Math.round(((t.elenco ?? base) - (t.gestao?.cadastroUnificado?(t.gestao.ajusteNumerico||0):0) - base) * 0.3), -6, 5);
  const proximo = { ...t, ...(mercadoTecnicosIA?{mercadoTecnicosIA}:{}), ...(t.gestao?.cadastroUnificado?{gestao:{...t.gestao,ajusteNumerico:0}}:{}), ...(t.modoTreinadorRapido?{verbaRapida:renovarVerbaPretemporada(t)}:{}), historicoCartas, decisoes: [], andamento: null, reuniaoPendente: false, fase: 'pretemporada', ultimaNegociacao: null,
    efeitosPendentes: pendentes, efeitosRecebidos: vencidos, ajusteTurno: null, preparacaoTemporada:0, preparoHistoria:null, paradasTemporada: [], conviteSelecao: null,
    elenco: limitar(t.motorTecnicoVersao===2?base:base + herdado + soma('elenco'), 10, 99),
    moral: limitar(Math.round(55 + ((t.moral ?? 50) - 55) * 0.7) + 2 + soma('moral'), 10, 95),
    diretoria: limitar(Math.round(60 + ((t.diretoria ?? 60) - 60) * 0.75) + soma('diretoria'), 0, 100),
    torcida: limitar(Math.round(55 + ((t.torcida ?? 55) - 55) * 0.85) + Math.round(soma('torcida') * 0.5), 0, 100) };
  // Os jogadores fictícios contratados envelhecem, evoluem, são vendidos ou se aposentam.
  const ano = t.tipoEquipe === 'selecao' ? {personagens:[],noticias:[]} : evoluirPersonagensTecnico(proximo);
  proximo.personagens = ano.personagens;
  proximo.noticiasElenco = ano.noticias;
  if (ano.bonusForca&&t.motorTecnicoVersao!==2) proximo.elenco = limitar(proximo.elenco + ano.bonusForca, 10, 99);
  if (ano.verba && proximo.verbaRapida != null) proximo.verbaRapida += ano.verba;
  const compacto=t.modalidade==='historia'?compactarTemporadasArquivadasTecnico(proximo):proximo;
  const novo={ ...c, tecnico: { ...compacto, cartas: sortearCartasTecnico(compacto) } };
  return t.gestao?.cadastroUnificado?prepararElencoTecnico(novo):novo;
}

/** Escolha interna imparcial para eventos não exibidos no fluxo expresso. */
export function escolherOpcaoAutomaticaTecnico(opcoes, rng = sorteio) {
  if (!Array.isArray(opcoes) || opcoes.length === 0) throw new Error('Evento sem alternativas.');
  const valor = rng();
  const indice = Math.min(opcoes.length - 1, Math.max(0, Math.floor(valor * opcoes.length)));
  return opcoes[indice].id;
}

/** Fluxo expresso sem decisões de pré-temporada. Mantém saves antigos compatíveis. */
export function escolherPretemporadaRapidaTecnico(c,chave,opcaoId,rng=sorteio,opcoes={}){
 if(!c?.tecnico||c.tecnico.fase!=='pretemporada'||carreiraTecnicoEncerrada(c.tecnico))return c;
 const atual=aplicarPretemporadaRapida(c,chave,opcaoId,1);
 if(atual===c)return c;
 const plano=planoPretemporadaRapida(atual.tecnico,1);
 return plano.respostas.length===plano.cartas.length?jogarTemporadaExpressaTecnico(atual,null,rng,opcoes):atual;
}
export function jogarTemporadaExpressaTecnico(c, opcaoId, rng = sorteio, opcoes = {}) {
  if (!c?.tecnico || c.tecnico.fase !== 'pretemporada') throw new Error('Temporada indisponível.');
  if (carreiraTecnicoEncerrada(c.tecnico)) throw new Error('Carreira de treinador encerrada.');
  if (c.tecnico.temporadas.length === 0 && !c.tecnico.clubeInicialEscolhido && c.tecnico.opcoesInicio?.length) throw new Error('Escolha o clube inicial.');
  let atual = c;
  // No ritmo intenso, uma decisão visível pode influenciar cada temporada.
  // As etapas restantes são administrativas e resolvidas pela comissão.
  if (opcaoId != null) {
    const carta = cartaAtualTecnico(atual.tecnico);
    if (!carta) throw new Error('Não há decisão disponível nesta temporada.');
    atual = tomarDecisaoTecnico(atual, opcaoId, rng);
  }
  const feitas = atual.tecnico.decisoes || [];
  if (feitas.length < QUANTIDADE_DECISOES_TECNICO) {
    const restantes = Array.from({ length: QUANTIDADE_DECISOES_TECNICO - feitas.length }, () => ({
      carta: 'simulacao_expressa', opcao: 'neutra', nome: 'Comissão técnica',
      resultado: 'Etapa administrativa resolvida pela comissão.',
      riscoAtivado: false
    }));
    atual = { ...atual, tecnico: { ...atual.tecnico, decisoes: [...feitas, ...restantes] } };
  }
  // Saves antigos com rodadas em andamento são concluídos sem reiniciar resultados.
  if (atual.tecnico.andamento?.rodadas || atual.tecnico.andamento?.jogos) {
    while (atual.tecnico.fase === 'pretemporada') {
      if (atual.tecnico.reuniaoPendente) atual = reuniaoEmergenciaTecnico(atual, 'responsabilidade', rng);
      atual = simularEtapaTecnico(atual, rng);
    }
    return atual;
  }
  return simularTemporadaTecnico(atual, rng, opcoes);
}

/* ---------- Calendário contínuo da temporada (Modo Rápido) ----------
   Liga e copas no mesmo calendário, como no Football Manager: cada compromisso tem
   data; o técnico joga a próxima partida escolhendo a estratégia, pula a próxima
   (estratégia padrão) ou simula até uma data sem paradas. As demais ligas do mundo
   andam junto com as datas. */
const DATAS_LIGA_PADRAO={europa:{inicio:-4,fim:5.8},outras:{inicio:1.5,fim:12.05}};
function iniciarAgendaCalendarioTecnico(t,folhaJogo){
 const agenda=prepararCopasTecnico(t,forcaClubeTecnico(t),folhaJogo);if(!agenda)return null;
 // O próprio calendário mostra o andamento da liga; só o fim do campeonato vira marco.
 const vistos=agenda.eventos.filter(e=>e.tipo==='liga'&&e.id!=='fim').map(e=>e.id);
 return selecionarAgenda({...agenda,vistos:[...agenda.vistos,...vistos],pausa:null});
}
function periodoLigaTecnico(agenda,liga){
 const marcos=agenda?.eventos?.filter(e=>e.tipo==='liga')||[];
 const inicio=marcos.find(e=>e.id==='inicio')?.data,fim=marcos.find(e=>e.id==='fim')?.data;
 if(Number.isFinite(inicio)&&Number.isFinite(fim))return {inicio,fim};
 const europa=['inglaterra','inglaterra2','espanha','espanha2','italia','italia2','alemanha','alemanha2','franca','franca2','portugal','portugal2','holanda','turquia'].includes(liga);
 return europa?DATAS_LIGA_PADRAO.europa:DATAS_LIGA_PADRAO.outras;
}
function datasRodadasTecnico(agenda,liga,total){
 const {inicio,fim}=periodoLigaTecnico(agenda,liga);
 return Array.from({length:total},(_,i)=>Math.round((inicio+(i+.5)/total*(fim-inicio-.05))*1000)/1000);
}
function criarMundoCalendarioTecnico(c,t,liga){
 const {clubes,ligasMundo}=participantesDaLigaLegadaTecnico(t,liga);
 const equipes=clubes.filter(x=>x.nome!==t.clube).map(x=>({...x,liga:ligasMundo[x.nome]||x.liga})).filter(x=>x.liga&&x.liga!==liga&&x.liga!=='serieD');
 if(!equipes.length)return null;
 const historia=t.modalidade==='historia'&&t.motorTecnicoVersao===2;
 const elencos=elencosParaLigasRapidas(c.mundo?.jogadores||[],{atributosHistoria:historia});
 const emergenciaIAHistoria=historia&&c.mundo?.elencosCompletos===true;
 const idsProfissionais=new Set(emergenciaIAHistoria?(c.mundo.jogadores||[]).map(p=>String(p.id)):[]);
 const jovens=emergenciaIAHistoria?elencosParaLigasRapidas(Object.entries(c.mundo.academiasV2||{}).flatMap(([nome,a])=>(a.candidatos||[]).filter(p=>p.clubeNome===nome&&p.idade>=16&&p.idade<=20&&!p.emprestimo&&!idsProfissionais.has(String(p.id)))),{atributosHistoria:true}):{};
 const mundo=criarCalendarioLigasRapido(equipes,`${c.codigo||c.nome||'tecnico'}|tecnico`,t.ano,
  Object.fromEntries(equipes.filter(x=>elencos[x.nome]||(emergenciaIAHistoria&&c.mundo.academiasV2?.[x.nome])).map(x=>[x.nome,elencos[x.nome]||[]])),t.universo?.tecnicos||c.universo?.tecnicos||{});
 return t.modalidade==='historia'&&t.motorTecnicoVersao===2?{...mundo,mercadoCanonicoHistoria:true,compactacaoSumulasHistoria:true,...(emergenciaIAHistoria?{emergenciaIAHistoria:true,baseTemporariaIAHistoria:Object.fromEntries(equipes.filter(e=>jovens[e.nome]?.length).map(e=>[e.nome,jovens[e.nome]]))}:{})}:mundo;
}
const temCalendarioTecnico=t=>t?.fase==='calendario'&&t.temporadaPausada?.tipo==='calendario';
/** Próximo compromisso do clube: rodada da liga, partida de copa ou marco do calendário. */
export function proximoCompromissoTecnico(t){
 const p=temCalendarioTecnico(t)?t.temporadaPausada:null,agenda=t?.copasEmJogo;
 const liga=p&&p.indice<p.calendario.length?{tipo:'liga',indice:p.indice,rodada:p.indice+1,total:p.calendario.length,data:p.datas[p.indice],adversario:p.calendario[p.indice]}:null;
 let copa=null;
 if(agenda){
  if(agenda.pausa)copa={tipo:'marco',data:agenda.dataAtual,marco:agenda.pausa,chave:chaveCopaTecnico(t)};
  else{const campanha=agenda.campeonatos[agenda.indice];if(campanha)copa={tipo:'copa',data:agenda.dataAtual,campanha,decisao:decisaoCopa(campanha),chave:chaveCopaTecnico(t)};}
 }
 const playoff=proximoPlayoffSerieB(p?.playoffSerieBPendente);
 if(!liga&&playoff&&(!copa||playoff.data<=copa.data))return {...playoff,adversario:{nome:playoff.adversario,casa:playoff.casa,forca:p.playoffSerieBPendente.forcas[playoff.adversario]}};
 if(liga&&t.simulacaoLiga==='principais'){liga.motivoImportancia=importanciaLiga({...liga,clube:t.clube,tabela:tabelaCalendarioTecnico(t),forca:forcaClubeTecnico(t),forcaAdv:liga.adversario?.forca,ligaId:t.liga});liga.automatica=!liga.motivoImportancia;}
 if(liga&&(!copa||liga.data<=copa.data))return liga;
 return copa;
}
/** Próximas rodadas da liga com data (as datas das copas dependem dos sorteios e aparecem quando definidas). */
export function agendaCalendarioTecnico(t,limite=60){
 const p=temCalendarioTecnico(t)?t.temporadaPausada:null;if(!p)return [];
 return p.calendario.slice(p.indice,p.indice+limite).map((adv,i)=>({tipo:'liga',indice:p.indice+i,rodada:p.indice+i+1,data:p.datas[p.indice+i],adversario:adv}));
}
/** Tabela da liga em andamento, com a linha do clube do técnico atualizada. */
export function tabelaCalendarioTecnico(t){
 const p=temCalendarioTecnico(t)?t.temporadaPausada:null;if(!p)return [];
 const jogos=p.confrontos.filter(j=>!j.folga).length,{vitorias=0,empates=0,derrotas=0,golsPro=0,golsContra=0}=p;
 return ordenarClassificacaoTecnico(p.classificacao.map(x=>x.meuClube?{...x,jogos,pontos:vitorias*3+empates,vitorias,empates,derrotas,golsPro,golsContra,saldoGols:golsPro-golsContra}:x));
}
function avancarMundoTecnico(c,data){
 const t=c.tecnico,p=t.temporadaPausada;
 if(!temCalendarioTecnico(t)||!p.mundo||!Number.isFinite(data))return c;
 return {...c,tecnico:{...t,temporadaPausada:{...p,mundo:avancarCalendarioLigasRapido(p.mundo,data)}}};
}
const ESTRATEGIA_PADRAO_COPA=d=>d?.penaltis?'canto':'controlar';
const ESTRATEGIAS_LIGA=new Set(INTERVENCOES_TECNICO.map(x=>x.id));
function registrarRecenteTecnico(c,jogo){
 if(!jogo)return c;const t=c.tecnico;
 const historia=t.modalidade==='historia'&&t.motorTecnicoVersao===2;
 const registro=historia&&jogo.partidaId?{...jogo,cargaFisicaHistoria:cargaDaPartidaHistoria(jogo,t.clube)}:jogo;
 const recentes=(t.calendarioRecentes||[]).filter(x=>x.ano===t.ano&&(!historia||!registro.partidaId||x.partidaId!==registro.partidaId));
 const medico=historia?registrarLesoesHistoria(aplicarTreinoProjetadoHistoria(t,registro.escalacao?.treinoHistoria),registro):t;
 const convivencia=historia?registrarConvivenciaHistoria(medico,registro):medico;
 // Registrar somente treino já aceito pelo motor médico, não a prévia rejeitada.
 const treino=registro.escalacao?.treinoHistoria;
 const confirmado=treino&&medico.ultimoTreinoHistoria?.chave===treino.chave?registro:{...registro,escalacao:{...registro.escalacao,treinoHistoria:null}};
 const acompanhamento=historia?registrarConfrontoTecnicoF15(registrarAcompanhamentoMensalF2(convivencia,confirmado),registro):convivencia;
 const individual=historia?registrarExposicaoIndividualF5(c,acompanhamento,confirmado):acompanhamento;
 const saldo=historia?registrarSaldoMensalF2(c,individual,registro):individual;
 const registrado={...c,tecnico:{...saldo,calendarioRecentes:[registro,...recentes].slice(0,8)}};
 return historia?avancarMandatoDiretorF7(c,aplicarPilotoEvolucaoMensalF2(avancarMissoesScoutingF7(c,registrado,registro)),registro):registrado;
}
/** Um passo do calendário. Devolve {c, jogou, data, tipo} ou null. */
function passoCalendarioTecnico(c,estrategia,rng,manualLigaHistoria=null){
 if(!manualLigaHistoria)c=aplicarPilotoEvolucaoMensalF2(c);
 const t=c.tecnico,prox=proximoCompromissoTecnico(t);if(!prox)return null;
 if(prox.tipo==='playoff'){
  const p=t.temporadaPausada,pendente=p.playoffSerieBPendente;
  const passo=avancarPlayoffSerieB(pendente,prox.chave,ESTRATEGIAS_LIGA.has(estrategia)?estrategia:'manter');
  if(!passo)return null;
  const j=passo.jogo,pro=prox.casa?j.golsCasa:j.golsFora,contra=prox.casa?j.golsFora:j.golsCasa;
  const confronto=passo.resultadoFinal?.confrontos[pendente.chave];
  let novo={...c,tecnico:{...t,temporadaPausada:{...p,playoffSerieBPendente:passo.estado,...(passo.resultadoFinal?{playoffsSerieB:passo.resultadoFinal}:{})}}};
  if(passo.resultadoFinal)novo=simularTemporadaTecnico(novo,rng,{calendario:true,pararNaRodada:p.indice});
  novo=registrarRecenteTecnico(novo,{...j,ano:t.ano,data:prox.data,rodada:prox.rodada,competicao:'Playoffs da Série B',resultado:pro>contra?'V':pro<contra?'D':'E',forcaCasa:pendente.forcas[j.casa]??55,forcaFora:pendente.forcas[j.fora]??55,motivoImportancia:prox.motivoImportancia,playoff:{fase:prox.fase,melhorCampanha:prox.melhorCampanha,ida:prox.ida,confronto:confronto||null}});
  return {c:novo,jogou:true,data:prox.data,tipo:'playoff'};
 }
 if(prox.tipo==='liga'){
  const p=t.temporadaPausada,escolha=!prox.adversario.folga&&ESTRATEGIAS_LIGA.has(estrategia)&&estrategia!=='manter'?estrategia:undefined;
  let novo=simularTemporadaTecnico({...c,tecnico:{...t,temporadaPausada:{...p,escolha}}},rng,{calendario:true,pararNaRodada:p.indice+1,manualLigaHistoria});
  const j=novo.tecnico.temporadaPausada?.confrontos?.at(-1)||novo.tecnico.temporadas?.at(-1)?.confrontos?.at(-1);
  if(!prox.adversario.folga&&j)novo=registrarRecenteTecnico(novo,{ano:t.ano,data:prox.data,competicao:'liga',rodada:prox.rodada,casa:j.casa?t.clube:j.nome,fora:j.casa?j.nome:t.clube,golsCasa:j.casa?j.golsPro:j.golsContra,golsFora:j.casa?j.golsContra:j.golsPro,resultado:j.resultado,forcaCasa:j.casa?j.forcaUsuario:j.forca,forcaFora:j.casa?j.forca:j.forcaUsuario,...j.registroPartida,...(escolha?{estrategia:escolha}:{}),...(j.probabilidades?{probabilidades:j.probabilidades}:{})});
  return {c:novo,jogou:!prox.adversario.folga,data:prox.data,tipo:'liga'};
 }
 if(prox.tipo==='marco')return {c:resolverCopaEscolhaTecnico(c,prox.chave,'continuar'),jogou:false,data:prox.data,tipo:'marco'};
 const d=prox.decisao,opcao=!d?'continuar':d.penaltis?ESTRATEGIA_PADRAO_COPA(d):(estrategia&&!ESTRATEGIAS_LIGA.has(estrategia)?estrategia:ESTRATEGIA_PADRAO_COPA(d));
 let novo=resolverCopaEscolhaTecnico(c,prox.chave,opcao,manualLigaHistoria?.tipo==='copa'?manualLigaHistoria:null);
 if(novo===c)return null;
 if(d&&!d.penaltis&&!(t.modalidade==='historia'&&t.motorTecnicoVersao===2)){
  const agenda=novo.tecnico.copasEmJogo,cp=agenda?.campeonatos.find(x=>x.seed===prox.campanha.seed),r=cp?.resultado,j=r?.jogoExibido||r?.jogo;
  if(j)novo=registrarRecenteTecnico(novo,{ano:t.ano,data:prox.data,competicao:prox.campanha.nome,tipoCompeticao:prox.campanha.tipo,fase:d.fase,casa:j.casa,fora:j.fora,golsCasa:j.golsCasa,golsFora:j.golsFora,...(j.partidaId?{partidaId:j.partidaId,cronologia:j.cronologia,escalacao:j.escalacao,...(t.modalidade==='historia'&&t.motorTecnicoVersao===2?{cargaFisicaHistoria:cargaDaPartidaHistoria(j,t.clube)}:{})}:{}),
   resultado:r.penaltisPendentes?'E':r.venceu?'V':r.empate?'E':'D',...(estrategia&&!ESTRATEGIAS_LIGA.has(estrategia)?{estrategia}:{})});
 }
 return {c:novo,jogou:!!d&&!d.penaltis,data:prox.data,tipo:'copa'};
}
/**
 * Avança o calendário da temporada.
 *  - {modo:'jogar', estrategia}: joga a próxima partida com a estratégia escolhida.
 *  - {modo:'pular'}: joga a próxima partida com a estratégia padrão.
 *  - {modo:'ate', data}: simula, sem paradas, tudo o que acontece antes da data (Infinity = fim da temporada).
 * Partidas sem escolha seguem o padrão: plano habitual na liga e "Controlar o jogo" nas copas.
 */
// Posições antes da rodada, para a classificação mostrar quem subiu e quem caiu.
function posicoesAntesLiga(t){
 if(!t.temporadaPausada)return {};
 const tabela=tabelaCalendarioTecnico(t)||[];
 if(!tabela.some(l=>(l.jogos||0)>0))return {};
 return {posicoesAntes:Object.fromEntries(tabela.filter(l=>l?.nome&&Number.isFinite(l.posicao)).map(l=>[l.nome,l.posicao]))};
}
function apresentarLigaHistoria(atual,t,antes,estrategia){
 const resultado=atual.tecnico.calendarioRecentes?.find(j=>j.competicao===(antes.tipo==='playoff'?'Playoffs da Série B':'liga')&&j.ano===t.ano&&j.rodada===antes.rodada);
 if(!resultado)return atual;
 return {...atual,tecnico:{...atual.tecnico,resultadoLigaPendente:{resultado:{...resultado,...(antes.motivoImportancia?{motivoImportancia:antes.motivoImportancia}:{})},dados:{ano:t.ano,clube:t.clube,ligaId:t.liga,nomeLiga:competicaoTemporadaTecnico({clube:t.clube,liga:t.liga}),tabela:atual.tecnico.temporadaPausada?tabelaCalendarioTecnico(atual.tecnico):(atual.tecnico.temporadas.at(-1)?.classificacao||[]),totalJogos:t.temporadaPausada?.calendario?.filter(x=>!x.folga).length??38,...posicoesAntesLiga(t)},estrategia}}};
}
export function avancarCalendarioTecnico(c,acao={},rng=sorteio){
 const t=c.tecnico;
 const manual=t.partidaManualHistoria;
 if(janelaIntermediariaAtivaHistoria(t))return acao.modo==='fecharJanelaIntermediariaHistoria'?{...c,tecnico:fecharJanelaIntermediariaHistoria(t)}:c;
 if(manual){
  const prox=proximoCompromissoTecnico(t);
  const copa=manual.tipo==='copa';
  if(t.modalidade!=='historia'||(copa?prox?.tipo!=='copa'||manual.chave!==prox.chave:prox?.tipo!=='liga'||manual.chave!==chaveLigaManualHistoria(t,prox))||acao.chave!==manual.chave)return c;
  if(acao.modo==='decidirManualHistoria'){
   if(acao.minuto!==manual.sessao.estado.ate)return c;
   return {...c,tecnico:{...t,partidaManualHistoria:{...manual,sessao:decidirSessaoPartidaHistoria(manual.sessao,acao.decisao,c.mundo)}}};
  }
  if(acao.modo!=='avancarManualHistoria'||acao.minuto!==manual.sessao.estado.ate)return c;
  const limite=manual.sessao.estado.limiteManual??90;
  let sessao=avancarSessaoPartidaHistoria(manual.sessao,Math.min(limite,manual.sessao.estado.ate+15));
  if(copa&&sessao.estado.ate===90&&copaExigeProrrogacaoHistoria(prox.campanha,sessao))sessao=iniciarProrrogacaoManualHistoria(sessao);
  if(!sessao.estado.encerramento&&sessao.estado.ate<(sessao.estado.limiteManual??90))return {...c,tecnico:{...t,partidaManualHistoria:{...manual,sessao}}};
  const {partidaManualHistoria,...tecnico}=t;
  const passo=passoCalendarioTecnico({...c,tecnico},manual.estrategia,rng,{...manual,sessao});
  if(!passo?.jogou)throw new Error('Resultado manual não registrado. A partida anterior foi preservada.');
  const avancado=avancarMundoTecnico(passo.c,passo.data);
  return copa?avancado:apresentarLigaHistoria(avancado,t,prox,manual.estrategia);
 }
 if(acao.modo==='planoTreinoHistoria'){
  if(t.fase!=='calendario'||t.resultadoLigaPendente)return c;
  const prox=proximoCompromissoTecnico(t);if(!prox||!['liga','copa'].includes(prox.tipo)||prox.decisao?.penaltis)return c;
  const tecnico=definirPlanoTreinoHistoria(t,acao.plano);return tecnico===t?c:{...c,tecnico};
 }
 if(acao.modo==='iniciarManualHistoria'){
  const prox=proximoCompromissoTecnico(t);
  if(!prox||!['liga','copa'].includes(prox.tipo)||acao.chave!==(prox.tipo==='copa'?prox.chave:chaveLigaManualHistoria(t,prox)))return c;
  const atualizado=aplicarPilotoEvolucaoMensalF2(c),proximoAtualizado=proximoCompromissoTecnico(atualizado.tecnico);
  const partidaManualHistoria=prox.tipo==='copa'?prepararSessaoCopaTecnicoHistoria(atualizado,proximoAtualizado):prepararSessaoLigaHistoria(atualizado,proximoAtualizado);
  return partidaManualHistoria?{...atualizado,tecnico:{...atualizado.tecnico,partidaManualHistoria}}:c;
 }
 if(acao.modo==='decidirManualHistoria'||acao.modo==='avancarManualHistoria')return c;
 if(acao.modo==='confirmarResultadoLiga'){
  if(!t.resultadoLigaPendente)return c;
  const {resultadoLigaPendente,...tecnico}=t;const novo=aplicarPilotoEvolucaoMensalF2({...c,tecnico});return t.simulacaoLiga==='principais'?avancarCalendarioTecnico(novo,{modo:'principais',pausarMercadoHistoria:acao.pausarMercadoHistoria},rng):novo;
 }
 if(t.resultadoLigaPendente)return c;
 if(acao.modo==='ritmoLiga'){
  if(!['principais','jogo-a-jogo'].includes(acao.ritmo))return c;
  const novo={...c,simulacaoLiga:acao.ritmo,tecnico:{...t,simulacaoLiga:acao.ritmo}};
  return acao.ritmo==='principais'?avancarCalendarioTecnico(novo,{modo:'principais',pausarMercadoHistoria:acao.pausarMercadoHistoria},rng):novo;
 }
 const antes=acao.apresentarResultado&&acao.modo==='jogar'?proximoCompromissoTecnico(t):null;
 let atual=c,ultimaData=null,jogou=false;const modo=acao.modo||'pular';
 for(let guarda=0;guarda<4000;guarda++){
  const prox=proximoCompromissoTecnico(atual.tecnico);
  if(!prox)break;
  if(acao.pausarMercadoHistoria===true&&!(jogou&&['liga','playoff'].includes(antes?.tipo))){const janela=pausaJanelaIntermediariaHistoria(atual.tecnico,prox);if(janela&&(modo!=='ate'||janela.data<acao.data)){atual={...atual,tecnico:{...atual.tecnico,janelaIntermediariaHistoria:janela}};ultimaData=Math.max(ultimaData??janela.data,janela.data);break;}}
  if(modo==='verificarJanelaHistoria')break;
  if(modo==='principais'&&!(prox.tipo==='liga'&&prox.automatica)&&!(prox.tipo==='copa'&&prox.campanha.gruposSincronizadosHistoria&&rodadaAutomaticaCopa(prox.campanha)))break;
  if(modo==='ate'&&prox.data>=acao.data)break;
  // Depois de um jogo, só conclui o que pertence a ele (pênaltis, tela de resultado da copa).
  if(modo!=='ate'&&modo!=='principais'&&jogou&&!(prox.tipo==='copa'&&((!prox.decisao&&!rodadaAutomaticaCopa(prox.campanha))||prox.decisao?.penaltis)))break;
  const passo=passoCalendarioTecnico(atual,modo==='jogar'&&!jogou?acao.estrategia:null,rng);
  if(!passo)break;
  atual=passo.c;ultimaData=passo.data;if(modo==='principais')atual=avancarMundoTecnico(atual,ultimaData);if(passo.jogou)jogou=true;
 }
 if(ultimaData!=null)atual=avancarMundoTecnico(atual,ultimaData);
 if(['liga','playoff'].includes(antes?.tipo)&&!antes.adversario?.folga&&jogou){
  atual=apresentarLigaHistoria(atual,t,antes,acao.estrategia);
 }
 return atual;
}
/** Começa a temporada no calendário contínuo (sem simular nenhum jogo ainda). */
/** V6: fecha o mesmo calendário oficial em uma única ação, sem simulação paralela. */
export function simularAnoCompletoTecnico(c,{chave,opcao}={},rng=geradorTecnico(`${c.codigo||c.nome}|${c.tecnico?.ano}|temporada-anual-v6`)){
 const t=c?.tecnico;
 if(!t||t.fase!=='pretemporada'||t.copasEmJogo||t.temporadaPausada||t.andamento?.jogos||t.andamento?.rodadas||t.reuniaoPendente||t.demitido||t.desempregado||carreiraTecnicoEncerrada(t,c.idade))return c;
 const opcoes={interativo:true,copasInterativas:true,calendario:true};
 let atual=chave?escolherPretemporadaRapidaTecnico(c,chave,opcao,rng,opcoes):iniciarCalendarioTecnico(c,null,rng);
 if(atual===c||atual.tecnico.fase==='pretemporada')return atual;
 atual=avancarCalendarioTecnico(atual,{modo:'ate',data:Infinity},rng);
 if(atual.tecnico.copasEmJogo||atual.tecnico.temporadaPausada||atual.tecnico.fase!=='resultado'||atual.tecnico.temporadas.length!==(t.temporadas||[]).length+1)throw Error('A temporada anual não foi concluída. O save anterior foi preservado.');
 return atual;
}

export function iniciarCalendarioTecnico(c,opcaoId,rng=sorteio){
 return jogarTemporadaExpressaTecnico(c,opcaoId,rng,{interativo:true,copasInterativas:true,calendario:true});
}

export function comprarMelhoriaTecnico(c,id){
 if(!c?.tecnico)throw new Error('Carreira de treinador indisponível.');
 return comprarItemLojaTecnico(c,id,calcularOvrTecnico(c.tecnico),forcaClubeTecnico(c.tecnico),c.tecnico.salario??salarioTecnico(c.tecnico));
}

/** Escolhas de copa só atualizam a campanha guardada; nunca simulam outra liga. */
export function resolverCopaEscolhaTecnico(c,chave,opcao,manual=null){
 if(c?.tecnico?.partidaManualHistoria||janelaIntermediariaAtivaHistoria(c?.tecnico))return c;
 const t=c.tecnico,agenda=t.copasEmJogo,cp=agenda?.campeonatos?.[agenda.indice],d=decisaoCopa(cp);
 // A tela de copa não pode jogar antes da rodada de liga que o relógio
 // confirmou como próxima. Mantém os atalhos legados fora de História V2.
 if(t.modalidade==='historia'&&t.motorTecnicoVersao===2&&temCalendarioTecnico(t)){
  const prox=proximoCompromissoTecnico(t);
  if(!prox||!['copa','marco'].includes(prox.tipo)||prox.chave!==chave||t.resultadoLigaPendente)return c;
 }
 const origem=manual?c:aplicarPilotoEvolucaoMensalF2(c);
 let novo=aplicarCopaTecnico(origem,chave,opcao,manual);if(novo===origem)return c;
 // A escolha direta pela tela e a simulação pelo calendário compartilham a carga.
 if(t.modalidade==='historia'&&t.motorTecnicoVersao===2&&d&&!d.penaltis&&d.chave===chave&&Number.isFinite(agenda?.dataAtual)){
  const r=novo.tecnico.copasEmJogo?.campeonatos?.find(x=>x.seed===cp.seed)?.resultado,j=r?.jogoExibido||r?.jogo;
  if(j?.partidaId)novo=registrarRecenteTecnico(novo,{ano:t.ano,data:agenda.dataAtual,competicao:cp.nome,tipoCompeticao:cp.tipo,fase:d.fase,casa:j.casa,fora:j.fora,golsCasa:j.golsCasa,golsFora:j.golsFora,partidaId:j.partidaId,cronologia:j.cronologia,escalacao:j.escalacao,...(j.dinamicaHistoria?.pilotoPosseF3?{dinamicaHistoria:j.dinamicaHistoria}:{}),cargaFisicaHistoria:cargaDaPartidaHistoria(j,t.clube),resultado:j.golsCasa===j.golsFora?'E':(j.golsCasa>j.golsFora?j.casa:j.fora)===t.clube?'V':'D',estrategia:opcao});
 }
 novo=reavaliarDiretoriaTecnico(novo);
 if(!novo.tecnico.copasEmJogo){novo.tecnico=comMetas({...novo.tecnico,propostas:gerarPropostasTecnico(novo.tecnico,geradorTecnico(`${novo.tecnico.ano}|${novo.tecnico.clube}|copas-encerradas`))});}
 return registrarHistoriaTecnico(novo);
}

/** Abre o mesmo cadastro de atletas usado pela simulação e pelo arquivo. */
export function prepararElencoTecnico(c){
 if(!c?.tecnico?.clube||c.tecnico.tipoEquipe==='selecao')return c;
 const t=c.tecnico;if(t.fase!=='pretemporada'||t.copasEmJogo||t.andamento?.jogos||t.andamento?.rodadas||t.temporadaPausada)return c;
 const preparado=prepararGestaoTecnico({...c,mundo:c.mundo||gerarMundoJogadores(geradorTecnico(`${c.codigo||c.nome}|elenco-unificado`))});
 const inicio=registrarInicioFormacaoF11(preparado.tecnico,preparado.mundo?.jogadores);
 const estado=Object.keys(inicio).length?{...preparado.tecnico,...inicio}:preparado.tecnico;
 if(estado.propostasFormacaoF11?.clube===estado.clube&&estado.propostasFormacaoF11.ano===estado.ano)return estado===preparado.tecnico?preparado:{...preparado,tecnico:estado};
 const propostas=proporMetasFormacaoDiretoriaF11(estado);
 return {...preparado,tecnico:{...estado,...(propostas.length?{propostasFormacaoF11:{clube:estado.clube,ano:estado.ano,propostas}}:{})}};
}
