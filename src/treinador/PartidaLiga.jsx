import CenarioDiamond from '../comum/diamond/CenarioDiamond.jsx';
import {PainelPartidaHistoria} from './PainelPartidaHistoria.jsx';
import {CartasEstrategia,Revelacao} from './CartasEstrategia.jsx';
import ResumoPartida,{ParticipacaoJogador} from '../comum/ResumoPartida.jsx';
import ResumoHistoria from './ResumoHistoria.jsx';
import {miniClassificacaoLiga} from './miniClassificacaoLiga.js';
import {coresDaPartida} from '../comum/coresPartida.js';
import SimulacaoCopa from './SimulacaoCopa.jsx';
import {TEMPO_PRE_RESULTADO_COPA} from './narrativaCopa.js';
import React,{useEffect,useRef,useState} from 'react';
import {JanelaTreinador,Escudo} from './uiTreinador.jsx';
import {INTERVENCOES_TECNICO} from './tecnico.js';
import {TacaCompeticao} from '../comum/trofeus.jsx';
import CenaFotografica from '../comum/CenaFotografica.jsx';
import LinkEntidade from '../historia/LinkEntidade.jsx';


import {rotuloDia} from '../competicoes/calendarioCopas.js';
import './CopaEscolha.css';

import {temaLiga} from '../competicoes/temasLigas.js';
import {imagemLogoLiga} from '../competicoes/logosLigas.js';
const logosLocais=import.meta.glob('../../arte/ligas/logos/*.png',{eager:true,query:'?url',import:'default'});
import './PartidaLiga.css';
import './JogoTema.css';
import './MomentosPartida.css';
import {corCompeticao} from '../competicoes/corCompeticao.js';
import {dataPorExtenso} from '../competicoes/calendarioCopas.js';
import PlanoAtlas from '../jogador/PlanoAtlas.jsx';
import {cenarioLocalDiamond} from '../comum/diamond/registroCenariosDiamond.js';
import {idEstadioIlustrativoDiamond} from '../comum/diamond/estadiosDiamond.js';
import {diamondPreviewAtivo} from '../comum/diamond/visualDiamond.js';
export {temaLiga} from '../competicoes/temasLigas.js';
const riscos={manter:'Risco moderado',atacar:'Mais exposição',proteger:'Menor exposição'};
const cartas=INTERVENCOES_TECNICO.map(op=>({...op,risco:riscos[op.id]}));

