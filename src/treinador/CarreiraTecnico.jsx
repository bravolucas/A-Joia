import {entrevistaContextualF11} from './entrevistaContextualF11.js';
import CenarioDiamond from '../comum/diamond/CenarioDiamond.jsx';
import {clubeApresentacaoDiamond} from '../comum/diamond/apresentacaoTreinadorDiamond.js';
import {mostrarChegadaEstadioDiamond} from '../comum/diamond/cenariosExperienciaDiamond.js';
import ResumoPartida from '../comum/ResumoPartida.jsx';
import { preparoVigenteHistoria } from './preparacaoHistoria.js';
import {useVoltarArea} from '../historia/voltarArea.js';
import {MenuCentroTreinador,CabecalhoCentro,BlocosCentral,ConteudoCentro} from './CentroTreinador.jsx';
import CentralTecnicosIA from './CentralTecnicosIA.jsx';
import {anoPainelTecnico} from './painelTecnico.js';
import {exigenciaClubeTecnico} from './exigenciasTecnico.js';
import {MuseuFimCarreira} from '../museu/MuseuPessoal.jsx';
import BotaoHistoria from '../historia/HistoriaFutebol.jsx';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import {dadosVaga} from '../competicoes/vagasInternacionais.js';
import {contextoAgenda} from '../competicoes/calendarioCopas.js';
import CopaEscolha,{MarcoLiga} from './CopaEscolha.jsx';
import {janelaIntermediariaAtivaHistoria} from './janelaRecrutamentoHistoria.js';
import CalendarioTemporada,{dadosCalendarioTecnico} from './CalendarioTemporada.jsx';
import PartidaLiga from './PartidaLiga.jsx';
import {PainelMedicoHistoria} from './PainelMedicoHistoria.jsx';
import {rotaDecisaoHistoria} from './centralDecisoesHistoria.js';
import {chaveCopaTecnico,prepararPartidaCopaHistoria} from './copasCarreiraTecnico.js';
import { equipeTituloTecnico, CONTINENTAIS_TECNICO, SELECOES_TECNICO } from './selecoesTecnico.js';
import PersonagemCinematico,{imagemPoseAtleta} from '../comum/PersonagemCinematico.jsx';
import {FasesTemporada} from '../jogador/JornadaUI.jsx';
import LojaTreinador from "./LojaTreinador.jsx";
import {carteiraTecnico,bonusForcaLoja} from "./lojaTecnico.js";
import { bloquearRolagem } from "../comum/bloqueioRolagem.js";
import {cartaPretemporadaRapida,formatarVerbaRapida} from './pretemporadaRapida.js';
import {agruparConquistasTecnico} from './conquistasTecnico.js';
import VitrineConquistas,{ResumoConquistas} from './VitrineConquistas.jsx';
import { riscosIdolatriaTecnico, vinculoAtivoTecnico } from './idolatriaTecnico.js';
import Lottie from '../comum/Lottie.jsx';
import Bola3D from '../comum/Bola3D.jsx';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './CarreiraTecnico.css';
import './CentroTreinador.css';
import './AcabamentoTreinador.css';
import './TreinadorSignature.css';
import confetti from 'canvas-confetti';
import { TacaCompeticao } from '../comum/trofeus.jsx';
import { NACIONALIDADES, LIGAS } from '../dados/data.js';
import { CENARIOS } from '../comum/arte.js';
import { Escudo, Bandeira, JanelaTreinador, JanelasHistoria } from './uiTreinador.jsx';
import './JanelasHistoria.css';
import { competicaoDoTitulo } from '../comum/tacas.js';
import {
  historicoProfissionalTecnico, objetivoTecnico,
  IDADE_MAXIMA_TECNICO, carreiraTecnicoEncerrada, titulosConquistadosTecnico, legadoCompletoTecnico,
  competicaoTemporadaTecnico, salarioTecnico, calcularOvrTecnico, forcaClubeTecnico, prepararRodadaHistoria, prepararSessaoLigaHistoria, prepararSessaoCopaTecnicoHistoria,
  INTERVENCOES_TECNICO, OPCOES_REUNIAO_TECNICO, previsaoTemporadaTecnico, metasDoTecnico,
  ENTREVISTAS_TECNICO, riscoNegociacaoTecnico, salarioNegociadoTecnico
} from './tecnico.js';
import { MESES_INDENIZACAO_REBAIXAMENTO } from './contratoTecnico.js';
import { formatarEuro } from '../simulacao/economia.js';
import { personagemDestaqueTecnico } from './momentosTecnico.js';
import { PopUpFinal, PopUpResultadoFinal, PainelParada, PopUpConvite, PopUpCopaSelecao, PopUpResumo, PopUpDemissao, AnoSabatico,
  PrevisaoTemporada, RivalTecnico, NoticiasElenco, MetasCarreira, LegadoCompleto } from './MomentosTecnico.jsx';

function PopUpTitulo({ temporada, titulo, indice, total, onFechar, historiaCompleta=false }) {
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) confetti({ particleCount: 120, spread: 80, origin: { y: .48 }, colors: ['#D8B44A', '#FFF2BE', '#FFFFFF'], zIndex: 120 });
  }, [temporada.ano, indice]);
  const liga = titulo === competicaoTemporadaTecnico(temporada);
  return <JanelaTreinador titulo="Título conquistado" onFechar={onFechar} classe="ct-celebration ct-champion">{historiaCompleta&&<CenarioDiamond id="r27-conquista-titulo" classe="dx-cenario-celebracao"/>}
    <div className="ct-champion-hero">
      <span className="ct-champion-season">TEMPORADA {temporada.ano}</span>
      <h2>CAMPEÃO!</h2>
      <div className="ct-champion-cup"><Lottie nome="taca" className="ct-champion-animation" /><span className="ct-champion-halo" aria-hidden="true" /><TacaCompeticao tipo={competicaoDoTitulo(titulo).tipo} nome={titulo} size={184} /></div>
      <span className="ct-champion-label">UMA NOVA TAÇA NA SUA HISTÓRIA</span>
      <h3><LinkEntidade tipo="competicao" nome={titulo}/></h3>
      <div className="ct-event-club"><Escudo nome={equipeTituloTecnico(temporada,titulo)} size={28} /><strong><LinkEntidade tipo={['copaMundo','continentalSelecao'].includes(competicaoDoTitulo(titulo).tipo)||temporada.tipoEquipe==='selecao'?'selecao':'clube'} nome={equipeTituloTecnico(temporada,titulo)}/></strong></div>
    </div>
    <div className="ct-champion-footer">
      {liga ? <div className="ct-champion-stats">{[[temporada.posicao + 'º', 'POSIÇÃO'], [temporada.pontos, 'PONTOS'], [temporada.vitorias, 'VITÓRIAS']].map(([valor, rotulo]) => <div key={rotulo}><strong>{valor}</strong><span>{rotulo}</span></div>)}</div> : <p className="ct-champion-message">O trabalho virou conquista. Mais um título para o legado do seu treinador.</p>}
      {total > 1 && <div className="ct-champion-progress"><span>Conquista {indice + 1} de {total}</span><span className="ct-champion-dots" aria-hidden="true">{Array.from({ length: total }, (_, i) => <i key={i} className={i === indice ? 'ativa' : ''} />)}</span></div>}
      <button onClick={onFechar} className="ct-primary ct-champion-continue">{indice + 1 < total ? 'Próximo troféu' : 'Continuar carreira'}<span aria-hidden="true">→</span></button>
    </div>
  </JanelaTreinador>;
}

function PopUpDivisao({ temporada, movimento, tipo, onFechar }) {
  const acesso = (tipo || movimento.tipo) === 'acesso';
  useEffect(() => {
    if (acesso && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) confetti({ particleCount: 90, spread: 70, origin: { y: .5 }, colors: ['#22C55E', '#FFFFFF', '#D8B44A'], zIndex: 120 });
  }, [temporada.ano, acesso]);
  return <JanelaTreinador titulo={acesso ? 'Acesso de divisão' : 'Rebaixamento'} onFechar={onFechar} classe={`ct-celebration ${acesso ? 'ct-celebration-green' : 'ct-celebration-red'}`}>
    <div className="ct-event-content ct-celebration-body" style={{backgroundImage:`linear-gradient(#17171b66,#17171bf5 65%),url(${CENARIOS.estadioMobile})`,backgroundSize:"cover",backgroundPosition:"center"}}><span className="ct-eyebrow">Temporada {temporada.ano}</span>
      <span className="ct-movement" aria-hidden="true">{acesso ? '↗' : '↘'}</span><h2>{acesso ? 'ACESSO!' : 'REBAIXADO'}</h2>
      <div className="ct-event-club"><Escudo nome={temporada.clube} size={38} /><strong><LinkEntidade tipo={temporada.tipoEquipe==='selecao'?'selecao':'clube'} nome={temporada.clube}/></strong></div>
      <h3>{acesso ? 'Sobe para ' : 'Cai para '}<LinkEntidade tipo="competicao" nome={competicaoTemporadaTecnico({ liga: movimento.para })}/></h3>
      <p>{temporada.posicao}º lugar · {temporada.pontos} pontos</p>
      <button onClick={onFechar} className="ct-primary">Continuar carreira<span aria-hidden="true">→</span></button>
    </div>
  </JanelaTreinador>;
}

