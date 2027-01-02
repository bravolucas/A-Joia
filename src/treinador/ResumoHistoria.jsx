import React,{useState} from 'react';
import {Escudo} from './uiTreinador.jsx';
import {resumoPartida} from '../comum/cronologiaPartida.js';
import {estatisticasFinalizacoes,pressaoPorPeriodoHistoria} from '../simulacao/finalizacoesHistoria.js';
import {estatisticasBolasParadasF46} from '../simulacao/eventosBolasParadasF46.js';
import {placarCampoHistoria} from '../simulacao/regrasPartidaHistoria.js';
import {atuacaoDoAtleta,goleirosDaFicha} from '../simulacao/lancesMundo.js';
import EstatisticasPilotoHistoria from '../comum/EstatisticasPilotoHistoria.jsx';
import {ParticipacaoJogador} from '../comum/ResumoPartida.jsx';
import './ResumoHistoria.css';
// Resumo da partida da História, o mesmo para jogador e treinador.
const ICONES={gol:'⚽',entrada:'↗',substituicao:'↔',var:'📺',amarelo:'🟨',vermelho:'🟥',lesao:'✚',defesa:'🧤',recomposicao:'🧤',encerramento:'⏹',chance:'!',chute:'•',falta:'•',lance:'·'};
const MENORES=new Set(['chute','chance','defesa','falta','lance']);
const ESTILOS={manter:'Manter plano',atacar:'Atacar',proteger:'Proteger',cera:'Fazer cera'};
const texto=e=>e.autor?`${e.autor.nome}${e.assistencia?`, passe de ${e.assistencia.nome}`:''}`:e.descricao||(e.tipo==='entrada'?'Você entrou em campo':e.participacao==='gol'?'Seu gol':e.participacao==='assistencia'?'Gol com a sua assistência':'Gol');
function Lances({jogo,resumo,penaltis,vencedor}){
 const [todos,T]=useState(false),{eventos,semMinuto,completo}=resumo,principais=eventos.filter(e=>!MENORES.has(e.tipo)||e.participacao),lista=todos?eventos:principais,menores=eventos.length-principais.length;
 return <>{lista.length?<ol className="resumo-partida-lista rhi-lances">{lista.map((e,i)=><li key={i} data-evento={e.tipo} data-lado={e.lado||'neutro'} data-seu={!!e.participacao||undefined}><time>{e.minuto}′</time><div><i aria-hidden="true">{ICONES[e.tipo]||'·'}</i><span>{texto(e)}{completo&&e.tipo==='gol'&&<b aria-label={`Placar ${e.golsCasa} a ${e.golsFora}`}>{e.golsCasa} × {e.golsFora}</b>}{MENORES.has(e.tipo)&&<small>{[['escanteio','falta'].includes(e.origemF46)&&(e.origemF46==='escanteio'?'de escanteio':'de falta'),Number.isFinite(e.xg)&&`xG ${e.xg.toFixed(2)}`,e.desfecho==='defesa'?'defendida':e.desfecho==='fora'?'para fora':null].filter(Boolean).join(' · ')}</small>}</span></div></li>)}</ol>:<ol className="resumo-partida-lista rhi-lances"><li data-lado="neutro"><div><span>{jogo.golsCasa+jogo.golsFora===0?'Nenhum gol na partida.':'Sem lances registrados.'}</span></div></li></ol>}
  {menores>0&&<button type="button" className="rhi-todos" aria-pressed={todos} onClick={()=>T(v=>!v)}>{todos?'Ver só os principais':`Ver também as finalizações (${menores})`}</button>}
  {semMinuto?.length>0&&<p>Gols sem minuto registrado: {semMinuto.map(e=>`${e.time} ${e.quantidade}`).join(', ')}.</p>}
  {penaltis&&<p><b>Decisão nos pênaltis.</b> {vencedor?`${vencedor} venceu a disputa.`:''} O placar dos gols da partida não muda.</p>}</>;
}
function Comparar({nome,a,b,mostrar=x=>x}){const t=a+b;return <div className="rhi-comparar"><b>{mostrar(a)}</b><span>{nome}</span><b>{mostrar(b)}</b><div aria-hidden="true"><i style={{width:`${t?a/t*100:50}%`}} data-vazio={!t||undefined}/><i data-vazio={!t||undefined}/></div></div>;}
function Numeros({jogo}){
 const r=estatisticasFinalizacoes(jogo),pressao=pressaoPorPeriodoHistoria(jogo),paradas=estatisticasBolasParadasF46(jogo),d=jogo.dinamicaHistoria?.disciplina,cartoes=(time,tipo)=>d.filter(e=>e.time===time&&e.tipo===tipo).length,xg=x=>x.toFixed(2);
 return <div className="rhi-numeros">
  {r&&<section aria-label="Estatísticas das finalizações"><Comparar nome="Finalizações" a={r[0].finalizacoes} b={r[1].finalizacoes}/><Comparar nome="No alvo" a={r[0].noAlvo} b={r[1].noAlvo}/><Comparar nome="Gols esperados (xG)" a={r[0].xg} b={r[1].xg} mostrar={xg}/>
   {paradas&&<><Comparar nome="Finalizações de escanteio" a={paradas[0].escanteios.finalizacoes} b={paradas[1].escanteios.finalizacoes}/><Comparar nome="Finalizações de falta" a={paradas[0].faltas.finalizacoes} b={paradas[1].faltas.finalizacoes}/></>}
   {d&&<><Comparar nome="Cartões amarelos" a={cartoes(jogo.casa,'amarelo')} b={cartoes(jogo.fora,'amarelo')}/>{d.some(e=>e.tipo==='vermelho')&&<Comparar nome="Cartões vermelhos" a={cartoes(jogo.casa,'vermelho')} b={cartoes(jogo.fora,'vermelho')}/>}</>}</section>}
  {pressao&&<section className="rhi-pressao" aria-label="Pressão por período"><h4>Quem pressionou mais</h4><ol>{pressao.map(b=>{const maior=Math.max(...pressao.flatMap(x=>[x.casa,x.fora]),.01);return <li key={b.inicio} aria-label={`${b.inicio} a ${b.fim} minutos: ${jogo.casa} ${xg(b.casa)}, ${jogo.fora} ${xg(b.fora)} de xG`}><i data-lado="casa" style={{height:`${b.casa/maior*50}%`}}/><i data-lado="fora" style={{height:`${b.fora/maior*50}%`}}/><small>{b.fim}′</small></li>;})}</ol></section>}
  <EstatisticasPilotoHistoria jogo={jogo}/></div>;
}
function Atuacoes({jogo}){
 const ficha=jogo.lancesAtletas[jogo.escalacao?.clube===jogo.casa?0:1],fim=jogo.dinamicaHistoria?.encerramento?jogo.dinamicaHistoria.encerramento.minuto-1:jogo.prorrogacao?120:90;
 return <><table className="rhi-notas"><thead><tr><th scope="col">Atleta</th><th scope="col">Min</th><th scope="col">Gols</th><th scope="col">Assist.</th><th scope="col">Nota</th></tr></thead><tbody>{jogo.participantesHistoria.map(p=>{const a=atuacaoDoAtleta(ficha,p.id),nota=a?.nota;return <tr key={p.id}><th scope="row">{p.nome}<small>{[p.vaga,!p.titular&&`entrou aos ${p.inicio}′`,p.fim<fim&&`${p.expulso?'expulso':p.lesionado?'lesionado':'saiu'} aos ${p.fim+1}′`,a?.amarelos>0&&'🟨',a?.vermelhos>0&&'🟥'].filter(Boolean).join(' · ')}</small></th><td>{a?.minutos??'—'}</td><td>{a?.gols??0}</td><td>{a?.assistencias??0}</td><td><b data-nota={Number.isFinite(nota)?nota>=7.5?'alta':nota<6?'baixa':'media':undefined}>{Number.isFinite(nota)?nota.toFixed(1):'—'}</b></td></tr>;})}</tbody></table>
  {goleirosDaFicha(ficha).map(g=><p key={g[0]}>{jogo.participantesHistoria.find(p=>p.id===g[0])?.nome}: {g[1]} {g[1]===1?'defesa':'defesas'}{g[2]?', sem sofrer gols':''}.</p>)}</>;
}
function Escalacao({jogo}){
 const e=jogo.escalacao,d=jogo.dinamicaHistoria,cartoes=d?.disciplina?.length?[...d.disciplina].sort((a,b)=>a.minuto-b.minuto):[];
 return <div className="rhi-escalacao">
  {e?.titulares?.length>0&&<section><h4>Onze inicial</h4><ul>{e.titulares.map(({vaga,jogador},i)=><li key={i}><small>{vaga}</small><span>{jogador?.nome||'Vaga aberta'}</span>{Number.isFinite(jogador?.condicaoHistoria)&&<b>{jogador.condicaoHistoria}%</b>}</li>)}</ul></section>}
  <div>{(e?.lesionados?.length>0||e?.suspensos?.length>0)&&<section><h4>Desfalques</h4><ul>{(e.lesionados||[]).map(j=><li key={j.id}><small>{j.posicao}</small><span>{j.nome}</span><b>{j.diasRestantes} {j.diasRestantes===1?'dia':'dias'}</b></li>)}{(e.suspensos||[]).map(j=><li key={j.id}><small>{j.posicao}</small><span>{j.nome}</span><b>suspenso</b></li>)}</ul></section>}
   {d?.manual&&<section><h4>Suas decisões</h4>{d.intervencoes?.length?<ul>{d.intervencoes.map(x=><li key={x.minuto}><small>{x.minuto}′</small><span>{ESTILOS[x.estilo]||x.estilo}</span></li>)}</ul>:<p>Plano inicial mantido.</p>}</section>}
   {cartoes.length>0&&<section><h4>Cartões</h4><ul>{cartoes.map((x,i)=><li key={i}><small>{x.minuto}′</small><span>{x.tipo==='vermelho'?'🟥':'🟨'} {x.time}: {x.descricao}</span></li>)}</ul></section>}</div></div>;
}
export default function ResumoHistoria({jogo,usuario,lances,penaltis=false,vencedor,mostrarParticipacao=false}){
 const resumo=resumoPartida(jogo,usuario,lances),[aba,A]=useState('lances');
 if(!resumo)return null;
 const fim=jogo.dinamicaHistoria?.encerramento,abas=[['lances','Lances',true],['numeros','Números',!!estatisticasFinalizacoes(jogo)],['atuacoes','Atuações',jogo.participantesHistoria?.length>0&&!!jogo.lancesAtletas?.[jogo.escalacao?.clube===jogo.casa?0:1]],['escalacao','Escalação',jogo.escalacao?.titulares?.length>0||!!jogo.dinamicaHistoria?.manual]].filter(x=>x[2]);
 return <section className="resumo-partida rhi" aria-label="Resumo da partida" data-cronologia={resumo.completo?'completa':'parcial'}>
  {mostrarParticipacao&&<ParticipacaoJogador lances={lances}/>}
  {fim&&<p role="status"><b>{fim.antesDoInicio?'W.O.: partida não iniciada.':`Partida interrompida aos ${fim.minuto}′.`}</b> Placar de campo {placarCampoHistoria(jogo).golsCasa} × {placarCampoHistoria(jogo).golsFora}, resultado administrativo {jogo.golsCasa} × {jogo.golsFora}. A diferença não gera gols individuais.</p>}
  {abas.length>1?<nav aria-label="Partes do resumo">{abas.map(([id,nome])=><button type="button" key={id} aria-pressed={aba===id} onClick={()=>A(id)}>{nome}</button>)}</nav>:<h4>Lances da partida</h4>}
  {aba!=='atuacoes'&&aba!=='escalacao'&&<div className="rhi-times"><span><Escudo nome={jogo.casa} size={22}/>{jogo.casa}</span><span>{jogo.fora}<Escudo nome={jogo.fora} size={22}/></span></div>}
  {aba==='numeros'?<Numeros jogo={jogo}/>:aba==='atuacoes'?<Atuacoes jogo={jogo}/>:aba==='escalacao'?<Escalacao jogo={jogo}/>:<Lances jogo={jogo} resumo={resumo} penaltis={penaltis} vencedor={vencedor}/>}
 </section>;
}