// Preserve a local emblem even offline. A missing or delayed remote asset
// cannot block a tactical decision or the saved match result.
function EmblemaLiga({id,nome}){
 const local=logosLocais[`../../arte/ligas/logos/${id}.png`];
 const src=local||imagemLogoLiga(id);
 const [estado,setEstado]=useState('carregando');
 return <span className="liga-emblema" data-emblema={estado}>
  {(!src||estado!=='pronto')&&<TacaCompeticao nome={nome} tipo="liga" size={62}/>}
  {src&&estado!=='erro'&&<img className="liga-emblema-img" src={src} alt={`Marca da competição ${nome}`} referrerPolicy="no-referrer" decoding="async" onLoad={()=>setEstado('pronto')} onError={()=>setEstado('erro')}/>}
 </span>;
}
const COLUNAS_LIGA=[['jogos','J','Jogos'],['vitorias','V','Vitórias'],['empates','E','Empates'],['derrotas','D','Derrotas'],['golsPro','GP','Gols pró'],['golsContra','GC','Gols contra'],['saldoGols','SG','Saldo de gols'],['pontos','PTS','Pontos']];
function valorColunaLiga(l,campo){
 const valor=l[campo];
 if(Number.isFinite(valor))return valor;
 if(campo==='saldoGols'&&Number.isFinite(l.golsPro)&&Number.isFinite(l.golsContra))return l.golsPro-l.golsContra;
 return '—';
}
// Classificação ao vivo (ideia do LigaFoot): seta de quem subiu ou caiu na rodada.
function VariacaoPosicao({antes,agora}){
 if(!Number.isFinite(antes)||antes===agora)return null;
 const subiu=agora<antes,n=Math.abs(antes-agora);
 return <span className="liga-mini-variacao" data-direcao={subiu?'subiu':'caiu'} aria-label={`${subiu?'Subiu':'Caiu'} ${n} ${n===1?'posição':'posições'}`} title={`Antes: ${antes}º`}>{subiu?'▲':'▼'}{n}</span>;
}
export function MiniClassificacao({dados,resultado}){
 const [completa,setCompleta]=useState(false);
 const resumo=miniClassificacaoLiga(dados.tabela,dados.clube);
 if(!resumo)return null;
 const {minha,linhas}=resumo;
 const todas=(dados.tabela||[]).filter(x=>x?.nome&&Number.isFinite(x.posicao)).slice().sort((a,b)=>a.posicao-b.posicao);
 const exibidas=completa?todas:linhas;
 const colunas=completa?COLUNAS_LIGA:COLUNAS_LIGA.filter(([c])=>c==='jogos'||c==='pontos');
 return <section className="liga-mini-tabela" aria-label="Classificação atual da liga" data-completa={completa}>
  <header className="liga-mini-posicao">
   <div><small className="liga-classificacao-titulo"><svg viewBox="0 0 20 20" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M2 11h4v7H2zM8 6h4v12H8zM14 2h4v16h-4z"/></svg> CLASSIFICAÇÃO · {resultado?'APÓS A RODADA':'ANTES DA PARTIDA'}</small><strong>{`${minha.posicao}º`} <span>lugar</span>{resultado&&<VariacaoPosicao antes={(dados.posicoesAntes||resultado.posicoesAntes)?.[minha.nome]} agora={minha.posicao}/>}</strong></div>
   <div className="liga-mini-campanha"><span><b>{minha.pontos}</b> pontos</span><span><b>{minha.jogos}{dados.totalJogos?`/${dados.totalJogos}`:''}</b> jogos</span></div>
  </header>
  {completa&&<p className="liga-tabela-dica">Deslize a tabela para consultar todas as estatísticas.</p>}
  <div className="liga-mini-scroll" tabIndex={completa?0:undefined} role={completa?'region':undefined} aria-label={completa?'Área de rolagem da classificação completa':undefined}>
  <div className="liga-mini-grade" role="table" aria-label={completa?'Classificação completa':'Posições próximas ao seu clube'}>
   <div className="liga-mini-linha liga-mini-cabecalho" role="row"><span role="columnheader">POS.</span><span role="columnheader">CLUBE</span>{colunas.map(([campo,rotulo,nome])=><span key={campo} role="columnheader" title={nome} aria-label={nome}>{rotulo}</span>)}</div>
   <div role="rowgroup">{exibidas.map(l=><div className="liga-mini-linha" role="row" key={l.nome} data-meu={l.nome===minha.nome}><span className="liga-mini-num liga-mini-ranking" role="cell">{`${l.posicao}º`}</span><span className="liga-mini-clube" role="cell"><Escudo nome={l.nome} size={23}/><span className="liga-mini-nome"><LinkEntidade tipo="clube" nome={l.nome}/><VariacaoPosicao antes={resultado?(dados.posicoesAntes||resultado.posicoesAntes)?.[l.nome]:undefined} agora={l.posicao}/></span>{l.nome===minha.nome&&<span className="liga-mini-voce" aria-label="Seu clube">SEU CLUBE</span>}</span>{colunas.map(([campo])=>campo==='pontos'?<strong key={campo} className="liga-mini-num" role="cell">{valorColunaLiga(l,campo)}</strong>:<span key={campo} className="liga-mini-num" role="cell">{valorColunaLiga(l,campo)}</span>)}</div>)}</div>
  </div></div>
  {todas.length>linhas.length&&<button type="button" className="liga-tabela-expandir" aria-expanded={completa} onClick={()=>setCompleta(v=>!v)}>{completa?'Ver classificação resumida':'Ver classificação completa'} <span aria-hidden="true">{completa?'−':'→'}</span></button>}
 </section>;
}
export default function PartidaLiga({signature=false,tematica=false,dados,resultado,ocupado,onEscolher,onFechar,modoJogador=true,preparoRodada=null,manual=null,manualDisponivel=false,chaveManual=null,onManual=null}){
 const atlas=signature&&modoJogador;
 const Planos=atlas||tematica?PlanoAtlas:CartasEstrategia;
 const {clube,nomeLiga,ano,proximo:p}=dados,cena=temaLiga(nomeLiga,dados.ligaId),tema=tematica?{...cena,cor:corCompeticao(nomeLiga,dados.ligaId)}:cena;
 const adv=typeof p?.adversario==='string'?{nome:p.adversario,casa:p.casa,forca:p.forca}:p?.adversario,mandante=resultado?.casa||(adv?.casa?clube:adv?.nome),visitante=resultado?.fora||(adv?.casa?adv?.nome:clube);
 const rodada=resultado?.rodada??p?.rodada,data=resultado?.data??p?.data;
 const forcaCasa=resultado?resultado.forcaCasa:mandante===clube?dados.forca:adv?.forca;
 const forcaFora=resultado?resultado.forcaFora:visitante===clube?dados.forca:adv?.forca;
 const forcas=[forcaCasa,forcaFora];
 const idEstadio=diamondPreviewAtivo()?idEstadioIlustrativoDiamond(tema.id):null;
 const estadioIlustrativo=idEstadio?cenarioLocalDiamond(idEstadio,null):null;
 // Vestiário só nas ligas sem cenário dedicado e apenas antes da partida.
 const vestiarioDiamond=diamondPreviewAtivo()&&!idEstadio&&!resultado?cenarioLocalDiamond('r04-vestiario-prejogo',null):null;
 const cenarioPreJogo=estadioIlustrativo||vestiarioDiamond;


 const revelacao=resultado?.probabilidades?{nome:INTERVENCOES_TECNICO.find(op=>op.id===(resultado.estrategia||'manter'))?.nome||'Manter o plano',probabilidades:resultado.probabilidades,projecaoInicial:!!resultado.dinamicaHistoria}:null;
 const lock=useRef(false);
 const playoff=resultado?.playoff|| (p?.tipo==='playoff'?p:null);
 const cinematica=(dados.simulacaoLiga==='principais'||!!playoff)&&!!resultado;
 const faseLiga=!playoff&&(resultado?resultado.fase:p?.fase);
 const rotuloPartida=playoff?`Playoff de acesso · ${playoff.fase==='ida'?'Jogo de ida':'Jogo de volta'}`:faseLiga||`Rodada ${rodada}`;
 const reduzir=typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const [animar,setAnimar]=useState(()=>cinematica&&!reduzir);
 useEffect(()=>{if(!animar)return;const t=setTimeout(()=>setAnimar(false),TEMPO_PRE_RESULTADO_COPA);return()=>clearTimeout(t);},[animar]);

 const escolher=async id=>{if(ocupado||lock.current)return;lock.current=true;try{await onEscolher(id);}finally{lock.current=false;}};
 const titulo=playoff?.confronto?(playoff.confronto.classificado===clube?'ACESSO CONQUISTADO!':'ACESSO NÃO CONQUISTADO'):resultado?.resultado==='V'?'VITÓRIA!':resultado?.resultado==='D'?'DERROTA':'EMPATE';
 return <JanelaTreinador titulo={atlas||tematica?(resultado&&!animar?"Pós-jogo":"Dia de jogo"):`Liga em jogo · ${nomeLiga}`} rotulo={`Liga em jogo · ${nomeLiga}`} onFechar={()=>{if(!ocupado&&!animar)onFechar();}} classe={`cce-modal liga-transmissao cce-liga-${tema.id}${signature?" sig-partida":""}${atlas?" atlas-jogo":""}${tematica?" jogo-tema":""}`}>
  <div className="cce-corpo liga-corpo" style={{'--cce-cor':tema.cor,'--cce-fundo':tema.fundo,'--liga-sec':tema.secundaria,...coresDaPartida(mandante,visitante,resultado?.corCasa,resultado?.corFora)}} data-tema={tema.id} data-motivo={tema.motivo==='orbitas'?'orbita':tema.motivo} data-identidade-liga={tema.motivo} data-resultado={!!resultado} aria-busy={ocupado||animar}>
   <CenaFotografica className="cce-foto" cena={tema.cena}/><div className="cce-ambiente" aria-hidden="true"><i/><i/><i/><i/><i/></div>
   <div className="liga-luz-cena" aria-hidden="true"/><div className="cce-topo liga-cabecalho">{tematica?<TacaCompeticao nome={nomeLiga} tipo="liga" size={70}/>:<EmblemaLiga key={tema.id} id={tema.id} nome={nomeLiga}/>}<div className="liga-identidade"><small>{modoJogador?'MODO HISTÓRIA':'MODO TREINADOR'} · TEMPORADA {ano}</small><h2><LinkEntidade tipo="competicao" nome={nomeLiga}/></h2><p>{rotuloPartida}{(signature||tematica)&&!playoff&&!faseLiga&&(dados.totalJogos||p?.total)?` de ${dados.totalJogos||p.total}`:""}{signature&&playoff?" · Decisão de acesso":""}{Number.isFinite(data)?` · ${tematica?dataPorExtenso(data):rotuloDia(data,ano)}`:''}</p></div>{tematica?<span className="jogo-tema-selo">{playoff?'Mata-mata':'Liga'}</span>:<span className="liga-selo-transmissao" aria-hidden="true"><i/> {tema.sigla}</span>}</div>
   {resultado&&!animar&&<div className={`liga-placar-topo cce-resultado ${resultado.resultado==='V'?'cce-venceu':resultado.resultado==='D'?'cce-perdeu':'cce-empatou'}`} aria-label="Placar final"><small>FIM DE JOGO · {rotuloPartida}</small><div className="cce-placar"><div className="liga-time-placar" data-lado="casa"><Escudo nome={mandante} size={76}/><small>MANDANTE</small><strong><LinkEntidade tipo="clube" nome={mandante}/></strong><span className="liga-forca" data-lado="casa" aria-label={`Força de ${mandante}`}>Força <strong>{Number.isFinite(forcaCasa)?Math.round(forcaCasa):'—'}</strong></span></div><strong>{resultado.golsCasa}<i>:</i>{resultado.golsFora}</strong><div className="liga-time-placar" data-lado="fora"><Escudo nome={visitante} size={76}/><small>VISITANTE</small><strong><LinkEntidade tipo="clube" nome={visitante}/></strong><span className="liga-forca" data-lado="fora" aria-label={`Força de ${visitante}`}>Força <strong>{Number.isFinite(forcaFora)?Math.round(forcaFora):'—'}</strong></span></div></div><h3>{titulo}</h3></div>}
   {resultado&&!animar&&modoJogador&&!playoff&&<section className="liga-participacao" aria-label="Desempenho individual"><h4>{atlas?'SEU DESEMPENHO':'SUA PARTICIPAÇÃO NA PARTIDA'}</h4><ParticipacaoJogador lances={resultado.lances}/></section>}
   <div className="cce-agenda"><span>Calendário da temporada</span><b>{Number.isFinite(data)?rotuloDia(data,ano):`Rodada ${rodada}`}</b><span>{playoff||faseLiga?rotuloPartida:`Rodada ${rodada}${dados.totalJogos||p?.total?` de ${dados.totalJogos||p.total}`:''}`}</span></div>
   {!resultado&&<div className="liga-faixa-rodada"><span>{rotuloPartida}</span><span>{playoff?'DECISÃO DE ACESSO':'TEMPORADA '+ano}</span></div>}
   {playoff&&<div className="cce-pressao"><strong>{playoff.melhorCampanha}</strong> tem a vantagem do empate em pontos e saldo. {playoff.ida&&<p>Ida: {playoff.ida.casa} {playoff.ida.golsCasa} × {playoff.ida.golsFora} {playoff.ida.fora}</p>}{playoff.confronto&&<p>Agregado: {playoff.confronto.melhorCampanha} {playoff.confronto.agregado[playoff.confronto.melhorCampanha]} × {playoff.confronto.agregado[playoff.confronto.adversario]} {playoff.confronto.adversario}</p>}</div>}
   {(resultado?.motivoImportancia||!resultado&&dados.proximo?.motivoImportancia)&&<p className="cce-pressao">JOGO IMPORTANTE · {resultado?.motivoImportancia||dados.proximo?.motivoImportancia}</p>}
   <div className={animar?"cce-conteudo cce-oculto":"cce-conteudo"}>
   {!resultado&&manual&&<PainelPartidaHistoria manual={manual} ocupado={ocupado} onAcao={onManual}/>}
   {!resultado&&!manual&&<><div className="cce-confronto liga-duelo" data-cenario-estadio={cenarioPreJogo?"ilustrativo":undefined} data-cenario-prejogo={vestiarioDiamond?"vestiario":undefined} style={cenarioPreJogo?{"--dx-estadio-desktop":`url(${cenarioPreJogo.desktop})`,"--dx-estadio-mobile":`url(${cenarioPreJogo.mobile})`}:undefined}>{[mandante,visitante].map((n,i)=><React.Fragment key={i}>{i===1&&<b><small>{atlas?"":"DIA DE LIGA"}</small>{atlas&&!tematica?"VS":"×"}</b>}<div><Escudo nome={n} size={76}/><strong><LinkEntidade tipo="clube" nome={n}/></strong><span>{i===0?'Mandante':'Visitante'} · <span className="liga-forca" data-lado={i===0?'casa':'fora'} aria-label={`Força de ${n}`}>Força {Number.isFinite(forcas[i])?Math.round(forcas[i]):'—'}</span></span></div></React.Fragment>)}</div>
   <div className="cce-pressao cce-contexto-generico">QUAL VAI SER A SUA LEITURA DO JOGO?</div><p className="cce-situacao">{atlas&&!tematica?'Plano de jogo':'Como encarar esta rodada?'} <span>{preparoRodada?'Compare as projeções para este adversário.':atlas?'Escolha uma estratégia para jogar.':'As chances aparecem depois.'}</span></p>
   <Planos opcoes={preparoRodada?cartas.map(carta=>({...carta,risco:`${Math.round(preparoRodada[carta.id].vitoria*100)}% de vitória · projeção inicial` })):cartas} ocupado={ocupado} onEscolher={escolher}/>{manualDisponivel&&onManual&&<button type="button" className="ct-primary" disabled={ocupado} onClick={()=>onManual({modo:'iniciarManualHistoria',chave:chaveManual})}>Comandar partida · etapas de 15 min <span>→</span></button>}<div className="liga-classificacao-previa"><MiniClassificacao dados={dados} resultado={resultado}/></div></>}


   {resultado&&<div className={`cce-resultado ${resultado.resultado==='V'?'cce-venceu':resultado.resultado==='D'?'cce-perdeu':'cce-empatou'}`} role="status">{tematica?<ResumoHistoria jogo={resultado} usuario={clube} lances={modoJogador?resultado.lances:resultado.lances||{cronologia:resultado.cronologia}}/>:modoJogador&&!playoff?<ResumoPartida jogo={resultado} usuario={clube} lances={resultado.lances} mostrarParticipacao={false} separarTimes/>:<div className="cce-lances" aria-label="Desempenho da equipe"><small>DESEMPENHO DA EQUIPE</small><p><strong>{playoff?'Resultado do confronto de acesso':`${resultado.resultado==='V'?3:resultado.resultado==='E'?1:0} ponto(s) conquistado(s)`}</strong></p><p>{resultado.casa===clube?resultado.golsCasa:resultado.golsFora} gols marcados · {resultado.casa===clube?resultado.golsFora:resultado.golsCasa} sofridos</p><small>Estratégia: {INTERVENCOES_TECNICO.find(op=>op.id===resultado.estrategia)?.nome||'Manter o plano'}</small>{(resultado.lances?.cronologia||resultado.cronologia)&&<ResumoPartida jogo={resultado} usuario={clube} lances={resultado.lances||{cronologia:resultado.cronologia}} mostrarParticipacao={false} separarTimes/>}</div>}<small className="liga-registro">Resultado registrado · a temporada continua</small></div>}
   {resultado&&!animar&&resultado.resultado==='D'&&<CenarioDiamond id="r26-derrota-eliminacao"/>}
    {resultado&&<Revelacao dados={revelacao}/>}
   {resultado&&!animar&&<MiniClassificacao dados={dados} resultado={resultado}/>}
   </div>
   {animar&&resultado&&<div className="cce-cinematica cce-partida-inteira" aria-live="polite"><SimulacaoCopa reduzirMovimento={reduzir} plano={resultado.estrategia==='atacar'?'vertical':resultado.estrategia==='proteger'?'apoio':'entrelinhas'} resultado={{jogo:resultado}} usuario={clube}/><Revelacao dados={revelacao}/></div>}

  </div>
  {resultado&&<footer className="cce-rodape"><button className="ct-primary" disabled={ocupado||animar} onClick={onFechar}>Continuar temporada <span>→</span></button></footer>}
 </JanelaTreinador>;
}
