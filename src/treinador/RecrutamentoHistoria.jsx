import React,{useMemo,useState} from 'react';
import {pedidosSaidaHistoria} from './convivenciaHistoria.js';
import {janelaRecrutamentoHistoria} from './janelaRecrutamentoHistoria.js';
import {resumoGestaoTecnico,ofertasPendentesTecnico,opcoesCompraHistoria} from './mercadoTecnico.js';
import {formatarEuro} from '../simulacao/economia.js';
import {elencoPainelTecnico} from './painelTecnico.js';
import {planejarElencoHistoria} from './planejamentoElencoHistoria.js';
import {estadoScoutingHistoria} from './scoutingHistoria.js';
import PlanejamentoElencoHistoria from './PlanejamentoElencoHistoria.jsx';
import MercadoHistoria from './MercadoHistoria.jsx';
import VendasHistoria from './VendasHistoria.jsx';
import OlheirosHistoria,{EmprestimosDoClube} from './OlheirosHistoria.jsx';
import MercadoAcademiasHistoria from './MercadoAcademiasHistoria.jsx';
import CentralTransferencias from './CentralTransferencias.jsx';
import {alertaVencimentosF8} from './alertaVencimentosF8.js';
import {planejamentoSalarialF13} from './planejamentoSalarialF13.js';
import './ScoutingHistoria.css';
import './RecrutamentoHistoria.css';
import './MercadoHistoria.css';

function Alertas({cobertura,financeiro,onIr}){
 if(!cobertura?.atencao&&!financeiro?.atencao)return null;
 const faltam=financeiro?Object.entries(financeiro.faltantesProjetados||{}).filter(([,n])=>n>0):[];
 return <div className="mk-alertas">
  {cobertura?.atencao&&<section data-critico={cobertura.critico||undefined} aria-label="Projeção de contratos"><h3>{cobertura.vencem>0?`${cobertura.vencem} ${cobertura.vencem===1?'contrato acaba':'contratos acabam'} este ano`:'Contratos da próxima temporada'}</h3><p>{cobertura.garantidos} de {cobertura.total} jogadores já estão garantidos para o ano que vem.{cobertura.retornos>0?` ${cobertura.retornos} emprestado(s) voltam ao clube dono.`:''}{cobertura.incertos>0?` ${cobertura.incertos} sem prazo confirmado.`:''}</p><button type="button" onClick={()=>onIr('vender')}>Ver contratos</button></section>}
  {financeiro?.atencao&&<section data-critico={financeiro.bloqueado||undefined} aria-label="Planejamento salarial"><h3>{financeiro.bloqueado?'Sem espaço para novos salários':`Espaço de ${formatarEuro(financeiro.margem)} por mês`}</h3><p>{financeiro.bloqueado?(financeiro.excesso>0?`A folha passa ${formatarEuro(financeiro.excesso)} por mês do limite. `:'')+'Renove com salário menor, venda ou rescinda para abrir espaço.':`${financeiro.vagasAtuais} vaga(s) até a referência de 22 jogadores hoje e ${financeiro.vagasProjetadas} no ano que vem.${financeiro.referenciaPorVaga!==null?` Dá cerca de ${formatarEuro(financeiro.referenciaPorVaga)} por mês para cada vaga atual.`:''}`}</p>{faltam.length>0&&<p>Vão faltar: {faltam.map(([p,n])=>`${n} ${p}`).join(', ')}.</p>}<button type="button" onClick={()=>onIr(financeiro.bloqueado?'vender':'contratar')}>{financeiro.bloqueado?'Rever contratos':'Procurar reforços'}</button></section>}
 </div>;
}
export default function RecrutamentoHistoria({c,data,onAcao,onNegociar}){
 const t=c.tecnico,[aba,A]=useState('contratar'),[plan,P]=useState('elenco'),j=janelaRecrutamentoHistoria(t);
 const elenco=useMemo(()=>elencoPainelTecnico(c),[c]),plano=useMemo(()=>planejarElencoHistoria(t,elenco,{data}),[elenco,data,t]);
 const g=j?.gestaoPronta?t.gestao:null,resumo=g?resumoGestaoTecnico(g):null,cobertura=useMemo(()=>alertaVencimentosF8(g?.elenco),[g]),financeiro=planejamentoSalarialF13(g?.elenco,resumo);
 if(!j)return <CentralTransferencias c={c}/>;
 const decidir=g?ofertasPendentesTecnico(g).length+pedidosSaidaHistoria(t).length:0,opcoes=g?opcoesCompraHistoria(c).length:0,avisos=(cobertura?.critico?1:0)+(financeiro?.bloqueado?1:0)+opcoes;
 const financas=g&&resumo?{saldo:g.saldo,margem:resumo.espacoSalarial}:null,pesquisa=!!estadoScoutingHistoria(c)&&!!onAcao;
 return <div className="rh">
  <header className="mk-topo"><div><h1>Transferências</h1><p data-aberta={j.aberta||undefined}>{j.rotulo}</p></div>
   <nav aria-label="Áreas de recrutamento">{[['contratar','Contratar'],['vender','Vender e renovar',decidir],['planejar','Planejar',avisos],['historico','Histórico']].map(([id,nome,n])=><button type="button" key={id} aria-pressed={aba===id} onClick={()=>A(id)}>{nome}{n>0&&<b>{n}</b>}</button>)}</nav>
   {financas&&<dl><div><dt>Para contratar</dt><dd>{formatarEuro(financas.saldo)}</dd></div><div><dt>Salário livre/mês</dt><dd data-critico={financas.margem<=0||undefined}>{formatarEuro(financas.margem)}</dd></div></dl>}</header>
  {/* A pesquisa continua montada para não perder filtros ao trocar de aba. */}
  <div hidden={aba!=='contratar'}>{j.janelaIntermediariaHabilitada&&<p className="mk-aviso">Janela intermediária: compras de livres e de jogadores elegíveis da mesma liga. Empréstimos só na pré-temporada.</p>}{pesquisa?<MercadoHistoria c={c} elenco={elenco} plano={plano} financas={financas} onAcao={onAcao} onNegociar={onNegociar}/>:<section className="ctm-panel mk-bloco"><p>A pesquisa fica disponível depois da preparação do clube.</p></section>}</div>
  {aba==='vender'&&(g?<VendasHistoria c={c} janela={j} onNegociar={onNegociar}/>:<section className="ctm-panel mk-bloco"><p>Elenco e contratos ficam disponíveis depois da preparação do clube.</p></section>)}
  {aba==='planejar'&&<div className="mk-planejar"><nav className="mk-segmentos" aria-label="Planejar">{[['elenco','Elenco'],['olheiros','Olheiros'],['base','Empréstimos',opcoes]].map(([id,nome,n])=><button type="button" key={id} aria-pressed={plan===id} onClick={()=>P(id)}>{nome}{n>0&&<b>{n}</b>}</button>)}</nav>
   {plan==='elenco'&&<><Alertas cobertura={cobertura} financeiro={financeiro} onIr={A}/><PlanejamentoElencoHistoria c={c} data={data}/></>}
   {plan==='olheiros'&&<OlheirosHistoria c={c} onAcao={onAcao}/>}
   {plan==='base'&&<><EmprestimosDoClube c={c} onNegociar={onNegociar}/><MercadoAcademiasHistoria c={c} onNegociar={onNegociar}/></>}</div>}
  {aba==='historico'&&<CentralTransferencias c={c}/>}
 </div>;
}
