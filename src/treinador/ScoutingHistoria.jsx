import React,{useMemo,useState} from 'react';
import {MINIMOS_ELENCO} from '../simulacao/profundidadeElenco.js';
import {elencoPainelTecnico} from './painelTecnico.js';
import {planejarElencoHistoria} from './planejamentoElencoHistoria.js';
import {estadoScoutingHistoria,pesquisarScoutingHistoria,compararScoutingHistoria,CREDITOS_SCOUTING_HISTORIA,LIMITE_OBSERVACAO_HISTORIA} from './scoutingHistoria.js';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import './ScoutingHistoria.css';
const faixa=j=>j.relatorio?j.relatorio.faixa.join('–'):j.relatorioAnterior?'Desatualizado':'Não avaliado';
function ScoutingClube({c,onAcao}){
 const s=estadoScoutingHistoria(c),[busca,B]=useState(''),[posicao,P]=useState(''),[idade,I]=useState(''),[somente,S]=useState(false),[limite,L]=useState(30),[ids,C]=useState([]);
 const plano=useMemo(()=>planejarElencoHistoria(c.tecnico,elencoPainelTecnico(c)),[c]);
 const necessidades=plano?.necessidades.filter(n=>n.prioridade!=='coberta')||[];
 const resultados=useMemo(()=>pesquisarScoutingHistoria(c,{busca,posicao,idadeMax:idade?Number(idade):null,apenasObservados:somente,prioridades:plano?.necessidades.filter(n=>n.prioridade!=='coberta').map(n=>n.posicao)||[]}),[c,busca,posicao,idade,somente,plano]);
 const observadosValidos=useMemo(()=>new Set(pesquisarScoutingHistoria(c,{apenasObservados:true}).map(j=>j.id)),[c]);
 const obsoletos=s.observados.filter(id=>!observadosValidos.has(id));
 const comparacao=useMemo(()=>compararScoutingHistoria(c,ids),[c,ids]);
 const restantes=CREDITOS_SCOUTING_HISTORIA-s.gastos;
 const acao=(tipo,id)=>onAcao({tipo,id,clube:s.clube,ano:s.ano});
 const mudar=(setter,v)=>{setter(v);L(30);};
 return <section className="ctm-panel sch" aria-label="Scouting e pesquisa de jogadores">
  <div className="ctm-panel-heading"><div><span className="ctm-eyebrow">RECRUTAMENTO · {s.ano}</span><h2>Central de scouting</h2><p>Pesquise atletas do cadastro mundial e avalie possíveis reforços. Relatórios não garantem contratação ou disponibilidade.</p></div></div>
  <div className="sch-resumo"><b>{restantes}/{CREDITOS_SCOUTING_HISTORIA} créditos de observação</b><span>{s.observados.length}/{LIMITE_OBSERVACAO_HISTORIA} na lista de observação</span></div>
  <p className="ctm-note">Relatório inicial: 1 crédito. Aprofundado: mais 2 créditos. Capacidade renovada a cada temporada, sem desconto no caixa. As faixas estimam o nível atual; potencial futuro não avaliado.</p>
  {necessidades.length>0&&<div className="sch-necessidades"><b>Posições prioritárias</b>{necessidades.map(n=><button type="button" key={n.posicao} aria-pressed={posicao===n.posicao} onClick={()=>mudar(P,posicao===n.posicao?'':n.posicao)}>{n.posicao} · {n.prioridade==='urgente'?'Agora':n.prioridade==='alta'?'Próximo ano':'Sucessão'}</button>)}</div>}
  <div className="sch-filtros">
   <label>Atleta ou clube<input type="search" value={busca} onChange={e=>mudar(B,e.target.value)} placeholder="Pesquisar"/></label>
   <label>Posição<select value={posicao} onChange={e=>mudar(P,e.target.value)}><option value="">Todas</option>{Object.keys(MINIMOS_ELENCO).map(p=><option key={p}>{p}</option>)}</select></label>
   <label>Idade máxima<select value={idade} onChange={e=>mudar(I,e.target.value)}><option value="">Qualquer</option>{[18,21,23,25,28,30,35].map(n=><option key={n} value={n}>{n} anos</option>)}</select></label>
   <label className="sch-check"><input type="checkbox" checked={somente} onChange={e=>mudar(S,e.target.checked)}/>Só observados</label>
  </div>
  {comparacao.length>0&&<div className="sch-comparar"><h3>Comparação · {comparacao.length}/3</h3><div className="sch-cards">{comparacao.map(j=><article key={j.id}><b>{j.nome}</b><span>{j.clube||'Clube não informado'} · {j.posicao}</span><span>{j.idade??'—'} anos</span><strong>Faixa OVR: {faixa(j)}</strong><small>{j.relatorio?j.relatorio.nivel==='aprofundado'?'Aprofundado':'Inicial':'Solicite relatório para comparar o nível'}</small><button type="button" onClick={()=>C(v=>v.filter(x=>x!==j.id))}>Retirar da comparação</button></article>)}</div></div>}
  <p aria-live="polite">{resultados.length.toLocaleString('pt-BR')} atleta(s) encontrado(s)</p>
  <div className="sch-lista">{resultados.slice(0,limite).map(j=><article key={j.id}>
   <div><strong><LinkEntidade tipo="jogador" id={j.id} nome={j.nome}/></strong><small>{j.clube||'Clube não informado'} · {j.posicao} · {j.idade??'—'} anos</small></div>
   <div><b>{faixa(j)}</b><small>{j.relatorio?j.relatorio.nivel==='aprofundado'?'Aprofundado':'Inicial':j.relatorioAnterior?'Solicite atualização':'Faixa OVR não conhecida'}</small></div>
   <div className="sch-acoes">
    <button type="button" aria-pressed={j.observado} disabled={!j.observado&&s.observados.length>=LIMITE_OBSERVACAO_HISTORIA} onClick={()=>acao(j.observado?'remover':'observar',j.id)}>{j.observado?'Remover':'Observar'}</button>
    {!j.relatorio?<button type="button" disabled={restantes<1||!j.disponivelParaRelatorio} onClick={()=>acao('relatorio',j.id)}>Relatório (1)</button>:j.relatorio.nivel==='inicial'?<button type="button" disabled={restantes<2} onClick={()=>acao('aprofundar',j.id)}>Aprofundar (2)</button>:null}
    <button type="button" aria-pressed={ids.includes(j.id)} disabled={!ids.includes(j.id)&&ids.length>=3} onClick={()=>C(v=>v.includes(j.id)?v.filter(x=>x!==j.id):v.length<3?[...v,j.id]:v)}>Comparar</button>
   </div>
  </article>)}</div>
  {!resultados.length&&<p>Nenhum atleta corresponde aos filtros atuais.</p>}
  {resultados.length>limite&&<button type="button" className="ctm-text-button" onClick={()=>L(v=>v+30)}>Mostrar mais atletas</button>}
  {obsoletos.length>0&&<details><summary>Observações fora do cadastro elegível</summary>{obsoletos.map(id=><button key={id} type="button" onClick={()=>acao('remover',id)}>Remover registro {id}</button>)}</details>}
 </section>;
}
export default function ScoutingHistoria({c,onAcao}){
 const s=estadoScoutingHistoria(c);
 return s&&onAcao?<ScoutingClube key={s.clube+'|'+s.ano} c={c} onAcao={onAcao}/>:null;
}
