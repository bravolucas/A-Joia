import React, { useEffect, useRef, useState } from 'react';
import TextoComLinks from '../historia/TextoComLinks.jsx';
import { desafiosDaTemporada, ovrDe } from './rapido.js';
import './DesafioTemporada.css';
import CenaFotografica from '../comum/CenaFotografica.jsx';
import {cenaTreino} from '../comum/direcaoCenas.js';

const riscos = { baixo: 'Risco baixo', medio: 'Risco médio', alto: 'Tudo ou nada' };
const pontos = n => `${n > 0 ? '+' : ''}${n}`;
const DURACAO_REVELACAO = 1800;
function useRevelacao(resultado) {
  const inicio = resultado?.animacaoInicio;
  const [reduzir, setReduzir] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [pulado, setPulado] = useState(null);
  const [frame, setFrame] = useState({ inicio: null, progresso: 1 });
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const atualizar = () => setReduzir(media.matches);
    media.addEventListener('change', atualizar);
    return () => media.removeEventListener('change', atualizar);
  }, []);
  const progresso = !inicio || reduzir || pulado === inicio ? 1
    : frame.inicio === inicio ? frame.progresso : Math.min(1, Math.max(0, (Date.now() - inicio) / DURACAO_REVELACAO));
  useEffect(() => {
    if (!inicio || reduzir || pulado === inicio) return undefined;
    let raf;
    const animar = () => {
      const p = Math.min(1, Math.max(0, (Date.now() - inicio) / DURACAO_REVELACAO));
      setFrame({ inicio, progresso: p });
      if (p < 1) raf = requestAnimationFrame(animar);
    };
    raf = requestAnimationFrame(animar);
    return () => cancelAnimationFrame(raf);
  }, [inicio, reduzir, pulado]);
  return { progresso, revelar: () => setPulado(inicio) };
}

function RevelacaoDesafio({ resultado, progresso }) {
  const chances = resultado.chances || [];
  if (!chances.length) return null;
  const idx = resultado.idx ?? 0;
  const alvo = (chances.slice(0, idx).reduce((n, c) => n + c.p, 0) + chances[idx].p / 2) * 100;
  const posicao = progresso >= 1 ? alvo : ((300 + alvo) * (1 - (1 - progresso) ** 3)) % 100;
  return <div className={`dt-sorteio ${progresso >= 1 ? 'dt-revelado' : ''}`}>
    <div className="dt-sorteio-titulo"><span role="status">{progresso < 1 ? 'Revelando resultado…' : 'Resultado confirmado'}</span><span>{progresso < 1 ? 'Acompanhe a indicação' : `${Math.round(chances[idx].p * 100)}% de chance`}</span></div>
    <div className="dt-arena-revelacao"><div className="dt-indicador dt-bola-revelacao" aria-hidden="true" style={{transform:`rotate(${progresso*720}deg) scale(${1+Math.sin(progresso*Math.PI)*.12})`}}><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" fill="#efe4c8"/><path d="m30 15 14 10-5 17H21l-5-17Z" fill="#173626"/><path d="m30 3 0 12M4 22l12 3M13 51l8-9M47 51l-8-9M56 22l-12 3" stroke="#173626" strokeWidth="3"/></svg></div><div className="dt-cartas-resultado">{chances.map((c,i)=>{const ativo=progresso>=1?i===idx:i===Math.floor(posicao/100*chances.length);return <div key={i} className={`dt-carta-resultado ${ativo?'dt-carta-ativa':''} ${progresso>=1&&i===idx?'dt-carta-confirmada':''} ${c.d<0?'dt-carta-perda':''}`}><small>{progresso>=1&&i===idx?'SEU RESULTADO':c.d>0?'EVOLUÇÃO':c.d<0?'RISCO':'ESTÁVEL'}</small><strong>{pontos(c.d)}</strong><span>OVR</span><b>{Math.round(c.p*100)}% de chance</b></div>;})}</div></div>
    <div className="dt-sorteio-legenda">{chances.map((c,i) => <span key={i} className={progresso>=1&&i===idx?'dt-faixa-escolhida':''}>{pontos(c.d)} OVR <b>{Math.round(c.p*100)}%</b></span>)}</div>
  </div>;
}

