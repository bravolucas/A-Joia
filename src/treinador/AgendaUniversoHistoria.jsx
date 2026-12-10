import React,{useMemo,useState} from 'react';
import {agendaUniversoHistoria} from '../simulacao/agendaUniversoHistoria.js';
import {agendaCalendarioTecnico,proximoCompromissoTecnico} from './tecnico.js';
import {decisaoCopa} from './copasEscolha.js';
import {planejarSemanaF5,avaliarCargaSemanaF5} from './treinoSemanalF5.js';
import {planoTreinoVigenteHistoria} from './treinamentoHistoria.js';
import {rotuloDia} from '../competicoes/calendarioCopas.js';
import {LIGAS} from '../dados/data.js';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import './AgendaUniversoHistoria.css';
const rotulo={liga:'Liga do clube',folga:'Folga',copa:'Copa',playoff:'Playoff',marco:'Competição',mundo:'Liga mundial',mercado:'Mercado',resultado:'Resultado'};
const situacao={previsto:'Previsto',proximo:'Próxima decisão',aberta:'Aberta',encerrada:'Encerrada',registrado:'Registrado'};
export default function AgendaUniversoHistoria({t}){
 const [filtro,F]=useState('todos'),[ver,V]=useState(false);
 const agenda=useMemo(()=>{
  if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.fase!=='calendario')return null;
  const a=t.copasEmJogo,proximo=proximoCompromissoTecnico(t),campanha=a&&!a.pausa?a.campeonatos?.[a.indice]:null;
  // Se o próximo compromisso é a própria copa, reutilizar a mesma chave.
  const copa=proximo?.tipo==='copa'?proximo:campanha?{tipo:'copa',data:a.dataAtual,campanha,decisao:decisaoCopa(campanha),chave:null}:null;
  return agendaUniversoHistoria(t,{agenda:agendaCalendarioTecnico(t),proximo,copa});
 },[t]);
 if(!agenda)return null;
 const prox=agenda.eventos.find(e=>e.status==='proximo');
 const dia=d=>Math.floor(d*28+1e-8);
 const intensidade={recuperacao:'leve',equilibrado:'normal',intenso:'alta'}[planoTreinoVigenteHistoria(t).id];
 const semana=t.tipoEquipe!=='selecao'&&prox&&['liga','copa','playoff'].includes(prox.tipo)&&Number.isFinite(prox.data)?planejarSemanaF5({inicio:dia(prox.data)-6,jogos:agenda.eventos.filter(e=>['liga','copa','playoff','resultado'].includes(e.tipo)&&Number.isFinite(e.data)&&!(e.tipo==='copa'&&!e.adversario)).map(e=>dia(e.data)),intensidade}):null;
 const carga=semana&&avaliarCargaSemanaF5(semana);
 const eventos=agenda.eventos.filter(e=>filtro==='todos'||(filtro==='clube'?['liga','folga','copa','playoff','marco','resultado'].includes(e.tipo):e.tipo===filtro));
 return <section className="ctm-panel ctm-agenda-universo" aria-label="Agenda do universo História">
  <div className="ctm-panel-heading"><div><span className="ctm-eyebrow">CALENDÁRIO INTEGRADO · {agenda.ano}</span><h3>Agenda do universo</h3><p>Compromissos do clube e próxima rodada de cada liga mundial, conforme o calendário do jogo.</p></div></div>
  {semana&&<details className="ctm-panel"><summary>Microciclo sugerido antes do próximo compromisso</summary><p>Planejamento de sete dias de calendário, conforme plano de treino vigente. Datas futuras de copas ainda podem mudar.</p><div className="ctm-table-scroll"><table className="ctm-table"><thead><tr><th>Dia</th><th>Sessão sugerida</th><th>Carga (índice)</th></tr></thead><tbody>{semana.map(d=><tr key={d.dia}><th>{rotuloDia(d.dia/28+1e-9,agenda.ano)}</th><td>{{descanso:"Descanso",recuperacao:"Recuperação",tecnica:"Técnica",tatica:"Tática",fisico:"Físico",jogo:"Jogo"}[d.tipo]}</td><td>{d.carga}</td></tr>)}</tbody></table></div><p>Carga semanal: {carga.carga} · Recuperação/descanso: {carga.recuperacao} dia(s){carga.alerta==="sobrecarga"?" · Atenção à sobrecarga":""}.</p><small>Prévia de planejamento, não agenda executada; o motor existente continua responsável por condição física e lesões.</small></details>}
  <label className="ctm-search">Exibir<select value={filtro} onChange={e=>{F(e.target.value);V(false)}}><option value="todos">Todos os eventos</option><option value="clube">Meu clube</option><option value="mundo">Ligas mundiais</option><option value="mercado">Mercado</option></select></label>
  <ol>{eventos.slice(0,ver?eventos.length:12).map(e=><li key={e.id}><time>{rotuloDia(e.data,e.ano)}</time><div><strong>{e.tipo==='resultado'?e.casa+' '+e.golsCasa+' × '+e.golsFora+' '+e.fora:e.tipo==='mercado'?'Janela intermediária':e.competicao||(LIGAS[e.liga]?.nome||e.liga||rotulo[e.tipo])}</strong><small>{rotulo[e.tipo]}{e.rodada?' · Rodada '+e.rodada:''}{e.adversario?<> · <LinkEntidade tipo="clube" nome={e.adversario}/></>:null}</small></div><span>{situacao[e.status]}</span></li>)}</ol>
  {!eventos.length&&<p className="ctm-note">Nenhum evento registrado nesta categoria.</p>}
  {eventos.length>12&&<button className="ctm-text-button" type="button" onClick={()=>V(v=>!v)}>{ver?'Mostrar menos':'Ver todos ('+eventos.length+')'}</button>}
  {agenda.semData.map(s=><p className="ctm-note" key={s}>{s}</p>)}
  <p className="ctm-note">Consulta apenas; para avançar, utilize a central de decisões. Datas seguem o calendário fictício de 28 dias por mês.</p>
 </section>;
}
