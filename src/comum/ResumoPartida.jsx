import {estatisticasBolasParadasF46} from '../simulacao/eventosBolasParadasF46.js';
import React from 'react';
import {coresDaPartida} from './coresPartida.js';
import {resumoPartida} from './cronologiaPartida.js';
import './ResumoPartida.css';
import EstatisticasPilotoHistoria from './EstatisticasPilotoHistoria.jsx';
import {placarCampoHistoria} from '../simulacao/regrasPartidaHistoria.js';
import {estatisticasFinalizacoes,pressaoPorPeriodoHistoria} from '../simulacao/finalizacoesHistoria.js';
import {revisoesVarHistoria} from '../simulacao/varHistoria.js';
import {atuacaoDoAtleta,goleirosDaFicha} from '../simulacao/lancesMundo.js';
const TIPOS={gol:'Gol',entrada:'Entrada em campo',substituicao:'Substituição',var:'VAR',amarelo:'Cartão amarelo',vermelho:'Cartão vermelho',recomposicao:'Recomposição',encerramento:'Interrupção',lesao:'Lesão',defesa:'Defesa',chance:'Chance',chute:'Chute',falta:'Falta',lance:'Lance'};
const ICONES={gol:'⚽',entrada:'↗',substituicao:'↔',var:'📺',amarelo:'🟨',vermelho:'🟥',lesao:'✚',defesa:'🛡',chance:'!',chute:'•',falta:'•',lance:'·'};

export function FichaEquipeHistoria({jogo}){
 const resumo=estatisticasFinalizacoes(jogo);
 const bolasParadas=estatisticasBolasParadasF46(jogo);
 const pressao=pressaoPorPeriodoHistoria(jogo);
 const revisoesVar=revisoesVarHistoria(jogo);
 const lado=jogo.escalacao?.clube===jogo.casa?0:1;
 const ficha=jogo.lancesAtletas?.[lado];
 return <>
  {resumo&&<section className="resumo-chances" aria-label="Estatísticas das finalizações">
   <header><strong>CHANCES CRIADAS</strong><small>xG: soma das probabilidades de gol das finalizações</small></header>
   <div className="resumo-chances-times">{resumo.map((r,i)=><div key={r.time} data-lado={i?'fora':'casa'}><strong>{r.time}</strong><dl><div><dt>Finalizações</dt><dd>{r.finalizacoes}</dd></div><div><dt>No alvo</dt><dd>{r.noAlvo}</dd></div><div><dt>xG</dt><dd>{r.xg.toFixed(2)}</dd></div></dl></div>)}</div>
  </section>}
  {revisoesVar.length>0&&<section className="resumo-var" aria-label="Revisões do VAR"><header><strong>VAR</strong><small>Lances revisados pela arbitragem de vídeo</small></header><ul>{revisoesVar.map((r,i)=><li key={i}><time>{r.minuto}′</time><span>{r.lance==='gol'?'⚽':'🟥'} {r.time} · {r.motivo}</span><b>{r.decisao}</b></li>)}</ul></section>}
  {pressao&&<section className="resumo-pressao" aria-label="Pressão por período"><header><strong>PRESSÃO POR PERÍODO</strong><small>xG de cada time a cada 15 minutos · <b data-lado="casa">{jogo.casa}</b> × <b data-lado="fora">{jogo.fora}</b></small></header>
   <ol>{pressao.map(b=><li key={b.inicio}><time>{b.inicio}′–{b.fim}′</time><div className="resumo-pressao-barra" title={`${jogo.casa} ${b.casa.toFixed(2)} · ${jogo.fora} ${b.fora.toFixed(2)}`}>{b.casa+b.fora>0&&<><span data-lado="casa" style={{width:`${Math.round(b.partCasa*100)}%`}}/><span data-lado="fora" style={{width:`${100-Math.round(b.partCasa*100)}%`}}/></>}</div><small>{b.casa.toFixed(2)} · {b.fora.toFixed(2)}</small></li>)}</ol>
  </section>}
  {bolasParadas&&<section className="resumo-chances" aria-label="Estatísticas de bolas paradas"><header><strong>BOLAS PARADAS</strong><small>Finalizações classificadas pelo piloto F4.6; não representam o total de cobranças.</small></header><div className="resumo-chances-times">{bolasParadas.map((r,i)=><div key={r.time} data-lado={i?'fora':'casa'}><strong>{r.time}</strong>{[['escanteios','Escanteios'],['faltas','Faltas']].map(([id,nome])=><React.Fragment key={id}><h4>{nome}</h4><dl><div><dt>Finalizações</dt><dd>{r[id].finalizacoes}</dd></div><div><dt>Gols</dt><dd>{r[id].gols}</dd></div><div><dt>xG</dt><dd>{r[id].xg.toFixed(2)}</dd></div></dl></React.Fragment>)}</div>)}</div></section>}
  {jogo.participantesHistoria?.length>0&&ficha&&<details className="resumo-ficha-equipe"><summary>Participação · {jogo.escalacao.clube}</summary>
   <div className="resumo-tabela-scroll"><table><caption>Jogadores que entraram em campo</caption><thead><tr><th scope="col">Atleta</th><th scope="col">Min</th><th scope="col">G</th><th scope="col">A</th><th scope="col">Nota</th></tr></thead><tbody>{jogo.participantesHistoria.map(p=>{
    const a=atuacaoDoAtleta(ficha,p.id);return <tr key={p.id}><th scope="row">{p.nome}<small>{p.vaga} · {p.titular?'Titular':`Entrou aos ${p.inicio}′`}{p.fim<(jogo.dinamicaHistoria?.encerramento?jogo.dinamicaHistoria.encerramento.minuto-1:jogo.prorrogacao?120:90)?` · ${p.expulso?'Expulso':p.lesionado?'Lesionado':'Saiu'} aos ${p.fim+1}′`:''}{a?.amarelos>0?` · 🟨 ${a.amarelos}`:''}{a?.vermelhos>0?' · 🟥':''}</small></th><td>{a?.minutos??'—'}</td><td>{a?.gols??0}</td><td>{a?.assistencias??0}</td><td>{Number.isFinite(a?.nota)?a.nota.toFixed(1):'—'}</td></tr>;
   })}</tbody></table></div>
   {goleirosDaFicha(ficha).map(g=><p key={g[0]} className="resumo-goleiro">{jogo.participantesHistoria.find(p=>p.id===g[0])?.nome}: {g[1]} defesa(s){g[2]?' · Sem sofrer gols':''}</p>)}
  </details>}
 </>;
}