export default function DesafioTemporada({ c, resultado, onEscolher, onContinuar, onRevelado }) {
  const raiz = useRef(null);
  const { progresso, revelar } = useRevelacao(resultado);
  const animando = progresso < 1;
  // Sinal exclusivamente visual: somente depois da revelação real, inclusive ao pular.
  useEffect(() => { if (resultado && !animando) onRevelado?.(resultado); }, [resultado, animando, onRevelado]);
  const contagem = Math.max(0, (progresso - .55) / .45);
  const nivel = resultado ? Math.round(resultado.ovrAntes + (resultado.ovrDepois - resultado.ovrAntes) * (1 - (1 - contagem) ** 3)) : 0;
  useEffect(() => {
    if (!resultado) return;
    const el=raiz.current,cabecalho=el?.closest('.rp')?.querySelector(':scope > header');
    const ajustar=()=>el?.style.setProperty('--altura-cabecalho',`${cabecalho?.getBoundingClientRect().height||0}px`);
    ajustar();const obs=new ResizeObserver(ajustar);if(cabecalho)obs.observe(cabecalho);
    el?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
    return()=>obs.disconnect();
  }, [resultado]);
  return <section ref={raiz} tabIndex={-1} className={`dt ${resultado?'dt-em-resultado':''}`} aria-label={`Desafio da temporada ${c.ano}`}>
    <header className="dt-header"><span>DESAFIO DA TEMPORADA</span><span>{resultado ? (animando ? 'Revelando…' : 'Concluído') : `Nível atual ${ovrDe(c)}`}</span></header>
    {resultado ? <>
      <div className="dt-resultado">
        <span className="dt-etapa">SUA ESCOLHA</span><h2>{resultado.nome}</h2>
        <RevelacaoDesafio resultado={resultado} progresso={progresso} />
        <div className={`dt-evolucao ${!animando ? 'dt-evolucao-final' : ''}`}><div><span>Antes</span><strong>{resultado.ovrAntes}</strong></div><span className="dt-transicao" aria-hidden="true"><i/><i/><i/></span><div><span>{animando ? 'Evolução' : 'Agora'}</span><strong data-testid="desafio-ovr-atual" aria-live="off">{nivel}</strong></div><b className={resultado.d < 0 ? 'dt-perda' : ''}>{animando ? '…' : `${pontos(resultado.d)} OVR`}</b></div>
        <div className="dt-detalhes" style={{ visibility: animando ? 'hidden' : 'visible' }} aria-hidden={animando}>
          <p>{resultado.txt}</p>
          {resultado.efeitos?.length > 0 && <ul className="dt-efeitos">{resultado.efeitos.filter(e => !/OVR$/.test(e.txt)).map(e => <li key={e.txt}><TextoComLinks>{e.txt}</TextoComLinks></li>)}</ul>}
        </div>
      </div>
      <footer className="dt-footer"><button onClick={animando ? revelar : onContinuar}>{animando ? 'Pular animação' : 'Continuar para o treino'} <span aria-hidden="true">→</span></button><p>{animando ? 'Você pode acompanhar a animação ou revelar agora.' : 'O resultado já foi salvo. Agora prepare a temporada.'}</p></footer>
    </> : <>
      <h2>Como você quer evoluir?</h2><p className="dt-intro">Escolha uma abordagem. Compare as chances de ganhar ou perder pontos de nível.</p>
      <div className="dt-opcoes">{desafiosDaTemporada(c).map((o,ordem) => <button key={o.id} onClick={() => onEscolher(o.id)} aria-label={`Escolher ${o.nome}`}>
        <CenaFotografica className="dt-opcao-foto" cena={cenaTreino(o,c.posicao)}/><span className="dt-opcao-conteudo"><span className="dt-risco"><b>0{ordem+1}</b>{riscos[o.faixa]}</span><strong>{o.nome}</strong><span className="dt-descricao">{o.texto}</span>
        <span className="dt-probabilidade" aria-hidden="true">{o.chances.map((x,i)=><i key={i} style={{flex:x.p}} className={x.d>0?'dt-prob-ganho':x.d<0?'dt-prob-perda':''}/>)}</span><span className="dt-chances">{o.chances.map((x,i) => <span key={i} className={x.d < 0 ? 'dt-chance-perda' : x.d > 0 ? 'dt-chance-ganho' : ''}>{pontos(x.d)} OVR <b>{Math.round(x.p * 100)}%</b></span>)}</span>
        <span className="dt-escolher">Escolher <svg viewBox="0 0 20 20" aria-hidden="true" width="15" height="15"><path d="M4 16 16 4M5 4h11v11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg></span></span>
      </button>)}</div>
      <button className="dt-recusar" onClick={() => onEscolher(null)}>Não arriscar este ano</button>
    </>}
  </section>;
}
