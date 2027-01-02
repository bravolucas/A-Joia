import "./SelecaoOvrSignature.css";
import "./ResumoSignature.css";
import "./ArenaSignature.css";
import "./SecundariasSignature.css";
import PersonagemCinematico from "../comum/PersonagemCinematico.jsx";
import "./LegadoSignature.css";
import "./TrajetoriaSignature.css";
import "./EstanteSignature.css";
import {agirPreliminarF12} from '../treinador/listaPreliminarF12.js';
import CenarioDiamond from '../comum/diamond/CenarioDiamond.jsx';
import {estiloCenarioDiamond} from '../comum/diamond/estiloCenarioDiamond.js';
import PainelCarreiraDiamond from '../comum/diamond/PainelCarreiraDiamond.jsx';
import './MercadoSignature.css';
import './CompeticoesSignature.css';
import './DiaDeJogoAtlas.css';
import CentralSignature from './CentralSignature.jsx';
import './EventoDecisaoSignature.css';
import comissaoDecisaoSignature from '../../arte/diamond/r36-comissao-tecnica-1280.webp';
import MeuJogadorSignature from './MeuJogadorSignature.jsx';
import MeuClubeSignature from './MeuClubeSignature.jsx';
import CaixaEntradaSignature from './CaixaEntradaSignature.jsx';
import {projetarComunicados,projetarConversas} from './mensagensCarreira.js';
import CriacaoTecnico from '../treinador/CriacaoTecnico.jsx';
import {SAVE_HISTORIA, SAVE_TREINADOR} from '../simulacao/chavesCarreira.js';
import CentralHistoria2,{LegadoH15} from './historia2/CentralHistoria2.jsx';
import {congelarLegadoH15,consultarLegadoH15} from './historia2/historicoLegado.js';
import {centralHistoria2Disponivel,projetarCentralHistoria2} from './historia2/central.js';
import {historia2Ativa,habilitarHistoria2} from './historia2/contratos.js';
import {iniciarLivroH6} from './historia2/participacao.js';
import {iniciarCicloH} from './historia2/cicloTemporada.js';
import {prepararEscalacaoH} from './historia2/escalacaoLiga.js';
import {iniciarEvolucaoH4} from './historia2/evolucaoEfetiva.js';
import {iniciarSaudeH7} from './historia2/saudeLiga.js';
import {escolherTreinoH7} from './historia2/treinoCalendario.js';
import {escolherFocoTreinoH7} from './historia2/preparacao.js';
import {assinarPatrocinioH13} from './historia2/patrociniosH13.js';
import {escolherRotinaH13} from './historia2/vidaPessoalH13.js';
import {reconhecimentoH15} from './historia2/reconhecimentoH15.js';
import {detalharEscolhaH9} from './historia2/narrativa.js';
import {registrarPrologoH3,registrarSessaoBaseH3,resultadoBaseH3,jogarAmistosoBaseH3,mediaAmistososBaseH3,registrarRecusasBaseH3} from './historia2/formacaoSelecaoFinancas.js';
import BaseH3 from './BaseH3.jsx';
import './Carreiras.css';
import {resumoPenaltis} from '../competicoes/disputaPenaltis.js';
import LigasEmDisputa from '../simulacao/LigasEmDisputa.jsx';
import {prepararElencoTecnico,candidatarTecnico,definirFormacaoTecnico} from '../treinador/tecnico.js';
import {negociarElencoTecnico} from '../treinador/mercadoTecnico.js';
import {RevelacaoTela} from '../comum/efeitos/Movimento.jsx';
import {BotaoMuseuPessoal,MuseuFimCarreira} from '../museu/MuseuPessoal.jsx';
import BotaoHistoria from '../historia/HistoriaFutebol.jsx';
import PortalHistorico from '../historia/PortalHistorico.jsx';
import TextoComLinks,{ProvedorLinks} from '../historia/TextoComLinks.jsx';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import ApresentacaoOficial from '../comum/ApresentacaoOficial.jsx';
import {ChegadaCarreira,PainelProgressaoCarreira,RetrospectivaCarreira} from './ProgressaoCarreiraUI.jsx';
import {camisaInfo,escolherCamisa,sincronizarCamisasSelecao,prepararCamisaSelecao} from './camisasCarreira.js';
import {definirPlanoEspaco,patamarCarreira} from './projetosCarreira.js';
import DecisaoDeJogo from './DecisaoDeJogo.jsx';
import {prepararDecisaoJogo} from './decisaoDeJogo.js';
import {contextoAgenda} from '../competicoes/calendarioCopas.js';
import {limparClassicosAvulsos,atualizarFluxoCopasJogador,etapaAgendaJogador,registrarLanceLegadoJogador,chaveCopaJogador,escolherCopaJogador,concluirEventoJogador,avancarCalendarioJogador,dadosCalendarioJogador,proximoCompromissoJogador} from './copasJogador.js';
import CalendarioTemporada from '../treinador/CalendarioTemporada.jsx';
import CalendarioHistoria from '../treinador/CalendarioHistoria.jsx';
import CopaEscolha,{MarcoLiga} from '../treinador/CopaEscolha.jsx';
import PartidaLiga from '../treinador/PartidaLiga.jsx';
import {iniciarCopaCompartilhada,escolherCopaCompartilhada,chaveCopaCompartilhada} from './copaSelecaoCompartilhada.js';
import {chaveEstadualJogador,escolherEstadualJogador} from './estadualJogador.js';
import {resolverCopaEscolhaTecnico} from '../treinador/tecnico.js';
import {jogosDoGrupo,tabelaGrupoCopa,empateGrupo} from './gruposCopa.js';
import FechamentoTemporada from './FechamentoTemporada.jsx';
import ConvocacaoSelecaoCinema from './ConvocacaoSelecaoCinema.jsx';
import CerimoniaBola from '../comum/CerimoniaBola.jsx';
import {JanelasSignature,FasesTemporada,PainelJornada,EcosDaTemporada,ProjetoOferta,CenasClube,AlbumJornada,PrimeiraSelecao,CelebracaoLance,ReacaoAntigoClube,ConsultaElencoCopa} from './JornadaUI.jsx';
import {mudarPosicao,reinventarVeterano} from './posicoesCarreira.js';
import {ativarAssinatura,definirPreferenciaMercado,legadoNarrativo,projetoOferta,cenaDespedida,reagirReencontro,celebracaoMomento} from './jornadaJogador.js';
import {GeometriaCampo,QuadroMini,BolaTrajeto} from '../comum/CenarioMini.jsx';
import TreinosPretemporada from './TreinosPretemporada.jsx';
import PainelOvr from './PainelOvr.jsx';
import {trocarTreinos,papelDe} from './rapido.js';
import Idolatria from './Idolatria.jsx';
import Personalizacao from '../comum/Personalizacao.jsx';
import LancesCriativos from './LancesCriativos.jsx';
import {MINIS_NOVOS,bonusSuperacao} from './progressaoRapida.js';
import {contextoMomento} from './rapido.js';
import PrimeiroClube from './PrimeiroClube.jsx';
import TelaCriacao from './CriacaoCarreira.jsx';
import LojaJogador from "./LojaJogador.jsx";
import {comprarUpJogador,upJogadorDe,upsAtivosJogador} from "./lojaJogador.js";
import DesafioTemporada from "./DesafioTemporada.jsx";
import "./InterfaceJogo.css";
import "./ModoHistoria.css";
import "../comum/LayoutDesktop.css";
import ConquistasJogador from "./ConquistasJogador.jsx";
import { bloquearRolagem } from "../comum/bloqueioRolagem.js";
import { efeitoLance } from '../comum/som.js';
import { JogadorCampo, RetratoApresentacao, CamisaPremium, SuperficieMini, useCenario } from '../comum/VisualFutebol.jsx';
import { criarIdMuseu } from '../museu/museu.js';
import Icone from "../comum/Icone.jsx";
import CarreiraTecnico from "../treinador/CarreiraTecnico.jsx";
import {agirScoutingHistoria} from "../treinador/scoutingHistoria.js";
import {agirConvivenciaHistoria} from "../treinador/convivenciaHistoria.js";
import { carreiraTecnicoEncerrada, pedirDemissaoTecnico, aposentarTecnico, responderParadaTecnico, resolverFinalTecnico, responderConviteSelecaoTecnico, comprarMelhoriaTecnico, iniciarCarreiraTecnico, iniciarCarreiraTecnicoDireta, iniciarNoClubeIdolo, atualizarPropostasCoerentesTecnico, escolherPretemporadaRapidaTecnico, responderIntervencaoTecnico, tomarDecisaoTecnico, negociarContratoTecnico, passarAnoDesempregado, simularEtapaTecnico, reuniaoEmergenciaTecnico, proximaTemporadaTecnico, jogarTemporadaExpressaTecnico, iniciarCalendarioTecnico, avancarCalendarioTecnico, simularAnoCompletoTecnico } from "../treinador/tecnico.js";
import Lottie from "../comum/Lottie.jsx";
import { tocar, apito, torcida } from "../comum/som.js";
import { ESTILO_BASE, BotaoSom } from "../comum/EstiloRapido.jsx";
export { ESTILO_BASE, BotaoSom };
import React, { useEffect, useMemo, useRef, useState } from "react";
import { clonarEstado } from "../simulacao/clonarEstado.js";
const SEM_ELENCO = Object.freeze([]);
import { createPortal } from "react-dom";
import confetti from "canvas-confetti";
import { ARTE, ARTE_EVENTO, logoCompeticao, bandeiraDe, escudoDe } from "../comum/arte.js";
import { POSICOES, NACIONALIDADES, PERSONALIDADES, EMPRESARIOS, EMOJI_NACIONALIDADE } from "../dados/data.js";
import { Gema, ClubDot, Brasao, Confetti, ApresentacaoNovoClube, FreeKickMini, PasseMini } from "../comum/components.jsx";
import JanelaTransferenciasH8,{ConfirmacaoJanelaH8} from './JanelaTransferenciasH8.jsx';
import {passagensTemporada,trocouNoMeio} from './passagensTemporada.js';
import {abrirJanelaH8,negociarJanelaH8,decidirJanelaH8} from './rapido.js';
import { calcularSucessoFalta, tipoResultadoFalta } from "../comum/lib.js";
import { TacaCompeticao } from "../comum/trofeus.jsx";
import {
  criarJogador, jogarTemporada, aplicarMomento, fecharTemporada, sortearEvento, resolverEvento, janelaExtra,
  precisaEscolherTraco, opcoesDeTraco, escolherTraco, tracoDe, podeAposentar, aposentadoriaForcada, aposentar,
  calcularLegado, NIVEIS_LEGADO, statusNoClube, valorMercado, formatarValor, ovrDe, clubeDe, ligaDe, posicaoDe, nacDe, personaDe,
  textoCompartilhar, salvarRapidoConfirmado, carregarRapido, NACS_DESTAQUE, IDADES_TRACO, anoDeCopa, anoDeContinentalSelecao,
  nomeCopaContinental, chancePenalti, ORIGENS_RAPIDO, origemDe, FOCOS, focoDe, definirFoco,
  escolherPretemporada,
  iniciarNegociacao, ajustarNegociacao, fecharNegociacao, CAMPOS_NEGOCIACAO, fama_negociador, chancePedidoNegociacao, trocarSalarioPorLuvas, efeitoTrocaLuvas, TROCAS_LUVAS,
  comprarInvestimento, caminhosPosCarreira, escolherPosCarreira,
  bonusPrecisaoLoja, chanceMomento, miniDaPosicao, ehPremioIndividual, titulosDoClube, titulosDaSelecao, vagasDaLiga, ehSegundaDivisao, PES, peDe, RITMOS, ritmoDe, numeroDe, NUMERO_PADRAO, opcoesClubeInicial, estadoMental,
  eventoDaJanela, segundoEvento, anoDeDecisao, eventoImpasse, valorAtual, comparaSalario, textoEmoji, efeitosDaDecisao, LIGAS_EMPRESARIO, pedirLiga, deveTerColetiva, gerarColetiva, responderColetiva, codigoDoDia, dadosDoDia, resolverDesafio, desafioPendente, dataDoCodigo, normalizarCodigo, lerHall, registrarNoHall, duelo,
  noticiasDaTemporada, retrospectoRivalidade, caminhoSelecao, interesseMercado, sinalizarInteresse, receberRetornosEmpresario,
  copaPendente, opcoesCopa, jogarCopa, pessoasDoRecorde,
} from "./rapido.js";

/* Estilo do seletor de modos e do Modo Rápido. Inclui as animações que as
   cenas reaproveitadas do Modo Carreira (apresentação no clube, confete) usam. */


const ATTR_LABEL = { velocidade: "VEL", finalizacao: "FIN", passe: "PAS", drible: "DRI", defesa: "DEF", fisico: "FIS" };
const ROTULO_TIPO = { estadual:"Estaduais", liga: "Ligas nacionais", copa: "Copas nacionais", continental: "Continentais", mundial: "Mundiais de Clubes", copaMundo: "Copas do Mundo", continentalSelecao: "Copas continentais (seleção)", bolaOuro: "Bolas de Ouro", botaOuro: "Botas de Ouro", segunda: "Segundas divisões" };
const ORDEM_TIPOS = ["bolaOuro", "botaOuro", "copaMundo", "continentalSelecao", "mundial", "continental", "liga", "copa", "segunda", "estadual"];
/* Títulos agrupados pelo nome da competição (Libertadores, Champions League, Brasileirão...), na ordem de importância */
function agruparTitulos(lista) {
  const grupos = [];
  ORDEM_TIPOS.forEach((tipo) => {
    lista.filter((x) => x.tipo === tipo).forEach((x) => {
      const nome = x.nome || ROTULO_TIPO[tipo];
      const g = grupos.find((y) => y.tipo === tipo && y.nome === nome);
      if (g) { g.n += 1; if(x.ano!=null&&!g.anos.includes(x.ano))g.anos.push(x.ano); } else grupos.push({ tipo, nome, n: 1, anos: x.ano!=null?[x.ano]:[] });
    });
  });
  return grupos;
}
const RISCO = {
  seguro: { label: "Seguro", cor: "#BCEAFF", bg: "rgba(155,222,255,.14)" },
  equilibrado: { label: "Equilibrado", cor: "#8DB4F5", bg: "rgba(46,111,224,.16)" },
  arriscado: { label: "Arriscado", cor: "#F0A99E", bg: "rgba(227,107,91,.16)" },
};

function Barra({ valor, cor = "#9BDEFF" }) {
  return (
    <div className="h-1.5 rounded-full bg-[#222926] overflow-hidden">
      <div className="h-full rounded-full" style={{ width: `${Math.max(4, Math.min(100, valor))}%`, background: cor, transition: "width .8s ease" }} />
    </div>
  );
}

/* bandeira do país (SVG); sem arquivo, cai no emoji */
function Bandeira({ nac, size = 20, className = "" }) {
  const src = bandeiraDe(nac);
  if (!src) return <span className={`leading-none ${className}`} style={{ fontSize: size * 0.8 }}>{EMOJI_NACIONALIDADE[nac] || "🌎"}</span>;
  return <img src={src} alt={nacDe(nac)?.label || nac} className={`inline-block shrink-0 object-cover ${className}`} style={{ width: size, height: Math.round(size * 0.75), borderRadius: Math.max(2, size / 9), boxShadow: "0 0 0 1px rgba(255,255,255,.12), 0 1px 3px rgba(0,0,0,.4)" }} draggable="false" />;
}
const Escudo = ({ nome, size = 24 }) => <ClubDot club={clubeDe(nome)} size={size} />;

/* Bola de Ouro (desenho próprio: uma bola dourada simples) */
function BolaDourada({ size = 80 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: "drop-shadow(0 0 16px rgba(244,208,63,.65))" }} aria-hidden="true">
      <defs><radialGradient id="bolaOuroG" cx="35%" cy="30%"><stop offset="0%" stopColor="#FFF3B0" /><stop offset="55%" stopColor="#E3B93B" /><stop offset="100%" stopColor="#8E6F00" /></radialGradient></defs>
      <circle cx="50" cy="50" r="44" fill="url(#bolaOuroG)" />
      <polygon points="50,30 63,40 58,56 42,56 37,40" fill="#9C7A12" opacity=".75" />
      {[[50, 30, 50, 8], [63, 40, 84, 33], [58, 56, 72, 75], [42, 56, 28, 75], [37, 40, 16, 33]].map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#9C7A12" strokeWidth="2.5" opacity=".6" />)}
    </svg>
  );
}

/* Bota de Ouro: chuteira dourada desenhada para o jogo */
function BotaDourada({ size = 80 }) {
  const id = `bota${size}`;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="shrink-0" aria-hidden="true" style={{ filter: `drop-shadow(0 ${Math.max(2, size / 25)}px ${Math.max(3, size / 8)}px rgba(235,197,87,.45))` }}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF1B8" /><stop offset=".45" stopColor="#E3B93B" /><stop offset="1" stopColor="#8E6F00" /></linearGradient></defs>
      <path d="M22 18 h26 l4 30 q26 4 34 16 q4 8 -4 12 H24 q-8 0 -8 -8 Z" fill={`url(#${id})`} stroke="#6B5200" strokeWidth="2" />
      <path d="M48 26 l8 4 M47 33 l9 4 M46 40 l10 4" stroke="#6B5200" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M20 76 H82" stroke="#6B5200" strokeWidth="3" />
      {[30, 44, 58, 72].map((x) => <rect key={x} x={x - 3} y="77" width="6" height="8" rx="1.5" fill="#8E6F00" />)}
      <rect x="26" y="88" width="50" height="7" rx="2" fill="#30475D" />
    </svg>
  );
}

function IconeTitulo({ tipo, size = 40, nome = null }) {
  // prêmios individuais: imagem do troféu se existir em arte/competicoes/, senão o desenho do jogo
  const premio = tipo === "bolaOuro" ? logoCompeticao("Bola de Ouro") : tipo === "botaOuro" ? logoCompeticao("Bota de Ouro") : null;
  if (premio) return <img src={premio} alt="" aria-hidden="true" className="shrink-0 object-contain select-none" draggable="false" style={{ width: size, height: size * 1.2, filter: "drop-shadow(0 2px 6px rgba(0,0,0,.5))" }} />;
  if (tipo === "bolaOuro") return <BolaDourada size={size} />;
  if (tipo === "botaOuro") return <BotaDourada size={size} />;
  return <TacaCompeticao tipo={tipo} size={size} nome={nome} />;
}