export function ParticipacaoJogador({lances}){
 return <div className="resumo-partida-individual" aria-label="Sua participação na partida"><small>{!lances?'Participação não registrada':!lances.jogou?'Você não entrou em campo':lances.titular?'Titular':lances.titular===false&&Number.isFinite(lances.minutos)?`Entrou no segundo tempo · ${lances.minutos} minutos`:'Participação registrada'}</small>{lances&&<div><span><b>{lances.minutos??'—'}</b>Minutos</span><span><b>{lances.gols||0}</b>Gols</span><span><b>{lances.assist||0}</b>Assistências</span></div>}</div>;
}

export default function ResumoPartida({jogo,usuario,lances,penaltis=false,vencedor,mostrarParticipacao=true,separarTimes=true}){
 const resumo=resumoPartida(jogo,usuario,lances);
 if(!resumo)return null;
 const {eventos,semMinuto,completo}=resumo;
 return <section className={`resumo-partida${separarTimes?' resumo-partida-duelo':''}`} style={separarTimes?coresDaPartida(jogo.casa,jogo.fora,jogo.corCasa,jogo.corFora):undefined} aria-label="Resumo da partida" data-cronologia={completo?'completa':'parcial'}>
  <header className="resumo-partida-topo"><strong>LANCES DA PARTIDA</strong><small>{jogo.casa} · {jogo.fora}</small></header>
  {mostrarParticipacao&&<ParticipacaoJogador lances={lances}/>}
  {jogo.dinamicaHistoria?.encerramento&&<p className="resumo-partida-legado" role="status"><strong>{jogo.dinamicaHistoria.encerramento.antesDoInicio?'W.O. — partida não iniciada':`Partida interrompida aos ${jogo.dinamicaHistoria.encerramento.minuto}′`}</strong> · Placar de campo {placarCampoHistoria(jogo).golsCasa} × {placarCampoHistoria(jogo).golsFora}. Resultado administrativo {jogo.golsCasa} × {jogo.golsFora}. A diferença não gera gols individuais.</p>}
  <FichaEquipeHistoria jogo={jogo}/>
  <EstatisticasPilotoHistoria jogo={jogo}/>
  {jogo.dinamicaHistoria&&<p className="resumo-partida-legado">Cartões: {jogo.casa} · 🟨 {jogo.dinamicaHistoria.disciplina.filter(e=>e.time===jogo.casa&&e.tipo==='amarelo').length} 🟥 {jogo.dinamicaHistoria.disciplina.filter(e=>e.time===jogo.casa&&e.tipo==='vermelho').length} | {jogo.fora} · 🟨 {jogo.dinamicaHistoria.disciplina.filter(e=>e.time===jogo.fora&&e.tipo==='amarelo').length} 🟥 {jogo.dinamicaHistoria.disciplina.filter(e=>e.time===jogo.fora&&e.tipo==='vermelho').length}</p>}
  {jogo.dinamicaHistoria?.disciplina?.length>0&&<details className="resumo-partida-cartoes"><summary>Cartões e motivos</summary><ul>{[...jogo.dinamicaHistoria.disciplina].sort((a,b)=>a.minuto-b.minuto).map((e,i)=><li key={i}>{e.minuto}′ {e.tipo==='vermelho'?'🟥':'🟨'} {e.time} · {e.descricao}</li>)}</ul></details>}
  {jogo.escalacao?.titulares?.length>0&&<details>
    <summary>Escalação · {jogo.escalacao.clube}</summary>
    <ul>{jogo.escalacao.titulares.map(({vaga,jogador},i)=><li key={i}>{vaga} · {jogador?.nome||'Vaga aberta'}{Number.isFinite(jogador?.condicaoHistoria)?` · Condição inicial ${jogador.condicaoHistoria}%`:''}</li>)}</ul>
    {jogo.escalacao.lesionados?.length>0&&<><strong>Desfalques médicos nesta partida</strong><ul>{jogo.escalacao.lesionados.map(j=><li key={j.id}>{j.nome} · {j.posicao} · {j.diasRestantes} dia(s) estimado(s)</li>)}</ul></>}
    {jogo.escalacao.suspensos?.length>0&&<><strong>Desfalques por suspensão nesta partida</strong><ul>{jogo.escalacao.suspensos.map(j=><li key={j.id}>{j.nome} · {j.posicao} · {j.jogosRestantes} jogo(s) restante(s) antes da partida</li>)}</ul></>}
  </details>}
  {jogo.dinamicaHistoria?.manual&&<details><summary>Decisões do treinador durante a partida</summary>{jogo.dinamicaHistoria.intervencoes?.length?<ul>{jogo.dinamicaHistoria.intervencoes.map(e=><li key={e.minuto}>{e.minuto}′ · {({manter:'Manter plano',atacar:'Atacar',proteger:'Proteger'})[e.estilo]}</li>)}</ul>:<p>Plano inicial mantido.</p>}</details>}
  {!eventos.some(e=>e.tipo==='gol')&&jogo.golsCasa+jogo.golsFora===0&&<p className="resumo-partida-vazio">Nenhum gol na partida.</p>}
  {separarTimes&&<div className="resumo-duelo-cabecalho"><div data-lado="casa"><small>MANDANTE</small><strong>{jogo.casa}</strong></div><span aria-hidden="true">×</span><div data-lado="fora"><small>VISITANTE</small><strong>{jogo.fora}</strong></div></div>}
  <ol className="resumo-partida-lista">{eventos.map((e,i)=><li key={i} data-evento={e.tipo} data-lado={e.lado||'neutro'} data-participacao={e.participacao||'nenhuma'} className={e.participacao?'resumo-partida-destaque':''}>
   <time>{e.minuto}'</time><div className="resumo-evento">
    <span aria-hidden="true" className="resumo-partida-icone">{ICONES[e.tipo]||'·'}</span>
    <div className="resumo-evento-texto"><strong>{e.time||'Partida'}</strong><span className="resumo-tipo-evento">{TIPOS[e.tipo]||'Lance'}</span><span className="resumo-descricao-evento">{e.autor?`${e.autor.nome}${e.assistencia?` · Assistência de ${e.assistencia.nome}`:''}`:e.descricao|| (e.tipo==='entrada'?'Você entrou em campo':e.participacao==='gol'?'Seu gol':e.participacao==='assistencia'?'Gol · com sua assistência':'Gol')}</span>
    {['escanteio','falta'].includes(e.origemF46)&&<small className="resumo-evento-xg">Origem simulada: {e.origemF46==='escanteio'?'Escanteio':'Falta'}</small>}
    {Number.isFinite(e.xg)&&<small className="resumo-evento-xg">xG {e.xg.toFixed(2)}{e.desfecho==='defesa'?' · Defendida':e.desfecho==='fora'?' · Para fora':''}</small>}
    {completo&&e.tipo==='gol'&&<b className="resumo-partida-placar" aria-label={`Placar ${e.golsCasa} a ${e.golsFora}`}>{e.golsCasa} × {e.golsFora}</b>}</div>
   </div>
  </li>)}</ol>
  {!!semMinuto?.length&&<div className="resumo-partida-legado"><small>Gols sem minuto registrado (partida anterior)</small>{semMinuto.map(e=><p key={e.time}>{e.time}: {e.quantidade} {e.quantidade===1?'gol':'gols'}</p>)}</div>}
  {penaltis&&<div className="resumo-partida-penaltis"><strong>Decisão nos pênaltis</strong><span>{vencedor?`${vencedor} venceu a disputa.`:'Disputa de pênaltis.'} Não altera o placar dos gols da partida.</span></div>}

 </section>;
}
