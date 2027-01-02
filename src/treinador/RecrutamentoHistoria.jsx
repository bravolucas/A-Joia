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
import OlheirosHistoria from './OlheirosHistoria.jsx';
import EmprestimosHistoria from './EmprestimosHistoria.jsx';
import HistoricoMercado,{SoHistorico} from './HistoricoMercado.jsx';
import {alertaVencimentosF8} from './alertaVencimentosF8.js';
import {planejamentoSalarialF13} from './planejamentoSalarialF13.js';
import './MercadoHistoria.css';

function AvisoSalarial({financeiro,onContratos}){
 if(!financeiro?.bloqueado&&(!financeiro?.atencao||financeiro.referenciaPorVaga===null))return null;
 const {bloqueado,excesso,margem,referenciaPorVaga}=financeiro;
 return <section className="pla-aviso" aria-label="Planejamento salarial"><p>{bloqueado?<><b>Sem espaço para novos salários.</b> {excesso>0?`A folha passa ${formatarEuro(excesso)} por mês do limite. `:''}Renove por menos, venda ou rescinda para abrir espaço.</>:<><b>Sobram {formatarEuro(margem)} por mês para salários.</b>{referenciaPorVaga!==null?` Dá cerca de ${formatarEuro(referenciaPorVaga)} por vaga que falta hoje.`:''}</>}</p><button type="button" onClick={onContratos}>Ver contratos</button></section>;
}
export default function RecrutamentoHistoria({c,data,onAcao,onNegociar}){
 const t=c.tecnico,[aba,A]=useState('contratar'),[plan,P]=useState('elenco'),[reforco,RF]=useState(null),[renovar,RN]=useState(null),j=janelaRecrutamentoHistoria(t);
 const elenco=useMemo(()=>elencoPainelTecnico(c),[c]),plano=useMemo(()=>planejarElencoHistoria(t,elenco,{data}),[elenco,data,t]);
 const g=j?.gestaoPronta?t.gestao:null,resumo=g?resumoGestaoTecnico(g):null,cobertura=useMemo(()=>alertaVencimentosF8(g?.elenco),[g]),financeiro=planejamentoSalarialF13(g?.elenco,resumo);
 if(!j)return <SoHistorico c={c}/>;
 const decidir=g?ofertasPendentesTecnico(g).length+pedidosSaidaHistoria(t).length:0,opcoes=g?opcoesCompraHistoria(c).length:0,avisos=(cobertura?.critico?1:0)+(financeiro?.bloqueado?1:0)+opcoes;
 const financas=g&&resumo?{saldo:g.saldo,margem:resumo.espacoSalarial}:null,pesquisa=!!estadoScoutingHistoria(c)&&!!onAcao;
 const irRenovar=id=>{RN({id});A('vender');},irContratar=p=>{RF(p);A('contratar');};
 return <div className="rh">
  <header className="mk-topo"><div><h1>Transferências</h1><p data-aberta={j.aberta||undefined}>{j.rotulo}</p></div>
   <nav aria-label="Áreas de recrutamento">{[['contratar','Contratar'],['vender','Vender e renovar',decidir],['planejar','Planejar',avisos],['historico','Histórico']].map(([id,nome,n])=><button type="button" key={id} aria-pressed={aba===id} onClick={()=>{RN(null);A(id);}}>{nome}{n>0&&<b>{n}</b>}</button>)}</nav>
   {financas&&<dl><div><dt>Para contratar</dt><dd>{formatarEuro(financas.saldo)}</dd></div><div><dt>Salário livre/mês</dt><dd data-critico={financas.margem<=0||undefined}>{formatarEuro(financas.margem)}</dd></div></dl>}</header>
  {/* A pesquisa continua montada para não perder filtros ao trocar de aba. */}
  <div hidden={aba!=='contratar'}>{j.janelaIntermediariaHabilitada&&<p className="mk-aviso">Janela intermediária: compras de livres e de jogadores elegíveis da mesma liga. Empréstimos só na pré-temporada.</p>}{pesquisa?<MercadoHistoria c={c} elenco={elenco} plano={plano} financas={financas} onAcao={onAcao} onNegociar={onNegociar} pedido={reforco}/>:<section className="ctm-panel mk-bloco"><p>A pesquisa fica disponível depois da preparação do clube.</p></section>}</div>
  {aba==='vender'&&(g?<VendasHistoria c={c} janela={j} onNegociar={onNegociar} renovar={renovar}/>:<section className="ctm-panel mk-bloco"><p>Elenco e contratos ficam disponíveis depois da preparação do clube.</p></section>)}
  {aba==='planejar'&&<div className="mk-planejar"><nav className="mk-segmentos" aria-label="Planejar">{[['elenco','Elenco'],['olheiros','Olheiros'],['base','Empréstimos',opcoes]].map(([id,nome,n])=><button type="button" key={id} aria-pressed={plan===id} onClick={()=>P(id)}>{nome}{n>0&&<b>{n}</b>}</button>)}</nav>
   {plan==='elenco'&&<PlanejamentoElencoHistoria c={c} data={data} aviso={<AvisoSalarial financeiro={financeiro} onContratos={()=>irRenovar('')}/>} onRenovar={irRenovar} onProcurar={posicao=>irContratar({posicao})}/>}
   {plan==='olheiros'&&<OlheirosHistoria c={c} necessidade={plano?.necessidades.find(n=>n.prioridade!=='coberta')?.posicao} onAcao={onAcao} onAbrir={atleta=>irContratar({atleta})}/>}
   {plan==='base'&&<EmprestimosHistoria c={c} margem={financas?.margem} onNegociar={onNegociar} onAbrir={atleta=>irContratar({atleta})} onVerTodos={posicao=>irContratar({filtro:{visao:'emprestimos',posicao}})}/>}</div>}
  {aba==='historico'&&<HistoricoMercado c={c} onProcurar={()=>irContratar({})}/>}
 </div>;
}