function PlacarCompeticao({ jogo }) {
  if (!jogo || typeof jogo !== 'object') return <p className="text-[9px] text-[#A1A1AA]">Placar indisponível</p>;
  const extra = jogo.prorrogacao;
  const placar90 = extra?.placar90;
  const valido = p => Number.isInteger(p?.golsCasa) && p.golsCasa >= 0 && Number.isInteger(p?.golsFora) && p.golsFora >= 0;
  const tempoNormal = valido(placar90) ? placar90 : !jogo.agregado && !jogo.partidas?.length && valido(extra) && valido(jogo) && extra.golsCasa <= jogo.golsCasa && extra.golsFora <= jogo.golsFora ? {golsCasa:jogo.golsCasa-extra.golsCasa,golsFora:jogo.golsFora-extra.golsFora} : null;
  if (jogo.bye) return <div className="flex items-center justify-between gap-2 border-t border-white/[.05] py-1 text-[9px] text-[#A1A1AA]"><span>{jogo.fase || 'Classificado direto'}</span><span>{jogo.bye} avança sem adversário</span></div>;
  if (jogo.agregado && jogo.partidas?.length) return <div className="border-t border-white/[.08] py-1">
    {jogo.partidas.map((partida, indice) => <div key={indice}>
      <div className="text-[8px] uppercase text-[#71717A] mt-1">{partida?.etapa || (indice === 0 ? 'Ida' : 'Volta')}</div>
      <PlacarCompeticao jogo={partida} />
    </div>)}
    <div className="text-[9px] text-[#D4D4D8] py-1">
      Agregado: <LinkEntidade tipo="clube" nome={jogo.casa}/> {jogo.golsCasa}–{jogo.golsFora} <LinkEntidade tipo="clube" nome={jogo.fora}/>
      <span className="block font-semibold text-white">Classificado: <LinkEntidade tipo="clube" nome={jogo.vencedor}/>{jogo.penaltis ? ' · nos pênaltis' : ''}</span>
    </div>
  </div>;
  const placar = Number.isFinite(jogo.golsCasa) && Number.isFinite(jogo.golsFora) ? `${jogo.golsCasa}–${jogo.golsFora}` : '—';
  const linha = <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5 border-t border-white/[.05] py-1 text-[9px] text-[#A1A1AA]">
    <span className={jogo.vencedor === jogo.casa ? 'truncate text-right text-white font-semibold' : 'truncate text-right'}><LinkEntidade tipo="clube" nome={jogo.casa||""}>{jogo.casa||"—"}</LinkEntidade></span>
    <strong className="text-white tabular-nums">{placar}{jogo.campoNeutro && <span className="block text-[8px] text-[#A1A1AA] font-normal">Campo neutro</span>}{jogo.prorrogacao && <span className="block text-[8px] text-[#A1A1AA] font-normal">Após prorrogação{tempoNormal ? ` · 90 min: ${tempoNormal.golsCasa}–${tempoNormal.golsFora}` : ''}</span>}{jogo.penaltis ? <span className="block text-[8px] text-[#A1A1AA] font-normal">pênaltis</span> : null}</strong>
    <span className={jogo.vencedor === jogo.fora ? 'truncate text-white font-semibold' : 'truncate'}><LinkEntidade tipo="clube" nome={jogo.fora||""}>{jogo.fora||"—"}</LinkEntidade></span>
  </div>;
  if (!jogo.cronologia) return linha;
  return <details><summary>{linha}</summary><ResumoPartida jogo={jogo} lances={{cronologia:jogo.cronologia}} mostrarParticipacao={false} penaltis={jogo.penaltis} vencedor={jogo.vencedor}/></details>;
}

function CampanhasTemporada({ torneios = [], abertas = false }) {
  if (!torneios.length) return null;
  return <div className="mt-3">
    <h3 className="text-[10px] uppercase tracking-wider font-black text-[#A1A1AA] mb-1.5">Copas da temporada</h3>
    <div className="grid gap-1.5">{torneios.map((torneio, indice) => {
      const clubeUsuario = (torneio.jogosUsuario || []).flatMap(jogo => [jogo?.casa, jogo?.fora]).find(Boolean);
      return <details key={`${torneio.nome}-${indice}`} className="rounded-xl border border-white/[.07] bg-black/10" open={abertas||undefined}>
      <summary className="cursor-pointer list-none flex items-center gap-2 p-2">
        <TacaCompeticao tipo={torneio.tipo || competicaoDoTitulo(torneio.nome).tipo} nome={torneio.nome} size={28} />
        <strong className="min-w-0 flex-1 truncate text-[11px] text-white"><LinkEntidade tipo="competicao" nome={torneio.nome}/></strong>
        <span className={`text-[10px] font-bold ${torneio.faseUsuario === 'Campeão' ? 'text-[#FDE68A]' : 'text-[#A1A1AA]'}`}>{torneio.faseUsuario}</span>
      </summary>
      <div className="px-2 pb-2">
        {torneio.grupos?.map(grupo => <details key={`grupo-${grupo.grupo}`} className="mt-1 rounded-lg border border-white/[.06] bg-black/15">
          <summary className="cursor-pointer px-2 py-1.5 text-[9px] font-bold text-[#D4D4D8]">Grupo {grupo.grupo} · tabela e partidas</summary>
          {grupo.classificacao?.length > 0 && <div className="overflow-x-auto px-2 pb-1"><div className="grid min-w-[250px] grid-cols-[1.5rem_minmax(6rem,1fr)_2rem_3.4rem_2rem] gap-1 border-b border-white/[.08] py-1 text-[8px] uppercase text-[#71717A]"><span>#</span><span>Clube</span><span className="text-right">Pts</span><span className="text-right">SG</span><span className="text-right">V</span></div>{grupo.classificacao.map((clube, posicao) => <div key={clube.nome} className={`grid min-w-[250px] grid-cols-[1.5rem_minmax(6rem,1fr)_2rem_3.4rem_2rem] gap-1 py-1 text-[9px] ${clube.nome === clubeUsuario ? 'font-bold text-[#FDE68A]' : 'text-[#A1A1AA]'}`}><span>{posicao + 1}</span><span className="truncate"><LinkEntidade tipo="clube" nome={clube.nome}/></span><span className="text-right">{clube.pontos}</span><span className="text-right">{(clube.golsPro || 0) - (clube.golsContra || 0)}</span><span className="text-right">{clube.vitorias}</span></div>)}</div>}
          <div className="px-2 pb-2">{(grupo.jogos || []).map((jogo, i) => <PlacarCompeticao key={`grupo-${grupo.grupo}-${i}`} jogo={jogo} />)}</div>
        </details>)}
        {torneio.fases?.filter((fase, faseIdx) => !(torneio.finalPendente && faseIdx === torneio.fases.length - 1)).map((fase, faseIdx) => <details key={`fase-${fase.rodada || faseIdx}-${fase.fase}`} className="mt-1 rounded-lg border border-white/[.06] bg-black/15">
          <summary className="cursor-pointer px-2 py-1.5 text-[9px] font-bold text-[#D4D4D8]">{fase.fase || 'Mata-mata'}</summary>
          <div className="px-2 pb-2">{(fase.jogos || []).map((jogo, jogoIdx) => <PlacarCompeticao key={`fase-${faseIdx}-${jogoIdx}`} jogo={jogo} />)}</div>
        </details>)}
        {!torneio.grupos?.length && !torneio.fases?.length && (torneio.jogosUsuario || []).map((jogo, jogoIdx) => <PlacarCompeticao key={`usuario-${jogoIdx}`} jogo={jogo} />)}
      </div>
      </details>;
    })}</div>
  </div>;
}
function ClassificacoesMundo({ classificacoes = {}, ligaAtual, clubeAtual }) {
  const ligas = Object.entries(classificacoes)
    .filter(([liga, dados]) => liga !== ligaAtual && dados?.classificacao?.length)
    .sort((a, b) => competicaoTemporadaTecnico({ liga: a[0] }).localeCompare(competicaoTemporadaTecnico({ liga: b[0] }), 'pt-BR'));
  if (!ligas.length) return null;
  return <details className="mt-2 rounded-lg border border-white/[.07] bg-black/10">
    <summary className="cursor-pointer px-2 py-1.5 text-[9px] font-bold text-[#D4D4D8]">Classificações das outras ligas ({ligas.length})</summary>
    <div className="px-2 pb-2">
      {ligas.map(([liga, dados]) => <details key={liga} className="mt-1 rounded-md border border-white/[.06] bg-black/15">
        <summary className="cursor-pointer px-2 py-1.5 text-[9px] font-semibold text-[#A1A1AA]"><LinkEntidade tipo="competicao" nome={competicaoTemporadaTecnico({liga})}/></summary>
        <div className="max-h-48 overflow-y-auto px-2 pb-1">
          <div className="grid grid-cols-[1.5rem_minmax(0,1fr)_2rem_2rem_3rem] gap-1 border-b border-white/[.08] py-1 text-[8px] uppercase text-[#71717A]"><span>#</span><span>Clube</span><span className="text-right">J</span><span className="text-right">V</span><span className="text-right">Pts</span></div>
          {dados.classificacao.map((clube, indice) => <div key={clube.nome} className={`grid grid-cols-[1.5rem_minmax(0,1fr)_2rem_2rem_3rem] gap-1 py-1 text-[9px] ${clube.nome === clubeAtual ? 'font-bold text-[#FDE68A]' : 'text-[#A1A1AA]'}`}><span>{clube.posicao || indice + 1}</span><span className="truncate"><LinkEntidade tipo="clube" nome={clube.nome}/></span><span className="text-right">{clube.jogos ?? '—'}</span><span className="text-right">{clube.vitorias ?? '—'}</span><span className="text-right">{clube.pontos ?? '—'}</span></div>)}
        </div>
      </details>)}
    </div>
  </details>;
}
function CartaoClube({ nome, liga, pais, rotulo, detalhe, nivel, salario, onClick, disabled, atual = false }) {
  const selecao=liga?.startsWith('selecao:');
  // O nome abre o Arquivo Vivo; a proposta permanece uma ação distinta.
  // Nunca colocar um botão de navegação dentro do botão de contratação.
  return <div className={`ct-offer ${atual ? 'ct-offer-stay' : ''}`}>
    <span className="ct-offer-label">{rotulo}</span>
    <strong className="ct-offer-name"><LinkEntidade tipo={selecao?'selecao':'clube'} nome={nome}/></strong>
    <button type="button" className="ct-offer-pick" onClick={onClick} disabled={disabled} aria-label={`${rotulo} ${nome}`}>
      <span className="ct-offer-crest"><Escudo nome={nome} size={64} /></span>
      <span className="ct-offer-league">{selecao ? `Seleção · ${liga.split(':')[1]}` : competicaoTemporadaTecnico({ clube: nome, liga })}</span>
      <span className="ct-offer-country"><Bandeira pais={pais} /><span>{pais || 'Brasil'}</span></span>
      {nivel!=null&&<span className="ct-offer-detail">Time {nivel} · {formatarVerbaRapida(salario||0)}/mês</span>}
      {detalhe && <span className="ct-offer-detail">{detalhe}</span>}
      {nivel!=null&&!selecao&&!atual&&<span className="ct-offer-detail">Meta: {objetivoTecnico({clube:nome,liga,elenco:nivel}).nome}</span>}
      <span className="ct-offer-action-label">{atual?'Permanecer':'Aceitar proposta'}</span>
    </button>
  </div>;
}

function LinhaTemporada({ a, idade, ativa, aberta, onClick }) {
  const titulos = Array.isArray(a.titulosConquistados) ? a.titulosConquistados : a.campeao ? [competicaoTemporadaTecnico(a)] : [];
  return <div className={`ct-season ${ativa ? 'ct-season-latest' : ''}`}>
    <button type="button" aria-expanded={aberta} onClick={onClick} className="ct-timeline-row ct-season-button" aria-label={`Temporada ${a.ano}, ${a.clube}, ${a.pediuDemissao?'pedido de demissão':Number.isFinite(a.posicao)?`${a.posicao}º lugar`:'posição não registrada'}`}>
      <span className="ct-age">{idade}</span>
      <span className="ct-season-club"><Escudo nome={a.clube} size={23} /><strong>{a.clube}</strong>{titulos.length > 0 && <span title={titulos.join(' · ')} aria-label={titulos.join(' · ')}>🏆</span>}{a.acesso && <span title="Acesso">↑</span>}{a.rebaixado && <span title="Rebaixamento">↓</span>}</span>
      <span className="ct-position">{a.posicao ? `${a.posicao}º` : '—'}</span><span className="ct-number">{a.pontos}</span><span className="ct-number">{a.vitorias}</span><span className="ct-number">{titulos.length}</span>
    </button>
    {aberta && <div className="ct-season-details">
      <div className="ct-detail-title"><strong><LinkEntidade tipo="competicao" nome={competicaoTemporadaTecnico(a)}/></strong><span><LinkEntidade tipo={a.tipoEquipe==='selecao'?'selecao':'clube'} nome={a.clube}/> · {a.ano}</span></div>
      <p>{a.formato}</p><p>{a.vitorias}V · {a.empates}E · {a.derrotas}D · {a.pontos} pontos</p>
      {a.liga === 'serieB' && a.playoffsSerieB && <details className="ct-league-details">
        <summary>Playoffs de acesso · Série B 2026</summary>
        <p>1º e 2º acessam diretamente. 3º × 6º e 4º × 5º disputam ida e volta.</p>
        {a.playoffsSerieB.confrontos.map(confronto => <div key={confronto.chave} className="mt-2">
          <strong><LinkEntidade tipo="clube" nome={confronto.melhorCampanha}/> × <LinkEntidade tipo="clube" nome={confronto.adversario}/></strong>
          {confronto.jogos.map(jogo => <p key={jogo.fase}>{jogo.fase === 'ida' ? 'Ida' : 'Volta'}: {jogo.casa} {jogo.golsCasa} × {jogo.golsFora} {jogo.fora}</p>)}
          <p>Classificado: <LinkEntidade tipo="clube" nome={confronto.classificado}/>{confronto.criterio === 'melhor-campanha' ? ' (vantagem da melhor campanha)' : ''}</p>
        </div>)}
      </details>}
      {a.liga === 'serieC' && a.classificacoesMundo?.serieC?.edicaoSerieC && <details className="ct-league-details">
        <summary>Série C · quadrangulares, acessos e final</summary>
        <p>Acesso à Série B: dois primeiros de cada quadrangular.</p>
        {a.classificacoesMundo.serieC.edicaoSerieC.quadrangulares.map(grupo => <div key={grupo.nome} className="mt-2">
          <strong>Quadrangular {grupo.nome}</strong>
          <div className="ct-standings">
            {grupo.classificacao.map((linha, i) => <div key={linha.nome} className={linha.nome === a.clube ? 'ct-positive' : ''}>
              <span>{i + 1}º</span>
              <strong><LinkEntidade tipo="clube" nome={linha.nome}/></strong>
              <span>{linha.vitorias}V</span>
              <span>{linha.pontos} pts {i < 2 ? '· Acesso' : ''}</span>
            </div>)}
          </div>
        </div>)}
        <p>Promovidos: {a.classificacoesMundo.serieC.edicaoSerieC.promovidos.map((nome, i) =>
          <span key={nome}>{i ? ' · ' : ''}<LinkEntidade tipo="clube" nome={nome}/></span>)}</p>
        <strong>Final em ida e volta</strong>
        {a.classificacoesMundo.serieC.edicaoSerieC.final.jogos.map(jogo =>
          <p key={jogo.fase}>{jogo.fase === 'ida' ? 'Ida' : 'Volta'}: <LinkEntidade tipo="clube" nome={jogo.casa}/> {jogo.golsCasa} × {jogo.golsFora} <LinkEntidade tipo="clube" nome={jogo.fora}/></p>)}
        <p>Campeão: <LinkEntidade tipo="clube" nome={a.classificacoesMundo.serieC.edicaoSerieC.campeao}/></p>
      </details>}
      {a.avaliacaoDiretoria&&<p className={a.avaliacaoDiretoria.pendente?'ct-warning':''}>{a.avaliacaoDiretoria.motivo}</p>}
      {a.pediuDemissao?<p>Saída por pedido de demissão. A campanha ficou interrompida.</p>:<p>Meta: {a.objetivo} · <span className={a.cumpriuObjetivo ? 'ct-positive' : 'ct-warning'}>{a.avaliacaoDiretoria?.pendente?'em avaliação':a.cumpriuObjetivo ? 'atingida' : 'não atingida'}</span></p>}
      {a.confrontos?.filter(j => j.intervencao).map(j => <p key={`intervencao-${j.rodada}`}>Jogo importante: {j.nome} · {j.golsPro} × {j.golsContra} · {INTERVENCOES_TECNICO.find(op => op.id === j.intervencao)?.nome}</p>)}
      {a.decisoes?.some(d=>d.carta!=='simulacao_expressa')&&<details className="ct-quick-history"><summary>Decisões da temporada</summary>{a.decisoes.filter(d=>d.carta!=='simulacao_expressa').map((d,i)=><p key={i}><strong>{d.nome}</strong><br/>{d.resultado}</p>)}</details>}
      {a.vagasInternacionaisProxima?.[a.clube]&&<p>Próxima temporada: {dadosVaga(a.vagasInternacionaisProxima[a.clube])}. {a.vagasInternacionaisProxima[a.clube].motivo}.</p>}
      {a.confrontos?.some(j=>j.registroPartida)&&<details className="ct-league-details">
        <summary>Partidas da liga</summary>
        {a.confrontos.filter(j=>j.registroPartida).map(j=><PlacarCompeticao key={j.registroPartida.partidaId} jogo={j.registroPartida}/>)}
      </details>}
      {a.detalhesPartidasNoArquivo&&<p className="ct-quick-history">Súmulas da liga desta temporada: <LinkEntidade tipo="competicao" nome={a.ligaNome||LIGAS[a.liga]?.nome||a.liga}/>, no Arquivo Vivo.</p>}
      <CampanhasTemporada torneios={a.torneios} />
      {a.classificacao?.length > 0 && <details className="ct-league-details"><summary>Ver classificação</summary><div className="ct-standings">{a.classificacao.map(l => <div key={l.nome} className={l.meuClube ? 'ct-positive' : ''}><span>{l.posicao}</span><strong><LinkEntidade tipo={a.tipoEquipe==='selecao'?'selecao':'clube'} nome={l.nome}/></strong><span>{l.vitorias}V</span><span>{l.pontos} pts</span></div>)}</div></details>}
      <ClassificacoesMundo classificacoes={a.classificacoesMundo} ligaAtual={a.liga} clubeAtual={a.clube} />
    </div>}
  </div>;
}


function TrajetoriaCentro({temporadas,idadeInicio,aberta,setAberta,encerrada,atualRef,idade,simulando,primeira,faseResultado,t,historico}){return (      <section className="ct-timeline" aria-label="Trajetória como treinador">
        <div className="ctm-panel-heading"><div><h2>Temporadas e resultados</h2><p>Selecione uma temporada para ver os detalhes.</p></div></div>
        <div className="ct-timeline-heading ct-timeline-row"><span>IDADE</span><span>EQUIPE</span><span>POS</span><span>PTS</span><span>VIT</span><span>TAÇAS</span></div>
        {!temporadas.length&&<p className="ctm-note">Sua primeira campanha aparecerá aqui ao concluir uma temporada.</p>}
        <div className="ct-timeline-body">
          {temporadas.map((a, i) => <LinhaTemporada key={`${a.ano}-${i}`} a={a} idade={idadeInicio + i} ativa={i === temporadas.length - 1} aberta={aberta === i} onClick={() => setAberta(aberta === i ? null : i)} />)}
          {!encerrada && <div ref={atualRef} className="ct-timeline-row ct-current-row"><span className="ct-age">{idade}</span><span className="ct-season-club">{!primeira&&!faseResultado&&t.clube?<Escudo nome={t.clube} size={28}/>:<span className="ct-unknown">?</span>}<strong>{simulando ? 'Simulando temporada…' : primeira || faseResultado ? 'Escolhendo clube…' : 'Decisão de carreira…'}</strong></span><span className="ct-position">—</span><span /><span /><span /></div>}
        </div>
        <footer className="ct-timeline-total"><Bandeira pais={t.pais || 'Brasil'} /><strong>{temporadas.length} temporadas · até {IDADE_MAXIMA_TECNICO} anos</strong><span>{historico.aproveitamento}% aproveitamento</span></footer>
      </section>);}

function CarreiraTecnicoTela({ c, chaveSave, onAbrirElenco, onNegociarElenco, onSimularTemporada, onSimularAno, onAvancar, onAvancarESimular, onAceitarProposta, onEscolherClubeInicial, onEsperar, onSair, onLegado, onAposentar, onPedirDemissao, onReuniao, onJogar, onIntervir, onEscolhaRapida, onComprarMelhoria, onParada, onFinal, onConviteSelecao, onCopaEscolha, onCalendario, onCandidatarTecnico, onScoutingHistoria, onConvivenciaHistoria, onPreliminarF12, onFormacao, rotuloLegado = '← Ver legado como jogador' }) {
  const t = c.tecnico;
  const temporadas = t.temporadas || [];
  const ultima = temporadas.at(-1);
  const primeira = !temporadas.length && !t.clubeInicialEscolhido && !!t.opcoesInicio?.length;
  const semClube = t.demitido || t.desempregado;
  const encerrada = carreiraTecnicoEncerrada(t,c.idade);
  const [abaCentro,setAbaCentro]=useState('geral'),[secaoElenco,setSecaoElenco]=useState('escalacao'),[campanhaAberta,setCampanhaAberta]=useState(null);
  const [aposentadoriaAberta,setAposentadoriaAberta]=useState(false);
  const [demissaoAberta,setDemissaoAberta]=useState(false);
  const historico = historicoProfissionalTecnico(t);
  const titulos = titulosConquistadosTecnico(t);
  const gruposConquistas = agruparConquistasTecnico(titulos);
  const [conquistaSelecionada,setConquistaSelecionada] = useState(null);
  const abrirConquistas=id=>{setConquistaSelecionada(id);setVitrineAberta(true);};
  // A apresentação não altera o save esportivo. Evita repetir celebrações já
  // dispensadas ao recarregar a mesma aba ou voltar da central de gestão.
  const chaveApresentacao='ajoia:treinador:celebracoes:220:'+String(c.codigo||c.museuId||c.nome||'carreira')+'|'+String(t.idadeInicio||'');
  const [vistos, setVistos] = useState(() => {
    try { const dados=JSON.parse(sessionStorage.getItem(chaveApresentacao)||'[]');return new Set(Array.isArray(dados)?dados.filter(x=>typeof x==='string').slice(-160):[]); }
    catch { return new Set(); }
  });
  const registrarVisto=id=>{
    if(!id)return;
    const proximos=new Set([...vistos,id]);
    setVistos(proximos);
    try { sessionStorage.setItem(chaveApresentacao,JSON.stringify([...proximos].slice(-160))); } catch {}
  };
  // O resumo do ano aparece logo depois de jogar; ao reabrir o jogo ele não volta a interromper.
  const temporadasAoAbrir = useRef(t.temporadas?.length || 0);
  const [simulando, setSimulando] = useState(false);
  const [aberta, setAberta] = useState(null);
  const [vitrineAberta, setVitrineAberta] = useState(false);
  const [decisaoAberta, setDecisaoAberta] = useState(false);
  const [lojaAberta,setLojaAberta]=useState(false);
  const [propostaPendente, setPropostaPendente] = useState(null);
  const [negociacao, setNegociacao] = useState(null);
  const [copasAbertas,setCopasAbertas]=useState(true);
  // No calendário contínuo a copa só abre quando o técnico escolhe jogar a partida.
  const [copaPedida,setCopaPedida]=useState(()=>t.partidaManualHistoria?.tipo==='copa');
  const [ligaMinimizada,setLigaMinimizada]=useState(null);
  const resultadoLiga=t.resultadoLigaPendente;

  const [erroProposta, setErroProposta] = useState(null);
  const [erroSimulacao, setErroSimulacao] = useState(null);
  const temporizador = useRef(null);
  const atualRef = useRef(null);
  const idadeInicio = t.idadeInicio || (c.idade - temporadas.length);
  const idade = c.idade || idadeInicio + temporadas.length;
  const objetivo = objetivoTecnico(t);
  const ovr = calcularOvrTecnico(t);
  const conquistasUltima = ultima ? (Array.isArray(ultima.titulosConquistados) ? ultima.titulosConquistados : ultima.campeao ? [competicaoTemporadaTecnico(ultima)] : []) : [];
  const copaSelecao = ultima?.torneios?.find(x => x.tipo === 'copaMundo' && x.selecao && !x.finalPendente);
  const metas = metasDoTecnico(t);
  const metasNovas = ultima ? metas.filter(m => t.metasConcluidas?.[m.id] === ultima.ano) : [];
  // Cada evento tem um id; uma taça nova (como a da Copa) aparece sem repetir as que já foram vistas.
  const base = ultima ? `${temporadas.length}|${ultima.ano}|${ultima.clube}` : '';
  const eventosUltima = ultima ? [
    ...conquistasUltima.filter(nome=>!(ultima.ligaCelebrada&&nome===competicaoTemporadaTecnico(ultima))&&!ultima.torneios?.some(cp=>cp.nome===nome&&cp.celebrado&&cp.campeao===ultima.clube)).map(nome => ({ id: `${base}|titulo|${nome}`, tipo: 'titulo', nome })),
    ...(ultima.rebaixado ? [{ id: `${base}|rebaixado`, tipo: 'rebaixado', movimento: ultima.rebaixado }] : []),
    ...(ultima.acesso ? [{ id: `${base}|acesso`, tipo: 'acesso', movimento: ultima.acesso }] : []),
    ...(ultima.demitido ? [{ id: `${base}|demissao`, tipo: 'demissao' }] : []),
    ...(!t.modoTreinadorRapido&&!ultima.pediuDemissao&&temporadas.length > temporadasAoAbrir.current ? [{ id: `${base}|resumo`, tipo: 'resumo' }] : []),
    ...(copaSelecao ? [{ id: `${base}|copa`, tipo: 'copaSelecao' }] : []),
  ] : [];
  const titulosPendentesDaTemporada = eventosUltima.filter(e=>e.tipo==='titulo');
  const {campanha:copaAtual}=prepararPartidaCopaHistoria(c,t.copasEmJogo?.campeonatos[t.copasEmJogo.indice]);
  const agendaAberta=!!t.copasEmJogo||!!resultadoLiga;
  const finalPendente = !agendaAberta && t.fase === 'resultado' && !simulando ? (t.finaisPendentes || [])[0] : null;
  const chaveFinal = t.ultimaFinal ? `${t.ultimaFinal.ano}|${t.ultimaFinal.nome}` : null;
  const mostrarResultadoFinal = !agendaAberta && !simulando && t.fase === 'resultado' && !finalPendente && !!t.ultimaFinal && !vistos.has('final|'+chaveFinal);
  const eventoAtual = !agendaAberta && !simulando && t.fase === 'resultado' && !finalPendente && !mostrarResultadoFinal ? eventosUltima.find(x => !vistos.has(x.id)) || null : null;
  const fecharEvento = () => eventoAtual && registrarVisto(eventoAtual.id);
  const conviteAberto = !agendaAberta && !simulando && t.fase === 'resultado' && !finalPendente && !mostrarResultadoFinal && !eventoAtual && t.conviteSelecao?.status === 'pendente';

  useEffect(() => {
    const fundoAnterior = document.body.style.backgroundColor;
    document.body.style.backgroundColor = '#09090B';
    return () => { document.body.style.backgroundColor = fundoAnterior; clearTimeout(temporizador.current); };
  }, []);
  useEffect(() => {
    if (t.fase === 'resultado') { setSimulando(false); setDecisaoAberta(false); }
    setErroProposta(t.ultimaNegociacao?.aceita === false ? t.ultimaNegociacao.clube : null);
  }, [t.fase, temporadas.length, t.ultimaNegociacao]);
  useEffect(() => {
    const atual=atualRef.current,lista=atual?.parentElement;
    if(atual&&lista){const diferenca=atual.getBoundingClientRect().bottom-lista.getBoundingClientRect().bottom;if(diferenca>0)lista.scrollTop+=diferenca;}
  }, [temporadas.length]);

  const executar = acao => {
    if (simulando) return;
    setErroSimulacao(null);
    setSimulando(true);
    temporizador.current = setTimeout(async () => {
      try {
        const ok=await acao();
        if(ok===false)setErroSimulacao('Não foi possível gravar a simulação. O progresso anterior foi preservado. Tente novamente.');
      }
      catch(erro) { setErroSimulacao(erro.message||'Não foi possível concluir a temporada. Tente novamente.'); }
      finally { setSimulando(false); }
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650);
  };
  const simular = opcao => {
    if (primeira || encerrada || simulando) return;
    setDecisaoAberta(false);
    executar(() => onSimularTemporada?.(opcao));
  };
  const escolherClubeInicial = nome => executar(() => { onEscolherClubeInicial?.(nome); });
  const continuar = () => {
    setErroProposta(null);
    executar(() => { if (onAvancar) { return onAvancar(); } return onAvancarESimular?.(); });
  };
  const exigeSaidaDoClube = nome => t.modalidade === 'historia' && t.motorTecnicoVersao === 2
    && t.clube && t.tipoEquipe !== 'selecao' && !semClube
    && t.propostas?.some(p => p.nome === nome && p.tipo === 'selecao');
  const iniciarProposta = (nome, confirmado=false, negociar=false) => {
    if (!confirmado && !negociar && exigeSaidaDoClube(nome)) {
      setPropostaPendente({nome, deixarClube:true});
      return;
    }
    if(!confirmado && riscosIdolatriaTecnico(t,nome).length){setPropostaPendente({nome,negociar});return;}
    setPropostaPendente(null);
    setErroProposta(null);
    if(negociar){setNegociacao({nome,estrategia:'prudente',clausula:false});return;}
    executar(() => onAceitarProposta?.(nome,'prudente',{clausula:false}));
  };
  const fecharContrato = () => {
    const n=negociacao;if(!n)return;setNegociacao(null);
    executar(() => { onAceitarProposta?.(n.nome, n.estrategia, {clausula:n.clausula}); });
  };
  const faseResultado = t.fase === 'resultado';
  const emCalendario = t.fase === 'calendario' && t.temporadaPausada?.tipo === 'calendario';
  const janelaMercado=janelaIntermediariaAtivaHistoria(t);
  const acaoCalendario = acao => executar(() => onCalendario?.({...acao,pausarMercadoHistoria:true}));
  const dadosLiga=useMemo(()=>dadosCalendarioTecnico(t,competicaoTemporadaTecnico({clube:t.clube,liga:t.liga})),[t]);
  const chaveLiga=emCalendario&&!janelaMercado&&['liga','playoff'].includes(dadosLiga.proximo?.tipo)&&!dadosLiga.proximo.automatica&&!dadosLiga.proximo.adversario?.folga?`${t.ano}|${t.clube}|${dadosLiga.proximo.rodada}`:null;
  const ligaPedida=!!chaveLiga&&ligaMinimizada!==chaveLiga;
  const sessaoLigaDisponivel=useMemo(()=>!resultadoLiga&&!t.partidaManualHistoria&&ligaPedida&&!!prepararSessaoLigaHistoria(c,dadosLiga.proximo),[c,dadosLiga.proximo,resultadoLiga,t.partidaManualHistoria,ligaPedida]);
  const preparoRodadaMemo=useMemo(()=>!resultadoLiga&&!t.partidaManualHistoria&&ligaPedida?prepararRodadaHistoria(c,dadosLiga.proximo):null,[c,dadosLiga.proximo,resultadoLiga,t.partidaManualHistoria,ligaPedida]);
  const sessaoCopaDisponivel=useMemo(()=>!t.partidaManualHistoria&&!ligaPedida&&copasAbertas&&!!prepararSessaoCopaTecnicoHistoria(c,dadosLiga.proximo),[c,dadosLiga.proximo,t.partidaManualHistoria,ligaPedida,copasAbertas]);
  const autoLigaRef=useRef(null);
  const autoLigaChave=emCalendario&&!janelaMercado&&dadosLiga.proximo?.automatica?`${t.ano}|${t.clube}|${dadosLiga.proximo.rodada}`:null;
  useEffect(()=>{if(!autoLigaChave||simulando||resultadoLiga||autoLigaRef.current===autoLigaChave)return;autoLigaRef.current=autoLigaChave;acaoCalendario({modo:'principais'});},[autoLigaChave,simulando,resultadoLiga]);
  const faseTemporada = t.fase === 'pretemporada' && !primeira && !encerrada && !t.reuniaoPendente;
  const cartaRapida=cartaPretemporadaRapida(t,1);
  const preparoHistoria=preparoVigenteHistoria(t);
  const retomando=!!(t.andamento?.rodadas||t.andamento?.jogos);
  const mostrarDecisao=!!cartaRapida&&!retomando;
  const anualDisponivel=!!onSimularAno&&!retomando&&!t.temporadaPausada&&!agendaAberta&&!semClube;
  const clubeAtual = primeira || semClube ? 'Sem clube' : t.clube;

  const podeNegociarElenco=!!(onAbrirElenco&&!primeira&&!semClube&&!encerrada&&t.tipoEquipe!=='selecao'&&((t.gestao?.cadastroUnificado&&t.gestao.clube===t.clube)||(t.fase==='pretemporada'&&!t.copasEmJogo&&!t.andamento?.jogos&&!t.andamento?.rodadas&&!t.temporadaPausada)));
  const abrirElenco=()=>{if(!podeNegociarElenco)return;onAbrirElenco();const jaNoElenco=abaCentro==='elenco';setSecaoElenco('jogadores');setAbaCentro('elenco');requestAnimationFrame(()=>{const alvo=(jaNoElenco&&document.querySelector('.ct-manager .ge-integrada'))||document.querySelector('.ct-manager :is(.ctm-page-heading,.mk-topo)');alvo?.scrollIntoView({behavior:'instant',block:'start'});});};
  const mudarAbaCentro=(aba,secao)=>{if(aba!==abaCentro)setSecaoElenco(secao||'escalacao');setAbaCentro(aba);requestAnimationFrame(()=>document.querySelector('.ct-manager :is(.ctm-page-heading,.mk-topo)')?.scrollIntoView({behavior:'instant',block:'start'}));};
  useVoltarArea(abaCentro,mudarAbaCentro);
  const irParaDecisao=()=>{
    const rota=rotaDecisaoHistoria(t,dadosLiga.proximo);
    setAbaCentro('geral');
    if(rota==='liga'){setCopaPedida(false);setLigaMinimizada(null);return;}
    if(rota==='copa'||rota==='marco'){setCopasAbertas(true);setCopaPedida(true);return;}
    requestAnimationFrame(()=>document.querySelector(rota==='calendario'?'.ct-manager .cal-temporada':'.ct-manager .ct-actions')?.scrollIntoView({behavior:'instant',block:'center'}));
  };
  const historiaCompleta=t.modalidade==='historia'&&t.motorTecnicoVersao===2;
  const clubeApresentacao=clubeApresentacaoDiamond(t);
  const chegadaEstadioDiamond=mostrarChegadaEstadioDiamond(t);
  // Ter a opção de simulação anual não transforma História em Express.
  const percursoAnual=!!onSimularAno&&abaCentro==='geral'&&!historiaCompleta;
  const ficha=<section className="ct-profile" aria-label="Ficha do treinador">
        <header className="ct-identity">
          <div className={`ct-rating ${ovr >= 80 ? 'ct-rating-gold' : ovr >= 70 ? 'ct-rating-silver' : ''}`}><span>OVR</span><strong>{ovr}</strong></div>
          <div className="ct-person">
            <div className="ct-badges"><span><Bandeira pais={c.nac || 'BRA'} />{c.nac || 'BRA'}</span><span className="ct-role">TREINADOR</span></div>
            <h2><LinkEntidade tipo="treinador" id="voce" nome={c.nome}/></h2><div className="ct-current-club"><Escudo nome={clubeAtual} size={22} /><BotaoHistoria c={c} nome={clubeAtual}><strong>{clubeAtual}</strong></BotaoHistoria></div>
          </div>
          <div className="ct-contract"><div><span>IDADE</span><strong>{idade}</strong></div><div><span>SALÁRIO/MÊS</span><strong>{formatarEuro(semClube || primeira ? 0 : (t.salario ?? salarioTecnico(t)))}</strong></div></div>
        </header>
        <div className="ct-stats">{[[historico.jogos, 'JOGOS', '▣'], [historico.vitorias, 'VITÓRIAS', '✦'], [titulos.length, 'TÍTULOS', '♜']].map(([valor, rotulo, icone]) => <div key={rotulo}><span>{rotulo}</span><strong><i aria-hidden="true">{icone}</i>{valor}</strong></div>)}</div>
        <ResumoConquistas grupos={gruposConquistas} total={titulos.length} onAbrir={abrirConquistas}/>
        {temporadas.length > 0 && <MetasCarreira metas={metas} concluidas={t.metasConcluidas} />}
        {temporadas.length > 0 && <LegadoCompleto legado={legadoCompletoTecnico(c)} aberto={encerrada} />}
        {!primeira && !semClube && vinculoAtivoTecnico(t,t.clube)?.idolatria && <p className="ct-warning">Ídolo da torcida · Mais apoio nos retornos, mas maior cobrança por resultados.</p>}
        {(t.rupturasIdolo||[]).length>0 && <p className="ct-warning">Legado: vínculo de ídolo rompido com {t.rupturasIdolo.map(r=>r.clube).join(', ')} após assinar com um rival.</p>}
        {onComprarMelhoria&&<button className="ct-wallet-button" onClick={()=>setLojaAberta(true)} aria-label="Abrir loja do treinador"><span><small>SEU SALDO · SALÁRIOS</small><strong>{formatarVerbaRapida(carteiraTecnico(t).saldo)}</strong></span><span>Loja de melhorias →</span></button>}
        {podeNegociarElenco&&<button className="ct-wallet-button ct-elenco-button" onClick={abrirElenco}>Elenco e contratos →</button>}
      </section>;
  const abrirLiga=()=>{setCopaPedida(false);setLigaMinimizada(null);},abrirCopa=()=>{setCopasAbertas(true);setCopaPedida(true);};
  const treino={proximo:emCalendario?dadosLiga.proximo:null,ocupado:simulando||!!t.partidaManualHistoria||!!resultadoLiga,onPlano:emCalendario&&['liga','copa'].includes(dadosLiga.proximo?.tipo)&&!dadosLiga.proximo?.decisao?.penaltis?plano=>acaoCalendario({modo:'planoTreinoHistoria',plano}):null};
  const blocos={c,encerrada,primeira,semClube,onDecisao:irParaDecisao,onMudar:mudarAbaCentro};
  return <div className={'ct ct-manager'+(percursoAnual?' ct-annual-flow':'')+(historiaCompleta?' ct-sig':'')} aria-label="Carreira de treinador">
    {janelaMercado&&<section className="ctm-panel" aria-label="Janela intermediária"><h3>Janela intermediária de mercado</h3><p>Calendário pausado. Renove contratos próprios, consulte atletas elegíveis no scouting ou encerre a janela para retomar os jogos.</p><button type="button" className="ct-primary" disabled={simulando} onClick={()=>mudarAbaCentro('transferencias')}>Abrir recrutamento</button><button type="button" disabled={simulando} onClick={()=>acaoCalendario({modo:'fecharJanelaIntermediariaHistoria'})}>Encerrar janela</button></section>}
    {lojaAberta&&<JanelaTreinador titulo="Loja do treinador" onFechar={()=>setLojaAberta(false)}><LojaTreinador c={c} onComprar={onComprarMelhoria} /></JanelaTreinador>}
    {demissaoAberta&&<JanelaTreinador titulo="Pedir demissão" onFechar={()=>setDemissaoAberta(false)}><div className="ct-event-content"><h3>Deixar o comando de {t.clube}?</h3><p>Você ficará sem equipe e poderá analisar novas propostas. Seu histórico e suas conquistas permanecem salvos. As campanhas abertas serão interrompidas, sem simular partidas restantes.</p>{(t.andamento||t.temporadaPausada)&&<p>Os jogos disputados ficam no histórico. Se a temporada já começou, o ciclo termina aqui e o próximo trabalho começa no ano seguinte.</p>}<button className="ct-primary" onClick={()=>{setDemissaoAberta(false);executar(()=>onPedirDemissao?.());}}>Confirmar pedido de demissão</button><button className="ct-primary" onClick={()=>setDemissaoAberta(false)}>Continuar no comando</button></div></JanelaTreinador>}
    {aposentadoriaAberta&&<JanelaTreinador titulo="Aposentadoria do treinador" onFechar={()=>setAposentadoriaAberta(false)}><div className="ct-event-content"><h3>Encerrar sua carreira aos {idade} anos?</h3><p>Seus títulos, campanhas e legado ficam salvos. Competições ainda abertas serão interrompidas sem simular os jogos restantes.</p><button className="ct-primary" onClick={()=>{setAposentadoriaAberta(false);onAposentar?.();}}>Confirmar aposentadoria</button><button className="ct-primary" onClick={()=>setAposentadoriaAberta(false)}>Continuar treinando</button></div></JanelaTreinador>}
    {negociacao && (()=>{const proposta=(t.propostas||[]).find(p=>p.nome===negociacao.nome);if(!proposta)return null;const selecao=proposta.tipo==='selecao',entrevista=entrevistaContextualF11(t,proposta);
      return <JanelaTreinador titulo="Negociar contrato" onFechar={()=>setNegociacao(null)} classe="ct-negociacao"><div className="ct-event-content">
        <h3>{selecao?'Comandar':'Assinar com'} {negociacao.nome}</h3>
        <p>Escolha como conduzir a conversa com a diretoria. Pedir mais aumenta o risco de a proposta ser retirada.</p>{t.modalidade==='historia'&&t.motorTecnicoVersao===2&&<div className="ctm-club-information" aria-label="Termos da proposta"><article><span>Salário original</span><strong>{formatarEuro(proposta.salario)}/mês</strong></article><article><span>Objetivo do projeto</span><strong>{typeof proposta.objetivo==='string'?proposta.objetivo:'—'}</strong></article><article><span>Origem</span><strong>{proposta.motivo==='Candidatura aceita'?'Candidatura aceita':'Proposta do clube'}</strong></article><article><span>Salário solicitado</span><strong>{formatarEuro(salarioNegociadoTecnico(proposta,negociacao.estrategia,negociacao.clausula&&!selecao))}/mês</strong></article></div>}
        {entrevista&&<section aria-label="Entrevista profissional" className="ctm-panel"><h3>Entrevista com a diretoria</h3><p><strong>Prioridade do projeto:</strong> {entrevista.prioridade}</p><p>{entrevista.pergunta}</p><details><summary>Histórico profissional considerado na conversa</summary><p>{entrevista.evidencia.campanhas} campanhas concluídas{entrevista.evidencia.mesmaLiga!==null?' · '+entrevista.evidencia.mesmaLiga+' nesta liga':''}</p>{entrevista.evidencia.credencial&&<p>{entrevista.evidencia.credencial}</p>}{entrevista.evidencia.jovensAcompanhados!==null&&<p>Jovens utilizados: {entrevista.evidencia.jovensUtilizados}/{entrevista.evidencia.jovensAcompanhados} acompanhados</p>}{entrevista.evidencia.reforcosAcompanhados!==null&&<p>Reforços utilizados: {entrevista.evidencia.reforcosUtilizados}/{entrevista.evidencia.reforcosAcompanhados} acompanhados</p>}{entrevista.evidencia.operacoesFinanceiras!==null&&<p>Operações financeiras documentadas: {entrevista.evidencia.operacoesDocumentadas}/{entrevista.evidencia.operacoesFinanceiras}</p>}</details><p><strong>Sua resposta:</strong> {entrevista.respostas[negociacao.estrategia]}</p><small>Contexto fictício do jogo. A entrevista não cria novas exigências nem modifica as condições da proposta.</small></section>}
        <div className="ct-negociacao-opcoes" role="radiogroup" aria-label="Estratégia da negociação">{ENTREVISTAS_TECNICO.map(op=>{const risco=riscoNegociacaoTecnico(t,proposta,op.id);return <button key={op.id} type="button" role="radio" aria-checked={negociacao.estrategia===op.id} className={negociacao.estrategia===op.id?'ativo':''} onClick={()=>setNegociacao(n=>({...n,estrategia:op.id}))}>
          <strong>{op.nome}</strong><span>{formatarEuro(salarioNegociadoTecnico(proposta,op.id,negociacao.clausula&&!selecao))}/mês</span><small>{risco>0?`Risco de recusa: ${Math.round(risco*100)}%`:'Sem risco de recusa'}{op.id==='ambicioso'?' · promete terminar no top 4':''}</small></button>;})}</div>
        {!selecao&&<label className="ct-negociacao-clausula"><input type="checkbox" checked={negociacao.clausula} onChange={e=>setNegociacao(n=>({...n,clausula:e.target.checked}))}/><span><strong>Cláusula de saída por rebaixamento</strong><small>Salário 10% menor. Se o time cair, você pode sair sem desgaste e recebe {MESES_INDENIZACAO_REBAIXAMENTO} salários de indenização.</small></span></label>}
        {!selecao&&<p className="ct-negociacao-bonus">Bônus por temporada: título da liga 3 salários · título continental 3 · Mundial 2 · copas 1 · top 4 da liga 1 · objetivo cumprido meio salário. Títulos rendem reajuste de até 25% ao seguir no clube.</p>}
        <button className="ct-primary" disabled={simulando} onClick={fecharContrato}>{exigeSaidaDoClube(negociacao.nome) ? 'Confirmar saída do clube e aceitar' : 'Fechar contrato'}</button><button className="ct-primary" onClick={()=>setNegociacao(null)}>Voltar às propostas</button>
      </div></JanelaTreinador>;})()}
    {propostaPendente?.deixarClube && <JanelaTreinador titulo="Proposta da seleção" onFechar={() => setPropostaPendente(null)}>
      <div className="ct-event-content">
        <h3>Assumir {propostaPendente.nome}?</h3>
        <p>Ao aceitar, você pede demissão do {t.clube} e assume a seleção.</p>
        <button className="ct-primary" disabled={simulando} onClick={() => iniciarProposta(propostaPendente.nome, true)}>Confirmar saída do clube e aceitar</button>
        <button className="ct-primary" onClick={() => setPropostaPendente(null)}>Voltar às propostas</button>
      </div>
    </JanelaTreinador>}
    {propostaPendente && !propostaPendente.deixarClube && <JanelaTreinador titulo="Decisão de legado" onFechar={() => setPropostaPendente(null)}><div className="ct-event-content"><h3>Assinar com {propostaPendente.nome}?</h3><p>Você é ídolo em {riscosIdolatriaTecnico(t,propostaPendente.nome).map(v=>v.clube).join(', ')}. Assinar com este rival rompe esse vínculo: você perde os benefícios de ídolo nas futuras propostas e retornos desses clubes. O novo projeto também começa com menos apoio da diretoria e da torcida. Seu histórico e suas conquistas permanecem.</p><button className="ct-primary" disabled={simulando} onClick={()=>iniciarProposta(propostaPendente.nome,true,propostaPendente.negociar)}>Confirmar transferência</button><button className="ct-primary" onClick={()=>setPropostaPendente(null)}>Manter meu legado</button></div></JanelaTreinador>}

    {(resultadoLiga||(ligaPedida&&emCalendario&&['liga','playoff'].includes(dadosLiga.proximo?.tipo)))&&<PartidaLiga modoJogador={false} tematica={historiaCompleta} key={resultadoLiga?`tecnico-${resultadoLiga.resultado.ano}-${resultadoLiga.resultado.rodada}`:'tecnico-pre-jogo'} dados={resultadoLiga?{...dadosLiga,...resultadoLiga.dados,tabela:resultadoLiga.dados?.tabela?.length?resultadoLiga.dados.tabela:dadosLiga.tabela}:dadosLiga} resultado={resultadoLiga?.resultado} preparoRodada={preparoRodadaMemo} manual={t.partidaManualHistoria} manualDisponivel={sessaoLigaDisponivel} chaveManual={chaveLiga} onManual={acaoCalendario} ocupado={simulando} onEscolher={async estrategia=>{setSimulando(true);try{await onCalendario?.({modo:'jogar',estrategia,apresentarResultado:true,pausarMercadoHistoria:true});}finally{setSimulando(false);}}} onFechar={()=>{if(resultadoLiga){setLigaMinimizada(null);acaoCalendario({modo:'confirmarResultadoLiga'});}else setLigaMinimizada(chaveLiga);}}/>}
    {!resultadoLiga&&!ligaPedida&&t.copasEmJogo?.pausa&&copasAbertas&&!simulando&&!emCalendario&&<MarcoLiga agenda={t.copasEmJogo} temporada={ultima} onMinimizar={()=>setCopasAbertas(false)} onContinuar={()=>onCopaEscolha?.(chaveCopaTecnico(t),'continuar')}/>}
    {!janelaMercado&&!resultadoLiga&&!ligaPedida&&emCalendario&&t.modalidade==='historia'&&t.motorTecnicoVersao===2&&dadosLiga.proximo?.tipo==='marco'&&copaPedida&&copasAbertas&&!simulando&&<JanelaTreinador titulo="Calendário da temporada" onFechar={()=>setCopaPedida(false)}><div className="ct-event-content"><h3>{dadosLiga.proximo.marco.titulo}</h3><p>{dadosLiga.proximo.marco.nome}</p><button className="ct-primary" onClick={()=>{setCopaPedida(false);executar(()=>onCopaEscolha?.(dadosLiga.proximo.chave,'continuar'));}}>Confirmar etapa</button></div></JanelaTreinador>}
    {!janelaMercado&&!resultadoLiga&&!ligaPedida&&copaAtual&&copasAbertas&&!simulando&&(!emCalendario||copaPedida)&&(!(emCalendario&&t.modalidade==='historia'&&t.motorTecnicoVersao===2)||dadosLiga.proximo?.tipo==='copa')&&<CopaEscolha tematica={historiaCompleta} data={t.copasEmJogo?.dataAtual} calendario={contextoAgenda(t.copasEmJogo)} onMinimizar={()=>{setCopasAbertas(false);setCopaPedida(false);}} campanha={copaAtual} chave={chaveCopaTecnico(t)} manual={t.partidaManualHistoria?.tipo==='copa'?t.partidaManualHistoria:null} manualDisponivel={sessaoCopaDisponivel} onManual={acaoCalendario} ocupado={simulando} onEscolher={(chave,op)=>{onCopaEscolha?.(chave,op);if(op==='continuar'&&emCalendario)setCopaPedida(false);}}/>}
    {finalPendente && <PopUpFinal final={finalPendente} moral={t.moral} ocupado={simulando} onEscolher={op => executar(() => onFinal?.(finalPendente.nome, op))} />}
    {mostrarResultadoFinal && <PopUpResultadoFinal uf={t.ultimaFinal} onFechar={() => registrarVisto('final|'+chaveFinal)} />}
    {conviteAberto && <PopUpConvite conv={t.conviteSelecao} ocupado={simulando} onResponder={aceitar => executar(() => onConviteSelecao?.(aceitar))} />}
    {eventoAtual?.tipo === 'resumo' && <PopUpResumo temporada={ultima} metasNovas={metasNovas} rival={t.rivalTecnico} onFechar={fecharEvento} />}
    {eventoAtual?.tipo === 'copaSelecao' && <PopUpCopaSelecao torneio={copaSelecao} onFechar={fecharEvento} />}
    {eventoAtual?.tipo === 'titulo' && <PopUpTitulo historiaCompleta={historiaCompleta} key={eventoAtual.id} temporada={ultima} titulo={eventoAtual.nome} indice={titulosPendentesDaTemporada.findIndex(e=>e.id===eventoAtual.id)} total={titulosPendentesDaTemporada.length} onFechar={fecharEvento} />}
    {(eventoAtual?.tipo === 'rebaixado' || eventoAtual?.tipo === 'acesso') && <PopUpDivisao temporada={ultima} movimento={eventoAtual.movimento} tipo={eventoAtual.tipo} onFechar={fecharEvento} />}
    {eventoAtual?.tipo === 'demissao' && <PopUpDemissao temporada={ultima} t={t} onFechar={fecharEvento} />}
    {vitrineAberta && <JanelaTreinador titulo="Conquistas como treinador" onFechar={() => setVitrineAberta(false)} classe="ct-trophy-modal"><VitrineConquistas grupos={gruposConquistas} total={titulos.length} selecionada={conquistaSelecionada} onSelecionar={setConquistaSelecionada}/></JanelaTreinador>}
    {decisaoAberta && cartaRapida && <JanelaTreinador titulo="Decisão de pré-temporada" onFechar={() => setDecisaoAberta(false)} classe="ct-quick-modal"><div className="ct-quick-decision"><div className="ct-quick-heading"><span>ESCOLHA {cartaRapida.indice} DE {cartaRapida.total}</span><span>Verba: {formatarVerbaRapida(cartaRapida.verba)}</span></div><h3>{cartaRapida.titulo}</h3><p>{cartaRapida.texto}</p><p className="ct-quick-baseline">Força do time: {Math.round(forcaClubeTecnico(t))} · Moral: {Math.round(t.moral??50)}{bonusForcaLoja(t)>0?` · Inclui +${bonusForcaLoja(t)} da loja`:""}</p><div className="ct-decisions">{cartaRapida.opcoes.map(op=><button key={op.id} disabled={simulando||op.custo>cartaRapida.verba} onClick={()=>executar(()=>onEscolhaRapida?.(cartaRapida.chave,op.id))}><strong>{op.nome}</strong><span>{op.descricao}</span>{op.custo>0&&<small>Investimento: {formatarVerbaRapida(op.custo)}{op.custo>cartaRapida.verba?' · Sem verba':''}</small>}<b>{cartaRapida.indice<cartaRapida.total?'Escolher e continuar →':'Escolher e simular →'}</b></button>)}</div><p className="ct-quick-footnote">{cartaRapida.indice<cartaRapida.total?'Só mais uma escolha antes de jogar.':'Após a escolha, a temporada é simulada automaticamente.'}</p></div></JanelaTreinador>}

    {campanhaAberta&&<JanelaTreinador titulo={`Campanha · ${campanhaAberta.nome}`} onFechar={()=>setCampanhaAberta(null)} classe="ctm-campaign-modal"><div className="ctm-campaign-content"><CampanhasTemporada torneios={[campanhaAberta]} abertas/></div></JanelaTreinador>}
    <div className="ct-manager-layout">
      <MenuCentroTreinador mercadoTecnicos={t.motorTecnicoVersao===2} aba={abaCentro} onMudar={mudarAbaCentro} selecao={t.tipoEquipe==='selecao'} clube={clubeAtual} ano={anoPainelTecnico(t)} onLoja={onComprarMelhoria?()=>setLojaAberta(true):null}/>
      <div className={`ct-manager-main ctm-view-${abaCentro}`} id="centro-treinador">
        <CabecalhoCentro c={c} clube={clubeAtual} aba={abaCentro} encerrada={encerrada} primeira={primeira} semClube={semClube} onDecisao={irParaDecisao} onMudar={mudarAbaCentro} compacto={percursoAnual} signature={historiaCompleta} secaoElenco={secaoElenco} onSecaoElenco={setSecaoElenco}/>
    {abaCentro==='geral'&&<div className="ct-board" aria-busy={simulando}>
      {!historiaCompleta&&ficha}
        <div className="ct-actions" aria-live="polite"><FasesTemporada etapa={agendaAberta?'momento':t.fase==='resultado'?'resumo':simulando||t.fase==='parada'?'momento':'evento'}/>
          {encerrada ? <>{historiaCompleta&&<CenarioDiamond id="r39-despedida-treinador"/>}<h2>Uma carreira para a história</h2><p>{t.aposentado?`Você se aposentou aos ${t.aposentadoria?.idade??idade} anos.`:`Carreira encerrada aos ${IDADE_MAXIMA_TECNICO} anos.`} Reveja suas campanhas e conquistas.</p><div className="ct-career-total"><strong>{historico.aproveitamento}%</strong><span>de aproveitamento · {historico.clubes.length} clubes</span></div><button className="ct-primary" onClick={() => abrirConquistas(null)}>Ver conquistas</button></>
          : primeira ? <>{imagemPoseAtleta('treinador',c.nome,c.aparencia)&&<div className="ct-cinema-inicio" data-cena="inicio-treinador"><div><small>UM NOVO CAPÍTULO</small><strong>Agora, à beira do campo.</strong></div><PersonagemCinematico pose="treinador" semente={c.nome} aparencia={c.aparencia} idade={idade} className="ct-cinema-personagem" permitirLegado={false}/></div>}<h2>Oferta inicial</h2><p>Os primeiros clubes querem você no comando. Escolha onde sua carreira como treinador começa.</p><div className="ct-offers">{t.opcoesInicio.map(op => <CartaoClube key={op.clube} nome={op.clube} pais={op.pais || SELECOES_TECNICO.find(n=>n.nome===op.clube)?.pais || t.pais} liga={op.liga} nivel={op.elenco} salario={op.salario} rotulo="Começar no" detalhe={op.menor ? 'Projeto compatível com seu nível' : `${op.idolatria ? 'Clube do coração' : 'Vínculo como jogador'}${op.contratoCurto ? ' · contrato de 1 ano: cumpra a meta para renovar' : ''}`} disabled={simulando} onClick={() => escolherClubeInicial(op.clube)} />)}</div></>
          : t.reuniaoPendente ? <>{historiaCompleta?<CenarioDiamond id="r34-reuniao-diretoria" fallback={<div className="vf-hero-diretoria" style={{backgroundImage:`url(${CENARIOS.diretoriaMobile})`}} />}/>:<div className="vf-hero-diretoria" style={{backgroundImage:`url(${CENARIOS.diretoriaMobile})`}} />}<h2>Conversa com a diretoria</h2><p>A pressão aumentou. Sua resposta define os próximos passos.</p><div className="ct-decisions">{OPCOES_REUNIAO_TECNICO.map(op => <button key={op.id} disabled={simulando} onClick={() => executar(() => { onReuniao?.(op.id); onJogar?.(); })}><strong>{op.nome}</strong><span>{op.descricao}</span></button>)}</div></>
          : t.fase === 'parada' && t.paradaPendente ? <PainelParada p={t.paradaPendente} ocupado={simulando} onEscolher={op => executar(() => onParada?.(t.paradaPendente.chave, op))} />
          : t.fase === 'intervencao' && t.intervencaoPendente ? <><h2>Jogo importante</h2><p>Rodada {t.intervencaoPendente.rodada} · {t.intervencaoPendente.jogos} jogos disputados · {t.intervencaoPendente.pontos} pontos</p><div className="ct-season-preview"><Escudo nome={t.intervencaoPendente.adversario.nome} size={52} /><div><strong>{t.intervencaoPendente.adversario.nome}</strong><span>{t.intervencaoPendente.adversario.casa ? 'Em casa' : 'Fora de casa'} · Força {t.intervencaoPendente.adversario.forca}</span></div></div><p>Escolha o plano para esta partida. Depois dela, a temporada continua com a sua tática habitual.</p><div className="ct-decisions">{INTERVENCOES_TECNICO.map(op => <button key={op.id} disabled={simulando} onClick={() => executar(() => onIntervir?.(t.intervencaoPendente.chave, op.id))}><strong>{op.nome}</strong><span>{op.descricao}</span></button>)}</div></>
          : emCalendario ? <>{preparoHistoria&&<p className="ct-quick-baseline">Plano da temporada · {preparoHistoria.nome}</p>}<div className={historiaCompleta?"sig-agenda":undefined}><CalendarioTemporada signature={historiaCompleta} avisos={historiaCompleta&&<BlocosCentral parte="passos" {...blocos}/>} extra={t.modalidade==='historia'&&t.motorTecnicoVersao===2&&<PainelMedicoHistoria c={c} data={dadosLiga.proximo?.data} ocupado={treino.ocupado} onPlano={treino.onPlano}/>} dados={dadosLiga} ocupado={simulando||!!janelaMercado} onAcao={acaoCalendario} onAbrirLiga={abrirLiga} onAbrirCopa={abrirCopa} /></div></>
          : faseTemporada ? <>{clubeApresentacao&&<CenarioDiamond id={chegadaEstadioDiamond?'r33-chegada-estadio':'r24-apresentacao-treinador'}/>}
            <h2>Temporada {t.ano}</h2>
            <div className="ct-season-preview"><Escudo nome={t.clube} size={52}/><div><strong>{t.clube}</strong><span>{competicaoTemporadaTecnico({clube:t.clube,liga:t.liga})}</span><span>Diretoria {t.diretoria??60}% · Torcida {t.torcida??55}%</span></div></div>
            {anualDisponivel&&historiaCompleta&&<button type="button" className="ct-primary" disabled={simulando} onClick={()=>simular()}>Acompanhar temporada partida a partida<span aria-hidden="true">→</span></button>}
            {anualDisponivel ? <section className="ct-v6-anual" aria-label="Simulação anual do treinador">
              {mostrarDecisao&&!decisaoAberta&&<><h3>{cartaRapida.titulo}</h3><p>{cartaRapida.texto}</p><div className="ct-decisions">{cartaRapida.opcoes.map(op=><button type="button" key={op.id} disabled={simulando||op.custo>cartaRapida.verba} onClick={()=>executar(()=>onSimularAno({chave:cartaRapida.chave,opcao:op.id}))}><strong>{op.nome}</strong><span>{op.descricao}</span>{op.custo>0&&<small>{formatarVerbaRapida(op.custo)}</small>}<b>Escolher e simular →</b></button>)}</div></>}
              <button className={mostrarDecisao?"ct-prep-optional":"ct-primary"} disabled={simulando} onClick={()=>executar(()=>onSimularAno())}>{mostrarDecisao?'Simular sem escolher':'Simular temporada completa'}<span aria-hidden="true">→</span></button>
            </section> : <button disabled={simulando} className="ct-primary" onClick={()=>simular()}>{retomando?'Retomar temporada':'Começar temporada'}<span aria-hidden="true">→</span></button>}
            <details className="ct-annual-advanced"><summary>Opções avançadas da temporada</summary>
              {anualDisponivel&&!historiaCompleta&&<button type="button" disabled={simulando} className="ct-prep-optional" onClick={()=>simular()}>Acompanhar temporada partida a partida</button>}
              {mostrarDecisao&&<button type="button" disabled={simulando} className="ct-prep-optional" onClick={()=>setDecisaoAberta(true)}>Preparar equipe (opcional)</button>}
              <p>O {t.clube} conta com você. Meta da temporada: {objetivo.nome.toLowerCase()}.</p>{t.herancaJogador&&!temporadas.length&&<p className="ct-quick-promise">Sua herança: {t.herancaJogador.rotulos.map(r=>r.nome).join(' · ')}. Reputação inicial {t.herancaJogador.reputacaoInicial}. {t.herancaJogador.explicacao}</p>}{t.filosofia&&<p className="ct-quick-promise">Filosofia atual: {t.filosofia}.</p>}<PrevisaoTemporada prev={previsaoTemporadaTecnico(t)} />{t.tipoEquipe!=='selecao'&&<p className="ct-quick-promise">Cobrança da diretoria: {exigenciaClubeTecnico(t).descricao}</p>}<RivalTecnico rival={t.rivalTecnico?.clube !== t.clube ? t.rivalTecnico : null} />{!temporadas.length&&(t.memoriaJogador?.auxiliar||t.memoriaJogador?.rival)&&<p className="mt-rival">{t.memoriaJogador.auxiliar&&<span>🤝 Auxiliar: <strong>{t.memoriaJogador.auxiliar.nome}</strong> ({t.memoriaJogador.auxiliar.origem==='dupla'?'ex-parceiro em campo':'seu mentor da base'}) · moral +3. </span>}{t.memoriaJogador.rival&&<span>⚔️ <strong>{t.memoriaJogador.rival.nome}</strong>, seu rival de geração, também virou técnico.</span>}</p>}<NoticiasElenco noticias={t.noticiasElenco} destaque={personagemDestaqueTecnico(t)} />
            </details></>
          : agendaAberta ? <><h2>Temporada em andamento</h2><p>Conclua as campanhas antes de escolher o próximo trabalho. Suas escolhas e resultados estão salvos.</p><button className="ct-primary" onClick={()=>setCopasAbertas(true)}>Retomar copas<span>→</span></button>{onCalendario&&<div className="cal-pulos ct-pulos-copas"><button type="button" disabled={simulando} onClick={()=>acaoCalendario({modo:'pular'})}>Pular próxima partida<small>Estratégia padrão</small></button><button type="button" disabled={simulando} onClick={()=>acaoCalendario({modo:'ate',data:Infinity})}>Simular até o fim da temporada<small>Sem paradas</small></button></div>}</>
          : faseResultado ? <>{clubeApresentacao&&<CenarioDiamond id={chegadaEstadioDiamond?'r33-chegada-estadio':'r24-apresentacao-treinador'}/>}{ultima&&<section className="ct-v6-resumo ct-annual-result" aria-label="Resultados da última temporada">
  <span className="ct-eyebrow">TEMPORADA {ultima.ano} · ENCERRADA</span>
  <div className="ct-annual-club"><Escudo nome={ultima.clube} size={46}/><h3>{ultima.clube}</h3></div>
  {ultima.tipoEquipe!=='selecao'&&<div className="ct-v6-liga"><TacaCompeticao tipo="liga" nome={competicaoTemporadaTecnico(ultima)} size={36}/><strong>{competicaoTemporadaTecnico(ultima)}</strong><b>{Number.isFinite(ultima.posicao)?ultima.posicao+'º':'—'} · {ultima.pontos??'—'} pts</b></div>}
  <div className="ct-annual-stats">{[[ultima.vitorias,'V'],[ultima.empates,'E'],[ultima.derrotas,'D']].map(([valor,rotulo])=><div key={rotulo}><strong>{valor??'—'}</strong><span>{rotulo}</span></div>)}</div>
  {!!conquistasUltima.length&&<div className="ct-annual-trophies" aria-label="Títulos da temporada">{conquistasUltima.map(nome=><button type="button" key={nome} onClick={()=>abrirConquistas(gruposConquistas.find(g=>g.nome===nome||g.conquistas.some(c=>c.nome===nome))?.id??null)}><TacaCompeticao nome={nome} tipo={competicaoDoTitulo(nome).tipo} size={54}/><span>{nome}</span></button>)}</div>}
  {ultima.acesso&&<p className="ct-positive">↑ Acesso de divisão</p>}{ultima.rebaixado&&<p className="ct-warning">↓ Rebaixamento</p>}
  {ultima.objetivo&&<p className={ultima.cumpriuObjetivo?'ct-positive':'ct-warning'}>Meta: {ultima.objetivo} · {ultima.cumpriuObjetivo?'cumprida':'não cumprida'}</p>}
  <div className="ct-v6-confianca"><span>Diretoria: {t.diretoria??60}%</span><span>Torcida: {t.torcida??55}%</span></div>
  {ultima.avaliacaoDiretoria&&!ultima.avaliacaoDiretoria.pendente&&<div className="ct-annual-board-feedback" aria-label="Avaliação da diretoria"><strong>{ultima.avaliacaoDiretoria.demitido?'Fim do vínculo': 'Avaliação da diretoria'}</strong><p>{ultima.avaliacaoDiretoria.motivo}</p></div>}
  {!!ultima.torneios?.length&&<div className="ct-annual-cups">{ultima.torneios.map((cp,i)=><div key={cp.nome+'-'+i}><TacaCompeticao nome={cp.nome} tipo={cp.tipo||competicaoDoTitulo(cp.nome).tipo} size={23}/><span>{cp.nome}</span><strong>{cp.faseUsuario||'—'}</strong></div>)}</div>}
  <details className="ct-annual-advanced"><summary>Ver detalhes da temporada</summary><PopUpResumo temporada={ultima} metasNovas={metasNovas} rival={t.rivalTecnico} embutido/><CampanhasTemporada torneios={ultima.torneios||[]}/></details>
</section>}{semClube&&t.ultimaSaida?.motivo==='pedido-demissao'&&<p className="ct-warning">{t.ultimaSaida.clausulaRebaixamento?`Você acionou a cláusula de rebaixamento e deixou o ${t.ultimaSaida.clube} com indenização. Sua carreira como treinador continua.`:`Você deixou o comando de ${t.ultimaSaida.clube} por decisão própria. Sua carreira como treinador continua.`}</p>}<h2>{semClube ? 'Propostas de trabalho' : 'Seu próximo projeto'}</h2>{t.motorTecnicoVersao===2&&<button className="ct-prep-optional" onClick={()=>mudarAbaCentro('tecnicos')}>Buscar oportunidades no mercado →</button>}<p>{semClube ? 'Um ciclo terminou. Escolha um novo projeto para continuar sua carreira.' : 'Chegaram ofertas depois da última temporada. Clubes e seleções têm vínculos exclusivos. Aceite uma oferta ou mantenha seu trabalho atual.'}</p><div className="ct-offers">{t.propostas?.map(p => <CartaoClube key={p.nome} nome={p.nome} liga={p.liga} pais={p.pais} nivel={p.elenco} salario={p.salario} rotulo={p.tipo === 'selecao' ? 'Comandar seleção' : 'Assinar com'} detalhe={riscosIdolatriaTecnico(t,p.nome).length ? 'Rival de um clube onde você é ídolo' : (t.rupturasIdolo||[]).some(r=>r.clube===p.nome)?'Retorno sem benefícios de ídolo':vinculoAtivoTecnico(t,p.nome)?.idolatria?'Retorno de ídolo':p.motivo||null} disabled={simulando} onClick={() => iniciarProposta(p.nome)} />)}{!semClube && <CartaoClube nome={t.clube} liga={t.liga} pais={t.pais} rotulo="Ficar no" atual disabled={simulando} onClick={continuar} />}</div>{!!t.propostas?.length&&<details className="ct-annual-advanced"><summary>Negociar condições do contrato (opcional)</summary><div className="ct-decisions">{t.propostas.map(p=><button type="button" key={p.nome} disabled={simulando} onClick={()=>iniciarProposta(p.nome,false,true)}><strong>Negociar com {p.nome}</strong><span>Salário, metas e cláusulas</span></button>)}</div></details>}{semClube && <AnoSabatico ocupado={simulando} temPropostas={!!t.propostas?.length} onEscolher={op => executar(() => onEsperar?.(op))} />}{ultima?.reencontroMentor&&<p className="ct-quick-promise">{ultima.reencontroMentor.nome} · {ultima.reencontroMentor.clube}. {ultima.reencontroMentor.texto} Personagem fictício.</p>}</>
          : <p>Carreira indisponível.</p>}
          {simulando && <div className="ct-simulating" role="status"><Bola3D size={40} /><strong>{t.fase === 'parada' ? 'Voltando a campo…' : emCalendario||agendaAberta ? 'Avançando o calendário…' : 'Simulando a temporada…'}</strong></div>}
          {erroProposta && <p role="status" className="ct-warning">A proposta de {erroProposta} foi recusada. Escolha outra opção.</p>}
          {erroSimulacao && <p role="alert" className="ct-warning">{erroSimulacao}</p>}
        </div>

      {historiaCompleta&&<>{!emCalendario&&<BlocosCentral parte="passos" {...blocos}/>}{ficha}</>}
      <TrajetoriaCentro temporadas={temporadas} idadeInicio={idadeInicio} aberta={aberta} setAberta={setAberta} encerrada={encerrada} atualRef={atualRef} idade={idade} simulando={simulando} primeira={primeira} faseResultado={faseResultado} t={t} historico={historico}/>
      {historiaCompleta&&<BlocosCentral parte="mundo" {...blocos}/>}
    </div>}
    {abaCentro==='tecnicos'&&<CentralTecnicosIA c={c} encerrada={encerrada} ocupado={simulando} onCandidatar={nome=>executar(()=>onCandidatarTecnico?.(nome))} onProposta={nome=>iniciarProposta(nome,false,true)}/>}
    {abaCentro!=='geral'&&abaCentro!=='tecnicos'&&<ConteudoCentro key={abaCentro} c={c} treino={treino} calendario={{dados:dadosLiga,ocupado:simulando||!!janelaMercado,ativo:emCalendario,onAcao:acaoCalendario,onAbrirJogo:tipo=>['liga','playoff'].includes(tipo)?abrirLiga():abrirCopa()}} secaoElenco={secaoElenco} onSecaoElenco={setSecaoElenco} onFormacao={onFormacao} onScoutingHistoria={onScoutingHistoria} onConvivenciaHistoria={onConvivenciaHistoria} onPreliminarF12={onPreliminarF12} aba={abaCentro} historico={historico} titulos={titulos} onVoltar={irParaDecisao} onRetomar={()=>setCopasAbertas(true)} onElenco={abrirElenco} podeNegociar={podeNegociarElenco} onNegociarElenco={onNegociarElenco} onCampanha={setCampanhaAberta} onHistorico={()=>mudarAbaCentro('carreira')} onConquistas={()=>abrirConquistas(null)}/>}
    {abaCentro==='carreira'&&<TrajetoriaCentro temporadas={temporadas} idadeInicio={idadeInicio} aberta={aberta} setAberta={setAberta} encerrada={encerrada} atualRef={atualRef} idade={idade} simulando={simulando} primeira={primeira} faseResultado={faseResultado} t={t} historico={historico}/>}
      </div>
    </div>
    {encerrada&&<MuseuFimCarreira c={c} chaveSave={chaveSave} fase="treinador"/>}
    <footer className="ct-footer">{!encerrada&&!primeira&&!semClube&&t.clube&&onPedirDemissao&&<button type="button" disabled={simulando} onClick={()=>setDemissaoAberta(true)}>Pedir demissão</button>}{!encerrada&&onAposentar&&<button type="button" onClick={()=>setAposentadoriaAberta(true)}>Aposentar como treinador</button>}<button type="button" disabled={simulando} onClick={onLegado}>{rotuloLegado}</button><button type="button" onClick={onSair}>Voltar ao início</button></footer>
  </div>;
}

export default function CarreiraTecnico(props) {
  const t=props.c.tecnico;
  return <JanelasHistoria.Provider value={t?.modalidade==='historia'&&t.motorTecnicoVersao===2}><CarreiraTecnicoTela {...props}/></JanelasHistoria.Provider>;
}