/* ---------- painel de carreira (como no Copero): cartão no topo + ano a ano ---------- */
const corOvr = (o) => (o >= 85 ? "#D8B44A" : o >= 78 ? "#BCEAFF" : o >= 70 ? "#2E6FE0" : "#879EB4");
function useOvrAnimado(ovr) {
  const [mostrado, setMostrado] = useState(ovr);
  const [delta, setDelta] = useState(null);
  const anterior = useRef(ovr);
  useEffect(() => {
    const de = anterior.current;
    anterior.current = ovr;
    if (de === ovr) return undefined;
    setDelta({ d: ovr - de, k: Date.now() });
    const t0 = performance.now(), dur = 700;
    let raf;
    const passo = (t) => {
      const f = Math.min(1, (t - t0) / dur);
      setMostrado(Math.round(de + (ovr - de) * (1 - Math.pow(1 - f, 3))));
      if (f < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [ovr]);
  return [mostrado, delta];
}

/* comemorações com canvas-confetti (ISC): chuva de papel nas cores do clube, fogos e estrelas */
const semMovimento = () => { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; } };
export function festejar(tipo = "titulo", cores = ["#EBC557", "#FFFFFF", "#9BDEFF"]) {
  if (semMovimento()) return;
  const base = { colors: cores, zIndex: 80, disableForReducedMotion: true };
  try {
    if (tipo === "chuva") {
      const fim = Date.now() + 1600;
      (function quadro() {
        confetti({ ...base, particleCount: 4, angle: 60, spread: 60, origin: { x: 0, y: 0.7 } });
        confetti({ ...base, particleCount: 4, angle: 120, spread: 60, origin: { x: 1, y: 0.7 } });
        if (Date.now() < fim) requestAnimationFrame(quadro);
      })();
    } else if (tipo === "fogos") {
      [0, 350, 700].forEach((t, i) => setTimeout(() => confetti({ ...base, particleCount: 70, spread: 360, startVelocity: 28, ticks: 70, gravity: 0.6, origin: { x: 0.25 + i * 0.25, y: 0.3 + (i % 2) * 0.1 } }), t));
    } else if (tipo === "estrelas") {
      confetti({ ...base, particleCount: 40, spread: 360, startVelocity: 22, ticks: 80, gravity: 0.4, shapes: ["star"], scalar: 1.3, origin: { x: 0.5, y: 0.35 } });
    } else {
      confetti({ ...base, particleCount: 120, spread: 80, startVelocity: 45, origin: { x: 0.5, y: 0.65 } });
    }
  } catch { /* sem canvas */ }
}

/* liga e desliga os sons do jogo */


/* vibração curta no celular (onde o navegador permite) */
export const vibrar = (p = 30) => { try { navigator.vibrate?.(p); } catch { /* sem suporte */ } };

/* Avatar genérico do jogador: manequim com volume (sem rosto), vestindo a camisa do clube com o escudo no peito */
function AvatarJogador({ clube, size = 72, numero = null }) {
  const cor = clube?.cor || "#9BDEFF";
  const claro = lumi(cor) > 0.62;
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const escudo = clube ? escudoDe(clube.nome) : null;
  const tronco = "M20 220 L24 178 Q28 156 56 148 L82 142 Q100 156 118 142 L144 148 Q172 156 176 178 L180 220 Z";
  return (
    <svg viewBox="0 0 200 220" width={size} height={size * 1.1} className="shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id={`p${id}`} cx="38%" cy="30%" r="75%"><stop offset="0" stopColor="#ECE7E1" /><stop offset=".45" stopColor="#BFB8B0" /><stop offset=".85" stopColor="#7E776F" /><stop offset="1" stopColor="#5A544E" /></radialGradient>
        <linearGradient id={`n${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6A645D" /><stop offset=".6" stopColor="#A39C94" /></linearGradient>
        <linearGradient id={`c${id}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity=".45" /><stop offset=".3" stopColor="#000" stopOpacity="0" /><stop offset=".45" stopColor="#fff" stopOpacity=".22" /><stop offset=".7" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".5" /></linearGradient>
        <linearGradient id={`v${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".18" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".38" /></linearGradient>
        <filter id={`b${id}`}><feGaussianBlur stdDeviation="2.5" /></filter>
        <clipPath id={`t${id}`}><path d={tronco} /></clipPath>
      </defs>
      <path d="M84 118 Q84 140 78 150 L122 150 Q116 140 116 118 Z" fill={`url(#n${id})`} />
      <ellipse cx="100" cy="142" rx="22" ry="8" fill="#000" opacity=".28" filter={`url(#b${id})`} />
      <path d={tronco} fill={cor} />
      <g clipPath={`url(#t${id})`}><path d={tronco} fill={`url(#c${id})`} /><path d={tronco} fill={`url(#v${id})`} /></g>
      <path d="M82 142 Q100 160 118 142" fill="none" stroke={claro ? "#1E293B" : "#fff"} strokeOpacity=".55" strokeWidth="5" />
      <path d="M56 148 Q50 175 52 220 M144 148 Q150 175 148 220" stroke="#000" strokeOpacity=".18" strokeWidth="3" fill="none" />
      {escudo ? <image href={escudo} x="118" y="168" width="26" height="26" preserveAspectRatio="xMidYMid meet" />
        : numero != null && <text x="131" y="190" textAnchor="middle" fontFamily="Inter, system-ui" fontWeight="900" fontSize="20" fill={claro ? "#111" : "#fff"} fillOpacity=".9">{numero}</text>}
      <ellipse cx="62" cy="88" rx="6" ry="11" fill="#9D968E" /><ellipse cx="138" cy="88" rx="6" ry="11" fill="#7B746D" />
      <ellipse cx="100" cy="82" rx="38" ry="46" fill={`url(#p${id})`} />
      <ellipse cx="86" cy="58" rx="14" ry="9" fill="#fff" opacity=".25" filter={`url(#b${id})`} />
      <path d="M76 104 Q100 122 124 104" stroke="#000" strokeOpacity=".08" strokeWidth="6" fill="none" filter={`url(#b${id})`} />
    </svg>
  );
}

/* camisa de costas nas cores do clube, com o sobrenome e o número (cartão do topo) */
function CamisaMini({ cor="#9BDEFF", clube, nome="", numero=9, size=44 }) {return <span style={{width:size,height:size,display:'inline-block',flexShrink:0}}><CamisaPremium nome={clube} cor={cor} numero={numero} sobrenome={nome.trim().split(/\s+/).at(-1).toUpperCase()}/></span>;}

function CartaoCarreira({ atlas=false, c, onSair, onEstante, onFicha, onOvr, contadorPulsa, recorde, etapa }) {
  const ovr = ovrDe(c);
  const [mostrado, delta] = useOvrAnimado(ovr);
  useEffect(() => { if (delta?.d > 0) vibrar(25); }, [delta?.k]);
  const clube = clubeDe(c.emprestimo?.destino || c.clubeNome);
  const cor = corOvr(ovr);
  const semClube = c.temporadas.length === 0 && !c.flags?.baseEscolhida;
  const overall=(
        <button type="button" onClick={onOvr} key={`ovr-${delta?.k||0}`} className={`cp cp-ovr relative w-[70px] shrink-0 rounded-2xl flex flex-col items-center justify-center ${delta ? "rp-ovr-brilho" : ""}`}
          style={{ "--brilho": delta ? (delta.d > 0 ? "rgba(27,194,138,.55)" : "rgba(227,107,91,.55)") : "transparent" }}
          aria-label={`Overall ${ovr}. Ver o que compõe seu OVR`}>
          <span className="text-[10px] font-semibold tracking-[0.15em] text-white/80">OVR</span>
          <span className="text-[34px] font-black leading-none text-white">{mostrado}</span>
          {delta && (
            <span key={delta.k} className="rp-delta font-stat text-[22px] px-2 rounded-lg" style={{ color: "#fff", background: delta.d > 0 ? "#9BDEFF" : "#C9493A", boxShadow: "0 4px 14px rgba(0,0,0,.4)" }}>
              {delta.d > 0 ? `+${delta.d}` : delta.d}
            </span>
          )}
          {recorde ? <Fogos key={recorde} /> : null}
          <span aria-hidden="true" className="absolute bottom-1 right-1.5 text-[10px] text-white/70">ⓘ</span>
        </button>
  );
  if(atlas)return (
    <header className="atlas-hud sticky top-0 z-30">
      <div className="atlas-faixa">
        <button type="button" className="atlas-menu" aria-label="Voltar ao menu" title="Voltar ao menu" onClick={onSair}>
          <svg aria-hidden="true" width="32" height="32" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 15 12 5H28L37 15 20 36Z M3 15H37 M12 5 14 15 20 36 26 15 28 5 M14 15 20 5 26 15"/>
          </svg>
          <span>A JOIA<small>← Menu</small></span>
        </button>
        {overall}
        <div className="atlas-identidade">
          {!semClube&&<CamisaMini key={clube.nome} cor={clube.cor} clube={clube.nome} nome={c.nome} numero={numeroDe(c)} size={46}/>}
          <div>
            <button type="button" onClick={onFicha} aria-label="Abrir ficha do jogador" title={c.nome}>{c.nome}</button>
            <span><Bandeira nac={c.nac} size={16}/> {c.nac} · {c.posicao} · {c.idade} anos</span>
          </div>
        </div>
        <div className="atlas-equipe">
          {!semClube&&<ClubDot club={clube} size={26}/>}
          <div>
            {semClube?'Sem clube':<BotaoHistoria c={c} nome={clube.nome} className="truncate">{clube.nome}</BotaoHistoria>}
            <small>{formatarValor(valorAtual(c))}</small>
          </div>
        </div>
        <button type="button" onClick={onEstante} key={`tacas-${contadorPulsa||0}`} className={'atlas-tacas'+(contadorPulsa?' rp-contador':'')} aria-label={`Estante de troféus: ${c.lista.length}`} data-contador-tacas>
          <TacaCompeticao tipo="liga" size={20}/>{c.lista.length}
        </button>
      </div>
      <div className="atlas-temporada">
        <FasesTemporada etapa={etapa}/>
        {!semClube&&<Idolatria c={c} compacto/>}
      </div>
    </header>
  );
  return (
    <header className="sticky top-0 z-30 bg-[#071321]/95 backdrop-blur border-b border-white/5">
      <div className="max-w-xl mx-auto px-3 py-2.5 flex items-stretch gap-2">
        {overall}
        <div className="flex-1 min-w-0 rounded-2xl pl-1.5 pr-3 py-2 flex items-center gap-1.5" style={{ background: `linear-gradient(120deg, ${clube.cor || "#9BDEFF"}40, rgba(16,35,55,.9) 70%)`, border: "1px solid rgba(255,255,255,.07)" }}>
          {!semClube && <CamisaMini key={clube.nome} cor={clube.cor} clube={clube.nome} nome={c.nome} numero={numeroDe(c)} size={46} />}
          <div className="flex-1 min-w-0 flex flex-col justify-between gap-1 self-stretch">
          <div className="flex items-center gap-1.5 text-[12px] font-bold">
            <span className="text-[#C9D9E8] inline-flex items-center gap-1"><Bandeira nac={c.nac} size={16} /> {c.nac}</span>
            <span className="px-1.5 rounded-md bg-[#071321]/60 text-[#F2F5F3]">{semClube ? `#${numeroDe(c)} ` : ""}{c.posicao}</span>
            <span className="ml-auto text-[#9EB5C9]">IDADE <span className="font-stat text-[17px] text-[#F2F5F3]">{c.idade}</span></span>
          </div>
          <div className="flex items-center gap-2 min-w-0">
            {semClube ? <span className="w-[22px] h-[22px] rounded-full border border-white/25 flex items-center justify-center text-[12px] text-[#9EB5C9] shrink-0">?</span> : <ClubDot club={clube} size={22} />}
            {semClube?<span className="display text-[13px] truncate text-[#9EB5C9]">Sem clube</span>:<BotaoHistoria c={c} nome={clube.nome} className="display text-[13px] truncate text-[#F2F5F3]">{clube.nome}</BotaoHistoria>}
            <span className="ml-auto font-stat text-[17px] text-[#EBC557] shrink-0 hidden min-[420px]:inline">{formatarValor(valorAtual(c)).replace(/\s/g, "")}</span>
          </div>
          </div>
        </div>
        <div className="flex flex-col gap-1.5 shrink-0">
          <button onClick={onEstante} key={`tacas-${contadorPulsa||0}`} className={`flex-1 min-w-[46px] flex items-center justify-center gap-1 rounded-xl border border-[#D8B44A]/35 bg-[#D8B44A]/10 text-[#EBC557] ${contadorPulsa ? "rp-contador" : ""}`} aria-label={`Estante de troféus: ${c.lista.length}`} data-contador-tacas>
            <TacaCompeticao tipo="liga" size={13} /><span className="font-stat text-[15px]">{c.lista.length}</span>
          </button>
          <button onClick={onFicha} className="flex-1 min-w-[46px] flex items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#C9D9E8]" aria-label="Abrir ficha do jogador">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" /></svg>
          </button>
        </div>
      </div>
      {!semClube&&<Idolatria c={c} compacto/>}
      <div className="mx-auto max-w-xl px-3">
        <button onClick={onSair} className="min-h-[44px] text-xs font-semibold text-[#B9DEFF]"><span aria-hidden="true">← </span>Voltar ao menu</button>
      </div>
    <FasesTemporada etapa={etapa}/></header>
  );
}

/* fogos rápidos no cartão quando o OVR bate recorde */
function Fogos() {
  const pontos = Array.from({ length: 12 }, (_, i) => i);
  return (
    <span className="absolute inset-0 pointer-events-none" aria-hidden="true">
      {pontos.map((i) => {
        const ang = (i / pontos.length) * Math.PI * 2;
        return <span key={i} className="rp-fogo" style={{ "--fx": `${Math.cos(ang) * 46}px`, "--fy": `${Math.sin(ang) * 46}px`, background: i % 2 ? "#F5D77A" : "#BCEAFF", animationDelay: `${(i % 3) * 0.05}s` }} />;
      })}
    </span>
  );
}

/* ícones de linha (jogos, gols, assistências), no lugar de letras */
const IcoJogos = ({ s = 13 }) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M8 3 4 6l2 4 2-1v12h8V9l2 1 2-4-4-3c-1 2-2.5 3-4 3S9 5 8 3Z" /></svg>);
const IcoGol = ({ s = 13 }) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="m12 7 4 3-1.5 4.5h-5L8 10Z" fill="currentColor" /></svg>);
const IcoAssist = ({ s = 13 }) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 17c3 0 5-1 6-4l1-6h4l1 5c2 1 4 2 4 4v2H4Z" /><path d="M4 21h16" /></svg>);

/* Tabela ano a ano no estilo Copero: idade em quadradinho, OVR em pílula laranja,
   as próximas idades apagadas abaixo e a linha do país no fim */
function TemporadaAtlas({temporadas}){
  const [indice,selecionar]=useState(temporadas.length-1);
  const s=temporadas[indice];
  if(!s)return null;
  const escudo=s.clube&&escudoDe(s.clube);
  const nota=Number.isFinite(s.nota)?s.nota.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:2}):'—';
  return <section className="traj-replay" aria-label="Temporada em destaque">
    <div className="traj-controles">
      <button type="button" aria-label="Temporada anterior" disabled={!indice} onClick={()=>selecionar(indice-1)}>‹</button>
      <div aria-live="polite" aria-atomic="true">
        <strong>{s.ano}</strong>
        <span>{escudo&&<img src={escudo} alt=""/>}{s.clube?<TextoComLinks>{s.clube}</TextoComLinks>:'—'}</span>
      </div>
      <button type="button" aria-label="Temporada seguinte" disabled={indice===temporadas.length-1} onClick={()=>selecionar(indice+1)}>›</button>
    </div>
    {temporadas.length>1&&<input type="range" aria-label="Escolher temporada" min="0" max={temporadas.length-1}
      value={indice} aria-valuetext={String(s.ano)} onChange={e=>selecionar(e.target.valueAsNumber)}/>}
    <dl key={indice}>
      {[['Jogos',s.jogos],['Gols',s.gols],['Assistências',s.assist],['Nota',nota],['OVR',s.ovrDepois??s.ovr]].map(([nome,n])=>
        <div key={nome}><dt>{nome}</dt><dd>{n??'—'}</dd></div>)}
    </dl>
  </section>;
}

function CurvaTrajetoria({ temporadas }) {
  const valores = temporadas.map(s => s.ovrDepois ?? s.ovr).filter(Number.isFinite);
  if (valores.length < 2) return null;
  const min = Math.min(...valores), amplitude = Math.max(...valores) - min;
  const y = v => amplitude ? 34 - (v - min) * 26 / amplitude : 21;
  const pontos = valores.map((v,i) => `${4 + 112 * i / (valores.length - 1)},${y(v)}`).join(" ");
  const ultimo = valores[valores.length - 1];
  return <div className="traj-curva">
    <svg viewBox="0 0 120 42" aria-hidden="true">
      <polygon points={`4,42 ${pontos} 116,42`} fill="currentColor" opacity=".1"/>
      <polyline points={pontos} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
      <circle cx="116" cy={y(ultimo)} r="3" fill="currentColor"/>
    </svg>
    <span>OVR<br/>{valores[0]} → {ultimo}</span>
  </div>;
}

function TabelaCarreira({ c, proxima = true, compacta = true, signature = false }) {
  const [aberta, setAberta] = useState(false);
  const ts = c.temporadas || [];
  const caixa = useRef(null);
  useEffect(() => { if (caixa.current) caixa.current.scrollTop = caixa.current.scrollHeight; }, [ts.length, aberta]);
  const sel = c.selecao || {};
  const grid = "grid grid-cols-[34px_1fr_42px_30px_30px_30px] gap-x-1.5 items-center";
  const visiveis = compacta && !aberta ? ts.slice(-4) : ts;
  const escondidas = ts.length - visiveis.length;
  const futuras = proxima && !c.aposentado ? [c.idade, c.idade + 1].filter((a) => a <= 39) : [];
  const temClube = ts.length > 0 || c.flags?.baseEscolhida;
  return (
    <div className="rp-historico max-w-xl mx-auto px-3 pt-2 cp">
      <div className="cp-card px-3 py-2">
        <div className="rp-historico-titulo">{signature ? <>
          <div><h2>Sua trajetória</h2><small>{ts.length} {ts.length === 1 ? "temporada" : "temporadas"}</small></div>
          <CurvaTrajetoria temporadas={ts}/>
        </> : <><h2>Sua trajetória</h2><span>{ts.length} {ts.length === 1 ? "temporada" : "temporadas"}</span></>}</div>
        {signature&&ts.length>0&&<TemporadaAtlas key={ts.length} temporadas={ts}/>}
        <div className={`${grid} text-[10px] font-semibold uppercase tracking-wide text-[#71717A] pb-1.5`}>
          <span>{signature ? "Ano" : "Idade"}</span><span>Clube</span><span className="text-center">OVR</span>
          <span className="flex justify-end" title="Jogos"><IcoJogos /></span><span className="flex justify-end" title="Gols"><IcoGol /></span><span className="flex justify-end" title="Assistências"><IcoAssist /></span>
        </div>
        {escondidas > 0 && <button onClick={() => setAberta(true)} className="w-full text-left text-[12px] font-semibold text-[#A1A1AA] pb-1">↑ ver as {ts.length} temporadas</button>}
        <div ref={caixa} className={`flex flex-col gap-1 ${aberta ? "max-h-[260px] overflow-y-auto" : ""}`}>
          {visiveis.map((s) => {
            const i = ts.indexOf(s);
            const o = s.ovrDepois ?? s.ovr;
            const tit = titulosDoClube(s.titulos).length, titSel = titulosDaSelecao(s.titulos).length;
            const ultima = i === ts.length - 1;
            return (
              <div key={i} className={`${grid} rp-historico-linha rounded-xl py-1 ${ultima ? "rp-linha-nova rp-historico-atual bg-white/[.04]" : ""}`}>
                <span className="w-[30px] h-[26px] rounded-lg bg-[#27272A] flex items-center justify-center text-[13px] font-bold text-[#E4E4E7]">{signature && s.ano != null ? <>{s.ano}<small>{s.idade} anos</small></> : s.idade}</span>
                <span className="flex items-center gap-1.5 min-w-0">
                  <ClubDot club={clubeDe(s.clube)} size={signature ? 24 : 18} />
                  <span className="truncate text-[14px] font-semibold text-[#F4F4F5]"><LinkEntidade tipo="clube" nome={s.clube}/>
                    {trocouNoMeio(s) && passagensTemporada(s).slice(0, -1).map((p) => <small key={p.clube} className="block truncate text-[11px] font-normal text-[#A1A1AA]">veio do {p.clube}{p.semNumeros ? "" : ` · ${p.jogos} j · ${p.gols} g`}</small>)}
                  </span>
                  {tit > 0 && <span className="shrink-0 flex items-center gap-0.5 text-[11px] font-bold text-[#EBC557]" title={`${tit} título(s) pelo clube`}><TacaCompeticao tipo="liga" size={11} />{tit > 1 ? tit : ""}</span>}
                  {titSel > 0 && <span className="shrink-0 flex items-center gap-0.5 text-[11px] font-bold text-[#EBC557]" title={`${titSel} título(s) pela seleção`} aria-label={`${titSel} título(s) pela seleção`}><Bandeira nac={c.nac} size={11} /><TacaCompeticao tipo="copaMundo" size={11} />{titSel > 1 ? titSel : ""}</span>}
                  {s.acesso && <span className="shrink-0 text-[10px] font-bold px-1.5 rounded-full bg-[#16A34A] text-white">ACESSO</span>}
                  {s.rebaixado && <span className="shrink-0 text-[10px] font-bold px-1.5 rounded-full bg-[#DC2626] text-white">CAIU</span>}
                </span>
                <span className="cp-ovr text-center rounded-full text-[13px] font-extrabold leading-[22px]">{o}</span>
                <span className="text-right text-[14px] font-semibold text-[#A1A1AA]">{s.jogos}</span>
                <span className="text-right text-[14px] font-bold text-[#F4F4F5]">{s.gols}</span>
                <span className="text-right text-[14px] font-semibold text-[#A1A1AA]">{s.assist}</span>
              </div>
            );
          })}
          {futuras.map((idade, n) => (
            <div key={`f${idade}`} className={`${grid} py-1`} style={{ opacity: n === 0 ? 0.55 : 0.28 }}>
              <span className="w-[30px] h-[26px] rounded-lg border border-[#3F3F46] flex items-center justify-center text-[13px] font-bold text-[#A1A1AA]">{idade}{signature && " anos"}</span>
              <span className="flex items-center gap-1.5 min-w-0">
                {n === 0 && temClube ? <ClubDot club={clubeDe(c.emprestimo?.destino || c.clubeNome)} size={18} /> : <span className="w-[18px] h-[18px] rounded-full border border-dashed border-[#52525B] text-[10px] text-[#71717A] flex items-center justify-center">?</span>}
                <span className="truncate text-[13px] italic text-[#A1A1AA]">{n === 0 ? (temClube ? "próxima temporada" : "escolhendo clube…") : ""}</span>
              </span>
              <span className="text-center rounded-full text-[13px] font-bold border border-[#3F3F46] text-[#A1A1AA] leading-[20px]">{n === 0 ? ovrDe(c) : "?"}</span>
              <span /><span /><span />
            </div>
          ))}
        </div>
        {aberta && <button onClick={() => setAberta(false)} className="w-full text-left text-[12px] font-semibold text-[#A1A1AA] pt-1">↓ mostrar só as últimas</button>}
        <div className={`${grid} pt-2 mt-1.5 border-t border-[#2A2A2E]`} aria-label="Pela seleção">
          <span className="w-[30px] h-[26px] rounded-lg bg-[#27272A] flex items-center justify-center"><Bandeira nac={c.nac} size={20} /></span>
          <span className="truncate text-[14px] font-semibold text-[#E4E4E7]">{nacDe(c.nac).label}{sel.convocacoes ? <span className="font-normal text-[#71717A]"> · {sel.convocacoes} torneio{sel.convocacoes > 1 ? "s" : ""}</span> : ""}</span>
          <span />
          <span className="text-right text-[14px] font-semibold text-[#A1A1AA]">{sel.jogos || 0}</span>
          <span className="text-right text-[14px] font-bold text-[#F4F4F5]">{sel.gols || 0}</span>
          <span className="text-right text-[14px] font-semibold text-[#A1A1AA]">{sel.assist || 0}</span>
        </div>
      </div>
    </div>
  );
}

/* Pop-up de taça (estilo Copero): o painel escurece e desfoca, a taça aparece no
   centro com o nome e "Campeão", e depois voa até o contador */
function TacasVoando({ titulos, onPousou }) {
  const [i, setI] = useState(0);
  const [alvo] = useState(() => {
    const el = typeof document !== "undefined" && document.querySelector("[data-contador-tacas]");
    if (!el) return { dx: "40vw", dy: "-42vh" };
    const r = el.getBoundingClientRect();
    return { dx: `${r.left + r.width / 2 - window.innerWidth / 2}px`, dy: `${r.top + r.height / 2 - window.innerHeight * 0.46}px` };
  });
  useEffect(() => {
    if (i >= titulos.length) return undefined;
    const t = setTimeout(() => { onPousou?.(i); setI((x) => x + 1); }, 2200);
    return () => clearTimeout(t);
  }, [i, titulos.length, onPousou]);
  if (i >= titulos.length) return null;
  const t = titulos[i];
  const premio = ehPremioIndividual(t.tipo);
  return (
    <>
      <div key={`f${i}`} className="cp-fundo cp-fundo-voo" aria-hidden="true" />
      <div key={i} className="rp-taca-voa flex flex-col items-center" style={{ "--dx": alvo.dx, "--dy": alvo.dy }} aria-live="polite">
        <IconeTitulo tipo={t.tipo} nome={t.nome} size={160} />
      </div>
      <div key={`l${i}`} className="fixed left-0 right-0 z-[61] text-center cp rp-legenda pointer-events-none" style={{ top: "calc(46% + 120px)" }}>
        <div className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">{premio ? "Prêmio individual" : "Campeão"}</div>
        <div className="text-[22px] font-extrabold text-white mt-0.5">{t.nome}</div>
        {t.n > 1 && <div className="text-[13px] text-[#A1A1AA]">{t.n}º da carreira</div>}
      </div>
    </>
  );
}

/* Linha do tempo: um segmento por temporada, na cor do clube; ponto dourado = título */
function LinhaDoTempo({ c, total = 22 }) {
  const ts = c.temporadas;
  return (
    <div className="flex gap-[3px]" aria-label={`${ts.length} temporadas jogadas`}>
      {Array.from({ length: Math.max(total, ts.length + 1) }).map((_, i) => {
        const t = ts[i];
        return (
          <div key={i} className="flex-1 h-2 rounded-sm relative" title={t ? `${t.ano} · ${t.clube}` : ""}
            style={{ background: t ? t.cor || "#9BDEFF" : i === ts.length ? "rgba(155,222,255,.35)" : "#1A211E", opacity: t ? 0.9 : 1 }}>
            {t?.titulos?.length ? <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#D8B44A]" /> : null}
          </div>
        );
      })}
    </div>
  );
}

function Cabecalho({ c, onSair, onEstante, treinador = false, etapa }) {
  const nTrofeus = c ? c.lista.length : 0;
  return (
    <header className="sticky top-0 z-30 bg-[#071321]/90 backdrop-blur border-b border-white/5">
      <div className="max-w-xl mx-auto px-4 py-2.5 flex items-center gap-3">
        <button onClick={onSair} className="flex items-center gap-2 min-h-[44px] pr-1" aria-label="Voltar ao menu">
          <Gema size={26} />
          <span className="display text-[11px] tracking-[0.2em] text-[#F2F5F3] hidden sm:inline">A JOIA</span>
        </button>
        {c && <span className="font-stat text-[15px] text-[#C9D9E8]">{c.ano} · {c.idade} anos</span>}
        {c && (
          <button onClick={onEstante} className="ml-auto flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl border border-[#D8B44A]/35 bg-[#D8B44A]/10 text-[#EBC557]" aria-label="Abrir estante de troféus">
            <TacaCompeticao tipo="liga" size={15} />
            <span className="font-stat text-[15px]">{nTrofeus}</span>
          </button>
        )}
        {!c && <span className="ml-auto font-semibold text-xs uppercase tracking-[0.2em] text-[#9EB5C9]">{treinador ? 'Modo Treinador' : 'Modo História'}</span>}
      </div>
      {c && <div className="max-w-xl mx-auto px-4 pb-2"><LinhaDoTempo c={c} /></div>}
    <FasesTemporada etapa={etapa}/></header>
  );
}

/* Estante de troféus + momentos marcantes: abre por cima de qualquer tela */
function Estante({ c, onFechar, signature }) {
  const porTipo = agruparTitulos(c.lista);
  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center" onClick={onFechar}>
      <div className={`${signature ? "est-sig" : ""} w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#121916] border border-white/10 p-5 rp-entra`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="display text-base text-[#F2F5F3]">{signature ? "Minha história" : "Estante de troféus"}</h2>
          <button onClick={onFechar} className="min-h-[44px] px-3 text-[15px] font-bold text-[#9EB5C9]">Fechar</button>
        </div>
        {signature && <>
          <span className="est-capa" aria-hidden="true"/>
          <dl className="est-resumo">
            {[["Jogos",c.totais?.jogos],["Gols",c.totais?.gols],["Assist.",c.totais?.assist],["Conquistas",c.lista.length]].map(([label,n]) =>
              <div key={label}><dt>{label}</dt><dd className="font-stat">{n ?? 0}</dd></div>)}
          </dl>
          <h3>Estante de troféus</h3>
        </>}
        {!porTipo.length && <p className="text-[16px] text-[#9EB5C9] mt-3">Ainda vazia. O primeiro troféu vai ter um lugar de honra aqui.</p>}
        <div className="grid grid-cols-2 gap-2 mt-4">
          {porTipo.map((g) => (
            <div key={g.tipo + g.nome} className="rounded-2xl bg-[#071321] border border-white/5 p-3 flex items-center gap-3">
              <IconeTitulo tipo={g.tipo} nome={g.nome} size={signature ? 54 : 34} />
              <div className="min-w-0">
                <div className="font-stat text-xl text-[#F2F5F3] leading-none">{g.n}</div>
                <div className="text-[13px] text-[#C9D9E8] leading-tight">{g.nome}</div>
              </div>
            </div>
          ))}
        </div>
        {c.lista.length > 0 && (
          <ul className="flex flex-col gap-1 mt-4">
            {[...c.lista].reverse().map((t, i) => <li key={i} className="text-[15px] text-[#C9D9E8]"><span className="font-stat text-[#9EB5C9] mr-2">{t.ano}</span><LinkEntidade tipo={ehPremioIndividual(t.tipo)?'premio':'competicao'} nome={t.nome}/> <span className="text-[#7F918A]">· <LinkEntidade tipo="clube" nome={t.clube}/></span></li>)}
          </ul>
        )}
        {(c.marcos || []).length > 0 && (
          <>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#9EB5C9] mt-6 mb-2">Momentos da carreira</h3>
            <ul className="flex flex-col gap-2">
              {[...c.marcos].reverse().map((m, i) => (
                <li key={i} className="flex items-start gap-3 text-[15px]">
                  <span className="text-xl leading-none"><Icone e={m.icone} /></span>
                  <span><span className="font-bold text-[#F2F5F3]"><TextoComLinks>{m.titulo}</TextoComLinks></span> <span className="text-[#9EB5C9]">· {m.ano}</span><br /><span className="text-[#9EB5C9]"><TextoComLinks>{m.texto}</TextoComLinks></span></span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

/* Ficha compacta do atleta */
function BarraMental({ moral = 65, delta = null }) {
  const e = estadoMental(moral);
  return (
    <div className="mt-2 rounded-xl bg-[#071321]/70 px-3 py-2.5" title="Estado mental: afeta nota, evolução e risco de lesão">
      <div className="flex items-center justify-between text-[14px] mb-1.5">
        <span className="text-[#C9D9E8]">🧠 Cabeça</span>
        <span className="font-bold" style={{ color: e.cor }}><Icone e={e.icone} /> {e.nome} <span className="font-stat text-[#9EB5C9]">{moral}</span>{delta ? <span className={delta > 0 ? "text-[#BCEAFF]" : "text-[#E36B5B]"}> {delta > 0 ? `+${delta}` : delta}</span> : null}</span>
      </div>
      <Barra valor={moral} cor={e.cor} />
    </div>
  );
}

function Ficha({ c, semTopo = false }) {
  const ovr = ovrDe(c);
  const clube = clubeDe(c.emprestimo?.destino || c.clubeNome);
  const st = statusNoClube(c, clube.nome);
  const torcida = c.torcida[clube.nome] ?? 30;
  return (
    <div className="rp-painel overflow-hidden">
      {!semTopo && <div className="p-4 flex items-center gap-3" style={{ background: `linear-gradient(120deg, ${clube.cor}33, transparent 70%)` }}>
        <AvatarJogador clube={clube} size={64} numero={numeroDe(c)} />
        <div className="w-16 h-16 rounded-2xl flex flex-col items-center justify-center bg-[#071321]/80 border border-[#D8B44A]/40 shrink-0">
          <span className="font-stat text-2xl font-bold text-[#EBC557] leading-none">{ovr}</span>
          <span className="text-[10px] font-bold tracking-widest text-[#9EB5C9]">{c.posicao}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="display text-sm text-[#F2F5F3] truncate"><LinkEntidade tipo="jogador" id="voce" nome={c.nome}/></div>
          <div className="flex items-center gap-1.5 mt-1 text-[16px] font-semibold text-[#E1E6E3]">
            <ClubDot club={clube} size={18} />
            <span className="truncate"><LinkEntidade tipo="clube" nome={clube.nome}/>{c.emprestimo ? " (empréstimo)" : ""}</span>
          </div>
          <div className="text-[13px] text-[#9EB5C9]"><TextoComLinks>{ligaDe(clube.liga).nome}</TextoComLinks> · {st.label}</div>
          <div className="text-[13px] text-[#9EB5C9]">Camisa <span className="font-stat text-[#E1E6E3]">{numeroDe(c)}</span> · {peDe(c.pe).nome}</div>
        </div>
      </div>}
      <div className={`px-4 pb-4 ${semTopo ? "pt-3" : ""}`}>
        <BotaoHistoria c={c} nome={clube.nome} className="hf-link">Galeria do clube e marcos da carreira →</BotaoHistoria>
        <BotaoMuseuPessoal c={c}/>
        {semTopo && <div className="text-[13px] text-[#9EB5C9] mb-2"><TextoComLinks>{ligaDe(clube.liga).nome}</TextoComLinks> · {st.label} · {peDe(c.pe).nome}</div>}
        <div className="grid grid-cols-6 gap-2 mt-1">
          {Object.keys(ATTR_LABEL).map((a) => (
            <div key={a} className="flex flex-col gap-1">
              <span className="text-[10px] font-bold tracking-wider text-[#9EB5C9]">{ATTR_LABEL[a]}</span>
              <span className="font-stat text-[15px] text-[#F2F5F3] leading-none">{c.attrs[a]}</span>
              <Barra valor={(c.attrs[a] - 40) * 1.7} />
            </div>
          ))}
        </div>
        {c.contrato && (
          <div className="mt-4 rounded-xl bg-[#071321]/70 px-3 py-2.5 flex items-center justify-between gap-2 text-[14px]">
            <span className="text-[#C9D9E8]">📄 {formatarValor(c.contrato.salario)}/ano · cláusula {formatarValor(c.contrato.multa)}</span>
            <span className={`font-bold ${c.contrato.restantes <= 1 ? "text-[#EBC557]" : "text-[#9EB5C9]"}`}>{c.contrato.restantes <= 0 ? "acabou" : `${c.contrato.restantes} ano${c.contrato.restantes > 1 ? "s" : ""}`}</span>
          </div>
        )}
        <BarraMental moral={c.moral} />
        <div className="grid grid-cols-3 gap-2 mt-2 text-center">
          {[["VALOR", formatarValor(valorAtual(c))], ["TORCIDA", `${torcida}/100`], ["FAMA", `${c.fama}/100`]].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-[#071321]/70 py-2"><div className="text-[10px] font-bold tracking-wider text-[#9EB5C9]">{k}</div><div className="font-stat text-sm">{v}</div></div>
          ))}
        </div>
        {c.tracos.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {c.tracos.map((id) => { const t = tracoDe(id); return t ? <span key={id} className="text-[13px] font-semibold px-2 py-1 rounded-lg bg-[#D8B44A]/12 text-[#EBC557] border border-[#D8B44A]/30"><Icone e={t.icone} /> {t.nome}</span> : null; })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- criação ---------- */
function Secao({ titulo, children }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#9EB5C9]">{titulo}</span>
      {children}
    </div>
  );
}

function MelhoresCarreiras() {
  const hall = lerHall().slice(0, 5);
  if (!hall.length) return null;
  return (
    <Secao titulo="Suas melhores carreiras">
      <ol className="rp-painel p-3 flex flex-col gap-2">
        {hall.map((h, i) => (
          <li key={h.id} className="flex items-center gap-3">
            <span className="font-stat text-lg w-6 text-center" style={{ color: i === 0 ? "var(--gelo,#EBC557)" : "#9EB5C9" }}>{i + 1}</span>
            <div className="min-w-0 flex-1">
              <div className="text-[16px] font-semibold text-[#F2F5F3] truncate">{h.nome} <span className="text-[13px] font-normal text-[#9EB5C9]">· {h.posicao}{h.diario ? " · do dia" : ""}</span></div>
              <div className="text-[13px] text-[#9EB5C9]"><Icone e={h.icone} /> {h.nivel} · {h.gols} gols · {h.titulos} títulos</div>
            </div>
            <span className="font-stat text-lg" style={{ color: h.cor }}>{h.pontos}</span>
          </li>
        ))}
      </ol>
    </Secao>
  );
}

/* ---------- momento decisivo: pênalti, falta, passe ou defesa ---------- */
const NOME_MINI = { decisao:"Leitura de jogo",decisaoDefensiva:"Leitura defensiva", cruzamento:"Cruzamento decisivo",interceptacao:"Interceptação",cabeceio:"Cabeceio decisivo",reflexo:"Defesa de reflexo", penalti: "Pênalti decisivo", falta: "Falta decisiva", passe: "Último lance", defesa: "Pênalti contra" };

function CabecalhoMomento({ c, momento, onReacao }) {
  const mini = momento.mini || "penalti";
  const contexto=contextoMomento(c,momento),adv=contexto.adversario,selecao=adv?.tipo==='selecao';
  return (
    <div className="vf-cabecalho-momento text-center">
      <ReacaoAntigoClube c={c} momento={{...momento,adversario:adv}} onReacao={onReacao}/>
      <div className="vf-matchbar vf-confronto" aria-label="Confronto da decisão"><span className="vf-match-club">{selecao?<Bandeira nac={c.nac} size={30}/>:<ClubDot club={clubeDe(c.emprestimo?.destino||c.clubeNome)} size={32}/>}<strong>{selecao?nacDe(c.nac).label:c.emprestimo?.destino||c.clubeNome}</strong></span><span className="vf-versus">VS<small>{contexto.contexto.fase}</small></span><span className="vf-match-club vf-adversario">{adv&&<>{selecao?<Bandeira nac={adv.id} size={30}/>:<ClubDot club={clubeDe(adv.nome)} size={32}/>}<strong>{adv.nome}</strong></>}</span></div>
      <p className="vf-contexto-lance">{momento.lance?`${momento.lance.disputa?`Pênaltis · ${momento.lance.gp}–${momento.lance.gc} no jogo`:`${momento.lance.minuto}′ · ${momento.lance.gp}–${momento.lance.gc}`} · `:''}{contexto.contexto.situacao}</p>
      <span className="rp-chip" style={{ color: "var(--gelo,#EBC557)", background: "rgba(216,180,74,.14)" }}>
        {momento.total > 1 ? `Desafio ${momento.ordem} de ${momento.total}` : "Momento decisivo"} · {NOME_MINI[mini]}
      </span>
      <h2 className="display text-lg text-[#F2F5F3] mt-3">{momento.titulo}</h2>
      <p className="vf-legenda-momento text-[17px] text-[#9EB5C9] mt-1">{momento.texto}</p>
    </div>
  );
}

function PlacarMomento({ ok, texto, atraso = 0, c, momento }) {
  const espera=window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:atraso;
  const [visivel,V]=useState(espera===0);
  useEffect(() => {const mostrar=()=>{V(true);if(ok){efeitoLance("rede");torcida(2.6,.22);tocar("sobe",.5);}else tocar("desce",.5);};if(!espera){mostrar();return;}const timer=setTimeout(mostrar,espera);return()=>clearTimeout(timer);}, [ok,espera]);
  return <div className="relative" style={{visibility:visivel?'visible':'hidden'}}>{ok&&visivel&&(!c||["titulo","estreia","decisao"].includes(celebracaoMomento(c,{...momento,adversario:contextoMomento(c,momento).adversario}).tipo))&&<Lottie nome="gol" className="absolute left-1/2 -translate-x-1/2 -top-24 w-48 h-48 pointer-events-none"/>}<div className={`display text-3xl rp-sobe ${ok?'text-[#BCEAFF]':'text-[#E36B5B]'}`}><TextoComLinks>{texto}</TextoComLinks></div>{ok&&visivel&&c&&<CelebracaoLance c={c} momento={{...momento,adversario:contextoMomento(c,momento).adversario}}/>}</div>;
}

function TelaFalta({ c, momento, onReacao, onFim }) {
  const [res, setRes] = useState(null);
  const bater = (zona) => {
    if (res) return;
    const bonus = ((c.tracos || []).includes("decisao") ? 8 : 0) + bonusPrecisaoLoja(c,"falta")*145;
    // no Modo Rápido a falta decisiva é um pouco mais generosa que a do jogo completo
    efeitoLance("chute");
    const gol = calcularSucessoFalta(c.attrs.finalizacao + bonus + 6, c.attrs.drible + bonus);
    setRes({ gol, zona, tipo: tipoResultadoFalta(gol, zona) });
  };
  useEffect(() => {
    if (!res) return undefined;
    const t = setTimeout(() => onFim(res.gol), 2600);
    return () => clearTimeout(t);
  }, [res, onFim]);
  return (
    <QuadroMini className="mini-fluxo">
      <CabecalhoMomento c={c} momento={momento} onReacao={onReacao} />
      <div className="rp-painel vf-cena p-3 overflow-hidden flex justify-center" style={{ background: "linear-gradient(#0F2A1F, #0B1F17)" }}>
        <FreeKickMini onPick={bater} resultado={res} />
      </div>
      <div className="mini-feedback text-center min-h-[64px]">
        {!res && <p className="text-[17px] text-[#C9D9E8]">Escolha onde colocar a bola. Finalização <span className="font-stat">{c.attrs.finalizacao}</span> · drible <span className="font-stat">{c.attrs.drible}</span> · chance estimada <span className="font-stat">{Math.round(chanceMomento(c, "falta") * 100)}%</span></p>}
        {res && <><PlacarMomento c={c} momento={momento} atraso={720} ok={res.gol} texto={res.gol ? "GOLAÇO DE FALTA!" : res.tipo === "Barreira" ? "NA BARREIRA!" : res.tipo === "Trave" ? "NA TRAVE!" : res.tipo === "Defesa" ? "DEFENDEU!" : "PRA FORA!"} /><button className="rp-btn rp-prim mini-continuar" onClick={() => onFim(res.gol)}>Continuar →</button></>}
      </div>
    </QuadroMini>
  );
}

function TelaPasse({ c, momento, onReacao, onFim }) {
  const [res, setRes] = useState(null);
  const bonus = ((c.tracos || []).includes("decisao") ? 8 : 0) + bonusPrecisaoLoja(c,"passe")*130;
  useEffect(() => {
    if (!res) return undefined;
    const t = setTimeout(() => onFim(res.gol), 2200);
    return () => clearTimeout(t);
  }, [res, onFim]);
  return (
    <QuadroMini className="mini-fluxo">
      <CabecalhoMomento c={c} momento={momento} onReacao={onReacao} />
      <div className="rp-painel vf-cena p-3 overflow-hidden flex justify-center" style={{ background: "linear-gradient(#0F2A1F, #0B1F17)" }}>
        <PasseMini atributoPasse={c.attrs.passe + bonus + 6} onResultado={(r) => setRes(r)} />
      </div>
      <div className="mini-feedback text-center min-h-[64px]">
        {!res && <p className="text-[17px] text-[#C9D9E8]">Você controla o jogador com a bola. Toque num companheiro de verde, longe dos adversários de azul. Passe <span className="font-stat">{c.attrs.passe}</span> · chance estimada <span className="font-stat">{Math.round(chanceMomento(c, "passe") * 100)}%</span></p>}
        {res && <><PlacarMomento c={c} momento={momento} ok={res.gol} texto={res.gol ? "ASSISTÊNCIA! GOL!" : "INTERCEPTADO!"} /><button className="rp-btn rp-prim mini-continuar" onClick={() => onFim(res.gol)}>Continuar →</button></>}
      </div>
    </QuadroMini>
  );
}

function TelaMomento({ c, momento, onReacao, onFim, onRegistrar }) {
  const mini = momento.mini || "penalti";
  if(['penalti','defesa','decisao','decisaoDefensiva'].includes(mini)){
    const cena=prepararDecisaoJogo(c,momento),m={...momento,mini:cena.mini,lance:{...(momento.lance||{}),minuto:momento.lance?.minuto||89,gp:momento.lance?.gp||0,gc:momento.lance?.gc||0,disputa:false}};
    return <DecisaoDeJogo c={c} momento={m} onRegistrar={onRegistrar} onFim={onFim} cabecalho={<CabecalhoMomento c={c} momento={m} onReacao={onReacao}/>}/>;
  }
  if(MINIS_NOVOS.includes(mini))return <LancesCriativos c={c} momento={momento} tipo={mini} onFim={onFim} cabecalho={<CabecalhoMomento c={c} momento={momento} onReacao={onReacao}/>}/>;
  if (mini === "falta") return <TelaFalta c={c} momento={momento} onReacao={onReacao} onFim={onFim} />;
  if (mini === "passe") return <TelaPasse c={c} momento={momento} onReacao={onReacao} onFim={onFim} />;
  return <DecisaoDeJogo c={c} momento={momento} onRegistrar={onRegistrar} onFim={onFim} cabecalho={<CabecalhoMomento c={c} momento={momento} onReacao={onReacao}/>}/>;
}

/* ---------- celebração: uma tela por conquista ---------- */
function SlideTitulo({ c, card, titulo }) {
  useEffect(() => { festejar(titulo?.tipo === "copaMundo" ? "fogos" : "chuva", [clubeDe(card.clube)?.cor || "#EBC557", "#EBC557", "#FFFFFF"]); }, [titulo?.nome]);
  const pelaSelecao = titulo.tipo === "copaMundo" || titulo.tipo === "continentalSelecao";
  const cor = pelaSelecao ? "#2E6FE0" : card.cor || "#9BDEFF";
  const contagem = titulo.n > 1 ? `Seu ${titulo.n}º título de ${titulo.nome}` : titulo.primeiro ? "O primeiro título da sua carreira" : `Seu primeiro título de ${titulo.nome}`;
  return (
    <div className="relative overflow-hidden rounded-[28px] min-h-[440px] flex flex-col items-center justify-center text-center px-6 py-10 border border-white/10"
      style={{ background: `radial-gradient(circle at 50% 32%, ${cor}55 0%, rgba(7,19,33,.55) 68%), url(${ARTE.confete}) center/cover, #071321` }}>
      <div aria-hidden="true" className="absolute left-1/2 top-[38%] w-[620px] h-[620px] opacity-20"
        style={{ background: `repeating-conic-gradient(${cor} 0deg 8deg, transparent 8deg 24deg)`, animation: "rpRaios 26s linear infinite", borderRadius: "50%" }} />
      <Confetti />
      <div className="relative rp-sobe" style={{ animationDelay: ".1s" }}>
        <div className="relative" style={{ animation: "floatY 2.6s ease-in-out infinite" }}><Lottie nome="taca" className="absolute -inset-16 pointer-events-none" /><IconeTitulo tipo={titulo.tipo} nome={titulo.nome} size={120} /></div>
      </div>
      <div className="relative mt-5 rp-sobe" style={{ animationDelay: ".35s" }}>
        <div className="display text-3xl text-[#F5D77A] tracking-wide">CAMPEÃO!</div>
        <div className="display text-lg text-[#F2F5F3] mt-2"><LinkEntidade tipo={ehPremioIndividual(titulo.tipo)?'premio':'competicao'} nome={titulo.nome}/></div>
        <div className="flex items-center justify-center gap-2 mt-2 text-[17px] font-semibold text-[#E1E6E3]">
          {pelaSelecao ? <span><LinkEntidade tipo="selecao" nome={nacDe(c.nac).label}/></span> : <><ClubDot club={clubeDe(card.clube)} size={20} /><span><LinkEntidade tipo="clube" nome={card.clube}/></span></>}
          <span className="text-[#9EB5C9]">· {card.ano}</span>
        </div>
        <div className="mt-3 rp-chip" style={{ color: "#EBC557", background: "rgba(216,180,74,.16)" }}>{contagem}</div>{!pelaSelecao&&bonusSuperacao([card])>0&&<p className="mt-2 text-sm text-[#EBC557]">Conquista de superação · mérito extra no legado</p>}
      </div>
    </div>
  );
}

function SlideBolaDeOuro({ c, card }) {
  // O ranking vem da temporada; a cena apenas apresenta a colocação já apurada.
  return <CerimoniaBola idade={c.idade} aparencia={c.aparencia} nome={c.nome} posicao={card.bola?.pos} finalistas={card.bola?.top||[]} ano={card.ano}/>;
}

/* Cerimônia da Bola de Ouro: quando você fica entre os três, o pódio é revelado do 3º ao 1º. */
function TelaBolaDeOuro({ c, card, onFim }) {
  const [pronto, setPronto] = useState(false);
  useEffect(() => { const t = setTimeout(() => setPronto(true), 4500); return () => clearTimeout(t); }, []);
  return (
    <div className="max-w-xl mx-auto px-4 py-6 flex flex-col gap-4" aria-label={`Cerimônia da Bola de Ouro ${card.ano}`}>
      <SlideBolaDeOuro c={c} card={card} />
      <button onClick={onFim} className="rp-btn rp-ouro display text-sm">{pronto ? "Ver a temporada" : "Pular cerimônia"}</button>
    </div>
  );
}

/* Compatibilidade de festas legadas; novas temporadas usam FechamentoTemporada para todas as conquistas. */
const TIPOS_GRANDES = ["copaMundo", "bolaOuro"];
export const temFestaGrande = (card) => card.titulos.some((t) => TIPOS_GRANDES.includes(t.tipo));
function TelaFesta({ signature=false, c, card, onFim }) {
  const titulos = card.titulos.filter((t) => TIPOS_GRANDES.includes(t.tipo));
  const slides = [...titulos.filter((t) => t.tipo !== "bolaOuro").map((t) => ({ tipo: "titulo", t })), ...(card.bola.pos === 1 ? [{ tipo: "bola" }] : [])];
  const [i, setI] = useState(0);
  const s = slides[i];
  if (!s) return null;
  const ultimo = i === slides.length - 1;
  return (
    <div className="max-w-xl mx-auto px-4 py-6 flex flex-col gap-4" data-festa={signature?"signature":undefined}>
      {slides.length > 1 && (
        <div className="flex gap-1.5 justify-center">{slides.map((_, k) => <span key={k} className="h-1.5 rounded-full transition-all" style={{ width: k === i ? 22 : 8, background: k <= i ? "#D8B44A" : "#30475D" }} />)}</div>
      )}
      <div key={i} className={s.tipo==="titulo"?"sov-titulo":undefined}>{s.tipo === "titulo" ? <SlideTitulo c={c} card={card} titulo={s.t} /> : <SlideBolaDeOuro c={c} card={card} />}</div>
      <button onClick={() => (ultimo ? onFim() : setI(i + 1))} className="rp-btn rp-ouro display text-sm">
        {ultimo ? "Ver a temporada" : "Próxima conquista"}
      </button>
    </div>
  );
}

/* ---------- resumo da temporada ---------- */
function AnelNota({ nota }) {
  const v = nota || 0;
  const p = Math.max(0, Math.min(1, (v - 5) / 4.5));
  const cor = v >= 7.5 ? "#BCEAFF" : v >= 6.8 ? "#EBC557" : "#E36B5B";
  const r = 30, circ = 2 * Math.PI * r;
  return (
    <div className="relative w-[76px] h-[76px] shrink-0">
      <svg viewBox="0 0 76 76" className="w-full h-full -rotate-90" aria-hidden="true">
        <circle cx="38" cy="38" r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="7" />
        <circle cx="38" cy="38" r={r} fill="none" stroke={cor} strokeWidth="7" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - p)} style={{ transition: "stroke-dashoffset 1s ease" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-stat text-xl text-[#F2F5F3] leading-none">{v ? v.toFixed(1) : "—"}</span>
        <span className="text-[9px] font-bold tracking-widest text-[#9EB5C9]">NOTA</span>
      </div>
    </div>
  );
}

function Stat({ label, valor }) {
  return (
    <div className="rounded-xl bg-[#071321]/70 py-2.5 text-center">
      <div className="font-stat text-2xl text-[#F2F5F3] leading-none">{valor}</div>
      <div className="text-[10px] font-bold tracking-wider text-[#9EB5C9] mt-1">{label}</div>
    </div>
  );
}

const NOME_TIT_RIVAL = { liga: "a liga", copa: "a copa nacional", continental: "a continental", copaMundo: "a Copa do Mundo" };
function PainelRival({ c, card }) {
  const r = c.rival, l = card.rival;
  const retrospecto = retrospectoRivalidade(c);
  const cor = clubeDe(l.clube).cor || "#E36B5B";
  const comp = [["Temporada", `${card.gols}G ${card.assist}A`, `${l.gols}G ${l.assist}A`], ["Carreira", `${c.totais.gols} gols`, `${r.totais.gols} gols`], ["OVR", card.ovrDepois, l.ovr]];
  const noticia = l.aposentou ? `${r.nome} anunciou a aposentadoria.`
    : l.bola === 1 ? `${r.nome} levou a Bola de Ouro.`
    : l.titulos.length ? `${r.nome} ganhou ${l.titulos.map((t) => NOME_TIT_RIVAL[t]).join(" e ")} pelo ${l.clube}.`
    : l.mudou ? `${r.nome} trocou o ${l.mudou} pelo ${l.clube}.`
    : l.bola && l.bola <= 3 ? `${r.nome} ficou em ${l.bola}º na Bola de Ouro.` : null;
  return (
    <div className="rp-painel p-4" style={{ borderColor: "rgba(227,107,91,.35)", background: "linear-gradient(135deg, rgba(227,107,91,.12), rgba(16,35,55,.9) 55%)" }}>
      <div className="flex items-center gap-3">
        <span className="text-xl" aria-hidden="true">⚔️</span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#F0A99E]">Seu rival de geração</div>
          <div className="text-[16px] font-bold text-[#F2F5F3] truncate"><LinkEntidade tipo="jogador" id={r.id} nome={r.nome}/> <span className="font-normal text-[14px] text-[#9EB5C9]">· {nacDe(r.nac).label} · {r.posicao}</span></div>
        </div>
        <ClubDot club={clubeDe(l.clube)} size={30} />
      </div>
      {noticia && <p className="text-[15px] text-[#C9D9E8] mt-2"><TextoComLinks>{noticia}</TextoComLinks></p>}
      {retrospecto.anos.length > 0 && <div className="mt-3 rounded-xl bg-[#071321]/70 p-3" aria-label="Histórico da rivalidade">
        <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9EB5C9]">Histórico da rivalidade</div>
        <div className="grid grid-cols-3 gap-2 mt-2 text-center">
          <div><div className="font-stat text-[22px] text-[#BCEAFF]">{retrospecto.voce}</div><div className="text-[11px] text-[#9EB5C9]">Você</div></div>
          <div><div className="font-stat text-[22px] text-[#F2F5F3]">{retrospecto.empates}</div><div className="text-[11px] text-[#9EB5C9]">Empates</div></div>
          <div><div className="font-stat text-[22px] text-[#F0A99E]">{retrospecto.rival}</div><div className="text-[11px] text-[#9EB5C9]">Rival</div></div>
        </div>
        <div className="text-[11px] text-[#9EB5C9] mt-2">Comparação por desempenho anual (gols, assistências, títulos e <LinkEntidade tipo="premio" nome="Bola de Ouro"/>). Não representa confrontos diretos.</div>
        <div className="flex gap-1 mt-2" aria-label="Resultados por temporada">
          {retrospecto.anos.map((ano, i) => <span key={i} title={`${ano.ano}: ${ano.resultado === "voce" ? "Você" : ano.resultado === "rival" ? "Rival" : "Empate"}`}
            className={`h-2 flex-1 rounded-sm ${ano.resultado === "voce" ? "bg-[#BCEAFF]" : ano.resultado === "rival" ? "bg-[#E36B5B]" : "bg-[#9EB5C9]"}`} />)}
        </div>
      </div>}
      <div className="grid grid-cols-[1fr_auto_1fr] gap-x-3 gap-y-1 mt-3 text-[15px] items-center">
        <div className="text-[12px] font-bold tracking-wider text-[#BCEAFF] text-right">VOCÊ</div><div /><div className="text-[12px] font-bold tracking-wider" style={{ color: "#F0A99E" }}>ELE</div>
        {comp.map(([k, a, b]) => (
          <React.Fragment key={k}>
            <div className="font-stat text-right text-[#F2F5F3]">{a}</div>
            <div className="text-[12px] text-[#9EB5C9] text-center">{k}</div>
            <div className="font-stat text-[#F2F5F3]" style={{ borderLeft: `3px solid ${cor}`, paddingLeft: 6 }}>{b}</div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

/* Curva compacta para a carta final (vai junto no PNG) */
function MiniCurva({ c, cor }) {
  const ovr = (c.temporadas || []).map((s) => s.ovrDepois ?? s.ovr);
  if (ovr.length < 2) return null;
  const W = 300, H = 46, mn = Math.min(...ovr) - 2, mx = Math.max(...ovr) + 2;
  const x = (i) => 4 + (i * (W - 8)) / (ovr.length - 1), y = (v) => 4 + (1 - (v - mn) / (mx - mn)) * (H - 8);
  const p = ovr.indexOf(Math.max(...ovr));
  const d = ovr.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const ini = c.temporadas[0].idade, pico = c.temporadas[p].idade + 1, fim = c.temporadas[ovr.length - 1].idade + 1;
  return (
    <div className="mt-4 relative">
      <div className="flex justify-between text-[10px] font-bold tracking-[0.2em] text-[#9EB5C9]"><span>CURVA DA CARREIRA</span><span>{ini} → {pico} → {fim} anos</span></div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full mt-1" aria-hidden="true">
        <path d={`${d} L${x(ovr.length - 1)},${H} L${x(0)},${H} Z`} fill={`${cor}22`} />
        <path d={d} fill="none" stroke={cor} strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx={x(p)} cy={y(ovr[p])} r="3.5" fill="#EBC557" />
      </svg>
    </div>
  );
}

/* ---------- gráfico da carreira: OVR e valor ano a ano ---------- */
function GraficoCarreira({ c, altura = 132, titulo = "Sua curva" }) {
  const ts = c.temporadas || [];
  if (ts.length < 2) return null;
  const W = 340, H = altura, pl = 30, pr = 44, pt = 14, pb = 22;
  const ovr = ts.map((s) => s.ovrDepois ?? s.ovr);
  const val = ts.map((s) => s.valor || 0);
  const oMin = Math.max(40, Math.min(...ovr) - 3), oMax = Math.min(99, Math.max(...ovr) + 2);
  const vMax = Math.max(1, ...val);
  const x = (i) => pl + (i * (W - pl - pr)) / Math.max(1, ts.length - 1);
  const yo = (v) => pt + (1 - (v - oMin) / Math.max(1, oMax - oMin)) * (H - pt - pb);
  const yv = (v) => pt + (1 - v / vMax) * (H - pt - pb);
  const pico = ovr.indexOf(Math.max(...ovr));
  const linha = (arr, f) => arr.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${f(v).toFixed(1)}`).join(" ");
  const area = `${linha(val, yv)} L${x(val.length - 1)},${H - pb} L${x(0)},${H - pb} Z`;
  const idades = ts.map((s) => s.idade);
  return (
    <div className="rp-painel p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#9EB5C9]">{titulo}</span>
        <span className="flex items-center gap-3 text-[12px] text-[#C9D9E8]">
          <span className="flex items-center gap-1"><span className="w-3 h-[3px] rounded bg-[#BCEAFF] inline-block" />OVR</span>
          <span className="flex items-center gap-1"><span className="w-3 h-2 rounded-sm bg-[#D8B44A]/40 inline-block" />Valor</span>
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full mt-2" role="img" aria-label={`OVR de ${ovr[0]} a ${ovr[ovr.length - 1]}, pico de ${ovr[pico]} aos ${idades[pico] + 1} anos; valor máximo ${formatarValor(vMax)}`}>
        {[0, 0.5, 1].map((f) => <line key={f} x1={pl} x2={W - pr} y1={pt + f * (H - pt - pb)} y2={pt + f * (H - pt - pb)} stroke="rgba(255,255,255,.06)" />)}
        <path d={area} fill="rgba(216,180,74,.16)" />
        <path d={linha(val, yv)} fill="none" stroke="#D8B44A" strokeOpacity=".55" strokeWidth="1.5" />
        <path d={linha(ovr, yo)} fill="none" stroke="#BCEAFF" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={x(pico)} cy={yo(ovr[pico])} r="4.5" fill="#EBC557" stroke="#071321" strokeWidth="1.5" />
        <text x={x(pico)} y={yo(ovr[pico]) - 8} textAnchor="middle" fontSize="11" fontWeight="700" fill="#EBC557">{ovr[pico]}</text>
        <text x={pl - 6} y={yo(oMax) + 4} textAnchor="end" fontSize="10" fill="#9EB5C9">{oMax}</text>
        <text x={pl - 6} y={yo(oMin) + 4} textAnchor="end" fontSize="10" fill="#9EB5C9">{oMin}</text>
        <text x={W - 2} y={pt + 4} textAnchor="end" fontSize="9.5" fill="#B89A4A">{formatarValor(vMax).replace(/\s/g, "")}</text>
        {idades.map((a, i) => (i === 0 || i === idades.length - 1 || i === pico || a % 4 === 0) && <text key={i} x={x(i)} y={H - 6} textAnchor="middle" fontSize="10" fill={i === pico ? "#EBC557" : "#9EB5C9"}>{a + 1}</text>)}
      </svg>
      <p className="text-[13px] text-[#9EB5C9] mt-1">Auge: <span className="font-stat text-[#EBC557]">{ovr[pico]}</span> de OVR aos {idades[pico] + 1} anos.</p>
    </div>
  );
}

/* Tabela ano a ano (idade, clube, títulos, OVR e números), como no Copero */
function TabelaAnoAno({ c }) {
  const [aberta, setAberta] = useState(false);
  const ts = c.temporadas || [];
  const linhas = aberta ? ts : ts.slice(-6);
  const corOvr = (o) => (o >= 85 ? "#D8B44A" : o >= 78 ? "#BCEAFF" : o >= 70 ? "#2E6FE0" : "#879EB4");
  return (
    <div className="rp-painel p-4">
      <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#9EB5C9] mb-2">Ano a ano</div>
      <div className="grid grid-cols-[30px_1fr_auto_38px_30px_30px_30px] gap-x-2 items-center text-[11px] font-bold tracking-wider text-[#9EB5C9] pb-1 border-b border-white/5">
        <span>IDADE</span><span>CLUBE</span><span /><span className="text-center">OVR</span><span className="text-right">J</span><span className="text-right">G</span><span className="text-right">A</span>
      </div>
      {linhas.map((s, i) => {
        const idx = ts.indexOf(s);
        const troca = idx > 0 && ts[idx - 1].clube !== s.clube;
        const o = s.ovrDepois ?? s.ovr;
        return (
          <div key={idx} className="grid grid-cols-[30px_1fr_auto_38px_30px_30px_30px] gap-x-2 items-center py-1.5 border-b border-white/5 text-[14px]">
            <span className="font-stat text-[#C9D9E8]">{s.idade}</span>
            <span className="flex items-center gap-1.5 min-w-0">{troca && <span className="text-[#9EB5C9]" aria-label="clube novo">↳</span>}<ClubDot club={clubeDe(s.clube)} size={18} /><span className="truncate text-[#F2F5F3]"><LinkEntidade tipo="clube" nome={s.clube}/></span></span>
            <span className="flex -space-x-1.5">{titulosDoClube(s.titulos).slice(0, 3).map((t, k) => <IconeTitulo key={k} tipo={t.tipo} nome={t.nome} size={16} />)}{titulosDaSelecao(s.titulos).map((t, k) => <span key={`sel${k}`} className="inline-flex items-center" title={`${t.nome} pela seleção`}><Bandeira nac={c.nac} size={10} /><IconeTitulo tipo={t.tipo} nome={t.nome} size={16} /></span>)}{s.titulos.some((t) => t.tipo === "bolaOuro") && <IconeTitulo tipo="bolaOuro" size={15} />}</span>
            <span className="font-stat text-center rounded-md text-[#071321] font-bold" style={{ background: corOvr(o) }}>{o}</span>
            <span className="font-stat text-right text-[#C9D9E8]">{s.jogos}</span>
            <span className="font-stat text-right text-[#F2F5F3]">{s.gols}</span>
            <span className="font-stat text-right text-[#C9D9E8]">{s.assist}</span>
          </div>
        );
      })}
      {ts.length > 6 && <button onClick={() => setAberta((v) => !v)} className="text-[14px] font-bold text-[#BCEAFF] min-h-[40px] mt-1">{aberta ? "Mostrar só as últimas" : `Ver as ${ts.length} temporadas`}</button>}
    </div>
  );
}

function LinhaTime({ icone, nome, resultado, destaque, entidadeNome }) {
  return (
    <div className="flex items-center gap-2.5 py-1.5 border-b border-white/5 last:border-0">
      <span className="w-6 flex justify-center shrink-0">{icone}</span>
      <span className="text-[15px] text-[#C9D9E8] truncate flex-1"><LinkEntidade tipo="competicao" nome={entidadeNome||nome}>{nome}</LinkEntidade></span>
      <span className={`font-stat text-[16px] shrink-0 ${destaque === "ouro" ? "text-[#EBC557]" : destaque === "ruim" ? "text-[#F0A99E]" : "text-[#F2F5F3]"}`}>{resultado}</span>
    </div>
  );
}
function Delta({ v, fmt = (x) => x }) {
  if (!v) return <span className="text-[#9EB5C9]"> =</span>;
  return <span className={v > 0 ? "text-[#BCEAFF]" : "text-[#E36B5B]"}> {v > 0 ? "▲" : "▼"}{fmt(Math.abs(v))}</span>;
}

function TelaResumo({ signature=false, c, card, onContinuar, onAposentar, onRever, voar, onPousou, gaveta = false }) {
  const noticias = noticiasDaTemporada(c, card);
  const forcada = aposentadoriaForcada(c);
  const [detalhes0, setDetalhes] = useState(false);
  const detalhes = gaveta || detalhes0;
  // variação desde antes da pré-temporada (inclui o treino escolhido)
  const delta = card.ovrDepois - (card.ovrAntes ?? card.ovr);
  const bola = card.bola;
  const sel = card.selecao;
  const temFesta = card.titulos.length > 0;
  const pequenas = card.titulos.filter((t) => !TIPOS_GRANDES.includes(t.tipo));
  const ligaRes = `${card.posLiga}º de ${card.totalLiga}`;
  const corLiga = card.posLiga === 1 ? "ouro" : card.rebaixado ? "ruim" : null;
  const contRes = card.continental ? (card.titulos.some((t) => t.tipo === "continental") ? "Campeão" : card.continental.faseNome) : null;
  return (
    <div className={signature?"rsg-resumo flex flex-col gap-3 rp-entra":"max-w-xl mx-auto px-3 py-3 flex flex-col gap-3 rp-entra"}>
      {!gaveta && voar && pequenas.length > 0 && <TacasVoando titulos={pequenas} onPousou={onPousou} />}
      <EcosDaTemporada card={card}/>{card.protagonismo&&<aside className="car-painel" aria-label="Balanço do seu espaço"><div className="car-fase"><span>{card.novoPatamar?`Novo capítulo: ${card.novoPatamar.nome}`:card.patamar?.nome}</span><b>Confiança {card.protagonismo.confiancaAntes} → {card.protagonismo.confiancaDepois}</b></div><p>{card.protagonismo.projeto.nome} · {card.protagonismo.papel}</p>{card.reputacaoEstilo?.length>0&&<p>Sua marca: {card.reputacaoEstilo.slice(0,2).map(r=>`${r.nome} ${r.pontos}/100`).join(" · ")}</p>}</aside>}
      <div className="rp-painel overflow-hidden rsg-balanco">
        <div className="rsg-capa px-4 pt-3 pb-2 flex items-center gap-3" style={signature?undefined:{ background: `linear-gradient(120deg, ${card.cor}44, transparent 75%)` }}>
          <ClubDot club={clubeDe(card.clube)} size={signature?54:36} />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#C9D9E8]">Temporada {card.ano} · {card.idade} anos</div>
            <h2 className="display text-[15px] text-[#F2F5F3] truncate"><LinkEntidade tipo="clube" nome={card.clube}/>{card.emprestado ? " (empréstimo)" : ""}</h2>
            <div className="text-[13px] text-[#9EB5C9]"><TextoComLinks>{card.status}</TextoComLinks>{card.lesao ? ` · 🩹 ${card.lesao}` : ""}</div>
          </div>
          <AnelNota nota={card.nota} />
        </div>
        {/* números do jogador */}
        <div className="rsg-numeros grid grid-cols-3 gap-2 px-3 pt-2">
          <Stat label="JOGOS" valor={card.jogos} />
          <Stat label="GOLS" valor={card.gols} />
          <Stat label="ASSIST." valor={card.assist} />
        </div>
        {card.pretemporada && <div className="mx-3 mt-2 rounded-xl border border-[#72B9B0]/25 bg-[#071321]/70 px-3 py-2.5" aria-label="Resultado da pré-temporada">
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9FD9CD]">Preparação escolhida</div>
          <div className="text-[14px] font-bold text-[#F2F5F3]">{card.pretemporada.nome}</div>
          {card.pretemporada.efeitos?.length > 0 && <p className="mt-1 text-[12px] text-[#C9D9E8]">{card.pretemporada.efeitos.join(' · ')}</p>}
          <p className="mt-1 text-[11px] text-[#9EB5C9]">Risco de lesão na temporada: {card.pretemporada.riscoLesao != null ? `${card.pretemporada.riscoLesao}%` : 'não registrado'} · Ganhos em atributos incluídos no overall.</p>
        </div>}
        {/* overall, torcida e valor logo abaixo */}
        <div className="rsg-evolucao grid grid-cols-3 gap-2 px-3 pt-2">
          <div className="rounded-xl bg-[#071321]/70 px-2.5 py-2"><div className="text-[10px] font-bold tracking-wider text-[#9EB5C9]">OVERALL</div><div className="font-stat text-[19px] text-[#F2F5F3] leading-tight">{card.ovrDepois}<Delta v={delta} /></div></div>
          <div className="rounded-xl bg-[#071321]/70 px-2.5 py-2"><div className="text-[10px] font-bold tracking-wider text-[#9EB5C9]">TORCIDA</div><div className="font-stat text-[19px] text-[#F2F5F3] leading-tight">{card.torcida}<Delta v={card.torcidaDelta} /></div></div>
          <div className="rounded-xl bg-[#071321]/70 px-2.5 py-2 min-w-0"><div className="text-[10px] font-bold tracking-wider text-[#9EB5C9]">VALOR</div><div className="font-stat text-[19px] text-[#F2F5F3] leading-tight truncate">{formatarValor(card.valor).replace(/\s/g, "")}</div>{card.valorAntes != null && card.valor !== card.valorAntes && <div className="font-stat text-[13px] leading-tight truncate"><Delta v={card.valor - card.valorAntes} fmt={(x) => formatarValor(x).replace(/€\s?/, "").replace(/\s/g, "")} /></div>}</div>
        </div>
        {/* Central de notícias: manchetes baseadas nos dados simulados */}
        {noticias.length > 0 && <section className="px-3 pt-3" aria-label="Notícias da temporada">
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9EB5C9] mb-2">{!signature&&"📰 "}Na imprensa</div>
          <div className="flex flex-col gap-1.5">
            {noticias.map((noticia, i) => <div key={i} className="rounded-xl border border-white/5 bg-[#071321]/70 px-3 py-2">
              <div className="text-[13px] font-bold text-[#F2F5F3]"><TextoComLinks pessoas={noticia.pessoas}>{noticia.titulo}</TextoComLinks></div>
              <div className="text-[12px] text-[#9EB5C9]"><TextoComLinks pessoas={noticia.pessoas}>{noticia.detalhe}</TextoComLinks></div>
            </div>)}
          </div>
        </section>}
        {/* o time na temporada */}
        <div className="rsg-equipe px-4 pt-3 pb-2">
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9EB5C9] mb-0.5">O time na temporada</div>
          <LinhaTime icone={<TacaCompeticao tipo={ehSegundaDivisao(card.ligaId) ? "segunda" : "liga"} nome={card.ligaNome} size={18} />} nome={card.ligaNome}
            resultado={card.acesso ? `${ligaRes} · acesso!` : card.rebaixado ? `${ligaRes} · rebaixado` : card.ligaId === 'serieB' && card.posLiga >= 3 && card.posLiga <= 6 && card.playoffsSerieB ? `${ligaRes} · eliminado no playoff` : ligaRes} destaque={card.acesso ? "ouro" : corLiga} />
          {card.ligaId === 'serieB' && card.playoffsSerieB && <details className="mt-2 rounded-lg border border-white/10 bg-[#071321]/60 p-2 text-[12px] text-[#C9D9E8]">
            <summary className="cursor-pointer font-bold text-[#F2F5F3]">Playoffs de acesso · Série B</summary>
            {card.playoffsSerieB.confrontos.map(confronto => <div key={confronto.chave} className="mt-2 border-t border-white/10 pt-2">
              <div><LinkEntidade tipo="clube" nome={confronto.melhorCampanha}/> × <LinkEntidade tipo="clube" nome={confronto.adversario}/></div>
              {confronto.jogos.map(jogo => <div key={jogo.fase}>{jogo.fase === 'ida' ? 'Ida' : 'Volta'}: {jogo.casa} {jogo.golsCasa} × {jogo.golsFora} {jogo.fora}</div>)}
              <strong>Classificado: <LinkEntidade tipo="clube" nome={confronto.classificado}/>{confronto.criterio === 'melhor-campanha' ? ' (melhor campanha)' : ''}</strong>
            </div>)}
          </details>}
          {card.copaNac && <LinhaTime icone={<TacaCompeticao tipo="copa" nome={card.copaNac.nome} size={18} />} nome={card.copaNac.nome} resultado={card.titulos.some(t=>t.tipo==="copa"&&t.nome===card.copaNac.nome)?"Campeão":card.copaNac.fase} destaque={card.titulos.some(t=>t.tipo==="copa"&&t.nome===card.copaNac.nome)||card.copaNac.fase === "Campeão" ? "ouro" : null} />}
          {card.continental && <LinhaTime icone={<TacaCompeticao tipo="continental" nome={card.continental.nome} size={18} />} nome={card.continental.nome} resultado={contRes} destaque={contRes === "Campeão" ? "ouro" : null} />}
          {card.mundialRes && <LinhaTime icone={<TacaCompeticao tipo="mundial" nome="Mundial de Clubes" size={18} />} nome="Mundial de Clubes" resultado={card.mundialRes} destaque={card.mundialRes === "Campeão" ? "ouro" : null} />}
          {sel && <LinhaTime icone={<Bandeira nac={c.nac} size={18} />} nome={`${sel.nome} (seleção)`} entidadeNome={sel.nome} resultado={sel.convocado ? (sel.campeao ? "Campeão" : sel.resultado) : "Fora da lista"} destaque={sel.campeao ? "ouro" : null} />}
        </div>
        {/* taças e prêmios */}
        {card.titulos.length > 0 && (
          <div className="mx-3 mb-3 rounded-2xl p-3 border border-[#D8B44A]/40" style={{ background: "linear-gradient(135deg, rgba(216,180,74,.18), rgba(16,35,55,.85) 60%)" }}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#EBC557]">Conquistas</span>
              {temFesta && <button onClick={onRever} className="text-[13px] font-bold text-[#EBC557] min-h-[36px] px-2">Rever conquistas</button>}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-2 mt-1">
              {card.titulos.map((t, i) => (
                <div key={i} className="flex items-center gap-2 rp-sobe" style={{ animationDelay: `${0.15 + i * 0.12}s` }}>
                  <IconeTitulo tipo={t.tipo} nome={t.nome} size={30} />
                  <div className="leading-tight"><div className="text-[14px] font-bold text-[#F5D77A]"><LinkEntidade tipo={ehPremioIndividual(t.tipo)?'premio':'competicao'} nome={t.nome}/></div><div className="text-[11px] text-[#C9D9E8]">{t.n > 1 ? `${t.n}º da carreira` : "1º da carreira"}</div></div>
                </div>
              ))}
            </div>
          </div>
        )}
        {(bola.pos <= 10 || card.artilharia) && (
          <div className="px-4 pb-3 flex flex-wrap gap-x-4 gap-y-1 text-[14px] text-[#C9D9E8]">
            {bola.pos <= 10 && <span className="flex items-center gap-1.5"><BolaDourada size={16} /> Bola de Ouro: <b className="font-stat text-[16px] text-[#EBC557]">{bola.pos}º</b></span>}
            {card.artilharia && card.artilharia.pontos >= card.artilharia.alvo * 0.7 && <span className="flex items-center gap-1.5"><BotaDourada size={16} /> Bota de Ouro: {card.titulos.some((t) => t.tipo === "botaOuro") ? <b className="text-[#EBC557]">sua!</b> : <span className="font-stat text-[16px]">{card.artilharia.pontos}/{card.artilharia.alvo} pts</span>}</span>}
          </div>
        )}
      </div>

      {card.marcos?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {card.marcos.map((m, i) => <span key={i} className="rp-chip rp-entra" style={{ color: "#C9DBFF", background: "rgba(46,111,224,.18)", animationDelay: `${i * 0.08}s` }}><Icone e={m.icone} /> <TextoComLinks>{m.titulo}</TextoComLinks></span>)}
        </div>
      )}

      {!gaveta && (forcada ? (
        <div className="flex flex-col gap-2">
          <p className="text-[16px] text-[#F0A99E]">{forcada}</p>
          <button onClick={onAposentar} className="rp-btn rp-ouro display text-sm">Ver o legado</button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <button onClick={onContinuar} className="rp-btn rp-prim display text-sm">Continuar</button>
          {podeAposentar(c) && <button onClick={onAposentar} className="rp-btn rp-sec text-[16px]">Pendurar as chuteiras aos {c.idade - 1}</button>}
        </div>
      ))}

      {!gaveta && card.rival && c.rival && (
        <button type="button" onClick={() => setDetalhes(true)}
          className="rp-painel p-3 text-left w-full border border-[#EBC557]/30"
          aria-label="Abrir histórico da rivalidade">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#EBC557]">⚔️ Rivalidade de geração</div>
              <div className="text-[14px] font-bold text-[#F2F5F3] truncate">Você x {c.rival.nome}</div>
              <div className="text-[12px] text-[#9EB5C9]">Histórico, evolução e comparação de temporadas</div>
            </div>
            <span className="text-[#BCEAFF] text-[13px] font-bold shrink-0">Ver histórico ›</span>
          </div>
        </button>
      )}
      {!gaveta && <button onClick={() => setDetalhes((v) => !v)} aria-expanded={detalhes} className="text-[15px] font-bold text-[#BCEAFF] min-h-[44px]">{detalhes ? "Esconder detalhes" : "Ver detalhes da temporada"}</button>}
      {detalhes && (
      <div className="flex flex-col gap-3 rp-entra">
      {card.rival && c.rival && <PainelRival c={c} card={card} />}

      <div className="rp-painel p-4">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#9EB5C9]"><LinkEntidade tipo="premio" nome="Bola de Ouro"/></div>
          <div className="font-stat text-[15px] text-[#EBC557]">{bola.pos <= 50 ? `Você: ${bola.pos}º` : "Fora do top 50"}</div>
        </div>
        <ol className="mt-2 flex flex-col gap-1">
          {bola.top.map((r, i) => (
            <li key={i} className={`flex items-center gap-2 text-[16px] ${r.voce ? "text-[#EBC557] font-bold" : "text-[#C9D9E8]"}`}>
              <span className="font-stat w-5 text-[#9EB5C9]">{i + 1}</span>
              <span className="truncate"><LinkEntidade tipo="jogador" id={r.voce?'voce':r.id} nome={r.nome}/></span>
              <span className="ml-auto text-[13px] text-[#7F918A] truncate"><LinkEntidade tipo="clube" nome={r.clube}/></span>
            </li>
          ))}
        </ol>
      </div>

      {card.moral != null && <BarraMental moral={card.moral} delta={card.moralDelta} />}

      <GraficoCarreira c={c} altura={112} />

      {card.ganhos && (
        <div className="rp-painel px-4 py-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#9EB5C9]">Dinheiro da temporada</span>
            <span className="font-stat text-lg text-[#BCEAFF]">+{formatarValor(card.ganhos.total)}</span>
          </div>
          <div className="text-[14px] text-[#9EB5C9] mt-1">
            Salário {formatarValor(card.ganhos.salario)} · bônus {formatarValor(card.ganhos.bonus)} · empresário −{formatarValor(card.ganhos.comissao)}{card.ganhos.manutencao ? ` · luxos −${formatarValor(card.ganhos.manutencao)}` : ""}{card.ganhos.vida ? ` · vida pessoal −${formatarValor(card.ganhos.vida)}` : ""}
          </div>
          <div className="text-[14px] mt-1"><span className="text-[#C9D9E8]">Patrimônio: {formatarValor(card.patrimonio)}</span>{card.contratoRestante <= 1 && <span className="text-[#EBC557] font-bold"> · {card.contratoRestante <= 0 ? "contrato encerrado" : "último ano de contrato"}</span>}</div>
        </div>
      )}

      {(card.acesso || card.rebaixado) && (
        <div className="rp-painel px-4 py-3 flex items-center gap-3" style={{ borderColor: card.acesso ? "rgba(27,194,138,.45)" : "rgba(227,107,91,.45)", background: card.acesso ? "rgba(27,194,138,.08)" : "rgba(227,107,91,.08)" }}>
          <span className="text-3xl">{card.acesso ? "🎉" : "⬇️"}</span>
          <div>
            <div className="display text-sm" style={{ color: card.acesso ? "#BCEAFF" : "#E36B5B" }}>{card.acesso ? "ACESSO!" : "REBAIXADO"}</div>
            <div className="text-[15px] text-[#C9D9E8]">O <LinkEntidade tipo="clube" nome={card.clube}/> {card.acesso ? "sobe" : "cai"} pra {(card.acesso || card.rebaixado).para} em {card.ano + 1}.</div>
          </div>
        </div>
      )}

      {(card.ovrMotivos || []).length > 0 && (
        <div className="rp-painel px-4 py-3">
          <div className="text-[10px] font-bold tracking-wider text-[#9EB5C9] mb-1.5">POR QUE SEU OVERALL MUDOU</div>
          <ul className="flex flex-col gap-1">
            {card.ovrMotivos.map((m, i) => (
              <li key={i} className="flex items-center justify-between text-[15px]">
                <span className="text-[#C9D9E8]"><TextoComLinks>{m.txt}</TextoComLinks></span>
                <span className="font-stat" style={{ color: m.d > 0 ? "#BCEAFF" : "#E36B5B" }}>{m.d > 0 ? `+${m.d}` : m.d}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {card.destaques.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {card.destaques.map((d, i) => <li key={i} className="text-[16px] text-[#C9D9E8]">✨ <TextoComLinks pessoas={(card.recordesEventos||[]).flatMap(pessoasDoRecorde)}>{d}</TextoComLinks></li>)}
        </ul>
      )}
      </div>
      )}
    </div>
  );
}

/* Resumo da temporada em três linhas, acima da próxima ação (o resto fica na gaveta) */
function ResumoCompacto({ signature=false, card, onDetalhes }) {
  const delta = card.ovrDepois - (card.ovrAntes ?? card.ovr);
  const contRes = card.continental ? (card.titulos.some((t) => t.tipo === "continental") ? "Campeão" : card.continental.faseNome) : null;
  // cada competição é um link (como no FM); o resto do card abre os detalhes
  const time = [
    [card.ligaNome, card.ligaNome.replace("Brasileirão Série B", "Série B"), ` ${card.posLiga}º${card.acesso ? " ⬆" : card.rebaixado ? " ⬇" : ""}`],
    card.copaNac && [card.copaNac.nome, card.copaNac.nome, `: ${card.copaNac.fase.replace("Oitavas de final", "oitavas").replace("Quartas de final", "quartas").replace("Terceira fase", "3ª fase").toLowerCase()}`],
    contRes && [card.continental.nome, card.continental.nome, `: ${contRes.toLowerCase()}`],
    card.selecao?.convocado && [null, card.selecao.nome, `: ${(card.selecao.campeao ? "campeão" : card.selecao.resultado || "").toLowerCase()}`],
  ].filter(Boolean);
  return (
    <div onClick={(e) => { if (!e.target.closest("button")) onDetalhes(); }} className={signature?"rsg-ultimo rp-entra cursor-pointer":"rp-painel w-full text-left px-3.5 py-2.5 rp-entra cursor-pointer"} role="group" aria-label={`Resumo da temporada ${card.ano}`}>
      {signature ? <>
        <div className="rsg-topo">
          <ClubDot club={clubeDe(card.clube)} size={42}/>
          <div><small>Temporada {card.ano}</small><strong><TextoComLinks>{card.clube}</TextoComLinks></strong></div>
          <AnelNota nota={card.nota}/>
        </div>
        <dl>{[["Jogos",card.jogos],["Gols",card.gols],["Assist.",card.assist],["OVR",delta>0?"+"+delta:delta||"="]].map(([nome,valor])=>
          <div key={nome}><dt>{nome}</dt><dd>{valor}</dd></div>)}</dl>
      </> : (
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9EB5C9]">{card.ano}</span>
        <span className="font-stat text-[17px] px-1.5 rounded-md text-[#071321]" style={{ background: card.nota >= 7.5 ? "#BCEAFF" : card.nota >= 6.6 ? "#EBC557" : "#E36B5B" }}>{card.nota ? card.nota.toFixed(1) : "—"}</span>
        <span className="font-stat text-[16px] text-[#F2F5F3]">{card.jogos}J · {card.gols}G · {card.assist}A</span>
        <span className={`ml-auto font-stat text-[16px] ${delta > 0 ? "text-[#BCEAFF]" : delta < 0 ? "text-[#E36B5B]" : "text-[#9EB5C9]"}`}>{delta > 0 ? `+${delta}` : delta < 0 ? delta : "="} OVR</span>
      </div>
      )}
      <div className="text-[13px] text-[#C9D9E8] mt-1 truncate">{time.map(([comp, rotulo, resto], i) => <React.Fragment key={i}>{i > 0 && " · "}{comp ? <LinkEntidade tipo="competicao" nome={comp}>{rotulo}</LinkEntidade> : <TextoComLinks>{rotulo}</TextoComLinks>}{resto}</React.Fragment>)}</div>
      <div className="flex items-center gap-1.5 mt-1.5 min-h-[22px]">
        {card.titulos.map((t, i) => <IconeTitulo key={i} tipo={t.tipo} nome={t.nome} size={20} />)}
        {card.lesao && <span className="text-[12px] text-[#F0A99E]">🩹 {card.lesao}</span>}
        <button type="button" onClick={onDetalhes} className="ml-auto text-[12px] font-bold text-[#BCEAFF]" aria-label={`Resumo da temporada ${card.ano}. Toque para ver os detalhes`}>{signature?"Ver temporada ›":"detalhes ›"}</button>
      </div>
    </div>
  );
}

/* Gaveta que sobe de baixo (ficha, foco, patrimônio; ou o resumo completo) */
function Gaveta({ titulo, onFechar, children, signature=false, resumo=false, ovr=false }) {
 const ref=useRef(null);
 useEffect(()=>{const el=ref.current,anterior=document.activeElement;el.showModal();const liberar=bloquearRolagem(document.body);return()=>{el.close();liberar();anterior?.focus({preventScroll:true});};},[]);
 return createPortal(<dialog ref={ref} className={signature?"jr-gaveta mjs-dialog":resumo?"jr-gaveta rsg-dialog":ovr?"jr-gaveta sov-dialog":"jr-gaveta"} aria-label={titulo} onCancel={e=>{e.preventDefault();onFechar();}} onClick={e=>{if(e.target===e.currentTarget)onFechar();}}><div className="jr-gaveta-painel"><header><h2>{signature?"Meu jogador":titulo}</h2><button onClick={onFechar}>Fechar</button></header><div className="jr-gaveta-corpo">{children}</div></div></dialog>,document.body);
}

/* ---------- traço de carreira ---------- */
/* ---------- coletiva de imprensa ---------- */
function TelaColetiva({ signature, c, coletiva, resposta, onResponder, onSeguir }) {
  const raiz = useRef(null);
  useEffect(() => {
    if (!resposta) return;
    const el = raiz.current, header = el?.closest('.rp')?.querySelector(':scope > header');
    const ajustar = () => el?.style.setProperty('--altura-cabecalho', `${header?.getBoundingClientRect().height || 100}px`);
    ajustar(); const observer = new ResizeObserver(ajustar); if (header) observer.observe(header);
    window.scrollTo({top:0,behavior:'instant'});
    return () => observer.disconnect();
  }, [resposta]);
  return (
    <div ref={raiz} className={`fluxo-coletiva ${signature?"sig-imprensa":""} max-w-xl mx-auto px-4 py-5 flex flex-col gap-4 rp-entra ${resposta?'fluxo-coletiva-resultado':''}`}>
      <div className="rp-painel overflow-hidden">
        <CenarioDiamond id="r05-sala-imprensa" fallback={<div aria-hidden="true" className="h-36 -mb-16" style={{ background: `linear-gradient(180deg, rgba(16,35,55,0) 0%, rgba(16,35,55,.75) 60%, rgba(16,35,55,1) 100%), url(${ARTE.coletiva}) center 45%/cover` }} />}/>
        <div className="relative px-5 pb-4">
          <span className="rp-chip" style={{ color: "#9CC3FF", background: "rgba(46,111,224,.2)" }}>{signature?"Coletiva de imprensa":"🎙️ Coletiva de imprensa"}</span>
          <div className="text-[13px] text-[#9EB5C9] mt-3">{coletiva.veiculo}{!signature && " pergunta:"}</div>
          <p className="display text-[15px] leading-snug text-[#F2F5F3] mt-1">“{coletiva.pergunta}”</p>
        </div>
        {!resposta && (
          <div className="flex flex-col gap-2 p-4 pt-1">
            {coletiva.opcoes.map((o) => (
              <button key={o.id} onClick={() => onResponder(o.id)} className="rp-opcao px-4 py-3">
                <div className="font-bold text-[16px] text-[#F2F5F3]"><Icone e={o.icone} /> {o.label}</div>
                <div className="text-[15px] text-[#9EB5C9] mt-1 italic">{o.fala}</div>
              </button>
            ))}
          </div>
        )}
        {resposta && (
          <div className="px-5 pb-5 rp-entra">
            <p className="text-[17px] italic text-[#E1E6E3]">{resposta.fala}</p>
            {resposta.notas.map((n, i) => <p key={i} className="text-[16px] text-[#C9D9E8] mt-2">{n}</p>)}
            {signature && resposta.efeitos.length > 0 && <h3 className="sig-efeitos">Impacto da resposta</h3>}
            {resposta.efeitos.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {resposta.efeitos.map((e) => <span key={e} className="rp-chip" style={{ color: "#C9D9E8", background: "rgba(255,255,255,.07)" }}>{e}</span>)}
              </div>
            )}
            {resposta.imprensa?.length > 0 && (
              <div className="mt-3" aria-label="Relação com a imprensa">
                <div className="text-[12px] uppercase tracking-[0.12em] text-[#9EB5C9]">Como a imprensa recebeu</div>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {resposta.imprensa.map((e) => <span key={e} className="rp-chip" style={{ color: "#C9D9E8", background: "rgba(255,255,255,.07)" }}>{e}</span>)}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      {resposta && <button onClick={onSeguir} className="rp-btn rp-prim display text-sm">Continuar</button>}
      {!resposta && <button onClick={onSeguir} className="text-[15px] text-[#9EB5C9] min-h-[44px]">Não dar entrevista</button>}
    </div>
  );
}

function TelaTraco({ signature, c, opcoes, onEscolher }) {
  const marco = IDADES_TRACO.indexOf(c.idade) + 1;
  return (
    <div className={`rp-tracos max-w-xl mx-auto px-4 py-6 flex flex-col gap-4 rp-entra ${signature?"sig-tracos":""}`}>
      <div>
        <span className="rp-chip" style={{ color: "var(--gelo,#EBC557)", background: "rgba(216,180,74,.14)" }}>Marco {marco} de 3 · {c.idade} anos</span>
        <h2 className="display text-lg text-[#F2F5F3] mt-3">Que jogador você quer ser?</h2>
        <p className="text-[17px] text-[#9EB5C9] mt-1">Escolha um traço. Ele fica com você até o fim e muda como sua carreira é simulada.</p>
      </div>
      {opcoes.map((t) => (
        <button key={t.id} data-traco={signature?t.id:undefined} onClick={() => onEscolher(t.id)} className="rp-opcao px-4 py-4 flex items-center gap-4">
          <span className="text-3xl w-12 h-12 rounded-2xl bg-[#D8B44A]/12 border border-[#D8B44A]/30 flex items-center justify-center shrink-0"><Icone e={t.icone} /></span>
          <span>
            <span className="block font-bold text-[18px] text-[#F2F5F3]">{t.nome}</span>
            <span className="block text-[15px] text-[#9EB5C9] mt-0.5">{t.desc}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

/* ---------- evento + preparação da próxima temporada ---------- */
function CartaoEvento({ jogador, evento, resultado, efeitos, onEscolher, onPedirLiga, onAvancar, espera = 0, signature = false }) {
  const [ligas, setLigas] = useState(false);
  const [prazoEmprestimo,setPrazoEmprestimo]=useState(1);
  const opcoesVisiveis=evento.id==='emprestimo'?evento.opcoes.filter(o=>!o.oferta||(o.oferta.emprestimoAnos??1)===prazoEmprestimo):evento.opcoes;
  const fotoEvento = signature && evento.id==='novoTecnico' ? comissaoDecisaoSignature : ARTE_EVENTO[evento.id];
  const deckSignature = signature && opcoesVisiveis.length<=4 && opcoesVisiveis.every(o=>!o.oferta&&!o.escolherLiga&&!o.negociar);
  if(evento.id==='base'&&!resultado)return <PrimeiroClube evento={evento} jogador={jogador} onEscolher={onEscolher}/>;
  return (
    <div className={`rp-evento rp-painel overflow-hidden rp-entra ${resultado?'rp-evento-resultado':''} ${signature?'eds-signature':''}`}>
      <div className={`relative px-4 pt-3.5 pb-2.5 flex items-start gap-3 ${signature?`eds-header ${fotoEvento?'':'eds-header--sem-foto'}`:''}`} style={{ background: fotoEvento
        ? signature ? `linear-gradient(0deg,#0b1c2c 0%,#0b1c2ca6 33%,#0b1c2c00 85%),linear-gradient(90deg,#0b1c2ce8 0%,#0b1c2c38 65%,#0b1c2c00 100%),url(${fotoEvento}) center 42%/cover` : `linear-gradient(90deg, rgba(7,19,33,.97) 0%, rgba(7,19,33,.88) 50%, rgba(7,19,33,.55) 100%), url(${fotoEvento}) right center/cover`
        : evento.vida ? "linear-gradient(135deg, rgba(140,110,230,.18), transparent 70%)" : "linear-gradient(135deg, rgba(155,222,255,.14), transparent 70%)" }}>
        <span className="text-2xl w-11 h-11 rounded-xl bg-[#071321]/70 border border-white/10 flex items-center justify-center shrink-0"><Icone e={evento.icone} size={26} cor={evento.vida ? "#C7B8F5" : "#BCEAFF"} /></span>
        <div className="min-w-0">
          {signature&&<div className="eds-contexto">{evento.vida?"Vida fora de campo":"Carreira"} · {jogador.ano}</div>}
          <h2 className="display text-[14px] leading-snug text-[#F2F5F3]"><TextoComLinks>{evento.titulo}</TextoComLinks>{evento.vida && <span className="ml-1.5 align-middle rp-chip !text-[9px] !py-0.5" style={{ color: "#C7B8F5", background: "rgba(140,110,230,.18)" }}>vida</span>}</h2>
          <p className="text-[15px] text-[#C9D9E8] mt-1 leading-snug line-clamp-3"><TextoComLinks>{evento.texto}</TextoComLinks></p>
        </div>
      </div>
      {!resultado && evento.grade && evento.id!=='emprestimo' && (
        <div className="p-3 pt-0 flex flex-col gap-2">
          {/* clubes lado a lado com o escudo grande (como no Copero) */}
          <div className="grid grid-cols-3 gap-2">
            {evento.opcoes.filter((o) => o.oferta).map((o) => {
              const cl = clubeDe(o.oferta.clube);
              return (
                <button key={o.id} onClick={() => onEscolher(o.id)} className="rp-opcao px-1.5 py-3 flex flex-col items-center text-center min-h-[150px]" aria-label={o.label}>
                  <span className="text-[11px] text-[#9EB5C9] leading-tight">{evento.id === "emprestimo" ? "Empréstimo para" : "Assinar com"}</span>
                  <span className="text-[14px] font-bold text-[#F2F5F3] leading-tight mt-0.5 line-clamp-2">{o.oferta.clube}</span>
                  <span className="my-2"><ClubDot club={cl} size={46} /></span>
                  <span className="text-[11px] text-[#9EB5C9] leading-tight">{o.oferta.ligaNome}</span>
                </button>
              );
            })}
          </div>
          {evento.opcoes.filter((o) => !o.oferta).map((o) => (
            <button key={o.id} onClick={() => onEscolher(o.id)} className="rp-opcao px-4 py-3">
              <div className="font-bold text-[16px] text-[#F2F5F3]">{o.label}</div>
              {o.dica && <div className="text-[14px] text-[#9EB5C9] mt-0.5">{o.dica}</div>}
            </button>
          ))}
        </div>
      )}
      {!resultado&&evento.id==='emprestimo'&&<div className="px-4 py-2 flex gap-2" role="group" aria-label="Duração do empréstimo">{[1,2].filter(anos=>evento.opcoes.some(o=>o.oferta?.emprestimoAnos===anos||(anos===1&&o.oferta&&!o.oferta.emprestimoAnos))).map(anos=><button key={anos} aria-pressed={prazoEmprestimo===anos} onClick={()=>setPrazoEmprestimo(anos)} className={`rp-opcao px-4 py-2 ${prazoEmprestimo===anos?'sel':''}`}>{anos} {anos===1?'temporada':'temporadas'}</button>)}</div>}
      {!resultado && (!evento.grade||evento.id==='emprestimo') && (
        <div className={`flex flex-col gap-2 p-4 pt-1 ${signature?'eds-options':''} ${deckSignature?'eds-options--deck':''}`}>
          {opcoesVisiveis.map((o) => {
            const r = RISCO[o.risco] || RISCO.seguro;
            if (o.escolherLiga) {
              return (
                <div key={o.id} className="rounded-2xl border border-dashed border-[#2E6FE0]/50 bg-[#2E6FE0]/8">
                  <button onClick={() => setLigas((v) => !v)} aria-expanded={ligas} className="w-full text-left px-4 py-3 min-h-[52px]">
                    <div className="font-bold text-[17px] text-[#9CC3FF]">{o.label}</div>
                    <div className="text-[14px] text-[#9EB5C9] mt-1">{o.dica} · uma vez por janela</div>
                  </button>
                  {ligas && (
                    <div className="grid grid-cols-2 gap-2 px-3 pb-3 rp-entra">
                      {LIGAS_EMPRESARIO.map((l) => (
                        <button key={l.id || "qualquer"} onClick={() => onPedirLiga(l.id)} className="rp-opcao px-3 py-2.5 text-left min-h-[48px]">
                          <span className="font-bold text-[15px] text-[#F2F5F3]"><Icone e={l.icone} /> {l.nome}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            }
            // proposta: tocar assina direto; negociar é opcional
            if (o.negociar && signature && o.oferta) {
              const cl = clubeDe(o.oferta.clube);
              return (
                <article key={o.id} className="rp-opcao ms-oferta" data-oferta-signature>
                  <header><ClubDot club={cl} size={52} /><div><h3>{cl.nome}</h3>{o.dica && <p>{o.dica}</p>}</div></header>
                  <ProjetoOferta c={jogador} nome={o.oferta.clube} projeto={o.oferta.projeto||projetoOferta(jogador,o.oferta.clube)}/>
                  <div className="ms-acoes">
                    <button type="button" className="ms-assinar" onClick={() => onEscolher(o.id, true)} aria-label={`Assinar contrato com o ${cl.nome}`}>Assinar contrato</button>
                    <button type="button" className="ms-negociar" onClick={() => onEscolher(o.id, false)} aria-label={`Negociar com o ${cl.nome}`}>Negociar</button>
                  </div>
                </article>
              );
            }
            if (o.negociar) {
              return (
                <div key={o.id} className="rp-opcao flex items-stretch overflow-hidden">
                  <button onClick={() => onEscolher(o.id, true)} className="flex-1 min-w-0 text-left px-3.5 py-2.5">
                    <div className="flex items-center gap-2">
                      {o.oferta && <ClubDot club={clubeDe(o.oferta.clube)} size={22} />}
                      <span className="font-bold text-[16px] text-[#F2F5F3] truncate">{o.oferta ? o.oferta.clube : o.label}</span>
                    </div>
                    {o.dica && <div className="text-[13px] text-[#9EB5C9] mt-0.5 line-clamp-2">{o.dica}</div>}{o.oferta&&<ProjetoOferta c={jogador} nome={o.oferta.clube} projeto={o.oferta.projeto||projetoOferta(jogador,o.oferta.clube)}/>}
                  </button>
                  <button onClick={() => onEscolher(o.id, false)} className="shrink-0 px-3 border-l border-white/10 text-[12px] font-bold text-[#BCEAFF] hover:bg-white/5" aria-label={`Negociar com o ${o.oferta?.clube || ""}`}>negociar</button>
                </div>
              );
            }
            return (
              <button key={o.id} onClick={() => onEscolher(o.id)} className="rp-opcao px-3.5 py-2.5" data-risco={signature?o.risco||"seguro":undefined}>
                <div className="flex items-center gap-2 eds-opcao-titulo">
                  {o.oferta && <ClubDot club={clubeDe(o.oferta.clube)} size={20} />}
                  <span className="font-bold text-[16px] text-[#F2F5F3] flex-1">{o.label}</span>
                  {o.risco && (signature||(!o.chances && o.risco !== "seguro")) && <span className="rp-chip shrink-0 eds-risco" style={{ color: r.cor, background: r.bg }}>{r.label}</span>}
                </div>
                {o.oferta&&<ProjetoOferta c={jogador} nome={o.oferta.clube} projeto={o.oferta.projeto||projetoOferta(jogador,o.oferta.clube)}/>}
                {o.dica && (o.oferta||signature) && <div className="text-[13px] text-[#9EB5C9] mt-0.5 eds-dica">{o.dica}</div>}
                {o.chances && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {o.chances.map((x, i) => (
                      <span key={i} className="rp-chip" style={(() => { const b = x.d > 0 || (!x.d && ((x.fama || 0) > 0 || (x.torcida || 0) > 0 || (x.minutos || 0) > 0)); const m = x.d < 0 || (x.torcida || 0) < 0 || (x.lesao || 0) > 0; return { color: m ? "#F0A99E" : b ? "#BCEAFF" : "#C9D9E8", background: m ? "rgba(227,107,91,.16)" : b ? "rgba(155,222,255,.16)" : "rgba(255,255,255,.07)" }; })()}>
                        {x.rotulo || (x.d > 0 ? `+${x.d} OVR` : x.d < 0 ? `−${-x.d} OVR` : "nada muda")} · {Math.round(x.p * 100)}%
                      </span>
                    ))}
                  </div>
                )}
                {signature&&<span className="eds-escolher" aria-hidden="true"><span>Escolher</span><b>→</b></span>}
              </button>
            );
          })}
        </div>
      )}
      {resultado && (
        <button onClick={onAvancar} className="block w-full text-left px-4 pb-3 pt-0.5 rp-entra" aria-label="Continuar">
          <p className="text-[16px] font-semibold text-[#BCEAFF] leading-snug">→ {resultado}</p>
          {efeitos?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2" aria-label="Efeitos da decisão">
              {efeitos.map((e) => <span key={e.txt} className="rp-chip" style={{ color: e.bom ? "#BCEAFF" : "#F0A99E", background: e.bom ? "rgba(155,222,255,.16)" : "rgba(227,107,91,.16)" }}><TextoComLinks>{e.txt}</TextoComLinks></span>)}
            </div>
          )}
          {signature&&<span className="eds-continuar" aria-hidden="true">Continuar <b>→</b></span>}
          {espera > 0 && (
            <div className="mt-3 flex items-center gap-2">
              <div className="flex-1 h-1 rounded-full bg-white/10 overflow-hidden"><div key={resultado} className="rp-barra h-full bg-[#9BDEFF]" style={{ "--dur": `${espera}ms` }} /></div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#9EB5C9]">toque para seguir</span>
            </div>
          )}
        </button>
      )}
    </div>
  );
}

function SeletorFoco({ c, onFoco }) {
  return (
    <div className="rp-painel p-4">
      <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#9EB5C9]">Foco da temporada</div>
      <div className="grid grid-cols-3 gap-2 mt-3">
        {FOCOS.map((f) => (
          <button key={f.id} onClick={() => onFoco(f.id)} className={`rp-opcao px-2 py-2.5 text-center min-h-[64px] ${c.foco === f.id ? "sel" : ""}`} aria-pressed={c.foco === f.id}>
            <div className="text-xl leading-none"><Icone e={f.icone} /></div>
            <div className="text-[13px] font-bold text-[#F2F5F3] mt-1 leading-tight">{f.nome}</div>
          </button>
        ))}
      </div>
      <p className="text-[14px] text-[#9EB5C9] mt-2 min-h-[20px]">{focoDe(c.foco).desc}</p>
    </div>
  );
}

/* Pré-temporada (estilo El Ídolo): 3 cartas de treino, você escolhe em que melhora */
const SeletorPretemporada=TreinosPretemporada;

/* Primeira vez: três dicas curtas antes da primeira temporada */
const CHAVE_DICAS = "ajoia_rapido_dicas_v1";
const DICAS = [
  { icone: "🎯", titulo: "Escolha o foco e jogue", texto: "Cada temporada é jogada de uma vez. Antes, escolha o foco: gols, evolução, títulos, vitrine ou preservar o corpo." },
  { icone: "🧠", titulo: "Cuide da cabeça", texto: "A barra de Cabeça sobe com boas temporadas e decisões leves, e cai com lesões, polêmicas e pressão. Cabeça boa joga melhor." },
  { icone: "⚔️", titulo: "Cada escolha fica na história", texto: "Entre as temporadas chegam propostas, coletivas e acontecimentos. Um rival da sua geração vai ser comparado a você até o fim." },
];
function DicasIniciais() {
  const [passo, setPasso] = useState(() => { try { return localStorage.getItem(CHAVE_DICAS) ? -1 : 0; } catch { return 0; } });
  if (passo < 0) return null;
  const fechar = () => { try { localStorage.setItem(CHAVE_DICAS, "1"); } catch { /* sem armazenamento */ } setPasso(-1); };
  const d = DICAS[passo];
  return (
    <div className="max-w-xl mx-auto px-4 pt-4">
      <div className="rp-painel p-4 rp-entra" key={passo} style={{ borderColor: "rgba(216,180,74,.45)" }} role="region" aria-label="Dicas para começar">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#EBC557]">Como funciona · {passo + 1}/{DICAS.length}</span>
          <button onClick={fechar} className="text-[14px] text-[#9EB5C9] min-h-[40px] px-2">Pular</button>
        </div>
        <div className="flex gap-3 mt-1">
          <span className="text-3xl" aria-hidden="true"><Icone e={d.icone} /></span>
          <div><div className="font-bold text-[17px] text-[#F2F5F3]"><TextoComLinks>{d.titulo}</TextoComLinks></div><p className="text-[16px] text-[#C9D9E8] leading-snug mt-0.5"><TextoComLinks>{d.texto}</TextoComLinks></p></div>
        </div>
        <button onClick={() => (passo + 1 < DICAS.length ? setPasso(passo + 1) : fechar())} className="rp-btn rp-sec text-[16px] w-full mt-3">{passo + 1 < DICAS.length ? "Próxima dica" : "Entendi, bora jogar"}</button>
      </div>
    </div>
  );
}

/* Recorte de jornal que aparece depois de uma transferência */
function RecorteJornal({ manchete, transf }) {
  const clube = clubeDe(transf.para);
  return (
    <figure className="rp-entra mx-1 my-1" aria-label={`Manchete: ${manchete.titulo}`}
      style={{ transform: "rotate(-1.2deg)", background: "linear-gradient(175deg,#F6F1E4,#EAE2CE)", color: "#1B1A17", borderRadius: 4, boxShadow: "0 12px 30px rgba(0,0,0,.45), 0 1px 0 rgba(255,255,255,.6) inset", padding: "14px 16px 16px" }}>
      <div className="flex items-end justify-between border-b-2 border-[#1B1A17] pb-1">
        <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 900, fontSize: 20, letterSpacing: ".01em" }}>{manchete.jornal}</span>
        <span className="text-[11px] uppercase tracking-widest text-[#5B574E]">Edição de {manchete.ano}</span>
      </div>
      <div className="border-b border-[#1B1A17]/40 py-1 text-[10px] uppercase tracking-[0.25em] text-[#5B574E] flex justify-between"><span>Esportes</span><span>Mercado da bola</span></div>
      <div className="flex gap-3 mt-3 items-start">
        <div className="shrink-0 w-[68px] h-[78px] flex items-center justify-center" style={{ background: `repeating-radial-gradient(circle at 30% 30%, ${clube.cor || "#333"}33 0 1px, transparent 1px 4px), #D9D0BA`, filter: "grayscale(.35) contrast(1.1)" }}>
          <Brasao club={clube} size={48} />
        </div>
        <figcaption className="min-w-0">
          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 900, fontSize: 21, lineHeight: 1.08 }}>{manchete.titulo}</div>
        </figcaption>
      </div>
      <p className="mt-2 text-[14px] leading-snug text-[#2E2B25]" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>{manchete.linhaFina}</p>
      {manchete.despedida && (
        <p className="mt-2 pt-2 border-t border-dashed border-[#1B1A17]/40 text-[14px] leading-snug italic text-[#2E2B25]" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
          <span className="not-italic text-[11px] font-bold uppercase tracking-widest text-[#5B574E] mr-1">Despedida ·</span>{manchete.despedida}
        </p>
      )}
      <div className="mt-3 flex gap-2 text-[12px] font-bold uppercase tracking-wider" style={{ fontFamily: "Georgia, serif" }}>
        <span className="px-2 py-0.5 border border-[#1B1A17]">{transf.valor ? formatarValor(transf.valor) : "Sem custo"}</span>
        <span className="px-2 py-0.5 border border-[#1B1A17]/50 text-[#5B574E]">{transf.anos} anos de contrato</span>
      </div>
    </figure>
  );
}

function TelaEvento({ c, evento, resultado, efeitos, temMais, aviso, manchete, onEscolher, onPedirLiga, onProximo, onFoco, onPretemporada, onJogar, onPatrimonio }) {
  const torneio = c.idade >= 18 ? (anoDeCopa(c.ano) ? "Copa do Mundo" : anoDeContinentalSelecao(c.ano) ? nomeCopaContinental(c.nac) : null) : null;
  const pronto = !evento || resultado;
  return (
    <div className="max-w-xl mx-auto px-4 py-5 flex flex-col gap-4 rp-entra">
      {aviso && <div className="rp-painel px-4 py-3 text-[16px] text-[#F0A99E]" style={{ borderColor: "rgba(227,107,91,.35)" }}>{aviso}</div>}
      {evento && <CartaoEvento jogador={c} key={`${evento.id}:${evento.texto}`} evento={evento} resultado={resultado} efeitos={efeitos} onEscolher={onEscolher} onPedirLiga={onPedirLiga} />}
      {resultado && manchete && c.ultimaTransferencia && <RecorteJornal manchete={manchete} transf={c.ultimaTransferencia} />}
      {pronto && temMais && <button onClick={onProximo} className="rp-btn rp-prim display text-sm">Ver próxima notícia</button>}
      {pronto && !temMais && (
        <>
          <Ficha c={c} semTopo />
          <button onClick={onPatrimonio} className="rp-painel px-4 py-3 flex items-center gap-3 text-left hover:border-[#D8B44A]/50">
            <span className="text-2xl">💼</span>
            <span className="flex-1"><span className="block text-[13px] font-bold uppercase tracking-[0.15em] text-[#9EB5C9]">Loja e patrimônio</span><span className="font-stat text-lg text-[#EBC557]">{formatarValor(c.patrimonio || 0)}</span></span>
            <span className="text-[15px] font-bold text-[#EBC557]">Ver loja →</span>
          </button>
          <SeletorPretemporada key={c.ano} c={c} onEscolher={onPretemporada} />
          <SeletorFoco c={c} onFoco={onFoco} />
          {torneio && <div className="rp-painel px-4 py-3 text-[16px] text-[#8DB4F5]" style={{ borderColor: "rgba(46,111,224,.35)" }}>🌎 Ano de {torneio}. Jogue bem para ser convocado.</div>}
          <button onClick={onJogar} className="rp-btn rp-prim display text-sm">Jogar temporada {c.ano}</button>
        </>
      )}
    </div>
  );
}

/* ---------- mesa de negociação ---------- */
function TelaNegociacao({ signature=false, c, n, onAjustar, onAssinar, onSair, onTrocaLuvas }) {
  const cl = clubeDe(n.clube);
  const t = n.termos, o = n.original;
  const corPac = n.paciencia >= 60 ? "#BCEAFF" : n.paciencia >= 30 ? (signature ? "#F5B97A" : "#EBC557") : "#E36B5B";
  const humor = n.colapsou ? "Saiu da mesa" : n.paciencia >= 60 ? "Tranquila" : n.paciencia >= 30 ? "Impaciente" : "No limite";
  const fmt = { salario: (v) => `${formatarValor(v)}/ano`, anos: (v) => `${v} ano${v > 1 ? "s" : ""}`, multa: (v) => formatarValor(v), bonusGol: (v) => `${formatarValor(v)}/gol`, papel: (v) => papelDe(v)?.label || "A definir" };
  const luvas = n.luvas ? Math.round(t.salario * 0.5) : 0;
  const cenarioContrato=n.tipo === "renovacao" ? "r30-renovacao-contrato" : "r06-negociacao-contratual";
  const estiloContrato=estiloCenarioDiamond(cenarioContrato);
  return (
    <div data-mesa-signature={signature||undefined} className="max-w-xl mx-auto px-4 py-5 flex flex-col gap-4 rp-entra">
      <div className="rp-painel overflow-hidden">
        <div className="p-4 pt-16 flex items-center gap-3" data-cenario-id={estiloContrato?cenarioContrato:undefined} style={{ ...estiloContrato, background: `linear-gradient(180deg, rgba(16,35,55,.1) 0%, rgba(16,35,55,.85) 70%), linear-gradient(120deg, ${cl.cor}44, transparent 75%), var(--dx-contrato-foto,url(${ARTE.contrato})) center 40%/cover` }}>
          <ClubDot club={cl} size={44} />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#C9D9E8]">{n.tipo === "renovacao" ? "Renovação de contrato" : "Proposta de contrato"}</div>
            <h2 className="display text-base text-[#F2F5F3] truncate"><LinkEntidade tipo="clube" nome={cl.nome}/></h2>
            <div className="text-[14px] text-[#C9D9E8]"><LinkEntidade tipo="competicao" nome={ligaDe(cl.liga).nome}/> · sua fama: {fama_negociador(c).toLowerCase()}</div>
          </div>
        </div>
        <div className="px-4 py-3 border-t border-white/5">
          <div className="flex items-center justify-between text-[14px]">
            <span className="font-bold text-[#C9D9E8]">Paciência da diretoria</span>
            <span className="font-bold" style={{ color: corPac }}>{humor}</span>
          </div>
          <div className="mt-1.5"><Barra valor={n.paciencia} cor={corPac} /></div>
          <div className="text-[13px] text-[#9EB5C9] mt-1.5">{n.pedidos > 0 && !n.colapsou ? `${n.pedidos} pedido(s) restante(s). Pedir mais desgasta; ceder acalma.` : n.colapsou ? "Você forçou demais." : "Sem mais pedidos: assine ou saia."}</div>
        </div>
      </div>

      <div className="rp-painel p-2">
        {CAMPOS_NEGOCIACAO.map((campo) => {
          const mudou = t[campo.id] !== o[campo.id];
          const bloqueado = n.pedidos <= 0 || n.colapsou;
          return (
            <div key={campo.id} className="flex items-center gap-2 px-2 py-2.5 border-b border-white/5 last:border-0">
              <span className="text-xl w-7 text-center"><Icone e={campo.icone} /></span>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] text-[#9EB5C9]">{campo.label}</div>
                <div className={`font-stat text-[17px] ${mudou ? "text-[#EBC557]" : "text-[#F2F5F3]"}`}>{fmt[campo.id](t[campo.id])}</div>
                {campo.id === "salario" && c.contrato?.salario > 0 && <div className="text-[12px] text-[#9EB5C9]">Hoje: {formatarValor(c.contrato.salario)}/ano{comparaSalario(c, t.salario)}</div>}
              </div>
              <button disabled={bloqueado} onClick={() => onAjustar(campo.id, -1)} className="rp-btn rp-sec !min-h-[44px] px-3 text-[13px]" aria-label={`${campo.ceder}: ${campo.label}`}>−</button>
              <button disabled={bloqueado} onClick={() => onAjustar(campo.id, 1)} className="rp-btn rp-sec !min-h-[44px] px-3 text-[13px]" aria-label={`${campo.pedirMais}: ${campo.label}`}>+</button>
            </div>
          );
        })}
        {!n.colapsou && n.pedidos > 0 && <p className="text-[13px] text-[#C9D9E8] px-2 pt-2">Chance de aceitarem o próximo pedido: <strong>{chancePedidoNegociacao(n)}%</strong>. Ceder não gasta paciência.</p>}
        {onTrocaLuvas && !n.colapsou && <div className="px-2 pt-2" aria-label="Troca de salário por luvas">
          <div className="text-[13px] text-[#9EB5C9]">Trocar salário por luvas na assinatura</div>
          <div className="flex flex-wrap gap-1.5 mt-1">{TROCAS_LUVAS.map((p) => <button key={p} type="button" aria-pressed={(n.trocaLuvas || 0) === p} onClick={() => onTrocaLuvas(p)} className={`rp-btn !min-h-[44px] px-3 text-[13px] ${(n.trocaLuvas || 0) === p ? "rp-prim" : "rp-sec"}`}>{p ? `−${p}%` : "Sem troca"}</button>)}</div>
          {(n.trocaLuvas || 0) > 0 && (() => { const e = efeitoTrocaLuvas(t, n.trocaLuvas); return <div className="text-[13px] text-[#EBC557] mt-1">Salário fica {formatarValor(e.salario)}/ano · luvas extras de {formatarValor(e.luvasTroca)} na assinatura</div>; })()}
        </div>}
        <p className="text-[13px] text-[#9EB5C9] px-2 pt-2 pb-1">Cláusula baixa facilita sair no futuro, mas um clube grande pode pagá-la sem te consultar.</p>
        <p className="text-[13px] text-[#9EB5C9] px-2 pb-1">Tempo de jogo garante minutos enquanto durar o contrato: Titular ≈ 86% dos jogos, Intocável ≈ 97%. O clube aceita prometer até {papelDe(n.papelMaximo)?.label || "Titular"}.</p>
      </div>

      {n.historico.length > 0 && (
        <ul className="flex flex-col gap-1">
          {n.historico.slice(-4).map((h, i) => <li key={i} className="text-[15px] text-[#C9D9E8]">• {h}</li>)}
        </ul>
      )}
      {luvas > 0 && !n.colapsou && <div className="rp-painel px-4 py-3 text-[16px] text-[#EBC557]">💰 Luvas na assinatura: {formatarValor(luvas)}</div>}

      {n.colapsou ? (
        <button onClick={onSair} className="rp-btn rp-sec text-[16px]">Voltar</button>
      ) : (
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <button onClick={onAssinar} className="rp-btn rp-ouro display text-sm">Assinar contrato</button>
          <button onClick={onSair} className="rp-btn rp-sec text-[16px] px-4">Sair da mesa</button>
        </div>
      )}
    </div>
  );
}

/* ---------- patrimônio e investimentos ---------- */
function Patrimonio(props) { return <LojaJogador {...props} />; }

/* ---------- fim de carreira ---------- */
/* ===== Artes do fim de carreira: imagens no lugar de emojis ===== */
const FOTO_NIVEL = { 0: ARTE.porDoSol, 90: ARTE.estadioNoite, 230: ARTE.torcida, 400: ARTE.refletores, 640: ARTE.confete, 950: ARTE.confete };
const fotoDoNivel = (nivel) => FOTO_NIVEL[nivel.min] || ARTE.porDoSol;
const FOTO_POS_CARREIRA = { tecnico: ARTE.estadioNoite, auxiliar: ARTE.tunel, embaixador: ARTE.torcida, comentarista: ARTE.coletiva, dirigente: ARTE.refletores, empresario: ARTE.contrato, afastar: ARTE.porDoSol };

function FotoMini({ src, size = 28, className = "" }) {
  return <span aria-hidden="true" className={`shrink-0 inline-block rounded-full border border-white/15 ${className}`} style={{ width: size, height: size, background: `url(${src}) center/cover` }} />;
}

/* clube onde jogou mais partidas */
function clubeDaVida(c) {
  const jogos = {};
  c.temporadas.forEach((s) => passagensTemporada(s).forEach((p) => { jogos[p.clube] = (jogos[p.clube] || 0) + p.jogos; }));
  return Object.entries(jogos).sort((a, b) => b[1] - a[1])[0]?.[0] || c.temporadas[c.temporadas.length - 1]?.clube;
}

/* Medalhão do nível de legado: taça ou gema para os maiores, escudo do clube da vida para os demais */
function EmblemaLegado({ c, L, size = 96 }) {
  const cor = L.nivel.cor;
  const interno = size * 0.62;
  let conteudo;
  if (L.nivel.min >= 950) conteudo = <Gema size={interno} />;
  else if (L.nivel.min >= 640) conteudo = (c.titulos.bolaOuro ? <BolaDourada size={interno} /> : <TacaCompeticao tipo={ORDEM_TIPOS.find((t) => !ehPremioIndividual(t) && c.titulos[t]) || "liga"} size={interno * 0.95} />);
  else {
    const idolo = Object.entries(c.torcida || {}).sort((a, b) => b[1] - a[1])[0];
    const clube = L.nivel.min >= 230 && idolo ? idolo[0] : clubeDaVida(c);
    conteudo = <span style={{ filter: L.nivel.min === 0 ? "grayscale(1) brightness(.85)" : undefined }}><Escudo nome={clube} size={interno} /></span>;
  }
  return (
    <div className="relative shrink-0 rounded-full p-[3px]" style={{ width: size, height: size, background: `conic-gradient(from 210deg, ${cor}, #071321 40%, ${cor} 70%, #071321 90%, ${cor})`, boxShadow: `0 0 ${size / 4}px ${cor}55` }} aria-hidden="true">
      <div className="w-full h-full rounded-full flex items-center justify-center" style={{ background: "radial-gradient(circle at 50% 35%, #1E2A25, #0B1210 75%)" }}>{conteudo}</div>
    </div>
  );
}

/* Uma peça por temporada, com imagem: Bola de Ouro, taça, escudo do clube novo, lesão ou intensidade da temporada */
function PecaTemporada({ s, anterior, size = 36 }) {
  const titulo = s.titulos.find((t) => !ehPremioIndividual(t.tipo));
  const bola = s.titulos.some((t) => t.tipo === "bolaOuro");
  const lesao = s.lesao && s.jogos < 25;
  const novo = anterior && anterior.clube !== s.clube;
  const cor = s.cor || "#30475D";
  let fundo = "#1A211E", borda = "rgba(255,255,255,.06)", conteudo = null, rotulo = "temporada discreta";
  if (bola) { fundo = "radial-gradient(circle, #3A3015, #15120A)"; borda = "#D8B44A"; conteudo = <BolaDourada size={size * 0.72} />; rotulo = "Bola de Ouro"; }
  else if (titulo) { fundo = "radial-gradient(circle, #2A2617, #121510)"; borda = "rgba(216,180,74,.7)"; conteudo = <TacaCompeticao tipo={titulo.tipo} nome={titulo.nome} size={size * 0.6} />; rotulo = titulo.nome; }
  else if (lesao) { fundo = "repeating-linear-gradient(135deg, #3A1714 0 5px, #24100E 5px 10px)"; borda = "rgba(227,107,91,.55)"; rotulo = "lesão"; }
  else if (novo) { fundo = "#16201C"; borda = `${cor}AA`; conteudo = <Escudo nome={s.clube} size={size * 0.62} />; rotulo = `chegada ao ${s.clube}`; }
  else if (s.nota >= 7.2) { fundo = "#9BDEFF"; rotulo = "grande temporada"; }
  else if (s.nota >= 6.6) { fundo = "rgba(155,222,255,.4)"; rotulo = "boa temporada"; }
  return (
    <div className="flex flex-col items-center gap-1" title={`${s.ano} · ${s.clube} · ${rotulo}`}>
      <div className="rounded-lg flex items-center justify-center overflow-hidden" style={{ width: size, height: size, background: fundo, border: `1px solid ${borda}` }}>{conteudo}</div>
      <span className="font-stat text-[11px] leading-none text-[#7F918A]">{String(s.ano).slice(2)}</span>
    </div>
  );
}

function HistoricoPenaltis({temporadas}){
 const p=resumoPenaltis(temporadas);if(!p.cobrados)return null;
 return <details className="mt-4 rounded-xl border border-white/10 bg-[#10223A] p-3"><summary className="cursor-pointer font-semibold text-white">Pênaltis em disputas · {p.convertidos}/{p.cobrados} ({p.aproveitamento}%)</summary><p className="text-xs text-[#9EB5C9] mt-2">{p.defendidos} defendidos · {p.fora} para fora · não contam como gols oficiais.</p><div className="mt-2 grid gap-1">{p.batidas.slice().reverse().map((b,i)=><div key={i} className="flex flex-wrap justify-between gap-2 text-xs text-[#C9D9E8]"><span>{b.ano} · {b.competicao} · {b.adversario}</span><strong>{b.ordem}º · {b.resultado==='gol'?'Convertido':b.resultado==='defesa'?'Defendido':'Para fora'}</strong></div>)}</div></details>;
}
function FaixaTemporadas({ c }) {
  const leg = [
    [<BolaDourada size={14} />, "Bola de Ouro"], [<TacaCompeticao tipo="liga" size={12} />, "título"], [<Escudo nome={clubeDaVida(c)} size={14} />, "clube novo"],
    [<span className="w-3.5 h-3.5 rounded-sm" style={{ background: "repeating-linear-gradient(135deg, #3A1714 0 3px, #24100E 3px 6px)", border: "1px solid rgba(227,107,91,.55)" }} />, "lesão"],
    [<span className="w-3.5 h-3.5 rounded-sm bg-[#9BDEFF]" />, "grande"], [<span className="w-3.5 h-3.5 rounded-sm bg-[#9BDEFF]/40" />, "boa"], [<span className="w-3.5 h-3.5 rounded-sm bg-[#1A211E] border border-white/10" />, "discreta"],
  ];
  return (
    <>
      <div className="grid grid-cols-8 gap-x-1.5 gap-y-2.5 justify-items-center">
        {c.temporadas.map((s, i) => <PecaTemporada key={i} s={s} anterior={c.temporadas[i - 1]} />)}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1.5 mt-3">
        {leg.map(([icone, nome]) => <span key={nome} className="inline-flex items-center gap-1.5 text-[12px] text-[#9EB5C9]">{icone}{nome}</span>)}
      </div>
    </>
  );
}

/* Marcador com imagem para cada momento da carreira */
function MarcadorMomento({ c, m }) {
  const id = m.id || "";
  const clubeDoAno = c.temporadas.find((s) => s.ano === m.ano)?.clube;
  if (id.startsWith("idolo:") || id.startsWith("apelido:")) return <Escudo nome={id.split(":")[1]} size={26} />;
  if (id.startsWith("transf:") || id === "valor100") return <FotoMini src={ARTE.contrato} size={26} />;
  if (id === "primeiroTitulo") return <TacaCompeticao tipo={(c.lista.find((x) => !ehPremioIndividual(x.tipo)) || {}).tipo || "liga"} size={20} />;
  if (id === "top10" || id === "podio") return <BolaDourada size={24} />;
  if (id === "ovr90") return <Gema size={24} />;
  if (id === "selecao") return <FotoMini src={ARTE.torcida} size={26} />;
  if (clubeDoAno) return <Escudo nome={clubeDoAno} size={26} />;
  return <span className="w-2.5 h-2.5 rounded-full bg-[#9BDEFF]" />;
}

function CartaFinal({ c }) {
  const L = c.legado || calcularLegado(c);
  const t = c.titulos;
  const totalTitulos = c.lista.filter((x) => !ehPremioIndividual(x.tipo)).length;
  return (
    <div className="rp-carta w-full rounded-[28px] p-[2px]" style={{ background: `linear-gradient(160deg, ${L.nivel.cor}, #071321 55%, ${L.nivel.cor})` }}>
      <div className="rounded-[26px] p-5 relative overflow-hidden" style={{ background: "var(--painel, linear-gradient(170deg, #17201C, #071321))" }}>
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-40" style={{ background: `linear-gradient(180deg, rgba(5,13,26,.6) 0%, rgba(8,18,32,.86) 70%, var(--painel, #17201C) 100%), url(${fotoDoNivel(L.nivel)}) center/cover` }} />
        <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full opacity-20 blur-2xl" style={{ background: L.nivel.cor }} />
        <div className="flex items-start justify-between relative">
          <div>
            <div className="font-stat text-5xl font-bold leading-none" style={{ color: L.nivel.cor }}>{c.picoOvr}</div>
            <div className="text-sm font-bold tracking-widest text-[#C9D9E8] mt-1">{c.posicao} · #{numeroDe(c)}</div>
            <div className="text-[13px] text-[#9EB5C9]">{nacDe(c.nac).label} · {peDe(c.pe).nome}</div>
          </div>
          <Gema size={64} />
        </div>
        <div className="display text-lg text-[#F2F5F3] mt-5 leading-tight relative"><LinkEntidade tipo="jogador" id="voce" nome={c.nome}/></div>
        {c.apelidos.length > 0 && <div className="text-[14px] text-[#9EB5C9] italic">{c.apelidos.map((a) => `"${a.nome}"`).join(" · ")}</div>}
        {c.apelidos.some((a) => a.cantico) && <div className="text-[12px] text-[#9EB5C9] mt-0.5">"{c.apelidos.filter((a) => a.cantico).slice(-1)[0].cantico}"</div>}
        <div className="mt-2 inline-flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full text-[14px] font-bold relative" style={{ background: `${L.nivel.cor}22`, color: L.nivel.cor, border: `1px solid ${L.nivel.cor}55` }}>
          <EmblemaLegado c={c} L={L} size={26} /> {L.nivel.nome}
        </div>
        <div className="grid grid-cols-3 gap-2 mt-5 relative">
          {[["JOGOS", c.totais.jogos], ["GOLS", c.totais.gols], ["ASSIST.", c.totais.assist], ["TÍTULOS", totalTitulos], ["BOLAS", t.bolaOuro || 0], ["COPAS", t.copaMundo || 0]].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-black/25 py-2 text-center">
              <div className="font-stat text-lg text-[#F2F5F3] leading-none">{v}</div>
              <div className="text-[10px] font-bold tracking-wider text-[#9EB5C9] mt-1">{k}</div>
            </div>
          ))}
        </div>
        <MiniCurva c={c} cor={L.nivel.cor} />
        {c.lenda && (
          <div className="mt-4 rounded-xl px-3 py-2 relative" style={{ background: "rgba(0,0,0,.28)", border: "1px solid rgba(255,255,255,.06)" }}>
            <div className="text-[10px] font-bold tracking-[0.2em] text-[#9EB5C9]">VOCÊ FOI COMO</div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[17px] font-bold text-[#F2F5F3] truncate">{c.lenda.nome}</span>
              <span className="font-stat text-base" style={{ color: L.nivel.cor }}>{c.lenda.similaridade}%</span>
            </div>
          </div>
        )}
        <div className="text-[11px] tracking-[0.2em] uppercase text-[#7F918A] mt-4 text-center">A JOIA · Modo História · {c.temporadas[0]?.ano}–{c.ano - 1}</div>
        {c.codigo && <div className="text-[11px] tracking-[0.2em] uppercase text-[#7F918A] text-center mt-0.5">{c.diario ? `Carreira do Dia ${dataDoCodigo(c.codigo)}` : `Código ${c.codigo}`}</div>}
      </div>
    </div>
  );
}

/* Depois da bola: a segunda carreira sorteada, com clubes, taças e destaques */
const COR_CHANCE_POS = { alta: "#4ADE80", média: "#FACC15", baixa: "#F87171" };
function TacasAgrupadas({ titulos, size = 40 }) {
  const grupos = [];
  titulos.forEach((t) => { const g = grupos.find((x) => x.nome === t.nome); if (g) g.anos.push(t.ano); else grupos.push({ tipo: t.tipo, nome: t.nome, anos: [t.ano] }); });
  const ordem = ["bolaOuro", "copaMundo", "continentalSelecao", "mundial", "continental", "liga", "copa", "segunda", "estadual"];
  grupos.sort((a, b) => ordem.indexOf(a.tipo) - ordem.indexOf(b.tipo) || b.anos.length - a.anos.length);
  return (
    <div className="grid grid-cols-2 gap-2">
      {grupos.map((g, i) => (
        <div key={g.nome} className="cp-card px-2.5 py-2 flex items-center gap-2 rp-sobe" style={{ animationDelay: `${0.3 + i * 0.1}s` }}>
          <span className="relative shrink-0"><IconeTitulo tipo={g.tipo} nome={g.nome} size={size} />
            {g.anos.length > 1 && <span className="absolute -right-1 -bottom-1 text-[11px] font-black text-[#1A1405] rounded-full px-1.5" style={{ background: "#FACC15" }}>×{g.anos.length}</span>}</span>
          <span className="min-w-0">
            <span className="block text-[13px] font-bold text-[#FDE68A] leading-tight truncate">{g.nome}</span>
            <span className="block text-[11px] text-[#A1A1AA] leading-tight">{g.anos.sort((a, b) => a - b).join(", ")}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
function PopupPosCarreira({ c, onFechar }) {
  const pc = c.posCarreira;
  return (
    <TelaCheia rotulo={`Depois da bola: ${pc.nome}`} cor={pc.cor} onFechar={onFechar} botao="Ver o legado" centro={false}>
      <div className="-mx-4 -mt-6 h-36 relative shrink-0" style={{ background: `linear-gradient(180deg, transparent, var(--chao, #0B0B0C)), url(${FOTO_POS_CARREIRA[pc.id] || ARTE.porDoSol}) center/cover` }}>
        <div className="absolute left-4 bottom-1 flex items-center gap-3">
          <span className="w-12 h-12 rounded-2xl flex items-center justify-center text-[26px] border border-white/15" style={{ background: `${pc.cor}33` }}><Icone e={pc.icone} size={26} cor={pc.cor} /></span>
          <span>
            <span className="block text-[12px] font-bold uppercase tracking-[0.2em] text-[#D4D4D8]">Depois da bola{pc.de ? ` · ${pc.de}${pc.ate ? `–${pc.ate}` : ""}` : ""}</span>
            <span className="block text-[22px] font-extrabold text-white leading-tight">{pc.nome}</span>
          </span>
        </div>
      </div>
      <div className="cp-pop text-[24px] font-black leading-tight text-center mt-2" style={{ color: `var(--claro,${pc.cor})` }}>{pc.manchete}</div>
      {pc.numeros?.length > 0 && (
        <div className={`grid gap-2 ${pc.numeros.length > 2 ? "grid-cols-4" : "grid-cols-2"}`}>
          {pc.numeros.map(([k, v], i) => (
            <div key={k} className="cp-card py-2.5 px-1 text-center cp-surge min-w-0" style={{ animationDelay: `${0.1 + i * 0.07}s` }}>
              <div className={`${String(v).length > 7 ? "text-[14px]" : "text-[22px]"} font-black text-white leading-none truncate`}>{v}</div>
              <div className="text-[11px] font-semibold text-[#A1A1AA] mt-1">{k}</div>
            </div>
          ))}
        </div>
      )}
      {pc.titulos?.length > 0 && (
        <div className="rounded-[20px] p-3 border border-[#CA8A04]/50" style={{ background: "var(--dentro, linear-gradient(160deg, rgba(234,179,8,.14), #161618 65%))" }}>
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FACC15] mb-2">{pc.titulos.length} {pc.titulos.length > 1 ? "conquistas" : "conquista"}</div>
          <TacasAgrupadas titulos={pc.titulos} size={34} />
        </div>
      )}
      {pc.passagens?.length > 0 && (
        <div className="cp-card px-3.5 py-2">
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A1A1AA] py-1">Trajetória</div>
          {pc.passagens.map((x, i) => (
            <div key={i} className="flex items-center gap-3 py-2 border-t border-white/[.06] first:border-0 cp-surge" style={{ animationDelay: `${0.25 + i * 0.08}s` }}>
              <span className="w-8 flex justify-center shrink-0">{x.band ? <Bandeira nac={x.band} size={26} /> : <ClubDot club={clubeDe(x.clube)} size={28} />}</span>
              <span className="flex-1 min-w-0">
                <span className="block text-[15px] font-semibold text-[#E4E4E7] truncate"><LinkEntidade tipo="clube" nome={x.clube}/></span>
                <span className="block text-[12px] text-[#A1A1AA]">{x.de === x.ate ? x.de : `${x.de}–${x.ate}`} · <TextoComLinks>{x.liga}</TextoComLinks></span>
              </span>
              <span className="flex items-center gap-0.5 shrink-0">
                {x.titulos.slice(0, 4).map((t, k) => <IconeTitulo key={k} tipo={t.tipo} nome={t.nome} size={20} />)}
                {x.titulos.length > 4 && <span className="text-[12px] font-bold text-[#FACC15] ml-0.5">+{x.titulos.length - 4}</span>}
                {!x.titulos.length && <span className="text-[12px] text-[#71717A]">sem taças</span>}
              </span>
            </div>
          ))}
        </div>
      )}
      {pc.destaques?.length > 0 && (
        <ul className="flex flex-col gap-1.5 px-1">
          {pc.destaques.map((d, i) => <li key={i} className="text-[15px] text-[#D4D4D8] leading-snug flex gap-2 cp-surge" style={{ animationDelay: `${0.4 + i * 0.08}s` }}><span style={{ color: pc.cor }}>●</span><span><TextoComLinks>{d}</TextoComLinks></span></li>)}
        </ul>
      )}
    </TelaCheia>
  );
}
function PosCarreira({ c, onEscolher }) {
  const [aberto, setAberto] = useState(false);
  const pc = c.posCarreira;
  if (pc && pc.manchete) {
    return (
      <>
        {aberto && <PopupPosCarreira c={c} onFechar={() => setAberto(false)} />}
        <button onClick={() => setAberto(true)} className="rp-painel p-4 text-left w-full" style={{ borderColor: `${pc.cor}66` }}>
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#9EB5C9]">Depois da bola</div>
          <div className="flex items-center gap-3 mt-2">
            <span className="w-12 h-12 rounded-xl shrink-0 border border-white/10" style={{ background: `url(${FOTO_POS_CARREIRA[pc.id] || ARTE.porDoSol}) center/cover` }} aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-bold leading-tight" style={{ color: pc.cor }}><Icone e={pc.icone} /> {pc.nome}</span>
              <span className="block text-[15px] text-[#E1E6E3] leading-snug">{pc.manchete}</span>
            </span>
          </div>
          {pc.titulos?.length > 0 && <div className="flex flex-wrap items-center gap-1 mt-2">{pc.titulos.slice(0, 10).map((t, i) => <IconeTitulo key={i} tipo={t.tipo} nome={t.nome} size={22} />)}{pc.titulos.length > 10 && <span className="text-[13px] font-bold text-[#EBC557]">+{pc.titulos.length - 10}</span>}</div>}
          <div className="text-[13px] font-bold text-[#BCEAFF] mt-2">Ver a trajetória ›</div>
        </button>
      </>
    );
  }
  if (pc) { // saves antigos: só o texto
    return <div className="rp-painel p-4"><div className="text-xs font-bold uppercase tracking-[0.2em] text-[#9EB5C9]">Depois da bola</div><div className="display text-base mt-2" style={{ color: pc.cor }}>{pc.nome}</div><p className="text-[16px] text-[#C9D9E8] mt-1">{pc.epilogo}</p></div>;
  }
  return (
    <div className="rp-poscarreira rp-painel p-4">
      <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#9EB5C9]">E agora? O que vem depois da bola</div>
      <p className="text-[14px] text-[#9EB5C9] mt-1">Cada caminho vira uma segunda carreira. O que você fez em campo pesa na chance de dar certo.</p>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2 mt-3">
        {caminhosPosCarreira(c).map((p) => (
          <button key={p.id} onClick={() => { vibrar(15); onEscolher(p.id); setAberto(true); }} className="rp-opcao w-full min-w-0 px-3 py-3 flex items-center gap-3">
            <span aria-hidden="true" className="shrink-0 w-14 h-14 rounded-xl border border-white/10" style={{ background: `url(${FOTO_POS_CARREIRA[p.id] || ARTE.porDoSol}) center/cover` }} />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="font-bold text-[16px] text-[#F2F5F3] truncate"><Icone e={p.icone} cor={p.cor} /> {p.nome}</span>
                {p.id !== "afastar" && <span className="ml-auto shrink-0 text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-full" style={{ color: COR_CHANCE_POS[p.chance], background: `${COR_CHANCE_POS[p.chance]}1F` }}>chance {p.chance}</span>}
              </span>
              <span className="block text-[14px] text-[#C9D9E8] leading-snug">{p.desc}</span>
              <span className="block text-[12px] text-[#9EB5C9] mt-0.5">Pesa a favor: {p.aFavor}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- galeria do fim de carreira (como no Copero, versão de computador) ---------- */
function LinhaJGA({ j, g, a, escura = false }) {
  return (
    <div className={`grid grid-cols-3 rounded-xl ${escura ? "bg-black/35" : "bg-black/25"} py-1.5`}>
      {[["JOGOS", j], ["GOLS", g], ["AST", a]].map(([k, v], i) => (
        <div key={k} className={`text-center ${i ? "border-l border-white/10" : ""}`}>
          <div className="text-[9px] font-bold tracking-[0.14em] text-white/55">{k}</div>
          <div className="text-[16px] font-extrabold text-white leading-tight">{v}</div>
        </div>
      ))}
    </div>
  );
}
function conquistasDeCarreira(c) {
  const ts = c.temporadas;
  const ligas = new Set(ts.map((x) => clubeDe(x.clube)?.liga).filter(Boolean).map((l) => l.replace(/2$/, "")));
  const porClube = {};
  ts.forEach((x) => { porClube[x.clube] = (porClube[x.clube] || 0) + 1; });
  const tits = c.lista || [];
  const ligasGanhas = tits.filter((x) => x.tipo === "liga").length;
  const triplice = ts.some((x) => ["liga", "copa", "continental"].every((t) => (x.titulos || []).some((y) => y.tipo === t)));
  const sel = c.selecao || {};
  return [
    ["Tríplice coroa", triplice], ["Campeão do mundo", (c.titulos?.copaMundo || 0) > 0], ["Rodou o mundo", ligas.size >= 4],
    ["Colecionador de ligas", ligasGanhas >= 5], ["Cem gols", c.totais.gols >= 100], ["Duzentos gols", c.totais.gols >= 200],
    ["Trezentos gols", c.totais.gols >= 300], ["Garçom", c.totais.assist >= 150], ["Quinhentos jogos", c.totais.jogos >= 500],
    ["Bandeira de um clube", Object.values(porClube).some((n) => n >= 10)], ["Andarilho", Object.keys(porClube).length >= 6],
    ["Cem jogos pela seleção", (sel.jogos || 0) >= 100], ["Campeão precoce", tits.some((x) => !ehPremioIndividual(x.tipo) && x.ano - (c.temporadas[0]?.ano || x.ano) <= 3)],
    ["Ídolo", Object.values(c.torcida || {}).some((v) => v >= 85)], ["Veterano", c.idade - 1 >= 38],
  ];
}
function GaleriaFim({ c, signature }) {
  const L = c.legado || calcularLegado(c);
  const valorMax = Math.max(0, ...c.temporadas.map((x) => x.valor || 0));
  const nacLabel = nacDe(c.nac).label;
  // clubes na ordem em que você passou por eles
  const clubes = [];
  c.temporadas.forEach((x) => {
    let k = clubes.find((y) => y.nome === x.clube);
    if (!k) { k = { nome: x.clube, jogos: 0, gols: 0, assist: 0, temporadas: 0, de: x.ano, ate: x.ano }; clubes.push(k); }
    k.jogos += x.jogos || 0; k.gols += x.gols || 0; k.assist += x.assist || 0; k.temporadas += 1; k.ate = x.ano;
  });
  const titulosDe = (nome) => (c.lista || []).filter((t) => t.clube === nome && !ehPremioIndividual(t.tipo));
  const sel = c.selecao || {};
  const titSel = (c.lista || []).filter((t) => t.clube === nacLabel);
  const premios = (c.lista || []).filter((t) => ehPremioIndividual(t.tipo));
  const badges = conquistasDeCarreira(c);
  const cols = clubes.length <= 6 ? Math.max(3, clubes.length) : clubes.length <= 8 ? 4 : 5;
  const alta = clubes.length <= 6;
  const sobrenome = c.nome.trim().split(/\s+/).slice(-1)[0];
  return (
    <div className="cp rounded-[24px] border border-[#26262A] bg-[#111113] p-3 sm:p-4 flex flex-col gap-2.5">
      <div className="cp-topo-fim">
        {/* o jogador */}
        {signature ? <section className="lf-capa" aria-label="Legado do jogador">
          <PersonagemCinematico className="lf-retrato" pose="aposentadoria" semente={c.nome}
            clube={clubeDe(c.temporadas.at(-1)?.clube || c.clubeNome)} numero={numeroDe(c)}
            aparencia={c.aparencia} idade={c.idade}/>
          <div className="lf-dados">
            <small>Carreira finalizada</small>
            <h1>{c.nome}</h1>
            <p>#{numeroDe(c)} · {c.posicao} · {L.nivel.nome}</p>
            <dl>
              <div><dt>OVR máximo</dt><dd>{c.picoOvr}</dd></div>
              <div><dt>Valor máximo</dt><dd>{formatarValor(valorMax)}</dd></div>
            </dl>
          </div>
          <LinhaJGA j={c.totais.jogos} g={c.totais.gols} a={c.totais.assist} escura />
        </section> : <div className="rounded-[18px] bg-[#18181B] border border-white/5 p-4 flex flex-col justify-between gap-3 cp-surge min-w-0">
          <div className="flex items-start gap-3">
            <AvatarJogador clube={clubeDe(c.temporadas[c.temporadas.length - 1]?.clube || c.clubeNome)} size={62} numero={numeroDe(c)} />
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#71717A]">Carreira finalizada</div>
              <div className="text-[24px] sm:text-[30px] font-black uppercase text-white leading-none mt-1 truncate">{sobrenome}</div>
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#27272A] text-[#D4D4D8]">#{numeroDe(c)}</span>
                <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full text-white" style={{ background: "#E11D48" }}>{c.posicao}</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full" style={{ color: L.nivel.cor, background: `${L.nivel.cor}22` }}>{L.nivel.nome}</span>
              </div>
            </div>
            <div className="text-right shrink-0 self-center">
              <div className="text-[10px] font-bold tracking-[0.15em] text-[#71717A]">VALOR</div>
              <div className="text-[15px] sm:text-[18px] font-black text-white">{formatarValor(valorMax).replace(/\s/g, "")}</div>
            </div>
            <div className="shrink-0 w-[68px] h-[68px] rounded-2xl flex flex-col items-center justify-center" style={{ background: "linear-gradient(160deg,#FDE047,#EAB308)", boxShadow: "0 6px 24px rgba(234,179,8,.35)" }}>
              <span className="text-[10px] font-bold text-[#713F12] tracking-wider">OVR</span>
              <span className="text-[32px] font-black text-[#1C1305] leading-none">{c.picoOvr}</span>
            </div>
          </div>
          <LinhaJGA j={c.totais.jogos} g={c.totais.gols} a={c.totais.assist} escura />
        </div>}
        {/* seleção */}
        <div className="rounded-[18px] p-4 flex flex-col gap-2.5 cp-surge" style={{ background: "linear-gradient(150deg, #6B5D13, #3A3410 70%)", animationDelay: ".08s" }}>
          <div className="flex items-center gap-3">
            <span className="w-12 h-9 rounded-md bg-black/25 flex items-center justify-center"><Bandeira nac={c.nac} size={36} /></span>
            <span><span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#FDE68A]/70">Seleção</span><span className="block text-[18px] font-extrabold text-white leading-tight">{nacLabel}</span></span>
          </div>
          <LinhaJGA j={sel.jogos || 0} g={sel.gols || 0} a={sel.assist || 0} />
          <div className="flex-1 flex flex-wrap items-center justify-center gap-1.5 min-h-[40px]">
            <ConquistasJogador titulos={titSel.filter(t => !ehPremioIndividual(t.tipo))} />
          </div>
        </div>
        {/* prêmios e conquistas */}
        <div className="rounded-[18px] p-4 flex flex-col gap-2 cp-surge" style={{ background: "linear-gradient(150deg, #1C1917, #2A1F0E 80%)", border: "1px solid rgba(251,146,60,.15)", animationDelay: ".16s" }}>
          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FB923C]">Prêmios</div>
          <div className="flex flex-wrap gap-1">
            {badges.map(([nome, ok]) => <span key={nome} className={`text-[10.5px] font-bold px-1.5 py-0.5 rounded-md border ${ok ? "text-[#FDE68A] border-[#CA8A04]/70 bg-[#CA8A04]/15" : "text-white/25 border-white/10"}`}>{nome}</span>)}
          </div>
          <div className="flex-1 flex flex-wrap items-end justify-center gap-1.5 min-h-[36px]">
            <ConquistasJogador titulos={premios} premios />
          </div>
        </div>
      </div>
      {/* um cartão por clube */}
      <div className="cp-galeria" style={{ "--cols": cols }}>
        {clubes.map((k, i) => {
          const cl = clubeDe(k.nome);
          const cor = cl?.cor || "#3F3F46";
          const tits = titulosDe(k.nome);
          return (
            <div key={k.nome} className={`relative overflow-hidden rounded-[18px] p-2.5 flex flex-col items-center ${alta ? "lg:min-h-[400px] lg:justify-center" : ""} min-h-[200px] cp-surge`}
              style={{ background: `linear-gradient(180deg, ${cor}CC, ${cor}55 55%, var(--dentro, #141416))`, animationDelay: `${0.2 + i * 0.05}s` }}>
              <div className="absolute inset-0 flex items-center justify-center opacity-[.09] pointer-events-none" aria-hidden="true" style={{ transform: "scale(3.2)" }}><ClubDot club={cl} size={60} /></div>
              <div className="absolute top-2 left-3 text-[10px] font-bold text-white/50">{k.de === k.ate ? k.de : `${k.de}–${k.ate}`}</div>
              <div className="relative mt-4"><ClubDot club={cl} size={52} /></div>
              <div className="relative text-[15px] font-extrabold text-white text-center leading-tight mt-1.5 line-clamp-1" style={{ textShadow: "0 1px 6px rgba(0,0,0,.65)" }}>{k.nome}</div>
              <div className="relative text-[10px] font-semibold text-white/70 mb-1.5" style={{ textShadow: "0 1px 4px rgba(0,0,0,.6)" }}>{k.temporadas} {k.temporadas > 1 ? "temporadas" : "temporada"}</div>
              <div className="relative w-full"><LinhaJGA j={k.jogos} g={k.gols} a={k.assist} /></div>
              <ConquistasJogador titulos={tits} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* Fim de carreira: galeria, depois da bola e os botões */
function FimDeCarreira(props) {
  const { c, onNova, onComecarTecnico, onAbrirMuseu } = props;
  const [completo, setCompleto] = useState(false);
  const galeriaRef = useRef(null);
  const [img, setImg] = useState("pronto");
  // a galeria vira uma imagem para postar (html-to-image, MIT)
  const salvarImagem = async () => {
    if (!galeriaRef.current) return;
    setImg("gerando");
    try {
      const { toPng } = await import("html-to-image");
      const opts = { pixelRatio: 2, cacheBust: true, backgroundColor: "#0B0B0C" };
      let url;
      try { url = await toPng(galeriaRef.current, opts); } catch { url = await toPng(galeriaRef.current, { ...opts, skipFonts: true }); }
      const nomeArq = `a-joia-galeria-${c.nome.normalize("NFD").replace(/[^\w]+/g, "-").toLowerCase()}.png`;
      const blob = await (await fetch(url)).blob();
      const file = typeof File === "function" ? new File([blob], nomeArq, { type: "image/png" }) : null;
      if (file && /Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: "Minha carreira em A JOIA" });
      else { const a = document.createElement("a"); a.href = url; a.download = nomeArq; document.body.appendChild(a); a.click(); a.remove(); }
      setImg("ok");
    } catch (e) { setImg(e?.name === "AbortError" ? "pronto" : "erro"); }
    setTimeout(() => setImg("pronto"), 2500);
  };
  if (completo) return <TelaFim {...props} />;
  return (
    <div className="lf-galeria flex flex-col gap-3 pb-8 rp-entra">
      <div className="max-w-6xl mx-auto w-full px-3 pt-4"><div ref={galeriaRef} className="rounded-[24px]"><GaleriaFim c={c} signature={props.signature} /></div></div>
      <div className="max-w-6xl mx-auto w-full px-3 flex flex-wrap justify-end gap-2">
        <button onClick={salvarImagem} disabled={img === "gerando"} className="cp-pill cp-branca text-[15px] min-h-[46px]">{img === "gerando" ? "Gerando imagem…" : img === "ok" ? "Imagem pronta!" : img === "erro" ? "Não deu, tente de novo" : "📸 Salvar imagem"}</button>
        <button onClick={() => { setCompleto(true); window.scrollTo({ top: 0 }); }} className="cp-pill cp-contorno text-[15px] min-h-[46px]">Ver resumo completo</button>
        <button onClick={onNova} className="cp-pill cp-contorno text-[15px] min-h-[46px]"><span aria-hidden="true">↻</span> Jogar novamente</button>
      </div>
      <div className="max-w-3xl mx-auto w-full px-3 flex flex-col gap-2">
        <p className="text-center text-[#C9D9E8] font-bold">O que vem depois dos gramados?</p>
        <button onClick={() => { setCompleto(true); onAbrirMuseu?.(); window.scrollTo({ top: 0 }); }} className="rp-btn rp-sec w-full">ENCERRAR CARREIRA · Abrir meu museu</button>
        <button onClick={onComecarTecnico} className="rp-btn rp-ouro w-full">CONTINUAR COMO TÉCNICO</button>
      </div>
    </div>
  );
}

function TelaFim({ c, onNova, onSair, onPosCarreira, onComecarTecnico }) {
  const L = c.legado || calcularLegado(c);
  const [copiado, setCopiado] = useState(false);
  const clubes = [];
  c.temporadas.forEach((s) => {
    const ult = clubes[clubes.length - 1];
    if (ult && ult.nome === s.clube) { ult.ate = s.ano; ult.jogos += s.jogos; ult.gols += s.gols; ult.titulos += s.titulos.filter((x) => !ehPremioIndividual(x.tipo) && x.tipo !== "copaMundo" && x.tipo !== "continentalSelecao").length; }
    else clubes.push({ nome: s.clube, de: s.ano, ate: s.ano, jogos: s.jogos, gols: s.gols, emp: s.emprestado, titulos: s.titulos.filter((x) => !ehPremioIndividual(x.tipo) && x.tipo !== "copaMundo" && x.tipo !== "continentalSelecao").length });
  });
  const proximo = NIVEIS_LEGADO.find((n) => n.min > L.pontos);
  const rotulos = { superacao:"Superação com clubes menores", numeros: "Números em campo", titulos: "Títulos por clubes", selecao: "Seleção", premios: "Prêmios individuais", auge: "Auge técnico", torcida: "Idolatria e legado", rival: "Duelo com o rival" };
  const porTipo = agruparTitulos(c.lista);
  const copiar = async () => {
    try { await navigator.clipboard.writeText(textoCompartilhar(c)); setCopiado(true); setTimeout(() => setCopiado(false), 2000); } catch { setCopiado(false); }
  };
  const [emojiOk, setEmojiOk] = useState(false);
  const emoji = textoEmoji(c);
  const compartilharEmoji = async () => {
    try {
      if (/Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.share) await navigator.share({ text: emoji });
      else await navigator.clipboard.writeText(emoji);
      setEmojiOk(true); setTimeout(() => setEmojiOk(false), 2200);
    } catch { /* cancelado */ }
  };
  const cartaRef = useRef(null);
  const [imagem, setImagem] = useState("pronto");
  const du = duelo(c);
  const baixarCarta = async () => {
    if (!cartaRef.current) return;
    setImagem("gerando");
    try {
      const { toPng } = await import("html-to-image");
      const caixa = cartaRef.current.getBoundingClientRect();
      const opts = { pixelRatio: 3, cacheBust: true, backgroundColor: "#071321", width: Math.round(caixa.width), height: Math.round(caixa.height), style: { margin: "0" } };
      let url;
      try { url = await toPng(cartaRef.current, opts); } catch { url = await toPng(cartaRef.current, { ...opts, skipFonts: true }); }
      const arquivo = `a-joia-${c.nome.normalize("NFD").replace(/[^\w]+/g, "-").toLowerCase()}.png`;
      const blob = await (await fetch(url)).blob();
      const file = typeof File === "function" ? new File([blob], arquivo, { type: "image/png" }) : null;
      // no celular abre o menu de compartilhar; no computador baixa o arquivo
      if (file && /Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "Minha carreira em A JOIA", text: textoCompartilhar(c) });
      } else {
        const a = document.createElement("a");
        a.href = url; a.download = arquivo; document.body.appendChild(a); a.click(); a.remove();
      }
      setImagem("ok");
    } catch (e) {
      setImagem(e?.name === "AbortError" ? "pronto" : "erro");
    }
    setTimeout(() => setImagem("pronto"), 2500);
  };
  return (
    <div className="rp-legado-completo max-w-xl mx-auto px-4 py-6 flex flex-col gap-5 rp-entra">
      <div className="text-center -mx-4 -mt-6 px-4 pt-16 pb-6 flex flex-col items-center" style={{ background: `linear-gradient(180deg, rgba(7,19,33,.15) 0%, rgba(7,19,33,.6) 55%, #071321 100%), url(${fotoDoNivel(L.nivel)}) center 60%/cover` }}>
        <EmblemaLegado c={c} L={L} size={104} />
        <div className="text-xs font-bold uppercase tracking-[0.25em] text-[#E1E6E3] mt-4">Fim de carreira · {c.idade - 1} anos</div>
        <h2 className="display text-xl mt-2" style={{ color: L.nivel.cor, textShadow: "0 2px 14px rgba(0,0,0,.9), 0 0 2px rgba(0,0,0,.8)" }}>{L.nivel.nome}</h2>
        <p className="text-[17px] text-[#C9D9E8] mt-1">{L.nivel.desc}</p>
      </div>
      {c.hall && (
        <div className="rp-painel px-4 py-3 text-center text-[16px] text-[#C9D9E8]" style={{ borderColor: c.hall.posicao === 1 ? "rgba(216,180,74,.5)" : undefined }}>
          {c.hall.total === 1 ? <>Primeira carreira no seu ranking pessoal. Jogue de novo para tentar superá-la.</> : c.hall.posicao === 1 ? <b className="text-[#EBC557]">Sua melhor carreira até hoje!</b> : <>Esta é a sua <span className="font-stat text-[#EBC557]">{c.hall.posicao}ª</span> melhor carreira de {c.hall.total}.</>}
          {c.diario && <div className="text-[14px] text-[#9EB5C9] mt-1">Carreira do Dia: {c.hall.melhorDoDia === 1 ? "seu melhor resultado hoje" : `${c.hall.melhorDoDia}º das suas ${c.hall.tentativasDoDia} tentativas de hoje`}.</div>}
        </div>
      )}
      <div ref={cartaRef} className="mx-auto w-full max-w-[364px] p-3 rounded-[32px]" style={{ background: "#071321" }}><CartaFinal c={c} /></div>
      <RetrospectivaCarreira c={c}/><section className="jr-legado">{legadoNarrativo(c).map(l=><p key={l.nome}><strong>{l.nome}</strong><small>{l.motivo}</small></p>)}<details><summary>Montar meu álbum de momentos</summary><AlbumJornada c={c}/></details></section>
      <div className="grid grid-cols-2 gap-2">
        <button onClick={baixarCarta} disabled={imagem === "gerando"} className="rp-btn rp-ouro display text-xs">
          {imagem === "gerando" ? "Gerando…" : imagem === "ok" ? "Imagem pronta!" : imagem === "erro" ? "Não deu, tente de novo" : "Baixar carta (PNG)"}
        </button>
        <button onClick={compartilharEmoji} className="rp-btn rp-sec text-[16px]">{emojiOk ? "Copiado!" : "Compartilhar"}</button>
      </div>
      <div className="rp-painel p-4">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#9EB5C9] mb-3">Temporada a temporada</div>
        <FaixaTemporadas c={c} />
        <HistoricoPenaltis temporadas={c.temporadas}/>
        <button onClick={copiar} className="text-[14px] font-bold text-[#9EB5C9] min-h-[40px] mt-1">{copiado ? "Resumo completo copiado!" : "Copiar resumo completo em texto"}</button>
      </div>

      {du && (
        <div className="rp-painel p-4" style={{ borderColor: du.venceu ? "rgba(155,222,255,.45)" : "rgba(227,107,91,.4)" }}>
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#9EB5C9]">Duelo de geração</div>
          <div className="display text-base mt-2" style={{ color: du.venceu ? "#BCEAFF" : "#F0A99E" }}>{du.venceu ? `Você venceu ${c.rival.nome}` : `${c.rival.nome} levou a melhor`}</div>
          <p className="text-[14px] text-[#9EB5C9] mt-1">{nacDe(c.rival.nac).label} · {c.rival.posicao} · último clube: {c.rival.clube}{du.venceu ? " · +25 pontos de legado" : ""}</p>
          <div className="grid grid-cols-[1fr_auto_1fr] gap-x-3 gap-y-1.5 mt-3 items-center">
            <div className="text-[12px] font-bold tracking-wider text-[#BCEAFF] text-right">VOCÊ</div><div /><div className="text-[12px] font-bold tracking-wider text-[#F0A99E]">ELE</div>
            {[...du.linhas, ["Legado", du.meus, du.dele]].map(([k, a, b]) => (
              <React.Fragment key={k}>
                <div className={`font-stat text-right ${a > b ? "text-[#BCEAFF]" : "text-[#F2F5F3]"}`}>{a}</div>
                <div className="text-[13px] text-[#9EB5C9] text-center">{k}</div>
                <div className={`font-stat ${b > a ? "text-[#E36B5B]" : "text-[#F2F5F3]"}`}>{b}</div>
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      <PosCarreira c={c} onEscolher={onPosCarreira} />

      <div className="grid grid-cols-2 gap-2">
        <div className="rp-painel px-4 py-3"><div className="text-[10px] font-bold tracking-wider text-[#9EB5C9]">GANHOU NA CARREIRA</div><div className="font-stat text-lg text-[#F2F5F3]">{formatarValor(c.ganhosTotais || 0)}</div></div>
        <div className="rp-painel px-4 py-3"><div className="text-[10px] font-bold tracking-wider text-[#9EB5C9]">PATRIMÔNIO FINAL</div><div className="font-stat text-lg text-[#EBC557]">{formatarValor(c.patrimonio || 0)}</div></div>
        {(c.transferencias || []).length > 0 && (
          <>
            <div className="rp-painel px-4 py-3"><div className="text-[10px] font-bold tracking-wider text-[#9EB5C9]">PAGARAM POR VOCÊ</div><div className="font-stat text-lg text-[#F2F5F3]">{formatarValor(c.transferencias.reduce((a, t) => a + t.valor, 0))}</div></div>
            <div className="rp-painel px-4 py-3"><div className="text-[10px] font-bold tracking-wider text-[#9EB5C9]">MAIOR TRANSFERÊNCIA</div><div className="font-stat text-lg text-[#F2F5F3]">{(() => { const m = [...c.transferencias].sort((a, b) => b.valor - a.valor)[0]; return m.valor ? formatarValor(m.valor) : "Sem custo"; })()}</div></div>
          </>
        )}
      </div>

      {porTipo.length > 0 && (
        <div className="rp-painel p-4">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#9EB5C9] mb-3">Sala de troféus</div>
          <div className="grid grid-cols-2 gap-2">
            {porTipo.map((g) => (
              <div key={g.tipo + g.nome} className="rounded-2xl bg-[#071321] border border-white/5 p-3 flex items-center gap-3">
                <IconeTitulo tipo={g.tipo} nome={g.nome} size={34} />
                <div><div className="font-stat text-xl text-[#F2F5F3] leading-none">×{g.n}</div><div className="text-[13px] text-[#C9D9E8] leading-tight">{g.nome}</div><small className="rp-anos-titulo">{[...g.anos].sort((a,b)=>a-b).join(" · ")}</small></div>
              </div>
            ))}
          </div>
        </div>
      )}

      <GraficoCarreira c={c} altura={150} titulo="A curva da sua carreira" />
      <TabelaAnoAno c={c} />

      <div className="rp-painel p-4">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#9EB5C9]">Pontos de legado</div>
          <div className="font-stat text-lg text-[#EBC557]">{L.pontos}</div>
        </div>
        <div className="flex flex-col gap-2 mt-3">
          {Object.entries(L.partes).map(([k, v]) => (
            <div key={k}>
              <div className="flex justify-between text-[15px]"><span className="text-[#C9D9E8]">{rotulos[k]}</span><span className="font-stat">{v}</span></div>
              <Barra valor={(v / Math.max(1, L.pontos)) * 100} cor="var(--gelo,#D8B44A)" />
            </div>
          ))}
        </div>
        {proximo && <p className="text-[14px] text-[#9EB5C9] mt-3">Faltaram {proximo.min - L.pontos} pontos para "{proximo.nome}".</p>}
      </div>

      <div className="rp-painel p-4">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#9EB5C9] mb-3">Trajetória</div>
        <ol className="flex flex-col gap-2.5">
          {clubes.map((k, i) => (
            <li key={i} className="flex items-center gap-3">
              <Escudo nome={k.nome} size={24} />
              <div className="min-w-0 flex-1">
                <div className="text-[16px] font-semibold text-[#F2F5F3] truncate">{k.nome}{k.emp ? " (empréstimo)" : ""}</div>
                <div className="text-[13px] text-[#9EB5C9]">{k.de === k.ate ? k.de : `${k.de}–${k.ate}`} · {k.jogos} jogos · {k.gols} gols{k.titulos ? ` · ${k.titulos} título(s)` : ""}</div>
                {(() => { const t = (c.transferencias || []).find((x) => x.para === k.nome && Math.abs(x.ano - k.de) <= 1); return t ? <div className="text-[13px] text-[#EBC557]">Chegou {t.valor ? `por ${formatarValor(t.valor)}` : "sem custo"}</div> : null; })()}
              </div>
              {(c.torcida[k.nome] ?? 0) >= 75 && <span className="rp-chip" style={{ color: "#BCEAFF", background: "rgba(155,222,255,.16)" }}>Ídolo</span>}
            </li>
          ))}
        </ol>
      </div>

      {(c.marcos || []).length > 0 && (
        <div className="rp-painel p-4">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#9EB5C9] mb-3">Momentos da carreira</div>
          <ol className="flex flex-col gap-3 border-l border-[#30475D] ml-3.5 pl-6">
            {c.marcos.map((m, i) => (
              <li key={i} className="relative">
                <span className="absolute -left-[39px] top-0 w-7 h-7 rounded-full bg-[#121916] flex items-center justify-center"><MarcadorMomento c={c} m={m} /></span>
                <div className="text-[15px] font-bold text-[#F2F5F3]"><TextoComLinks>{m.titulo}</TextoComLinks> <span className="font-stat font-normal text-[#7F918A]">{m.ano}</span></div>
                <div className="text-[14px] text-[#9EB5C9]"><TextoComLinks>{m.texto}</TextoComLinks></div>
              </li>
            ))}
          </ol>
        </div>
      )}

      <button onClick={onComecarTecnico} className="rp-btn rp-ouro w-full">CONTINUAR COMO TÉCNICO</button>
      <div className="grid grid-cols-2 gap-2">
        <button onClick={onNova} className="rp-btn rp-prim display text-xs">Nova carreira</button>
        <button onClick={onSair} className="rp-btn rp-sec text-[16px]">Menu</button>
      </div>
    </div>
  );
}

/* ---------- orquestração ---------- */
/* Aviso curto no topo com o resultado de uma decisão (some sozinho) */
/* ---------- pop-ups de tela cheia (estilo Copero) ---------- */
function useContagem(de, para, atraso = 350, dur = 900) {
  const [v, setV] = useState(de);
  useEffect(() => {
    if (de === para) { setV(para); return undefined; }
    let raf, t0;
    const t = setTimeout(() => {
      const passo = (agora) => {
        t0 = t0 || agora;
        const f = Math.min(1, (agora - t0) / dur);
        setV(Math.round(de + (para - de) * (1 - Math.pow(1 - f, 3))));
        if (f < 1) raf = requestAnimationFrame(passo);
      };
      raf = requestAnimationFrame(passo);
    }, atraso);
    return () => { clearTimeout(t); cancelAnimationFrame(raf); };
  }, [de, para, atraso, dur]);
  return v;
}
function TelaCheia({ rotulo, cor = "#3F3F46", children, botao = "Continuar", onFechar, bloqueado = false, centro = true, classe = "", ocupado=false }) {
  const historia = React.useContext(JanelasSignature);
  useEffect(() => bloquearRolagem(document.body), []);
  return createPortal(
    <div className={`cp ${historia?"hist":""} ${classe} fixed inset-0 z-[70] overflow-y-auto cp-surge janela-tela-cheia`} role="dialog" aria-modal="true" aria-label={rotulo} data-pop=""
      style={{ background: historia ? `linear-gradient(180deg, ${cor}2e, transparent 260px), #050d1a` : `radial-gradient(130% 55% at 50% 0%, ${cor}55, #0B0B0C 62%), #0B0B0C` }}>
      <div className="janela-estrutura max-w-md mx-auto px-4 pt-6 pb-5 flex flex-col">
        <header className="janela-contexto">{rotulo}</header>
        {botao==="Pular sorteio"&&<div className={`sticky top-0 z-20 py-2 ${historia?"":"bg-[#0B0B0C]"} rounded-xl`}><button type="button" disabled={ocupado} onClick={onFechar} className="cp-pill cp-branca cp-pular text-[16px] w-full shrink-0">{botao}</button></div>}
        <div className={`janela-conteudo flex-1 flex flex-col gap-3 ${centro ? "justify-center" : ""}`}>{children}</div>
        {botao!=="Pular sorteio"&&<button disabled={ocupado} onClick={onFechar} className={`cp-pill cp-branca text-[16px] w-full mt-5 shrink-0 ${bloqueado ? "cp-pular" : ""}`}>{botao}</button>}
      </div>
    </div>,
    document.body,
  );
}
/* OVR antes → depois, com o número correndo */
function OvrAntesDepois({ de, para, atraso = 350, grande = false }) {
  const v = useContagem(de, para, atraso);
  const d = para - de;
  const cor = d > 0 ? "#4ADE80" : d < 0 ? "#F87171" : "#A1A1AA";
  return (
    <div className="flex items-center justify-center gap-3">
      <div className="text-center">
        <div className="text-[11px] font-bold tracking-[0.15em] text-[#71717A]">ANTES</div>
        <div className={`${grande ? "text-[30px]" : "text-[24px]"} font-black text-[#71717A] leading-none mt-1`}>{de}</div>
      </div>
      <span className="text-[22px]" style={{ color: cor }} aria-hidden="true">→</span>
      <div className="text-center">
        <div className="text-[11px] font-bold tracking-[0.15em] text-[#A1A1AA]">OVR</div>
        <div className={`cp-ovr rounded-2xl mt-1 ${grande ? "px-5 py-2 text-[44px]" : "px-4 py-1.5 text-[32px]"} font-black leading-none ${d ? "cp-brilho-res" : ""}`} style={{ "--brilho": cor }}>{v}</div>
      </div>
      <span key={d} className="cp-pop text-[20px] font-black px-2.5 py-1 rounded-xl" style={{ color: cor, background: `${cor}1F`, animationDelay: `${atraso + 700}ms` }}>{d > 0 ? `+${d}` : d < 0 ? `−${-d}` : "="}</span>
    </div>
  );
}
const corChance = (d) => (d > 0 ? (d >= 4 ? "#15803D" : "#16A34A") : d < 0 ? (d <= -3 ? "#B91C1C" : "#DC2626") : "#3F3F46");
/* barra das chances (verde ganha, cinza nada, vermelho perde) */
function BarraChances({ chances, alta = false, ponteiro = null, destaque = null }) {
  return (
    <div className="relative">
      <div className={`flex ${alta ? "h-12" : "h-8"} rounded-xl overflow-hidden`}>
        {chances.map((x, i) => (
          <div key={i} className="flex flex-col items-center justify-center text-white leading-none transition-opacity duration-300"
            style={{ width: `${x.p * 100}%`, background: corChance(x.d), opacity: destaque == null || destaque === i ? 1 : 0.35, borderLeft: i ? "2px solid #0B0B0C" : undefined }}>
            <span className={`${alta ? "text-[15px]" : "text-[13px]"} font-black`}>{x.marca || (x.d > 0 ? `+${x.d}` : x.d < 0 ? `−${-x.d}` : "0")}</span>
            {x.p >= 0.18 && <span className={`${alta ? "text-[11px]" : "text-[10px]"} font-semibold opacity-85 mt-0.5`}>{Math.round(x.p * 100)}%</span>}
          </div>
        ))}
      </div>
      {ponteiro != null && (
        <div className="absolute -top-2 -bottom-2 w-0" style={{ left: `${ponteiro * 100}%` }} aria-hidden="true">
          <div className="absolute -translate-x-1/2 -top-2 w-0 h-0" style={{ borderLeft: "8px solid transparent", borderRight: "8px solid transparent", borderTop: "11px solid #fff" }} />
          <div className="absolute -translate-x-1/2 top-0 bottom-0 w-[3px] rounded bg-white shadow-[0_0_10px_rgba(255,255,255,.8)]" />
        </div>
      )}
    </div>
  );
}
/* Scanner do sorteio: anel com as faixas de chance (verde ganha, cinza nada, vermelho perde),
   um feixe que gira e desacelera até parar na faixa sorteada, e os números correndo no centro. */
const NEON = (d, h) => (d > 0 ? (h ? "#8fe3b0" : "#22F59B") : d < 0 ? (h ? "#ffa99e" : "#FF4D6D") : h ? "#a9bbce" : "#94A3B8");
function polar(cx, cy, r, ang) { const a = (ang - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
function arco(cx, cy, r, a0, a1) { const [x0, y0] = polar(cx, cy, r, a0), [x1, y1] = polar(cx, cy, r, a1); return `M${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`; }
function ScannerChances({ chances, alvo, idx, estatico, onFim, dReal = null }) {
  const historia = React.useContext(JanelasSignature), foco = historia ? "#9bdeff" : "#22F59B", claro = historia ? "#f3f7fb" : "#E6FFF4";
  const [ang, setAng] = useState(estatico ? alvo * 360 : 0);
  const [fim, setFim] = useState(!!estatico);
  const [ruido, setRuido] = useState(0);
  useEffect(() => {
    if (estatico) { setAng(alvo * 360); setFim(true); return undefined; }
    const dur = 2600, total = 720 + alvo * 360;
    let raf, t0, ultTique = -1;
    const passo = (agora) => {
      t0 = t0 || agora;
      const f = Math.min(1, (agora - t0) / dur);
      const a = total * (1 - Math.pow(1 - f, 3.2));
      setAng(a);
      const marca = Math.floor(a / 30);
      if (marca !== ultTique) { ultTique = marca; tocar("tique", 0.25); }
      setRuido(Math.floor(Math.random() * 100));
      if (f < 1) raf = requestAnimationFrame(passo);
      else { setFim(true); onFim(); }
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estatico]);
  const C = 120, R = 92;
  let acc = 0;
  const faixas = chances.map((x, i) => { const a0 = acc * 360, a1 = (acc + x.p) * 360; acc += x.p; return { ...x, i, a0, a1 }; });
  const sorteado = dReal != null && chances[idx].d !== 0 ? { ...chances[idx], d: dReal } : chances[idx];
  // faixas com nome (vitória/eliminado) em vez de pontos de OVR
  const txtFaixa = (f, n) => (f.marca ? f.marca : f.d > 0 ? `+${f.d}` : f.d < 0 ? `−${-f.d}` : f.rotulo ? f.rotulo.slice(0, n) : "0");
  const corRes = NEON(sorteado.d, historia);
  const [px, py] = polar(C, C, R + 14, ang % 360);
  return (
    <div className="cp-scanner relative rounded-[22px] border border-white/10 p-4 overflow-hidden" style={{ background: historia ? "#0b1828" : "radial-gradient(circle at 50% 45%, rgba(34,245,155,.06), transparent 60%), #0C0F12" }}>
      {!historia && <><div className="absolute inset-0 pointer-events-none opacity-[.07]" style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "22px 22px" }} aria-hidden="true" />
      {["top-2 left-2 border-t border-l", "top-2 right-2 border-t border-r", "bottom-2 left-2 border-b border-l", "bottom-2 right-2 border-b border-r"].map((k) => <span key={k} className={`absolute w-4 h-4 ${k} border-[#22F59B]/60`} aria-hidden="true" />)}</>}
      <div className="relative flex items-center justify-between text-[10px] font-bold tracking-[0.22em] font-mono">
        <span className="text-[#22F59B]/80">{historia ? (fim ? "Resultado" : "Sorteando") : fim ? "RESULTADO" : "ANALISANDO"}</span>
        <span className="text-white/40">{historia ? (fim ? `${Math.round(sorteado.p * 100)}% de chance` : `${chances.length} resultados possíveis`) : fim ? `${Math.round(sorteado.p * 100)}% DE CHANCE` : `${chances.length} FAIXAS`}</span>
      </div>
      <svg viewBox="0 0 240 240" className="relative w-full max-w-[260px] mx-auto block mt-1" role="img" aria-label={fim ? `Resultado: ${sorteado.marca || `${sorteado.d > 0 ? "+" : ""}${sorteado.d} OVR`}` : "Sorteando"}>
        <defs>
          <filter id="scGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <radialGradient id="scCentro"><stop offset="0" stopColor={historia ? "#12233a" : "#151A1F"} /><stop offset="1" stopColor={historia ? "#0b1828" : "#0C0F12"} /></radialGradient>
        </defs>
        {/* régua de marcações */}
        {Array.from({ length: 72 }, (_, k) => { const [x0, y0] = polar(C, C, 112, k * 5), [x1, y1] = polar(C, C, k % 6 ? 108 : 104, k * 5); return <line key={k} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#fff" strokeOpacity={k % 6 ? 0.15 : 0.35} strokeWidth="1" />; })}
        {/* faixas de chance */}
        <circle cx={C} cy={C} r={R} fill="none" stroke="#fff" strokeOpacity=".05" strokeWidth="16" />
        {faixas.map((f) => (
          <path key={f.i} d={arco(C, C, R, f.a0 + 1.2, f.a1 - 1.2)} fill="none" stroke={NEON(f.d, historia)} strokeWidth={fim && f.i === idx ? 18 : 14} strokeLinecap="butt"
            opacity={fim ? (f.i === idx ? 1 : 0.22) : 0.85} filter={fim && f.i === idx ? "url(#scGlow)" : undefined} style={{ transition: "opacity .4s, stroke-width .4s" }} />
        ))}
        {/* feixe que varre */}
        <g transform={`rotate(${ang % 360} ${C} ${C})`}>
          <path d={`M${C} ${C} L${C - 9} ${C - R - 4} A ${R + 4} ${R + 4} 0 0 1 ${C + 9} ${C - R - 4} Z`} fill={fim ? corRes : foco} opacity=".16" />
          <line x1={C} y1={C - 60} x2={C} y2={C - R - 12} stroke={fim ? corRes : claro} strokeWidth="3.5" strokeLinecap="round" filter="url(#scGlow)" />
        </g>
        <circle cx={px} cy={py} r="4" fill={fim ? corRes : claro} filter="url(#scGlow)" />
        {/* centro */}
        <circle cx={C} cy={C} r="62" fill="url(#scCentro)" stroke="#fff" strokeOpacity=".08" />
        <circle cx={C} cy={C} r="56" fill="none" stroke={fim ? corRes : foco} strokeOpacity=".35" strokeDasharray="2 5" />
        {fim ? (
          <g className="cp-pop">
            <text x={C} y={C + (sorteado.marca ? 6 : sorteado.d ? 8 : 4)} textAnchor="middle" fontFamily="Inter, system-ui" fontWeight="900" fontSize={sorteado.marca ? (sorteado.marca.length > 9 ? 17 : 22) : sorteado.d ? 46 : sorteado.rotulo ? 13 : 30} fill={corRes} filter="url(#scGlow)">
              {txtFaixa(sorteado, 18)}
            </text>
            {sorteado.d !== 0 && !sorteado.marca && <text x={C} y={C + 30} textAnchor="middle" fontFamily="ui-monospace, monospace" fontWeight="700" fontSize="12" letterSpacing="3" fill="#fff" fillOpacity=".6">OVR</text>}
          </g>
        ) : (
          <>
            <text x={C} y={C + 10} textAnchor="middle" fontFamily="ui-monospace, monospace" fontWeight="700" fontSize="30" fill={claro}>{String(ruido).padStart(2, "0")}%</text>
            <text x={C} y={C + 30} textAnchor="middle" fontFamily="ui-monospace, monospace" fontSize={historia ? 12 : 9} letterSpacing={historia ? 0 : 2.5} fill={foco} fillOpacity=".7">{historia ? "Calculando" : "CALCULANDO"}</text>
          </>
        )}
      </svg>
      {/* legenda das faixas */}
      <div className="relative flex flex-wrap justify-center gap-1.5 mt-2">
        {faixas.map((f) => (
          <span key={f.i} className="font-mono text-[11px] font-bold px-2 py-1 rounded-md border transition-opacity" style={{ color: NEON(f.d, historia), borderColor: `${NEON(f.d, historia)}55`, background: `${NEON(f.d, historia)}12`, opacity: fim && f.i !== idx ? 0.35 : 1 }}>
            {txtFaixa(f, 14)} · {Math.round(f.p * 100)}%
          </span>
        ))}
      </div>
    </div>
  );
}

/* Resultado de uma escolha (decisão da janela ou desafio de OVR): tela cheia, com sorteio quando há chances */
export function PopupResultado({ info, onFechar }) {
  const historia = React.useContext(JanelasSignature);
  const temRoleta = !!info.chances;
  const [revelado, setRevelado] = useState(!temRoleta);
  const dOvr = (info.ovrDepois ?? 0) - (info.ovrAntes ?? 0);
  const outros = (info.efeitos || []).filter((e) => !/OVR$/.test(e.txt));
  const corFundo = !revelado ? "#3F3F46" : dOvr > 0 ? "#16A34A" : dOvr < 0 ? "#DC2626" : outros.some((e) => !e.bom) ? "#B45309" : "#2563EB";
  const revelar = () => { setRevelado(true); vibrar(dOvr > 0 ? [30, 50, 30] : 60); tocar(dOvr > 0 ? "sobe" : dOvr < 0 ? "desce" : outros.some((e) => !e.bom) ? "erro" : "confirma", 0.55); };
  const sorteado = temRoleta ? info.chances[info.idx] : null;
  return (
    <TelaCheia rotulo={info.titulo} cor={corFundo} centro={!info.foto} botao={revelado ? "Continuar" : "Pular sorteio"} bloqueado={!revelado} onFechar={() => (revelado ? onFechar() : revelar())}>
      {info.foto && <div className="-mx-4 -mt-6 h-32 shrink-0 cp-surge" style={{ background: `linear-gradient(180deg, ${historia ? "#050d1a33, #050d1a" : "rgba(11,11,12,.15), #0B0B0C"}), url(${info.foto}) center/cover` }} aria-hidden="true" />}
      <div className={`flex flex-col items-center text-center ${info.foto ? "-mt-12 relative" : "pt-4"}`}>
        <span className="w-16 h-16 rounded-2xl cp-res-icone bg-[#0B0B0C]/80 backdrop-blur border border-white/10 flex items-center justify-center text-[34px]"><Icone e={info.icone} size={34} cor={historia ? "#9bdeff" : "#22F59B"} /></span>
        <div className="text-[12px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA] mt-3">{info.titulo}</div>
        {info.contexto && <p className="text-[14px] text-[#A1A1AA] leading-snug mt-2 line-clamp-3">{info.contexto}</p>}
        {info.escolha && <div className="mt-3 inline-flex flex-col items-center"><span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#71717A]">Sua escolha</span><span className="cp-res-escolha text-[22px] font-extrabold text-white leading-tight mt-0.5">{info.escolha}</span></div>}
      </div>
      {temRoleta && <div className="mt-1"><ScannerChances chances={info.chances} alvo={info.alvo} idx={info.idx} estatico={revelado} onFim={revelar} dReal={info.chances[info.idx]?.d && info.ovrDepois != null ? info.ovrDepois - info.ovrAntes : null} /></div>}
      {revelado && (
        <div className="flex flex-col gap-3 cp-surge">
          <p className="text-[18px] leading-snug text-[#F4F4F5] text-center font-medium px-1"><TextoComLinks>{info.texto}</TextoComLinks></p>
          {dOvr !== 0 && <div className="cp-card p-4"><OvrAntesDepois de={info.ovrAntes} para={info.ovrDepois} grande /></div>}
          {outros.length > 0 && (
            <div className={`grid gap-2 ${outros.length > 2 ? "grid-cols-2" : "grid-cols-1"}`}>
              {outros.map((e, i) => (
                <div key={e.txt} className="cp-card px-3 py-3 flex items-center gap-2 cp-surge" style={{ animationDelay: `${0.2 + i * 0.1}s`, borderColor: e.bom ? "rgba(74,222,128,.35)" : "rgba(248,113,113,.35)" }}>
                  <span className="text-[18px] font-black" style={{ color: e.bom ? "#4ADE80" : "#F87171" }}>{e.bom ? "▲" : "▼"}</span>
                  <span className="text-[15px] font-semibold text-[#F4F4F5] leading-tight"><TextoComLinks>{e.txt}</TextoComLinks></span>
                </div>
              ))}
            </div>
          )}
          {info.dica && !temRoleta && <div className="cp-card px-4 py-3 text-center"><div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A1A1AA]">O que muda</div><div className="text-[15px] font-semibold text-[#E4E4E7] mt-1">{info.dica}</div></div>}
          {dOvr === 0 && outros.length === 0 && !temRoleta && !info.dica && <div className="text-center text-[14px] text-[#A1A1AA]">Nada mudou nos seus números.</div>}
        </div>
      )}
    </TelaCheia>
  );
}

/* Resultado exclusivo primeiro; resumo completo depois, sem repetir a simulação. */
function PopupTemporada({signature,c,card,onFechar,celebracaoIndice,onCelebracao}){
 useEffect(()=>{apito(3);if(!card.titulos?.length)return;const timer=setTimeout(()=>{torcida(2.8,.2);tocar("conquista",.5);if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)festejar(card.titulos.length>1?'chuva':'titulo',['#EBC557','#FFFFFF']);},400);return()=>clearTimeout(timer);},[card.ano]);
 return <FechamentoTemporada signature={signature} c={c} card={card} onContinuar={onFechar} celebracaoIndice={celebracaoIndice} onCelebracao={onCelebracao}/>;
}

/* Desafio de OVR de toda temporada: três apostas com chances diferentes */
function DesafioOvr({ c, resultado, onEscolher, onContinuar, onRevelado }) {
  return <DesafioTemporada c={c} resultado={resultado} onRevelado={onRevelado} onEscolher={id => { vibrar(15); tocar("clique"); onEscolher(id); }} onContinuar={onContinuar} />;
}

/* ---------- Copa do Mundo: tela própria, fase a fase ---------- */
const FAIXA_COPA = { baixo: { txt: "Seguro", cor: "#4ADE80" }, alto: { txt: "Holofote", cor: "#FB923C" }, ouro: { txt: "1x por Copa", cor: "#EBC557" } };
const CURTO_FASE = ["Grupos", "Oitavas", "Quartas", "Semi", "Final"];
const corRes = (r) => (r === "V" ? "#4ADE80" : r === "E" ? "#A1A1AA" : "#F87171");
function LinhaJogoCopa({ j, nac, i = 0 }) {
  return (
    <div className="flex items-center gap-2.5 py-2 border-t border-white/[.06] first:border-0 cp-surge" style={{ animationDelay: `${i * 0.18}s` }}>
      <span className="w-14 shrink-0 text-[11px] font-bold uppercase tracking-wide text-[#71717A]">{CURTO_FASE[j.fase]}</span>
      <Bandeira nac={nac} size={18} />
      <span className="text-[16px] font-black tabular-nums shrink-0" style={{ color: corRes(j.res) }}>{j.gp} x {j.gc}</span>
      <Bandeira nac={j.adv.id} size={18} />
      <span className="flex-1 min-w-0 truncate text-[14px] font-semibold text-[#E4E4E7]">{j.adv.label}{j.penaltis ? <span className="text-[#71717A] font-normal"> · pên.</span> : null}</span>
      {(j.gols > 0 || j.assist > 0) && <span className="shrink-0 text-[12px] font-bold text-[#FDE68A]">{j.gols > 0 ? `${j.gols} gol${j.gols > 1 ? "s" : ""}` : ""}{j.gols > 0 && j.assist > 0 ? " · " : ""}{j.assist > 0 ? `${j.assist} assist.` : ""}</span>}
    </div>
  );
}
function TelaCopa({ signature=false, c, card, onAvancar, jogadaSalva, onRegistrar }) {
  const k = card.copa;
  const info = opcoesCopa(c, card);
  const [jogada, setJogada] = useState(jogadaSalva||null); // resultado fica salvo antes de continuar
  const [revelado, setRevelado] = useState(!!jogadaSalva);
  const [gravando,setGravando]=useState(false);
  const [avancando,setAvancando]=useState(false);
  const avancou=useRef(false);
  const escolhaFeita=useRef(!!jogadaSalva);
  const efeitoResultado=useRef(!!jogadaSalva);
  const taca = logoCompeticao(k.nome||"Copa do Mundo");
  useEffect(() => { torcida(1.4, 0.1); }, []);
  const escolher = async (op) => {
    if(escolhaFeita.current)return;escolhaFeita.current=true;setGravando(true);
    try{
      vibrar(15);tocar("clique");
      const r={...jogarCopa(c,card,op.id),op};
      const ok=await onRegistrar(r);
      if(ok===false){escolhaFeita.current=false;return;}
      setJogada(r);setRevelado(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches||false);
    }catch{escolhaFeita.current=false;}finally{setGravando(false);}
  };
  const revelar = () => {
    if(efeitoResultado.current)return;
    efeitoResultado.current=true;
    setRevelado(true);
    const v = jogada.res.venceu;
    vibrar(jogada.res.empate?15:v ? [30, 50, 30] : 60); tocar(jogada.res.empate?"clique":v ? "sobe" : "desce", 0.55);
    if (v && jogada.card.copa.campeao) { torcida(3, 0.25); festejar("chuva", ["#EBC557", "#FFFFFF", "#9BDEFF"]); }
    else if (v) torcida(1.8, 0.18);
  };
  const seguir=async()=>{
    if(avancou.current||!jogada)return;avancou.current=true;setAvancando(true);
    try{
      // Keep the result mounted until the saved next round replaces this component.
      // Clearing it here briefly exposed the previous round during IndexedDB writes.
      await onAvancar(jogada.card);
    }finally{avancou.current=false;setAvancando(false);}
  };
  const faseAtual = k.etapa === "convocacao" ? -1 : k.etapa === "grupos" ? 0 : k.fase;
  const chancesDe = (op, r) => k.etapa==="grupos" ? [{p:op.p,d:1,marca:"Vitória"},{p:empateGrupo(op.p),d:0,marca:"Empate"},{p:Math.max(0,1-op.p-empateGrupo(op.p)),d:-1,marca:"Derrota"}].filter(x=>x.p>0) : (op.p >= 1 ? [{ p: 1, d: 1, marca: r.venceu ? "Vitória" : "Vence" }]
    : [{ p: op.p, d: 1, marca: k.etapa === "convocacao" ? "Convocado" : "Vence" }, { p: 1 - op.p, d: -1, marca: k.etapa === "convocacao" ? "Fora" : "Cai" }]);
  const r = jogada?.res;
  const cenaConvocacao=r?.etapa==='convocacao'&&k.tipo==='copaMundo';
  const chancesResultado=jogada?chancesDe(jogada.op,r):[];
  const indiceResultado=r?.etapa==="grupos"?(r.venceu?0:r.empate?1:2):(jogada?.op.p>=1||r?.venceu?0:1);
  const alvoResultado=chancesResultado.slice(0,indiceResultado).reduce((n,x)=>n+x.p,0)+(chancesResultado[indiceResultado]?.p||0)/2;
  const tabela=tabelaGrupoCopa(jogada?.card?.copa||k);
  const corTela = !r ? "#3F3F46" : !revelado ? "#3F3F46" : r.venceu ? (jogada.card.copa.campeao ? "#CA8A04" : "#16A34A") : r.empate?"#CA8A04":"#DC2626";
  return (
    <div className="cp cp-torneio px-4 pt-4 flex flex-col gap-3 max-w-md mx-auto" data-selecao={signature?"signature":undefined}>
      {/* cabeçalho da Copa */}
      <section className="relative rounded-[22px] overflow-hidden border border-[#D8B44A]/35 rp-entra" style={{ background: "radial-gradient(120% 90% at 85% 0%, rgba(216,180,74,.28), transparent 60%), linear-gradient(160deg, #0F2A20, #0B0B0C 70%)" }}>
        <div className="absolute inset-0 opacity-[.18]" style={{ background: `url(${ARTE.torcida}) center/cover`, mixBlendMode: "luminosity" }} aria-hidden="true" />
        <div className="relative flex items-center gap-3 p-4">
          {taca ? <img src={taca} alt="" aria-hidden="true" className="w-16 h-20 object-contain drop-shadow-[0_6px_16px_rgba(216,180,74,.45)] shrink-0" /> : <IconeTitulo tipo="copaMundo" size={56} />}
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#EBC557]">Seleção · grupos e mata-mata</div>
            <div className="text-[24px] font-black text-white leading-tight">{k.nome||"Copa do Mundo"} {k.ano}</div>
            <div className="flex items-center gap-2 mt-1 text-[14px] text-[#D4D4D8]"><Bandeira nac={k.nac} size={18} /> {k.label} · força {k.fs}</div>
          </div>
        </div>
        <div className="relative flex flex-wrap gap-1.5 px-4 pb-3">
          {k.convocado && <span className="text-[11px] font-extrabold uppercase tracking-wide px-2 py-1 rounded-full" style={{ color: k.titular ? "#4ADE80" : "#A1A1AA", background: k.titular ? "rgba(74,222,128,.12)" : "rgba(161,161,170,.12)" }}>{k.titular ? "Titular" : "Reserva"}</span>}
          <span className="text-[11px] font-extrabold uppercase tracking-wide px-2 py-1 rounded-full" style={{ color: k.arenga ? "#EBC557" : "#71717A", background: k.arenga ? "rgba(235,197,87,.12)" : "rgba(113,113,122,.12)" }}>📣 Discurso {k.arenga ? "disponível" : "usado"}</span>
          {k.jogos.length > 0 && <span className="text-[11px] font-extrabold uppercase tracking-wide px-2 py-1 rounded-full text-[#FDE68A] bg-[#FDE68A]/10">{k.gols} gols · {k.assist} assist.</span>}
        </div>
      </section>

      {k.convocado&&<ConsultaElencoCopa elenco={jogada?.card?.copa?.elenco||k.elenco}/>}
      {/* caminho até a taça */}
      <div className="grid gap-1" style={{gridTemplateColumns:`repeat(${6-(k.primeiraFaseMata||1)},minmax(0,1fr))`}} aria-label="Fases da Copa">
        {CURTO_FASE.map((f, i) => {
          if(i>0&&i<(k.primeiraFaseMata||1))return null;
          const feito = i < faseAtual, agora = i === faseAtual;
          return (
            <div key={f} className="flex flex-col items-center gap-1">
              <div className="h-1.5 w-full rounded-full" style={{ background: feito ? "#9BDEFF" : agora ? "var(--gelo,linear-gradient(90deg,#EBC557,#FDE68A))" : "rgba(255,255,255,.08)" }} />
              <span className={`text-[11px] font-bold ${agora ? "text-[#EBC557]" : feito ? "text-[#BCEAFF]" : "text-[#52525B]"}`}>{f}</span>
            </div>
          );
        })}
      </div>

      {/* jogos já disputados */}
      {k.jogos.length > 0 && (
        <div className="cp-card px-3.5 py-1.5">
          {k.jogos.map((j, i) => <LinhaJogoCopa key={i} j={j} nac={k.nac} />)}
        </div>
      )}

      {/* a etapa de agora */}
      {info && (
        <div className="cp-card p-3 rp-entra sov-jogo" style={{ borderColor: "rgba(235,197,87,.4)" }}>
          <div className="text-[12px] font-bold uppercase tracking-[0.18em] text-[#EBC557] px-1">{info.titulo}</div>
          {info.adversario && (
            <div className="flex items-center justify-center gap-3 py-3">
              <span className="flex flex-col items-center gap-1 min-w-0"><Bandeira nac={k.nac} size={40} /><span className="text-[13px] font-bold text-white truncate max-w-[110px]">{k.label}</span><span className="text-[11px] text-[#A1A1AA]">força {Math.round(k.fs)}</span></span>
              <span className="display text-[20px] text-[#EBC557]">x</span>
              <span className="flex flex-col items-center gap-1 min-w-0"><Bandeira nac={info.adversario.id} size={40} /><span className="text-[13px] font-bold text-white truncate max-w-[110px]">{info.adversario.label}</span><span className="text-[11px] text-[#A1A1AA]">força {info.adversario.forca}</span></span>
            </div>
          )}
          <p className="text-[14px] text-[#D4D4D8] px-1 mt-1"><TextoComLinks>{info.texto}</TextoComLinks></p>
          <div className="flex flex-col gap-2 mt-2.5 sov-opcoes">
            {info.opcoes.map((o) => {
              if (o.p == null) return <button key={o.id} disabled={gravando||!!jogada} onClick={() => escolher(o)} className="rp-btn rp-ouro display text-[14px] tracking-wide flex items-center justify-center gap-2"><Icone e={o.icone} size={20} /> {o.nome}</button>;
              const f = FAIXA_COPA[o.faixa] || FAIXA_COPA.baixo;
              return (
                <button key={o.id} disabled={gravando||!!jogada} onClick={() => escolher(o)} className="text-left rounded-2xl bg-[#1C1C1F] border border-[#2A2A2E] hover:border-[#52525B] px-3 py-2.5 transition-colors" style={o.faixa === "ouro" ? { borderColor: "rgba(235,197,87,.5)", background: "linear-gradient(160deg, rgba(235,197,87,.12), #1C1C1F 70%)" } : undefined}
                  aria-label={`${o.nome}: ${Math.round(o.p * 100)}% de chance`}>
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${f.cor}14`, border: `1px solid ${f.cor}33` }}><Icone e={o.icone} size={22} cor={f.cor} /></span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[15px] font-bold text-white leading-tight">{o.nome}</span>
                      <span className="block text-[12px] text-[#A1A1AA] leading-tight">{o.texto}</span>
                    </span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-full shrink-0" style={{ color: f.cor, background: `${f.cor}1F` }}>{f.txt}</span>
                  </div>
                  <div className="mt-2">{k.etapa==="grupos"?<div className="copa-chances">{chancesDe(o,{}).map(x=><span key={x.marca} data-tipo={x.marca}><strong>{Math.round(x.p*100)}%</strong>{x.marca}</span>)}</div>:<BarraChances chances={chancesDe(o, {})}/>}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {k.convocado&&(k.etapa==="grupos"||k.jogosGrupoOutros)&&<details className="cp-card copa-grupo" >
        <summary>Grupo · {jogosDoGrupo(jogada?.card?.copa||k).length}/3 jogos · {tabela.find(t=>t.id===k.nac)?.p||0} pts</summary>
        <table aria-label="Classificação do grupo da Copa"><thead><tr><th>Seleção</th><th>J</th><th>PTS</th><th>SG</th></tr></thead><tbody>{tabela.map((t,i)=><tr key={t.id} data-jogador={t.id===k.nac}><td><span>{i+1}º</span> <Bandeira nac={t.id} size={16}/> {t.label}</td><td>{t.j}</td><td>{t.p}</td><td>{t.sg>0?"+":""}{t.sg}</td></tr>)}</tbody></table><small>Dois primeiros avançam. Desempate: saldo, gols marcados e sorteio fixo. Formato do jogo: quatro seleções por grupo.</small>
      </details>}

      {/* resultado da escolha */}
      {jogada && (
        <TelaCheia classe={cenaConvocacao?'cp-resultado-copa cp-convocacao-pop':signature?'cp-resultado-copa sov-resultado':'cp-resultado-copa'} rotulo={`${k.nome||"Copa do Mundo"} ${k.ano}`} cor={corTela} centro botao={revelado ? "Continuar" : cenaConvocacao ? "Pular cerimônia" : "Pular sorteio"} bloqueado={!revelado} ocupado={avancando||gravando} onFechar={() => (revelado ? seguir() : revelar())}>
          {cenaConvocacao ? <ConvocacaoSelecaoCinema jogador={c} copa={k} resultado={r} revelado={revelado} onRevelar={revelar}/> : <>
          <div className="cp-copa-intro flex flex-col items-center text-center pt-2">
            <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA]"><Bandeira nac={k.nac} size={16} /> {k.nome||"Copa do Mundo"} {k.ano}</div>
            <div className="text-[22px] font-extrabold text-white leading-tight mt-2">{r.etapa === "grupos" ? `Jogo ${r.rodada} de 3 · ${r.adv.label}` : r.etapa === "convocacao" ? "A convocação" : `${r.fase} · ${r.adv.label}`}</div>
            {r.escolha && <div className="mt-2 inline-flex flex-col items-center"><span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#71717A]">Sua escolha</span><span className="text-[18px] font-bold text-[#E4E4E7] leading-tight mt-0.5">{r.escolha}</span></div>}
          </div>
          <ScannerChances chances={chancesResultado} alvo={alvoResultado} idx={indiceResultado} estatico={revelado} onFim={revelar} />
          {revelado && (
            <div className="cp-copa-resumo flex flex-col items-center gap-3 cp-surge" style={r.etapa === "grupos" ? { animationDelay: ".6s" } : undefined}>
              {r.placar && <div className="display text-[34px] leading-none" style={{ color: r.venceu ? "#4ADE80" : r.empate?"#FDE047":"#F87171" }}>{r.placar}</div>}
              <span className="cp-pop text-[14px] font-extrabold uppercase tracking-wide px-3 py-1 rounded-full" style={{ color: r.venceu ? "#1A1405" : "#fff", background: r.venceu ? "linear-gradient(90deg,#EAB308,#FDE047)" : r.empate?"#A16207":"#DC2626" }}>{jogada.card.copa.campeao ? "🏆 Campeão da competição" : r.marca}</span>
              <p className="text-[18px] leading-snug text-[#F4F4F5] text-center font-medium px-1"><TextoComLinks>{r.texto}</TextoComLinks></p>
              {r.outro&&<p className="text-[12px] text-[#A1A1AA]">Outro jogo: {r.outro.mandante.label} {r.outro.gp} x {r.outro.gc} {r.outro.visitante.label}</p>}
              {jogada.card.copa.craqueCopa && <div className="cp-card px-4 py-2.5 text-center text-[15px] font-bold text-[#FDE68A]">⭐ Eleito o craque da Copa</div>}
            </div>
          )}
          </>}
        </TelaCheia>
      )}
    </div>
  );
}

/* Apresentação oficial num clube grande: o jogador e o dirigente seguram a camisa com o nome
   e o número, na sala de imprensa (painel com o escudo repetido) ou no gramado do estádio. */
const lumi = (hex) => { const h = (hex || "#333").replace("#", ""); const n = parseInt(h.length === 3 ? h.split("").map((x) => x + x).join("") : h, 16); return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
export function ApresentacaoGrande(props){return <ApresentacaoOficial historia={React.useContext(JanelasSignature)} {...props}/>;}

/* Barra de "a temporada vai rolar sozinha" (anos sem decisão, como no Copero) */
function AutoAvanco({ c, ms, onAgora, onPausar }) {
  return (
    <div className="rp-painel px-4 py-3 rp-entra">
      <div className="flex items-center gap-2">
        <span className="text-[14px] text-[#C9D9E8] flex-1">Temporada <span className="font-stat text-[16px] text-[#F2F5F3]">{c.ano}</span> rolando…</span>
        <button onClick={onPausar} className="text-[13px] font-bold text-[#9EB5C9] min-h-[36px] px-2">pausar</button>
        <button onClick={onAgora} className="text-[13px] font-bold text-[#BCEAFF] min-h-[36px] px-2">jogar já</button>
      </div>
      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden mt-1.5"><div key={c.ano} className="rp-barra h-full bg-[#9BDEFF]" style={{ "--dur": `${ms}ms` }} /></div>
    </div>
  );
}

const parametroHistoria2=()=>typeof window!=='undefined'?new URLSearchParams(window.location.search).get('historia2'):null;
/** Modo do motor História 2.0 para uma carreira nova: padrão 'engine' na História; 'legado' desliga. */
function modoHistoria2NaCriacao(chaveSave){
  const p=parametroHistoria2();
  if(p==='legado')return null;
  if(['preview','pilot','engine'].includes(p))return p;
  return chaveSave===SAVE_HISTORIA?'engine':null;
}

export default function ModoRapido({ onSair, ritmoInicial = "intenso", nova: comecarDoZero = false, treinadorDireto = false }) {
  // fluxo: criação → oferta de base → treino → lances/Copa → fechamento salvo → próxima ação
  //        → (traço) → (coletiva) → decisão/mercado nos anos de decisão; nos outros, a temporada rola sozinha
  const chaveSave = treinadorDireto ? SAVE_TREINADOR : SAVE_HISTORIA;
  const [estado, alterarEstado] = useState(() => {
    const salvo = comecarDoZero ? null : carregarRapido(chaveSave);
    if (!salvo) return {etapa: 'criacao'};
    const classificado=salvo.c?.tecnico&&!salvo.c.tecnico.modalidade?{...salvo,c:{...salvo.c,tecnico:{...salvo.c.tecnico,modalidade:'historia',origem:treinadorDireto?'treinador-independente':'historia-jogador'}}}:salvo;
    if (treinadorDireto) {
      // Saves antigos podiam guardar a consulta ao legado como fim de uma carreira ativa.
      if (classificado.etapa === 'fim' && !carreiraTecnicoEncerrada(classificado.c.tecnico, classificado.c.idade)) {
        return {...classificado, etapa: 'tecnico'};
      }
      return classificado;
    }
    const historia = limparClassicosAvulsos({
      ...classificado,
      ...(classificado.etapa === 'evento' && classificado.c.ritmo !== ritmoInicial ? {auto: false} : {}),
      c: {...classificado.c, ritmo: ritmoInicial},
    });
    return historia.resultadoLiga && historia.card ? historia : atualizarFluxoCopasJogador(historia);
  });
  const [estanteAberta, setEstanteAberta] = useState(false);
  const [legadoTecnicoAberto, setLegadoTecnicoAberto] = useState(false);
  const [solicitacaoMuseuFinal,setSolicitacaoMuseuFinal]=useState(0);
  const [estadualAberto,setEstadualAberto]=useState(true);
  const [ligaMinimizada,setLigaMinimizada]=useState(null);
  const [apresentacao, setApresentacao] = useState(null);
  const [apresentacaoSelecao,setApresentacaoSelecao]=useState(null);
  const [patrimonioAberto, setPatrimonioAberto] = useState(false);
  const [contadorPulsa, setContadorPulsa] = useState(0);
  const [gaveta, setGaveta] = useState(null);
  const [recorde, setRecorde] = useState(0);
  const [selo, setSelo] = useState(null);
  const [popup, setPopup] = useState(null); // resultado de decisão ou desafio
  const [desafioReveladoCentral,setDesafioReveladoCentral]=useState(null); // estado visual, nunca vai para o save
  const [erroSave,ERRO_SAVE]=useState(null),[salvando,SALVANDO]=useState(false);
  const estadoAtual=useRef(estado),filaDeEstados=useRef(Promise.resolve());
  const sairParaMenu = () => filaDeEstados.current.then(onSair);
  function setEstado(valor){
    const aplicar=async()=>{
      try{
        const proximo=typeof valor==='function'?valor(estadoAtual.current):valor;
        if(proximo===estadoAtual.current)return true;
        SALVANDO(true);
        if (proximo.etapa !== 'criacao') await salvarRapidoConfirmado(proximo, chaveSave);
        estadoAtual.current=proximo;alterarEstado(proximo);ERRO_SAVE(null);return true;
      }catch(erro){ERRO_SAVE(erro.message||'Não foi possível salvar o progresso. Tente novamente.');return false;}
      finally{SALVANDO(false);}
    };
    filaDeEstados.current=filaDeEstados.current.then(aplicar,aplicar);
    return filaDeEstados.current;
  }
  async function negociarElenco(tipo,id,anos){
    let resultado;
    await setEstado(st=>{resultado=negociarElencoTecnico(st.c,tipo,id,anos);return {...st,c:resultado};});
    if(estadoAtual.current.c!==resultado)throw new Error('Não foi possível salvar a negociação. Tente novamente.');
    return resultado.tecnico.avisoGestao;
  }
  const fechou=useRef(null);
  const { etapa, c, card, evento, resultado, opcoesTraco, fila } = estado;
  const proximaLiga=card?.ligaPropria&&etapa==='calendario'?proximoCompromissoJogador(card):null;
  const chaveLiga=(proximaLiga?.tipo==='playoff'||proximaLiga?.tipo==='liga'&&!proximaLiga.automatica&&card?.calendarioLigasExternas)?`${card.ano}|${card.clube}|${proximaLiga.rodada}`:null;
  const ligaAberta=!!chaveLiga&&ligaMinimizada!==chaveLiga;

  useEffect(() => {
    if (estadoAtual.current.etapa === 'criacao') return;
    SALVANDO(true);
    filaDeEstados.current=salvarRapidoConfirmado(estadoAtual.current, chaveSave).catch(erro=>ERRO_SAVE(erro.message||'Não foi possível salvar o progresso.')).finally(()=>SALVANDO(false));
  }, []);
  useEffect(()=>{const ouvir=e=>{if(e.detail.chave===chaveSave)ERRO_SAVE(e.detail.erro);};window.addEventListener('ajoia-salvamento',ouvir);return()=>window.removeEventListener('ajoia-salvamento',ouvir);},[chaveSave]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [etapa]);
  useEffect(()=>{
    if(etapa!=='tecnico')return;
    const atualizado=atualizarPropostasCoerentesTecnico(c);
    if(atualizado!==c)setEstado(st=>({...st,c:atualizarPropostasCoerentesTecnico(st.c)}));
  },[etapa,c]);




  useEffect(()=>{
    const t=c?.tecnico,g=t?.gestao;
    if(etapa!=='tecnico'||!c.mundo||!t?.clubeInicialEscolhido||t.tipoEquipe==='selecao'||t.demitido||t.desempregado||t.fase!=='pretemporada'||t.copasEmJogo||t.andamento?.jogos||t.andamento?.rodadas||t.temporadaPausada)return;
    if(!g?.cadastroUnificado||g.clube!==t.clube||g.ano!==t.ano)setEstado(st=>({...st,c:prepararElencoTecnico(st.c)}));
  },[etapa,c]);

  // a primeira decisão é dentro do jogo: três clubes de base para escolher
  const criar = (dados) => {
    let cc = criarJogador(dados); cc.museuId = criarIdMuseu();
    // Carreiras novas da História nascem no motor História 2.0. "?historia2=legado" mantém o fluxo antigo;
    // saves existentes nunca são migrados (a escolha vale só na criação).
    const modoH2=modoHistoria2NaCriacao(chaveSave);
    if(chaveSave===SAVE_HISTORIA&&['preview','pilot','engine'].includes(modoH2))cc=registrarPrologoH3(cc,dados.prologoH3,{optIn:true});
    let novo={etapa:'evento',c:cc,evento:sortearEvento(cc,{somente:'base'}),resultado:null,fila:false};
    // Pilotagem explícita somente em novas carreiras livres. Nunca migrar um save existente por URL.
    if(['pilot','engine'].includes(modoH2)&&!cc.diario)novo=habilitarHistoria2({v:1,...novo},chaveSave,{optIn:true});
    if(modoH2==='engine'&&historia2Ativa(novo,chaveSave))novo={...novo,c:{...novo.c,historia2:{...novo.c.historia2,motorLiga:1,motorEvolucao:1,motorSaude:1,motorEstatisticas:1,motorProducao:1,motorProducaoAtiva:1,motorNotas:1,motorPosicional:1,motorCopasAutomaticas:1,motorPlayoffs:1,motorProrrogacao:1,motorMercado:1}}};
    return setEstado(novo);
  };

  const criarTecnico = ({nome, nac, pais, idade, estilo}) => setEstado(st => {
    if (st.etapa !== 'criacao') return st;
    const base = criarJogador({nome, nac, posicao: 'MC', ritmo: 'intenso'});
    const perfil = {...base, idade, paisInicioTecnico: pais, clubeNome: null, primeiroClube: null,
      torcida: {}, jornada: undefined, rival: null, museuId: criarIdMuseu()};
    const carreira=iniciarCarreiraTecnicoDireta(perfil,estilo);
    return {etapa:'tecnico',c:{...carreira,tecnico:{...carreira.tecnico,motorTecnicoVersao:2}}};
  });

  // depois da temporada: estouros visuais e o caminho até a próxima ação
  const aposFechar = async (antes, f) => {
    const chave=`${f.c.museuId||f.c.codigo}:${f.card.ano}`;if(fechou.current===chave)return;fechou.current=chave;
    // A trava definitiva só vale depois de confirmar a gravação do fechamento.
    const salvo=await setEstado({etapa:"fechamento",c:f.c,card:f.card,ultimo:f.card,auto:false});
    if(!salvo){if(fechou.current===chave)fechou.current=null;return;}
    if(f.card.jornada?.memorias?.some(m=>m.id==='primeiro:convocacao'||m.id==='primeiro:estreia-selecao'))setApresentacaoSelecao({c:f.c,estreia:f.card.jornada.memorias.some(m=>m.id==='primeiro:estreia-selecao')});
    if (f.card.ovrDepois > (antes.picoOvr || 0) && antes.temporadas.length > 0) setRecorde(Date.now());
    if (f.card.ovrDepois >= 90 && f.card.ovrDepois > (antes.picoOvr || 0)) setTimeout(() => festejar("estrelas", ["#FB923C", "#FFFFFF", "#EBC557"]), 2600);
    if (f.card.titulos.length) vibrar([30, 60, 30]);
    if(antes.emprestimo&&!f.c.emprestimo){const m=f.c.jornada?.ultimaMudanca;setApresentacao({c:f.c,mudanca:m,clube:clubeDe(f.c.clubeNome),curto:true,deOnde:clubeDe(m?.de),contrato:f.c.contrato,valor:0});}
  };
  const posTemporada = (cc, k) => {
    const forcada = aposentadoriaForcada(cc);
    if (forcada) return setEstado({ etapa: "evento", c: cc, evento: null, ultimo: k, voar: true, forcada });
    if (precisaEscolherTraco(cc)) return setEstado({ etapa: "traco", c: cc, card: k, ultimo: k, voar: true, opcoesTraco: opcoesDeTraco(cc).map((t) => t.id) });
    return seguirJanela(cc, k, true);
  };
  const seguirJanela = (cc, k, voar) => {
    if (k && deveTerColetiva(cc, k)) return setEstado({ etapa: "coletiva", c: cc, card: k, ultimo: k, voar, coletiva: gerarColetiva(cc, k), resposta: null });
    return abrirJanela(cc, k, voar);
  };
  const abrirJanela = (cc, k, voar = false) => {
    let ev = eventoDaJanela(cc);
    let fl = true;
    if (!ev) { ev = segundoEvento(cc, null); fl = false; }
    return setEstado({ etapa: "evento", c: cc, evento: ev, resultado: null, fila: fl, ultimo: k, voar, auto: !ev && !anoDeDecisao(cc) });
  };
  // tocar numa carta de treino já joga a temporada
  const jogar = (cartaId = null) => {
    const base = cartaId ? escolherPretemporada(c, cartaId) : c;
    const piloto=historia2Ativa({v:1,...estado},chaveSave);
    const preparar=(atleta,card)=>iniciarSaudeH7(atleta,iniciarEvolucaoH4(atleta,prepararEscalacaoH(atleta,iniciarCicloH(atleta,iniciarLivroH6(atleta,card,{optIn:true})),ovrDe(atleta))));
    const antecipar=piloto&&base.historia2?.motorCopasAutomaticas===1;
    const r = jogarTemporada(base,{copasInterativas:true,...(antecipar?{prepararCard:preparar}:{})}), c2=r.c;
    const k=piloto&&(!antecipar||!r.card.livroH6)?preparar(c2,r.card):r.card;
    if(k.calendarioCopas||proximoCompromissoJogador(k)){seguirAgendaJogador(c2,k);return;}
    if(k.estadualEmJogo){setEstadualAberto(true);setEstado({etapa:"estadual",c:c2,card:k,ultimo:estado.ultimo,auto:false});return;}
    if (k.pendente) setEstado({ etapa: "momento", c: c2, card: k, ultimo: estado.ultimo });
    else if (copaPendente(k)) setEstado({ etapa: "copa", c: c2, card: k, ultimo: estado.ultimo });
    else aposFechar(c, fecharTemporada(c2, k));
  };
  const seguirAgendaJogador=(atleta,k)=>{
    if(k.ligaPropria?.simulacaoLiga==='principais')k=avancarCalendarioJogador(k,{modo:'principais'});
    const p=k.calendarioCopas;
    if(!p&&!proximoCompromissoJogador(k)){try{aposFechar(c,fecharTemporada(atleta,k));}catch(erro){ERRO_SAVE(erro.message||'Não foi possível encerrar a temporada.');}return;}
    const etapa=etapaAgendaJogador(k);
    if(etapa==='janelaH8'){
      k=abrirJanelaH8(atleta,k);
      // Sem nenhuma proposta não há o que decidir: a temporada segue sem parar.
      if(!k.janelaH8?.ofertas?.length){const r=decidirJanelaH8(atleta,k,{acao:'recusar'});seguirAgendaJogador(r.c,r.card);return;}
    }
    setEstadualAberto(true);setEstado({etapa,c:atleta,card:k,ultimo:estado.ultimo,auto:false});
  };
  const retomadaSemEvento=useRef(null);
  useEffect(()=>{
    if(etapa!=='retomarTemporada'||!c||!card||retomadaSemEvento.current===card)return;
    retomadaSemEvento.current=card;seguirAgendaJogador(c,card);
  },[etapa,c,card]);
  const dadosAgenda=useMemo(()=>card?.ligaPropria?dadosCalendarioJogador(card):null,[card]);
  const abrirCopaAgenda=()=>{setEstadualAberto(true);setEstado(st=>({...st,etapa:etapaAgendaJogador(st.card)||st.etapa}));};
  const acaoCalendarioJogador=acao=>{
    if(salvando||estado.resultadoLiga)return;
    try{
      if(acao.modo==='ritmoLiga'){
        const k=avancarCalendarioJogador(card,acao);if(k===card)return;
        autoLigaRef.current=null;setLigaMinimizada(null);
        seguirAgendaJogador({...c,simulacaoLiga:acao.ritmo},k);return;
      }
      const antes=proximoCompromissoJogador(card);
      const k=avancarCalendarioJogador(card,acao),prox=proximoCompromissoJogador(k);
      if(acao.modo==='jogar'&&(antes?.tipo==='playoff'&&k!==card||antes?.tipo==='liga'&&k.ligaPropria?.indice>card.ligaPropria.indice)){
        const j=k.calendarioRecentes?.find(x=>x.competicao===(antes.tipo==='playoff'?'Playoffs da Série B':'liga')&&x.rodada===antes.rodada&&x.ano===card.ano);
        // Posições antes da rodada: a classificação mostra quem subiu e quem caiu.
        const mesmaFase=dadosCalendarioJogador(card)?.faseLiga===dadosCalendarioJogador(k)?.faseLiga;
        const tabelaAntes=antes?.tipo==='liga'&&mesmaFase?(dadosCalendarioJogador(card)?.tabela||[]).filter(l=>l?.nome&&Number.isFinite(l.posicao)):[];
        const posicoesAntes=tabelaAntes.some(l=>(l.jogos||0)>0)?Object.fromEntries(tabelaAntes.map(l=>[l.nome,l.posicao])):null;
        if(j)return setEstado({...estado,etapa:'calendario',card:k,resultadoLiga:{...j,...(antes.motivoImportancia?{motivoImportancia:antes.motivoImportancia}:{}),...(posicoesAntes?{posicoesAntes}:{})},auto:false});
      }
      if(k!==card||!prox||acao.modo==='principais'||['momento','selecao','janela'].includes(prox.tipo)){seguirAgendaJogador(c,k);return;}
      if(acao.modo!=='ate'||prox.data<acao.data)ERRO_SAVE('Não foi possível avançar este compromisso. Seu progresso foi preservado; tente novamente.');
    }catch(erro){ERRO_SAVE(erro.message||'Não foi possível simular o calendário. Seu progresso foi preservado.');}
  };
  const autoLigaRef=useRef(null);
  const autoLigaChave=proximaLiga?.automatica?`${card.ano}|${card.clube}|${proximaLiga.rodada}`:null;
  useEffect(()=>{if(!autoLigaChave||salvando||estado.resultadoLiga||autoLigaRef.current===autoLigaChave)return;autoLigaRef.current=autoLigaChave;acaoCalendarioJogador({modo:'principais'});},[autoLigaChave,salvando,estado.resultadoLiga]);
  const responderCopaJogador=(chave,opcao)=>{const k=escolherCopaJogador(card,chave,opcao);if(k!==card)seguirAgendaJogador(c,k);};
  const responderEstadual=(chave,opcao)=>{
    if(card.calendarioCopas){responderCopaJogador(chave,opcao);return;}
    const k=escolherEstadualJogador(card,chave,opcao);if(k===card)return;
    if(k.estadualEmJogo){setEstado(st=>({...st,card:k,auto:false}));return;}
    if(k.pendente)setEstado({etapa:'momento',c,card:k,ultimo:estado.ultimo});
    else if(copaPendente(k))setEstado({etapa:'copa',c,card:k,ultimo:estado.ultimo});
    else aposFechar(c,fecharTemporada(c,k));
  };
  const fimMomento = (acertou) => {
    if (acertou) vibrar([40, 50, 40]);
    const k = registrarLanceLegadoJogador(aplicarMomento(card, acertou),card.pendente);
    if(card.calendarioCopas){const p=card.calendarioCopas;if(p.pausa?.tipo==='momento'||(!k.pendente&&!copaPendente(k)))seguirAgendaJogador(c,concluirEventoJogador(k));else{setEstado({etapa:k.pendente?'momento':'copa',c,card:k,ultimo:estado.ultimo,auto:false});}return;}
    // mais de um título em jogo na temporada: um desafio por vez
    if (k.pendente) setEstado({ etapa: "momento", c, card: k, ultimo: estado.ultimo });
    else if (copaPendente(k)) setEstado({ etapa: "copa", c, card: k, ultimo: estado.ultimo });
    else aposFechar(c, fecharTemporada(c, k));
  };
  // Copa do Mundo: cada etapa volta pra cá; a final (titular) vira momento decisivo
  const avancarCopa = (original) => {
    setEstadualAberto(true);
    const k=original.copa?.convocado&&!original.copa?.fim?iniciarCopaCompartilhada(c,original):original;
    if(card.calendarioCopas){if(!k.pendente&&!copaPendente(k))return seguirAgendaJogador(c,concluirEventoJogador(k));return setEstado({etapa:k.pendente?'momento':'copa',c,card:k,ultimo:estado.ultimo,auto:false});}
    if (k.pendente) return setEstado({ etapa: "momento", c, card: k, ultimo: estado.ultimo });
    if (copaPendente(k)) return setEstado({ etapa: "copa", c, card: k, ultimo: estado.ultimo });
    return aposFechar(c, fecharTemporada(c, k));
  };
  const responderCopaSelecao=(chave,opcao)=>{
    const k=escolherCopaCompartilhada(card,chave,opcao);
    if(k!==card)avancarCopa(k);
  };
  // compatibilidade com saves parados na tela de resumo antiga
  const continuar = () => posTemporada(c, card);
  const escolherT = (id) => seguirJanela(escolherTraco(c, id), estado.ultimo, false);
  const responder = (tom) => { const r = responderColetiva(c, estado.coletiva, tom); setEstado((st) => ({ ...st, c: r.c, resposta: r.resultado })); };

  // proposta: tocar assina direto (contrato que o clube oferece); "negociar" abre a mesa
  const acaoJornada=(tipo,valor)=>{
    if(['negociarSondagem','interesse','retornos'].includes(tipo)){
      // Resolver sobre o último estado confirmado na fila, não sobre o render.
      return setEstado(st=>{
        const atual=st.c;
        if(!atual||atual.tecnico||atual.aposentado||st.etapa!=='evento')throw new Error('O mercado não está disponível nesta etapa.');
        if(tipo==='negociarSondagem'){
          const contato=(atual.sondagensEmpresario||[]).find(s=>s.clube===valor&&s.status==='positivo'&&s.ano<=atual.ano&&s.ano>=atual.ano-1);
          if(!contato)throw new Error('Seu empresário ainda não obteve sinal verde desse clube.');
          if(st.evento&&st.evento.id!=='propostas'&&!st.resultado)throw new Error('Conclua primeiro a decisão atual da carreira antes de abrir outra negociação.');
          const ev=sortearEvento(atual,{somente:'propostas'});
          if(!ev?.opcoes?.some(op=>op.oferta?.clube===valor))throw new Error('O clube demonstrou interesse, mas ainda não formalizou uma proposta nesta janela.');
          return {...st,etapa:'evento',evento:ev,resultado:null,fila:false,auto:false};
        }
        return {...st,c:tipo==='interesse'?sinalizarInteresse(atual,valor):receberRetornosEmpresario(atual),auto:false};
      });
    }
    if(tipo==='retorno'){const ev=sortearEvento(c,{somente:'voltarCasa'});if(!ev)throw new Error('O retorno exige condições esportivas e uma relação preservada com o clube.');setEstado(st=>({...st,evento:ev,resultado:null,auto:false}));return;}
    const fn={posicao:mudarPosicao,veterano:reinventarVeterano,assinatura:ativarAssinatura,preferencia:definirPreferenciaMercado,interesse:sinalizarInteresse,retornos:receberRetornosEmpresario}[tipo];
    if(!fn) return;
    const novo=fn(c,valor);setEstado(st=>({...st,c:novo,...(tipo==='posicao'&&st.evento?{evento:sortearEvento(novo,{somente:st.evento.id}),auto:false}:{})}));
  };
  const avaliarBaseH3=atributo=>setEstado(st=>{const novo=registrarSessaoBaseH3(st.c,atributo,{optIn:true});if(novo===st.c)return st;return {...st,c:novo,evento:resultadoBaseH3(novo)?.media!=null?sortearEvento(novo,{somente:'base'}):st.evento};});
  const jogarBaseH3=escolha=>setEstado(st=>{
    const novo=jogarAmistosoBaseH3(st.c,{optIn:true,escolha});if(novo===st.c)return st;
    if(mediaAmistososBaseH3(novo)==null)return {...st,c:novo};
    const evento=sortearEvento(novo,{somente:'base'}),ofertas=e=>(e?.opcoes||[]).map(o=>o.oferta);
    return {...st,c:registrarRecusasBaseH3(novo,ofertas(st.evento),ofertas(evento)),evento};
  });
  const pedirEmprestimo=()=>{const proposta=sortearEvento(c,{somente:'emprestimo'});setGaveta(null);setEstado(s=>({...s,etapa:'evento',evento:proposta,resultado:null,efeitos:null,auto:false}));};
  const escolherEvento = (opId, direto = false) => {
    const op = evento.opcoes.find((o) => o.id === opId);
    if (op?.negociar && direto) {
      const f = fecharNegociacao(c, iniciarNegociacao(c, op.negociar));
      return aplicarEscolha(f.c, opId, { contrato: f.contrato, luvas: op.negociar.luvas ? Math.round(f.contrato.salario * 0.5) : 0 });
    }
    if (op?.negociar) { setEstado((st) => ({ ...st, etapa: "negociacao", neg: iniciarNegociacao(c, op.negociar), negOp: opId, aviso: null })); return; }
    aplicarEscolha(c, opId, null);
  };
  const aplicarEscolha = (cBase, opId, extra) => {
    const r = resolverEvento(cBase, evento, opId, extra);
    // Captura opcional só para carreira explicitamente habilitada; preview de leitura não ativa a extensão.
    if(historia2Ativa({v:1,...estado},chaveSave))r.c=detalharEscolhaH9(cBase,r.c,evento,evento.opcoes.find(o=>o.id===opId),{optIn:true});
    const extraEv = eventoImpasse(r.c) || (fila ? segundoEvento(r.c, evento.id) : null);
    const mudou = (r.c.emprestimo?.destino||r.c.clubeNome) !== (c.emprestimo?.destino||c.clubeNome) && evento.id !== "base";
    // o resultado vira um aviso curto no topo e o jogo segue (próxima notícia ou cartas de treino)
    setEstado((st) => ({ ...st, etapa: "evento", c: r.c, evento: extraEv, resultado: null, efeitos: null, proximo: null, fila: false, manchete: null, aviso: null, auto: !mudou && !extraEv && !anoDeDecisao(r.c) }));
    if (mudou) {
      const clube = clubeDe(r.c.emprestimo?.destino||r.c.clubeNome);
      const grande = clube.forca > clubeDe(c.clubeNome).forca + 3;
      setApresentacao({ c:r.c,mudanca:r.c.jornada?.ultimaMudanca,clube, grande, curto: !(grande && clube.forca >= 84), deOnde: clubeDe(c.clubeNome), contrato: r.c.contrato, valor: r.c.ultimaTransferencia?.valor ?? null });
    } else if(evento.id==='base'){
      setApresentacao({c:r.c,clube:clubeDe(r.c.clubeNome),curto:true,mudanca:{somentePrimeiroDia:true,para:r.c.clubeNome,primeiroDia:{objetivo:'Conquistar sua primeira oportunidade'}}});
    } else if (evento.id !== "base") {
      const op = evento.opcoes.find((o) => o.id === opId);
      const idx = op?.chances ? op.chances.findIndex((x) => x.txt === r.resultado) : -1;
      const ini = idx > 0 ? op.chances.slice(0, idx).reduce((a, x) => a + x.p, 0) : 0;
      setPopup({ icone: evento.icone, foto: ARTE_EVENTO[evento.id] || null, titulo: evento.titulo, contexto: evento.texto, dica: op?.chances || op?.oferta ? null : op?.dica, escolha: op?.oferta ? op.oferta.clube : op?.label, texto: r.resultado || "Decisão tomada.", efeitos: efeitosDaDecisao(c, r.c),
        ovrAntes: ovrDe(c), ovrDepois: ovrDe(r.c), chances: idx >= 0 ? op.chances : null, idx, alvo: idx >= 0 ? ini + op.chances[idx].p * 0.5 : null, k: Date.now() });
    }
  };
  // depois de ler o resultado: próxima notícia ou as cartas de treino (sozinho, ou com um toque)
  const avancar = () => setEstado((s) => (s.proximo
    ? { ...s, evento: s.proximo, resultado: null, efeitos: null, proximo: null, manchete: null }
    : { ...s, evento: null, resultado: null, efeitos: null, manchete: null, auto: !anoDeDecisao(s.c) }));
  const desafiar = (id) => {
    const animacaoInicio = Date.now();
    setEstado(st => {
      if (!desafioPendente(st.c) || st.desafioResultado) return st;
      const r = resolverDesafio(st.c, id);
      return { ...st, c: r.c, desafioResultado: r.res ? { ...r.res, animacaoInicio, efeitos: efeitosDaDecisao(st.c, r.c) } : null };
    });
  };
  const ajustarNeg = (campo, dir) => setEstado((st) => ({ ...st, neg: ajustarNegociacao(st.neg, campo, dir) }));
  const assinar = () => {
    const op = evento.opcoes.find((o) => o.id === estado.negOp);
    const f = fecharNegociacao(c, estado.neg);
    aplicarEscolha(f.c, estado.negOp, { contrato: f.contrato, luvas: op?.negociar?.luvas ? Math.round(f.contrato.salario * 0.5) : 0 });
  };
  const sairNeg = () => {
    const n = estado.neg;
    const restantes = evento.opcoes.filter((o) => o.id !== estado.negOp);
    const aviso = n.colapsou ? `O ${n.clube} encerrou a negociação. Essa porta fechou.` : `Você saiu da mesa com o ${n.clube}.`;
    const cNovo = n.colapsou ? { ...c, repNeg: Math.min(60, (c.repNeg || 0) + 6) } : c;
    setEstado((st) => ({ ...st, etapa: "evento", c: cNovo, evento: { ...evento, opcoes: restantes }, neg: null, negOp: null, aviso }));
  };
  const pedirLigaUI = (ligaId) => {
    const r = pedirLiga(c, ligaId);
    const nome = LIGAS_EMPRESARIO.find((l) => l.id === ligaId)?.nome || "qualquer liga";
    if (r.evento) setEstado((st) => ({ ...st, c: r.c, evento: r.evento, aviso: null }));
    else setEstado((st) => ({ ...st, c: r.c, evento: { ...st.evento, opcoes: st.evento.opcoes.filter((o) => !o.escolherLiga) }, aviso: `O empresário ligou para clubes da ${nome}, mas ninguém fez proposta agora.` }));
  };
  const comprar = (id) => {
    if(!['evento','negociacao','resumo','coletiva','traco'].includes(etapa))throw new Error('Compre entre temporadas.');
    const r=upJogadorDe(id)?comprarUpJogador(c,id):comprarInvestimento(c,id);
    if(!r.ok)throw new Error(r.motivo||'Compra indisponível.');
    setEstado(st=>st.c===c?{...st,c:r.c}:st);
  };
  const mudarFoco = (id) => setEstado((s) => ({ ...s, c: definirFoco(s.c, id) }));
  const encerrar = () => {
    let cc = aposentar(c);
    if(historia2Ativa({v:1,...estado},chaveSave))cc=congelarLegadoH15(cc,{optIn:true});
    cc.hall = registrarNoHall(cc);
    setEstado({ etapa: "fim", c: cc });
    const t={ano:c.ano,de:c.emprestimo?.destino||c.clubeNome,para:c.clubeNome,tipo:'aposentadoria',valor:0,encerramento:true};t.cena=cenaDespedida(cc,t);setApresentacao({c:cc,clube:clubeDe(t.de),curto:true,mudanca:t});
  };
  const nova = () => {setSolicitacaoMuseuFinal(0);setEstado({ etapa: "criacao" });};
  const comecarTecnico = () => {setSolicitacaoMuseuFinal(0);setEstado((st) => ({ ...st, etapa: "tecnico", c: st.c.tecnico?st.c:(()=>{const carreira=iniciarCarreiraTecnico(st.c);return {...carreira,tecnico:{...carreira.tecnico,motorTecnicoVersao:2}};})() }));};

  const infoChegada=c&&c.camisas?.clubes?.[c.emprestimo?.destino||c.clubeNome]&&c.flags?.baseEscolhida&&!c.tecnico&&!c.aposentado&&(etapa==='evento'&&evento?.id!=='base'||etapa==='janelaH8'&&card?.janelaH8?.decisao?.acao==='transferencia')?camisaInfo(c):null;
  const faltaPlano=!!(infoChegada&&infoChegada.chegada>0&&!c.jornada?.espacoClubes?.[c.emprestimo?.destino||c.clubeNome]?.plano&&c.lojaAnoEmCurso!==c.ano);
  const clubePendente=!!(infoChegada&&(!infoChegada.escolhido||faltaPlano));
  const chegadaSelecaoAtiva=!!(c&&!c.tecnico&&!c.aposentado&&(apresentacaoSelecao||(etapa==='copa'&&card?.copa?.convocado)||(etapa==='momento'&&card?.pendente?.tipo==='selecao')));
  // Cópia só quando a camisa da seleção ainda precisa ser preparada, e uma vez por
  // estado: antes era um structuredClone da carreira inteira (arquivo histórico
  // incluído) a cada renderização, o que pesava muito em carreiras longas.
  const precisaKitSelecao=chegadaSelecaoAtiva&&(!c.camisas?.selecao||c.camisas.selecao.nac!==c.nac);
  const elencoSelecaoChegada=card?.copa?.elenco?.jogadores||card?.selecao?.elenco?.jogadores||c?.jornada?.elencoSelecao?.jogadores||SEM_ELENCO;
  const cDaSelecao=useMemo(()=>{
    if(!precisaKitSelecao)return c;
    const copia=clonarEstado(c);prepararCamisaSelecao(copia,elencoSelecaoChegada);return copia;
  },[c,precisaKitSelecao,elencoSelecaoChegada]);
  const temChegadaSelecao=!!(chegadaSelecaoAtiva&&cDaSelecao.camisas?.selecao&&!cDaSelecao.camisas.selecao.escolhido);
  const chegadaPendente=clubePendente||temChegadaSelecao;
  const receberNumero=(numero,alvo='clube')=>{
    const novo=escolherCamisa(alvo==='selecao'?cDaSelecao:c,numero,alvo);
    setEstado(st=>{const k=st.card?structuredClone(st.card):st.card;if(alvo==='clube'&&k&&st.etapa==='janelaH8')k.numero=novo.numero;if(alvo==='selecao'&&k){k.numeroSelecao=novo.numeroSelecao;for(const e of [k.copa?.elenco,k.selecao?.elenco])if(e)sincronizarCamisasSelecao(novo,e);}return {...st,c:novo,card:k,auto:false};});
    setApresentacao(v=>v?{...v,c:novo}:v);setApresentacaoSelecao(v=>v?{...v,c:novo}:v);
  };
  const receberPlano=id=>{const novo=definirPlanoEspaco(c,id);setEstado(st=>({...st,c:novo,auto:false}));setApresentacao(v=>v?{...v,c:novo}:v);};

  // pausas automáticas: qualquer gaveta ou cena aberta segura o relógio
  const pausado = ligaAberta || !!estado.resultadoLiga || salvando || chegadaPendente || !!gaveta || estanteAberta || patrimonioAberto || !!apresentacao || !!popup || ["fechamento","bolaOuro","estadual","copasClubes","calendarioLiga"].includes(etapa) || !!apresentacaoSelecao;
  const ESPERA_AUTO = 1900;
  const espera = estado.manchete ? 4600 : 2800;
  useEffect(() => {
    if (etapa !== "evento" || !estado.auto || evento || pausado || estado.forcada || desafioPendente(c)) return undefined;
    const t = setTimeout(() => jogar(null), ESPERA_AUTO);
    return () => clearTimeout(t);
  }, [etapa, estado.auto, evento, pausado, c]);
  useEffect(() => {
    if (etapa !== "evento" || !resultado || pausado) return undefined;
    const t = setTimeout(avancar, espera);
    return () => clearTimeout(t);
  }, [etapa, resultado, pausado, espera]);
  useEffect(() => { if (!selo) return undefined; const t = setTimeout(() => setSelo(null), 2500); return () => clearTimeout(t); }, [selo]);

  const primeiroClube = etapa === 'evento' && evento?.id === 'base' && !resultado;
  const mostrarCabecalho = !primeiroClube && etapa !== "criacao" && etapa !== "fim" && etapa !== "tecnico";
  const painel = !primeiroClube && c && ["evento", "negociacao", "resumo", "coletiva", "traco"].includes(etapa);
  const ultimo = estado.ultimo;
  // Prévia por URL, sem persistir flag ou alterar o fluxo canônico.
  const previewH2 = (typeof window!=='undefined'&&['preview','pilot','engine'].includes(new URLSearchParams(window.location.search).get('historia2')))||(chaveSave===SAVE_HISTORIA&&c?.historia2?.ativo===true&&parametroHistoria2()!=='legado');
  const envelopeH2=previewH2?{v:1,...estado}:null;
  const centralH2=centralHistoria2Disponivel(envelopeH2,chaveSave,{preview:previewH2})?projetarCentralHistoria2(envelopeH2,chaveSave,{preview:true,ovr:ovrDe(c),caminhoSelecao:caminhoSelecao(c),proximo:etapa!=='evento'&&card?.ano===c.ano?proximoCompromissoJogador(card):null}):null;
  const escolherTreinoRodadaH7=(plano)=>{
    const exibida=card&&proximoCompromissoJogador(card),atletaId=c?.museuId;
    if(exibida?.tipo!=='liga')return;
    return setEstado(st=>{
      if(!historia2Ativa({v:1,...st},chaveSave)||st.c.historia2.motorLiga!==1||st.c.museuId!==atletaId||st.etapa!=='calendario'||st.resultadoLiga||st.card?.ano!==card.ano||st.card?.clube!==card.clube)return st;
      const p=proximoCompromissoJogador(st.card);
      if(p?.tipo!=='liga'||p.rodada!==exibida.rodada||p.data!==exibida.data)return st;
      const k=escolherTreinoH7(st.card,p,plano);
      return k===st.card?st:{...st,card:k};
    });
  };
  const torneio = c && c.idade >= 18 ? (anoDeCopa(c.ano) ? "Copa do Mundo" : anoDeContinentalSelecao(c.ano) ? nomeCopaContinental(c.nac) : null) : null;
  const centralSignature=chaveSave===SAVE_HISTORIA&&etapa==="evento"&&!primeiroClube;
  const agendaSignature=chaveSave===SAVE_HISTORIA&&!!card?.ligaPropria&&!primeiroClube&&['estadual','copasClubes','calendarioLiga','calendario'].includes(etapa);
  const preparacaoSignature=centralSignature&&!estado.forcada&&!evento&&!estado.desafioResultado&&!desafioPendente(c)&&!estado.auto;
  const irDecisaoInbox=()=>{setGaveta(null);requestAnimationFrame(()=>{const alvo=document.getElementById("csg-proximo-passo");alvo?.focus({preventScroll:true});alvo?.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});});};
  const negocioSignature=chaveSave===SAVE_HISTORIA&&c&&!c.tecnico&&['negociacao','janelaH8','copa','calendarioLiga'].includes(etapa);
  const painelCentralH2=centralH2&&<CentralHistoria2 modelo={centralH2} integrada={centralSignature} diagnostico={['preview','pilot','engine'].includes(parametroHistoria2())} onDecisao={centralSignature?irDecisaoInbox:undefined} onTreino={salvando||estado.resultadoLiga?undefined:escolherTreinoRodadaH7} onRotina={salvando||etapa!=='evento'?undefined:(id=>setEstado(st=>{if(st.etapa!=='evento')return st;const c2=escolherRotinaH13(st.c,id);return c2===st.c?st:{...st,c:c2};}))} onPatrocinio={salvando||etapa!=='evento'?undefined:(id=>setEstado(st=>{if(st.etapa!=='evento'||st.c?.historia2?.motorLiga!==1)return st;const c2=assinarPatrocinioH13(st.c,id);return c2===st.c?st:{...st,c:c2};}))} onFocoTreino={salvando?undefined:(atributo=>setEstado(st=>{if(st.c?.historia2?.motorEvolucao!==1||!st.card)return st;const k=escolherFocoTreinoH7(st.card,st.c.posicao,atributo);return k===st.card?st:{...st,card:k,auto:false};}))} onFicha={etapa==='evento'?()=>setGaveta("ficha"):undefined} onOvr={etapa==='evento'?()=>setGaveta("ovr"):undefined} onLegado={etapa==='evento'?()=>setEstanteAberta(true):undefined}/>;
  const fichaSignature=chaveSave===SAVE_HISTORIA&&c&&!c.tecnico;
  const fichaAcoes=gaveta==="ficha"&&c&&<>
          {etapa==='evento'&&!evento&&!estado.auto&&!resultado&&!c.emprestimo&&c.flags.baseEscolhida&&(c.contrato?.restantes??0)>0&&c.lojaAnoEmCurso!==c.ano&&<button className="rp-opcao px-4 py-3 text-left" onClick={pedirEmprestimo}>Pedir propostas por empréstimo</button>}
          {c.emprestimo&&<p className="text-sm text-[#C9D9E8]">Empréstimo no <LinkEntidade tipo="clube" nome={c.emprestimo.destino}/> · {c.emprestimo.restantes??1} temporada(s) restante(s). Retorno ao <LinkEntidade tipo="clube" nome={c.clubeNome}/>.</p>}
          <button onClick={() => { setGaveta(null); setPatrimonioAberto(true); }} className="rp-painel px-4 py-3 flex items-center gap-3 text-left hover:border-[#D8B44A]/50">
            <span className="text-2xl">💼</span>
            <span className="flex-1"><span className="block text-[13px] font-bold uppercase tracking-[0.15em] text-[#9EB5C9]">Loja e patrimônio</span><span className="font-stat text-lg text-[#EBC557]">{formatarValor(c.patrimonio || 0)}</span></span>
            <span className="text-[15px] font-bold text-[#EBC557]">Ver loja →</span>
          </button>
  </>;
  const cabecalhoHistoria=fichaSignature&&mostrarCabecalho;
  const fichaMenu=gaveta==="ficha"&&c&&(
          <button onClick={sairParaMenu} className="rp-btn rp-sec text-[15px]">Voltar ao menu (o jogo fica salvo)</button>
  );
  return (
    <ProvedorLinks c={c}><JanelasSignature.Provider value={!!fichaSignature}><div data-patamar={c&&!c.tecnico?patamarCarreira(c).id:undefined} className={`${etapa === "tecnico" ? "rp ct-root" : etapa==="fim" && fichaSignature ? "rp rp-jogador lf-signature" : etapa==="momento" && fichaSignature ? "rp rp-jogador arena-signature" : "rp rp-jogador"}${fichaSignature?" hist":""}`}>
      <style>{ESTILO_BASE}</style>{salvando&&<div className="mv-salvando" aria-live="polite"><span>Salvando progresso…</span></div>}{erroSave&&<div role="alert" className="mv-erro-save">{erroSave}</div>}
      {painel||agendaSignature||negocioSignature||cabecalhoHistoria ? <CartaoCarreira atlas={centralSignature||agendaSignature||negocioSignature||cabecalhoHistoria} c={c} etapa={etapa} onSair={sairParaMenu} onEstante={() => setEstanteAberta(true)} onFicha={() => setGaveta("ficha")} onOvr={() => setGaveta("ovr")} contadorPulsa={contadorPulsa} recorde={recorde} />
        : <Cabecalho etapa={etapa} treinador={treinadorDireto || etapa === "tecnico"} c={mostrarCabecalho ? c : null} onSair={sairParaMenu} onEstante={() => setEstanteAberta(true)} />}
      <RevelacaoTela as="main" identidade={etapa} className="pb-10">
        {!centralSignature&&painelCentralH2}
        {etapa === "criacao" && (treinadorDireto
          ? <CriacaoTecnico onCriar={criarTecnico} salvando={salvando} />
          : <TelaCriacao onCriar={criar} ritmoInicial={ritmoInicial} previewHistoria2={chaveSave===SAVE_HISTORIA&&['preview','pilot','engine'].includes(modoHistoria2NaCriacao(chaveSave))} />)}
        {primeiroClube&&chaveSave===SAVE_HISTORIA&&c.formacaoH3&&<BaseH3 c={c} evento={evento} ocupado={salvando} onAvaliar={avaliarBaseH3} onJogar={jogarBaseH3}/>}
        {primeiroClube&&<div className="pc-tela"><PrimeiroClube evento={evento} jogador={c} onEscolher={escolherEvento}/></div>}
        {etapa === "evento" && !primeiroClube && (
          <section className={centralSignature?"rp-jornada csg-central":"rp-jornada"} aria-label="Sua carreira e decisões">
            {centralSignature&&<CentralSignature eventoId={evento?.id} eventoAberto={!!(evento&&!resultado)} desafioResultado={estado.desafioResultado} desafioRevelado={!!estado.desafioResultado&&desafioReveladoCentral===estado.desafioResultado} simulando={!!estado.auto} treino={preparacaoSignature} encerrando={estado.forcada} c={c} clube={c.emprestimo?.destino||c.clubeNome||"Sem clube"} posicao={posicaoDe(c.posicao).label} numero={numeroDe(c)} pendente={!!(evento&&!resultado)||!!(desafioPendente(c)&&!estado.desafioResultado&&!evento)} acao={estado.forcada?"Encerrar o ciclo":resultado||estado.desafioResultado?"Ver resultado":evento?evento.titulo:desafioPendente(c)?"Desafio da temporada":estado.auto?"Temporada em andamento":"Escolher treino"} onFicha={()=>setGaveta("ficha")} onEstante={()=>setEstanteAberta(true)} onInbox={()=>setGaveta("inbox")} onClube={()=>setGaveta("clube")} onLoja={()=>setPatrimonioAberto(true)} pendencias={(evento&&!resultado)||(!evento&&!estado.forcada&&!estado.desafioResultado&&desafioPendente(c))?1:0}/>}
            <div className="dx-coluna-trajetoria" id={centralSignature?"csg-trajetoria":undefined} tabIndex={centralSignature?-1:undefined}>{!centralSignature&&<PainelCarreiraDiamond c={c} clube={c.clubeNome?clubeDe(c.emprestimo?.destino||c.clubeNome):null} nacionalidade={nacDe(c.nac).label} numero={numeroDe(c)} ovr={ovrDe(c)} posicao={posicaoDe(c.posicao).label}/>}<TabelaCarreira c={c} signature={centralSignature} />{centralSignature&&!estado.desafioResultado&&<PainelProgressaoCarreira c={c} onNumero={receberNumero}/>}</div>
            <div className="rp-proxima max-w-xl mx-auto px-3 pt-2.5 flex flex-col gap-2.5">
              {!preparacaoSignature&&<header className="rp-proximo-passo" id={centralSignature?"csg-proximo-passo":undefined} tabIndex={centralSignature?-1:undefined}><span className="rp-etiqueta">Temporada {c.ano}</span><h1>{estado.forcada ? "Hora de encerrar o ciclo" : estado.desafioResultado ? "Resultado do desafio" : resultado ? "Decisão tomada" : evento ? "Sua próxima decisão" : desafioPendente(c) ? "Desafio da temporada" : estado.auto ? "Temporada em andamento" : "Prepare sua temporada"}</h1><p>{estado.forcada ? "Confira o aviso e veja o legado da sua carreira." : estado.desafioResultado ? "Veja o que mudou e siga para preparar a temporada." : resultado ? "Confira o resultado da sua escolha antes de seguir." : evento ? "Compare as opções abaixo e escolha o próximo passo." : desafioPendente(c) ? "Uma escolha, um resultado. Tudo acontece aqui." : estado.auto ? "Acompanhe a simulação ou avance quando quiser." : "Escolha um treino abaixo para começar. O histórico fica disponível para consulta."}</p></header>}
              {!centralSignature&&<>
              <button className="lj-atalho" onClick={()=>setPatrimonioAberto(true)}><span>Loja do jogador<small>{upsAtivosJogador(c).length} UPs ativos · melhorias permanentes e temporárias</small></span><strong>{formatarValor(c.patrimonio||0)} →</strong></button>
              {ultimo && !evento && <><ResumoCompacto signature={centralSignature} card={ultimo} onDetalhes={() => setGaveta("resumo")} /><EcosDaTemporada card={ultimo}/></>}
              {!estado.desafioResultado&&<PainelProgressaoCarreira c={c} onNumero={receberNumero}/>}
              {!estado.desafioResultado&&<PainelJornada c={c} onAcao={acaoJornada} caminho={caminhoSelecao(c)} interesses={interesseMercado(c)} onAbrirLoja={()=>setPatrimonioAberto(true)}/>}
              </>}
              {estado.aviso && <div className="rp-painel px-4 py-2.5 text-[15px] text-[#F0A99E]" style={{ borderColor: "rgba(227,107,91,.35)" }}>{estado.aviso}</div>}
              {estado.forcada ? (
                <div className="rp-painel p-4 flex flex-col gap-3 rp-entra">
                  <p className="text-[16px] text-[#F0A99E]">{estado.forcada}</p>
                  <button onClick={encerrar} className="rp-btn rp-ouro display text-sm">Ver o legado</button>
                </div>
              ) : evento ? (
                <>
                  <CartaoEvento jogador={c} signature={centralSignature} key={`${evento.id}:${evento.texto}`} evento={evento} resultado={resultado} efeitos={estado.efeitos} onEscolher={escolherEvento} onPedirLiga={pedirLigaUI} onAvancar={avancar} espera={pausado ? 0 : espera} />
                  {resultado && estado.manchete && c.ultimaTransferencia && <RecorteJornal manchete={estado.manchete} transf={c.ultimaTransferencia} />}
                </>
              ) : estado.desafioResultado || desafioPendente(c) ? (
                <DesafioOvr key={c.ano} c={c} resultado={estado.desafioResultado} onRevelado={centralSignature?setDesafioReveladoCentral:undefined} onEscolher={desafiar} onContinuar={() => setEstado(st => ({ ...st, desafioResultado: null }))} />
              ) : estado.auto ? (
                <AutoAvanco c={c} ms={ESPERA_AUTO} onAgora={() => jogar(null)} onPausar={() => setEstado((s) => ({ ...s, auto: false }))} />
              ) : (
                <SeletorPretemporada key={c.ano} c={c} signature={centralSignature} onJogar={jogar} onTrocar={()=>setEstado(s=>({...s,c:trocarTreinos(s.c)}))}
                  dica={c.temporadas.length === 0 ? (centralSignature?null:"Cada carta é um treino diferente. Escolha uma e a temporada começa.") : torneio ? `🌎 Ano de ${torneio}: jogue bem para ser convocado.` : null} />
              )}
              {centralSignature&&<>
              {ultimo && !evento && <><ResumoCompacto signature={centralSignature} card={ultimo} onDetalhes={() => setGaveta("resumo")} /><EcosDaTemporada card={ultimo}/></>}
              {!estado.desafioResultado&&<PainelJornada c={c} onAcao={acaoJornada} caminho={caminhoSelecao(c)} interesses={interesseMercado(c)} onAbrirLoja={()=>setPatrimonioAberto(true)}/>}
              </>}
              {!evento && !estado.forcada && podeAposentar(c) && (
                <button onClick={encerrar} className="text-[14px] font-bold text-[#9EB5C9] min-h-[40px]">Pendurar as chuteiras aos {c.idade - 1}</button>
              )}
            </div>
          </section>
        )}
        {centralSignature&&painelCentralH2}
        {etapa === "negociacao" && estado.neg && <TelaNegociacao signature={chaveSave===SAVE_HISTORIA} c={c} n={estado.neg} onAjustar={ajustarNeg} onAssinar={assinar} onSair={sairNeg} onTrocaLuvas={(p) => setEstado((st) => ({ ...st, neg: trocarSalarioPorLuvas(st.neg, p) }))} />}
        {(['estadual','copasClubes','calendarioLiga','calendario'].includes(etapa))&&(card?.ligaPropria?<section className={chaveSave===SAVE_HISTORIA?"sig-agenda":"max-w-xl mx-auto rp-painel p-4"}>{c.transferenciaAcordadaH8?.ano===card.ano&&<p className="mb-3 rounded-lg border border-[#D8B44A]/40 p-2 text-sm" role="note">Acordo assinado com o <strong>{c.transferenciaAcordadaH8.clube}</strong>: você muda ao fim desta temporada.</p>}{chaveSave===SAVE_HISTORIA?<CalendarioHistoria key={`${card.clube}|${card.ano}`} c={c} card={card} dados={dadosAgenda} ocupado={salvando} onAcao={acaoCalendarioJogador} onAbrirJogo={tipo=>['liga','playoff'].includes(tipo)?setLigaMinimizada(null):abrirCopaAgenda()}/>:<CalendarioTemporada modoJogador dados={dadosAgenda} ocupado={salvando} onAcao={acaoCalendarioJogador} onAbrirLiga={()=>setLigaMinimizada(null)} onAbrirCopa={abrirCopaAgenda}/>}</section>:<section className="max-w-xl mx-auto rp-painel p-5"><h2 className="text-xl font-bold">{card.estadualEmJogo?.nome||'Calendário da temporada'}</h2><p className="my-3 text-sm">Acompanhe os jogos na ordem do calendário. Seu progresso está salvo.</p><LigasEmDisputa estado={card.calendarioLigasExternas}/><button className="rp-btn rp-ouro" onClick={()=>setEstadualAberto(true)}>{etapa==='estadual'?'Retomar estadual →':'Retomar temporada →'}</button></section>)}
        {etapa === "copa" && card?.copaCompartilhada && !card.copa.fim && estadualAberto && <CopaEscolha modoJogador signature={chaveSave===SAVE_HISTORIA} tematica={chaveSave===SAVE_HISTORIA} campanha={card.copaCompartilhada} chave={chaveCopaCompartilhada(card)} onEscolher={responderCopaSelecao} ocupado={false} onMinimizar={()=>setEstadualAberto(false)}/>}
        {etapa === "copa" && card?.copaCompartilhada && !card.copa.fim && !estadualAberto && <section className="max-w-xl mx-auto rp-painel p-5"><h2 className="text-xl font-bold">Copa de seleções</h2><p className="my-3 text-sm">O sorteio, o chaveamento e suas estratégias estão salvos.</p><button className="rp-btn rp-ouro" onClick={()=>setEstadualAberto(true)}>Retomar Copa do Mundo →</button></section>}
        {etapa === "copa" && (!card?.copaCompartilhada||card.copa.fim) && card?.copa && <TelaCopa signature={fichaSignature} key={`${card.copa.etapa}:${card.copa.fase}:${card.copa.jogos.length}`} c={c} card={card} jogadaSalva={estado.copaJogada} onRegistrar={jogada=>setEstado(st=>({...st,copaJogada:jogada,auto:false}))} onAvancar={avancarCopa} />}
        {etapa === "janelaH8" && card?.janelaH8?.decisao && <ConfirmacaoJanelaH8 signature={!!fichaSignature} c={c} card={card} ocupado={salvando} onSeguir={()=>seguirAgendaJogador(c,card)}/>}
        {etapa === "janelaH8" && card?.janelaH8 && !card.janelaH8.decisao && <JanelaTransferenciasH8 signature={!!fichaSignature} c={c} card={card} ocupado={salvando} onNegociar={(clube,objetivo)=>{try{setEstado(st=>({...st,card:negociarJanelaH8(c,card,clube,objetivo),auto:false}));}catch(erro){ERRO_SAVE(erro.message||'Não foi possível negociar esta proposta.');}}} onDecidir={decisao=>{try{const r=decidirJanelaH8(c,card,decisao);if(decisao.acao==='recusar')seguirAgendaJogador(r.c,r.card);else setEstado(st=>({...st,etapa:'janelaH8',c:r.c,card:r.card,auto:false}));}catch(erro){ERRO_SAVE(erro.message||'Não foi possível registrar a decisão da janela.');}}}/>}
        {etapa === "retomarTemporada" && <section className="max-w-xl mx-auto rp-painel p-5"><button className="rp-btn rp-ouro" disabled={salvando} onClick={()=>seguirAgendaJogador(c,card)}>Continuar temporada →</button></section>}
        {etapa === "momento" && card?.pendente && <TelaMomento key={`${card.ano}:${(card.momentos || []).length}`} c={c} momento={card.pendente} onReacao={tipo=>setEstado(st=>({...st,c:reagirReencontro(st.c,{...st.card.pendente,adversario:contextoMomento(st.c,st.card.pendente).adversario},tipo)}))} onRegistrar={r=>setEstado(st=>({...st,auto:false,card:{...st.card,pendente:{...st.card.pendente,mini:r.mini,decisaoJogo:r,lance:{...(st.card.pendente.lance||{}),disputa:false,minuto:st.card.pendente.lance?.minuto||89,gp:st.card.pendente.lance?.gp||0,gc:st.card.pendente.lance?.gc||0}}}}))} onFim={fimMomento} />}

        {etapa === "festa" && <TelaFesta signature={fichaSignature} c={c} card={card} onFim={() => { if (estado.retorno) setEstado({ ...estado.retorno, voar: false }); else setEstado({etapa:"fechamento",c,card,ultimo:card,auto:false}); }} />}
        {etapa === "resumo" && <TelaResumo signature={fichaSignature} c={c} card={card} voar={!!estado.voar} onPousou={() => setContadorPulsa((x) => x + 1)} onContinuar={continuar} onAposentar={encerrar} onRever={() => setEstado({etapa:"fechamento",c,card,retorno:estado,auto:false})} />}
        {etapa === "coletiva" && estado.coletiva && <TelaColetiva signature={!!fichaSignature} c={c} coletiva={estado.coletiva} resposta={estado.resposta} onResponder={responder} onSeguir={() => abrirJanela(c, estado.ultimo, false)} />}
        {etapa === "traco" && <TelaTraco signature={!!fichaSignature} c={c} opcoes={(opcoesTraco || []).map(tracoDe).filter(Boolean)} onEscolher={escolherT} />}
        {etapa === "fim" && !apresentacao && <MuseuFimCarreira signature={!!fichaSignature} c={c} chaveSave={chaveSave} fase={c.tecnico&&carreiraTecnicoEncerrada(c.tecnico,c.idade)?"treinador":"jogador"} automatico={!c.tecnico||carreiraTecnicoEncerrada(c.tecnico,c.idade)} solicitacao={solicitacaoMuseuFinal}/>}
        {treinadorDireto && (etapa === "fim" || legadoTecnicoAberto) && <section className="expresso-painel treinador-criacao">
          <span className="expresso-kicker">Legado no banco</span>
          <h1>{c.nome}</h1>
          <p>{c.tecnico.temporadas.length} temporadas · {c.tecnico.vitorias} vitórias · {c.tecnico.titulos} títulos</p>
          <button className="expresso-primario" onClick={etapa === 'fim' ? sairParaMenu : () => setLegadoTecnicoAberto(false)}>{etapa === 'fim' ? 'Voltar ao início' : 'Voltar à carreira'}</button>
        </section>}
        {previewH2&&chaveSave===SAVE_HISTORIA&&etapa==='fim'&&!apresentacao&&c?.aposentado&&<LegadoH15 l={consultarLegadoH15(c)} r={c.historia2?.motorEstatisticas===1?reconhecimentoH15(c):null}/>}
        {etapa === "fim" && !treinadorDireto && <FimDeCarreira signature={!!fichaSignature} c={c} onAbrirMuseu={()=>setSolicitacaoMuseuFinal(n=>n+1)} onNova={nova} onSair={sairParaMenu} onComecarTecnico={comecarTecnico} onPosCarreira={(id) => setEstado((st) => ({ ...st, c: escolherPosCarreira(st.c, id) }))} />}
        {etapa === "tecnico" && !legadoTecnicoAberto && <CarreiraTecnico c={c} chaveSave={chaveSave} onFormacao={f=>setEstado(st=>({...st,c:definirFormacaoTecnico(st.c,f)}))} onPreliminarF12={acao=>setEstado(st=>{const novo=agirPreliminarF12(st.c,acao);return novo===st.c?st:{...st,c:novo};})} onConvivenciaHistoria={acao=>setEstado(st=>{const novo=agirConvivenciaHistoria(st.c,acao);return novo===st.c?st:{...st,c:novo};})} onScoutingHistoria={acao=>setEstado(st=>{const novo=agirScoutingHistoria(st.c,acao);return novo===st.c?st:{...st,c:novo};})} onCandidatarTecnico={nome=>setEstado(st=>({...st,c:candidatarTecnico(st.c,nome)}))} onAbrirElenco={()=>setEstado(st=>({...st,c:prepararElencoTecnico(st.c)}))} onNegociarElenco={negociarElenco} onCopaEscolha={(chave,op)=>setEstado(st=>({...st,c:resolverCopaEscolhaTecnico(st.c,chave,op)}))}
          onComprarMelhoria={id=>{const novo=comprarMelhoriaTecnico(c,id);setEstado(st=>st.c===c?{...st,c:novo}:st);}}
          onEscolhaRapida={(chave,op) => setEstado(st => ({...st,c:escolherPretemporadaRapidaTecnico(st.c,chave,op,undefined,{interativo:true,copasInterativas:true,calendario:true})}))}
          onParada={(chave, op) => setEstado(st => ({ ...st, c: responderParadaTecnico(st.c, chave, op) }))}
          onFinal={(nome, op) => setEstado(st => ({ ...st, c: resolverFinalTecnico(st.c, nome, op) }))}
          onConviteSelecao={aceitar => setEstado(st => ({ ...st, c: responderConviteSelecaoTecnico(st.c, aceitar, { interativo: true, copasInterativas: true }) }))}
          onIntervir={(chave, escolha) => setEstado(st => ({ ...st, c: responderIntervencaoTecnico(st.c, chave, escolha) }))}
          onDecisao={(id) => setEstado((st) => ({ ...st, c: id ? tomarDecisaoTecnico(st.c, id) : st.c }))}
          onSimularTemporada={(id) => setEstado((st) => ({ ...st, c: iniciarCalendarioTecnico(st.c, id ?? null) }))}
          onSimularAno={(escolha) => setEstado(st => ({...st,c:simularAnoCompletoTecnico(st.c,escolha)}))}
          onCalendario={(acao) => setEstado((st) => ({ ...st, c: avancarCalendarioTecnico(st.c, acao) }))}
          onReuniao={(id) => setEstado((st) => ({ ...st, c: reuniaoEmergenciaTecnico(st.c, id) }))}
          onJogar={() => setEstado((st) => ({ ...st, c: simularEtapaTecnico(st.c) }))}
          onEscolherClubeInicial={(nome) => setEstado((st) => ({ ...st, c: iniciarNoClubeIdolo(st.c, nome) }))}
          onEsperar={(escolha) => setEstado((st) => ({ ...st, c: passarAnoDesempregado(st.c, undefined, escolha) }))}
          onAceitarProposta={(nome, estrategia, opcoes) => setEstado((st) => { const negociado = negociarContratoTecnico(st.c, nome, estrategia, undefined, opcoes); if (!negociado.tecnico.ultimaNegociacao?.aceita) return { ...st, c: negociado }; return { ...st, c: proximaTemporadaTecnico(negociado) }; })}
          onAvancar={() => setEstado((st) => ({ ...st, c: proximaTemporadaTecnico(st.c) }))}
          onAvancarESimular={() => setEstado((st) => ({ ...st, c: jogarTemporadaExpressaTecnico(proximaTemporadaTecnico(st.c), null, undefined, { interativo: true, copasInterativas: true, calendario: true }) }))}
          onPedirDemissao={()=>setEstado(st=>({...st,c:pedirDemissaoTecnico(st.c)}))}
          onAposentar={()=>setEstado(st=>({...st,c:aposentarTecnico(st.c)}))}
          rotuloLegado={treinadorDireto ? 'Ver legado como treinador' : undefined}
          onLegado={() => {
            if (treinadorDireto && !carreiraTecnicoEncerrada(c.tecnico, c.idade)) {
              setLegadoTecnicoAberto(true);
              window.scrollTo(0, 0);
            } else setEstado(st => ({...st, etapa: 'fim'}));
          }}
          onSair={sairParaMenu} />}
      </RevelacaoTela>
      {selo && <div key={selo.k} className="rp-selo display text-[22px] px-5 py-2 rounded-2xl" style={{ background: "#071321", color: selo.cor, border: `2px solid ${selo.cor}`, boxShadow: `0 0 30px ${selo.cor}66` }}>{selo.txt}</div>}
      {gaveta === "clube" && centralSignature && <MeuClubeSignature c={c} onFechar={()=>setGaveta(null)}/>}
      {gaveta === "inbox" && centralSignature && <CaixaEntradaSignature {...projetarComunicados(estado)} conversas={projetarConversas(ultimo)} ano={c.ano} onFechar={()=>setGaveta(null)} onFicha={()=>setGaveta("ficha")} onDecisao={irDecisaoInbox}/>}
      {gaveta === "ficha" && c && (
        <Gaveta titulo={c.nome} signature={!!fichaSignature} onFechar={() => setGaveta(null)}>
          {fichaSignature?<MeuJogadorSignature c={c} onOvr={()=>setGaveta("ovr")}
            evolucao={<><GraficoCarreira c={c} titulo="Evolução por temporada"/><SeletorFoco c={c} onFoco={mudarFoco}/></>}
            carreira={<><Idolatria c={c}/>{fichaAcoes}<BotaoHistoria c={c} nome={clubeDe(c.emprestimo?.destino||c.clubeNome).nome} className="hf-link">Galeria do clube e marcos da carreira →</BotaoHistoria><BotaoMuseuPessoal signature c={c}/></>}
            configuracoes={<><Personalizacao/><BotaoSom/>{fichaMenu}</>}/>
          :<><Ficha c={c}/><Idolatria c={c}/><Personalizacao/><SeletorFoco c={c} onFoco={mudarFoco}/>{fichaAcoes}<BotaoSom/>{fichaMenu}</>}
        </Gaveta>
      )}
      {gaveta === "ovr" && c && (
        <Gaveta ovr={fichaSignature} titulo="Seu OVR" onFechar={() => setGaveta(null)}>
          <PainelOvr c={c} motivos={ultimo?.ovrMotivos || []} />
        </Gaveta>
      )}
      {gaveta === "resumo" && ultimo && (
        <Gaveta resumo={fichaSignature} titulo={`Temporada ${ultimo.ano}`} onFechar={() => setGaveta(null)}>
          <TelaResumo signature={fichaSignature} c={c} card={ultimo} gaveta onRever={() => { setGaveta(null); setEstado((st) => ({ etapa: "fechamento", c: st.c, card: ultimo, retorno: st,auto:false })); }} />
        </Gaveta>
      )}
      {card?.ligaPropria&&(estado.resultadoLiga||(ligaAberta&&['liga','playoff'].includes(proximoCompromissoJogador(card)?.tipo)))&&<PartidaLiga signature={chaveSave===SAVE_HISTORIA} tematica={chaveSave===SAVE_HISTORIA} key={estado.resultadoLiga?`resultado-${estado.resultadoLiga.ano}-${estado.resultadoLiga.rodada}`:'pre-jogo'} dados={dadosCalendarioJogador(card)} resultado={estado.resultadoLiga} ocupado={salvando} onEscolher={estrategia=>acaoCalendarioJogador({modo:'jogar',estrategia})} onFechar={()=>{if(estado.resultadoLiga){setLigaMinimizada(null);seguirAgendaJogador(c,card);}else setLigaMinimizada(chaveLiga);}}/>}
      {etapa==='calendarioLiga'&&card?.calendarioCopas?.pausa&&estadualAberto&&<MarcoLiga signature={chaveSave===SAVE_HISTORIA} agenda={card.calendarioCopas} temporada={card} ligasExternas={<LigasEmDisputa estado={card.calendarioLigasExternas}/>} onContinuar={()=>responderCopaJogador(chaveCopaJogador(card),'continuar')} onMinimizar={()=>setEstadualAberto(false)}/>}
      {etapa==='copasClubes'&&card?.calendarioCopas&&estadualAberto&&<CopaEscolha modoJogador signature={chaveSave===SAVE_HISTORIA} tematica={chaveSave===SAVE_HISTORIA} data={card.calendarioCopas?.dataAtual} calendario={contextoAgenda(card.calendarioCopas)} campanha={card.calendarioCopas.campeonatos[card.calendarioCopas.indice]} chave={chaveCopaJogador(card)} onEscolher={responderCopaJogador} ocupado={false} onMinimizar={()=>setEstadualAberto(false)}/>}
      {etapa==='estadual'&&card?.estadualEmJogo&&estadualAberto&&<CopaEscolha modoJogador signature={chaveSave===SAVE_HISTORIA} tematica={chaveSave===SAVE_HISTORIA} data={card.calendarioCopas?.dataAtual} calendario={contextoAgenda(card.calendarioCopas)} campanha={card.estadualEmJogo} chave={card.calendarioCopas?chaveCopaJogador(card):chaveEstadualJogador(card)} onEscolher={responderEstadual} ocupado={false} onMinimizar={()=>setEstadualAberto(false)}/>}
      {chegadaPendente&&!popup&&<ChegadaCarreira key={clubePendente?'clube':'selecao'} c={clubePendente?c:cDaSelecao} alvo={clubePendente?'clube':'selecao'} precisaNumero={clubePendente?!infoChegada.escolhido:true} onNumero={receberNumero} onPlano={receberPlano}/>}
      {estanteAberta && c && <Estante signature={!!fichaSignature} c={c} onFechar={() => setEstanteAberta(false)} />}
      {patrimonioAberto && c && <Patrimonio signature={chaveSave===SAVE_HISTORIA} c={c} etapa={etapa} onComprar={comprar} onFechar={() => setPatrimonioAberto(false)} />}
      {apresentacao && !chegadaPendente && <CenasClube c={apresentacao.c||c} mudanca={apresentacao.mudanca} onFim={()=>setApresentacao(null)}>{fechar=>apresentacao.curto?<ApresentacaoNovoClube aparencia={c.aparencia} clube={apresentacao.clube} nome={c.nome} numero={numeroDe(c)} posicao={posicaoDe(c.posicao).label} idade={c.idade} grandeChegada={apresentacao.grande} curto={apresentacao.curto} deOnde={apresentacao.deOnde} contrato={apresentacao.contrato} valor={apresentacao.valor} onConcluir={fechar}/>:<ApresentacaoGrande aparencia={c.aparencia} fama={c.fama} clube={apresentacao.clube} nome={c.nome} numero={numeroDe(c)} posicao={posicaoDe(c.posicao).label} idade={c.idade} deOnde={apresentacao.deOnde} contrato={apresentacao.contrato} valor={apresentacao.valor} onConcluir={fechar}/>}</CenasClube>}
      {["fechamento","bolaOuro"].includes(etapa)&&card&&c&&!apresentacao&&<PopupTemporada signature={!!fichaSignature} key={card.ano} c={c} card={card} celebracaoIndice={estado.celebracaoIndice||0} onCelebracao={indice=>setEstado(st=>({...st,etapa:"fechamento",celebracaoIndice:indice,auto:false}))} onFechar={()=>{if(estado.retorno){return setEstado(estado.retorno);}if(card.titulos.length){setContadorPulsa(x=>x+1);vibrar(20);}return posTemporada(c,card);}}/>}
      {apresentacaoSelecao&&!apresentacao&&!chegadaPendente&&!["fechamento","bolaOuro","estadual","copasClubes","calendarioLiga"].includes(etapa)&&!popup&&<PrimeiraSelecao c={apresentacaoSelecao.c} estreia={apresentacaoSelecao.estreia} onFim={()=>setApresentacaoSelecao(null)}/>}
      {popup && !["fechamento","bolaOuro","estadual","copasClubes","calendarioLiga"].includes(etapa) && <PopupResultado key={popup.k} info={popup} onFechar={() => setPopup(null)} />}
      <PortalHistorico c={c} />
    </div></JanelasSignature.Provider></ProvedorLinks>
  );
}
