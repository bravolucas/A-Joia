import React,{useMemo,useState} from 'react';
import {shortlistContratacoesF8} from './planejamentoContratacoesF8.js';
import {diagnosticoDiretoriaF9} from './diagnosticoDiretoriaF9.js';
import {confiancaAreasF9} from './confiancaAreasF9.js';
import {tabelaCalendarioTecnico} from './tecnico.js';
import {elencoPainelTecnico} from './painelTecnico.js';
import {planejarElencoHistoria,elegivelPlanejamentoHistoria} from './planejamentoElencoHistoria.js';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import './PlanejamentoElencoHistoria.css';
const ROTULO_SEGURANCA={estavel:'estável',observacao:'em observação',pressao:'sob pressão'};
const rotulos={urgente:'Reforço prioritário',alta:'Planejar próxima temporada',planejar:'Monitorar sucessão',coberta:'Coberta'};
function Nomes({lista,titulo}){return lista.length>0?<p><b>{titulo}:</b> {lista.map((j,i)=><React.Fragment key={j.id}>{i>0?', ':''}<LinkEntidade tipo="jogador" id={j.id} nome={j.nome}/></React.Fragment>)}</p>:null;}
export default function PlanejamentoElencoHistoria({c,data}){
 const [mostrarTodas,M]=useState(false),[aberto,A]=useState(null),[sugerir,S]=useState(false);
 const shortlist=useMemo(()=>sugerir?shortlistContratacoesF8(c):null,[c,sugerir]);
 const diretoria=useMemo(()=>diagnosticoDiretoriaF9(c),[c]);
 const areasF9=useMemo(()=>confiancaAreasF9(diretoria,tabelaCalendarioTecnico(c.tecnico)),[diretoria,c.tecnico]);
 const plano=useMemo(()=>elegivelPlanejamentoHistoria(c.tecnico)?planejarElencoHistoria(c.tecnico,elencoPainelTecnico(c),{data}):null,[c,data]);
 if(!plano)return null;
 const prioridades=plano.necessidades.filter(n=>n.prioridade!=='coberta');
 const linhas=mostrarTodas?plano.necessidades:prioridades;
 return <section className="ctm-panel peh" aria-label="Planejamento de elenco">
  <div className="ctm-panel-heading"><div><span className="ctm-eyebrow">RECRUTAMENTO · {plano.ano}</span><h2>Planejamento de elenco</h2><p>Diagnóstico por posição para {plano.formacao}. Projeção sem novas contratações ou renovações.</p></div></div>
  <div className="peh-metricas">
   <article><small>Atletas atuais</small><strong>{plano.atual.total}</strong><span>{plano.atual.totalVagasXI} vagas no XI</span></article>
   <article><small>Carências atuais</small><strong>{plano.atual.totalFaltante}</strong><span>Mínimos por posição</span></article>
   <article><small>Próxima temporada</small><strong>{plano.prox.totalFaltante}</strong><span>Vagas no elenco mínimo</span></article>
   <article><small>Em duas temporadas</small><strong>{plano.seguinte.totalFaltante}</strong><span>Vagas no elenco mínimo</span></article>
  </div>
  <div className="peh-alerta"><strong>{plano.fimContrato.length} contrato(s) terminando · {plano.saidasEmprestimo.length} empréstimo(s) de entrada</strong>
   <p>{plano.desfalques.length} desfalque(s) temporário(s) identificados; {plano.disponivel.totalVagasXI} vaga(s) no XI disponível. Não são tratados automaticamente como carências de contratação.</p>
   {plano.contratosDesconhecidos.length>0&&<p>{plano.contratosDesconhecidos.length} contrato(s) sem prazo conhecido: mantidos na projeção, que pode subestimar carências futuras.</p>}
   {plano.semPosicao.length>0&&<p>{plano.semPosicao.length} atleta(s) sem posição principal reconhecida: sem cobertura principal presumida.</p>}
  </div>
  <div className="peh-titulo"><h3>Necessidades por posição</h3><button type="button" onClick={()=>M(v=>!v)} aria-pressed={mostrarTodas}>{mostrarTodas?'Só prioridades':'Todas as posições'}</button></div>
  {linhas.length===0&&<p>As posições estão cobertas nos horizontes analisados.</p>}
  <div className="peh-lista">{linhas.map(n=><article key={n.posicao} className={'peh-linha peh-'+n.prioridade}>
   <button type="button" onClick={()=>A(aberto===n.posicao?null:n.posicao)} aria-expanded={aberto===n.posicao}><b>{n.posicao}</b><span><strong>{rotulos[n.prioridade]}</strong><small>{n.atual}/{n.minimo} cobertura atual · {n.xiAbertas} vaga(s) no XI</small></span><span className="peh-futuro"><b>{n.proximaFalta}</b><small>Próx. ano</small></span><span className="peh-futuro"><b>{n.seguinteFalta}</b><small>2 anos</small></span><span aria-hidden="true">{aberto===n.posicao?'−':'+'}</span></button>
   {aberto===n.posicao&&<div className="peh-detalhe"><p>{n.principais} atleta(s) de posição principal. Cobertura com aptidão secundária comprovada, sem duplicar atletas.</p><p>Vagas no XI projetadas: {n.proximaXI} na próxima temporada, {n.seguinteXI} em duas. Desfalques podem abrir {n.xiDesfalques} vaga(s) adicional(is).</p><Nomes lista={n.vencem} titulo="Fim de contrato"/><Nomes lista={n.retornam} titulo="Retorno ao clube dono"/><Nomes lista={n.vencemDepois} titulo="Vencimento em duas temporadas"/><Nomes lista={n.veteranos} titulo="Monitorar idade (não aposentadoria confirmada)"/></div>}
  </article>)}</div>
  <details className="peh-alerta"><summary>Diagnóstico financeiro e institucional</summary>{diretoria?<><p>Diretoria: {diretoria.confianca.diretoria??'—'} / 100 · Torcida: {diretoria.confianca.torcida??'—'} / 100</p>{areasF9&&<><p>Segurança no cargo: <b>{ROTULO_SEGURANCA[areasF9.seguranca]??'—'}</b> (diagnóstico, não decisão da diretoria)</p><ul className="peh-areas">{areasF9.areas.map(a=><li key={a.area}><b>{a.area==='esportiva'?'Esportiva':a.area==='financeira'?'Financeira':'Desenvolvimento'}:</b> {a.motivo}</li>)}</ul></>}<p>Caixa: {diretoria.financas.saldo??'—'} · Margem mensal: {diretoria.financas.margem??'—'} · Dívida registrada: {diretoria.financas.divida??'—'} (€ mil)</p>{diretoria.alertas.includes('folha-acima-teto')&&<p>Folha acima do teto salarial.</p>}{diretoria.projecao12m?<p>Projeção de 12 meses (receitas recorrentes − folha, operação e juros): fluxo mensal {diretoria.projecao12m.mensal.fluxo} · caixa final {diretoria.projecao12m.saldoFinal}{diretoria.projecao12m.primeiroMesNegativo?' · caixa negativo no mês '+diretoria.projecao12m.primeiroMesNegativo:''} (€ mil). Não inclui premiações nem transferências.</p>:<p>Projeção de 12 meses indisponível: faltam dados do último balanço.</p>}{diretoria.compromissos&&<p>Folha mensal já contratada: {diretoria.compromissos.anos.map(x=>`${x.temporada===1?'nesta temporada':`+${x.temporada-1}`} ${x.folhaMensal} (${x.contratos})`).join(' · ')} (€ mil, contratos){diretoria.compromissos.desconhecidos?` · ${diretoria.compromissos.desconhecidos} sem duração registrada`:''}.</p>}</>:<p>Dados não disponíveis.</p>}</details>
  <div className="peh-alerta"><button type="button" onClick={()=>S(v=>!v)} aria-expanded={sugerir}>{sugerir?'Ocultar sugestões':'Sugerir reforços dentro do orçamento'}</button>{sugerir&&(shortlist?<><p>Estimativas de mercado, não propostas. O saldo e a folha são considerados em conjunto.</p>{shortlist.escolhidos.length?shortlist.escolhidos.map(j=><p key={j.id}><LinkEntidade tipo="jogador" id={j.id} nome={j.nome}/> · {j.necessidade} · {j.valorEstimado} mil € · {j.salarioEstimado} mil €/mês{j.faixaObservada?' · OVR observado '+j.faixaObservada.join('–'):''}</p>):<p>Sem sugestões compatíveis com as carências e os valores conhecidos.</p>}<p>Caixa projetado: {shortlist.caixaProjetado} mil € · Margem mensal: {shortlist.margemSalarialProjetada} mil €</p></>:<p>Orçamento ou folha não confirmados.</p>)}</div>
  <small className="peh-nota">Cenário conservador. Os mínimos são os do jogo; idade é sinal de monitoramento, não previsão de aposentadoria. Suspensões de competição e lesões futuras ainda não são projetadas.</small>
 </section>;
}
