import React,{useMemo,useState} from 'react';
import {pedidosSaidaHistoria} from './convivenciaHistoria.js';
import {janelaRecrutamentoHistoria} from './janelaRecrutamentoHistoria.js';
import {resumoGestaoTecnico,consultarDispensaHistoria,ofertasPendentesTecnico,painelEmprestimosHistoria} from './mercadoTecnico.js';
import {formatarEuro} from '../simulacao/economia.js';
import {elencoPainelTecnico} from './painelTecnico.js';
import {planejarElencoHistoria} from './planejamentoElencoHistoria.js';
import PlanejamentoElencoHistoria from './PlanejamentoElencoHistoria.jsx';
import ScoutingHistoria from './ScoutingHistoria.jsx';
import MercadoAcademiasHistoria from './MercadoAcademiasHistoria.jsx';
import GestaoElenco from './GestaoElenco.jsx';
import CentralTransferencias from './CentralTransferencias.jsx';
import {alertaVencimentosF8} from './alertaVencimentosF8.js';
import {planejamentoSalarialF13} from './planejamentoSalarialF13.js';
import './RecrutamentoHistoria.css';

function Dispensas({c,onNegociar}){
 const [alvo,A]=useState(''),[ocupado,O]=useState(false),[mensagem,M]=useState(''),[cotacaoInicial,CI]=useState(null);
 const g=c.tecnico.gestao;
 const q=useMemo(()=>alvo?consultarDispensaHistoria(c,alvo):null,[c,alvo]);
 const dispensar=async()=>{if(ocupado||q?.status!=='negociavel')return;O(true);M('');try{const r=await onNegociar('dispensa-historia',alvo,{cotacao:cotacaoInicial});M(r?.texto||'Operação não confirmada.');if(r&&!r.erro)A('');}catch(e){M(e.message);}finally{O(false);}};
 return <section className="ctm-panel rh-dispensa" aria-label="Dispensa de atletas"><div className="ctm-panel-heading"><div><h3>Rescisões contratuais</h3><p>Libere um atleta mediante pagamento integral dos salários restantes. A operação é definitiva, não uma venda.</p></div></div>
 <label>Atleta<select value={alvo} disabled={ocupado} onChange={e=>{A(e.target.value);CI(e.target.value?consultarDispensaHistoria(c,e.target.value):null);M('');}}><option value="">Selecione</option>{g.elenco.filter(j=>!j.emprestimo).map(j=><option key={j.mundoId??j.id} value={j.mundoId??j.id}>{j.nome} · {j.posicao||j.setor}</option>)}</select></label>
 {q&&<div className="rh-cotacao"><p>{q.motivo}</p>{Number.isFinite(q.custo)&&<p>Indenização: <strong>{formatarEuro(q.custo)}</strong> · Redução mensal da folha: {formatarEuro(q.salario)}</p>}{q.status==='negociavel'&&<button type="button" disabled={ocupado||!onNegociar} onClick={dispensar}>{ocupado?'Salvando…':'Confirmar rescisão e liberar atleta'}</button>}</div>}
 {mensagem&&<p role="status">{mensagem}</p>}</section>;
}
export default function RecrutamentoHistoria({c,data,onAcao,onNegociar}){
 const t=c.tecnico,[aba,A]=useState('scouting'),j=janelaRecrutamentoHistoria(t);
 const plano=useMemo(()=>planejarElencoHistoria(t,elencoPainelTecnico(c),{data}),[c,data,t]);
 const g=j?.gestaoPronta?t.gestao:null,resumo=g?resumoGestaoTecnico(g):null;
 const cobertura=useMemo(()=>alertaVencimentosF8(g?.elenco),[g]);
 const financeiro=planejamentoSalarialF13(g?.elenco,resumo);
 const pedidos=pedidosSaidaHistoria(t),ofertas=g?ofertasPendentesTecnico(g).length:0,emprestimos=painelEmprestimosHistoria(c)?.length??0;
 if(!j)return <CentralTransferencias c={c}/>;
 const abas=[['scouting','Pesquisar jogadores','Livres, vinculados e observados'],['academias','Empréstimos da base','Academias de outros clubes'],['planejamento','Planejamento','Necessidades e sucessão'],['gestao','Elenco e ofertas','Contratos e propostas recebidas'],['mundo','Transferências realizadas','Histórico mundial']];
 return <div className="rh"><section className="ctm-panel rh-cabecalho" aria-label="Central de recrutamento"><div className="ctm-panel-heading"><div><span className="ctm-eyebrow">DEPARTAMENTO DE FUTEBOL · {t.ano}</span><h2>Mercado de transferências</h2><p>{t.clube} · {j.motivo}</p></div><span className={'rh-janela'+(j.aberta?' rh-aberta':'')}>{j.rotulo}</span></div>
 <div className="rh-metricas">{[['Saldo de transferências',g?formatarEuro(g.saldo):'—'],['Folha mensal',resumo?formatarEuro(resumo.folha):'—'],['Margem salarial',resumo?formatarEuro(resumo.espacoSalarial):'—'],['Carências por posição',plano?.atual.totalFaltante??'—'],['Ofertas pendentes',g?ofertas:'—'],['Empréstimos ativos',emprestimos],['Pedidos de saída',pedidos.length]].map(([k,v])=><article key={k}><small>{k}</small><strong>{v}</strong></article>)}</div>
 {cobertura?.atencao&&<section className="rh-alerta-vencimentos" data-critico={cobertura.critico} aria-label="Projeção de contratos"><div><strong>Planejamento da próxima temporada</strong><p>{cobertura.garantidos} de {cobertura.total} profissionais com vínculo confirmado além desta temporada. {cobertura.vencem} contrato(s) a vencer · {cobertura.retornos} empréstimo(s) recebidos · {cobertura.incertos} vínculo(s) sem prazo confirmado.</p><small>Projeção conservadora, sem contar renovações, novas contratações ou promoções. Não altera o elenco.</small></div><button type="button" onClick={()=>A('gestao')}>Consultar contratos</button></section>}
 {financeiro?.atencao&&<section className="rh-alerta-vencimentos" data-critico={financeiro.bloqueado} aria-label="Planejamento salarial"><div><strong>Capacidade financeira de reposição</strong><p>{financeiro.vagasAtuais} vaga(s) até a referência de 22 profissionais hoje · {financeiro.vagasProjetadas} vaga(s) projetada(s) sem novos vínculos.</p>{financeiro.carenciasProjetadas!==null&&<p>Carências por posição: {financeiro.carenciasAtuais} hoje · {financeiro.carenciasProjetadas} projetada(s). {Object.entries(financeiro.faltantesProjetados).filter(([,n])=>n>0).map(([pos,n])=>pos+' '+n).join(' · ')}</p>}{financeiro.bloqueado?<p>Sem margem salarial para novos compromissos. {financeiro.excesso>0&&<>Folha acima do teto em {formatarEuro(financeiro.excesso)}/mês. </>}Consulte os contratos e as alternativas de redução da folha.</p>:<p>Margem mensal atual: {formatarEuro(financeiro.margem)}{financeiro.referenciaPorVaga!==null&&<> · referência de {formatarEuro(financeiro.referenciaPorVaga)}/mês por vaga atual</>}.</p>}<small>Divisão indicativa da margem atual, não é oferta nem projeção de orçamento futuro. Nenhuma operação automática.</small></div><button type="button" onClick={()=>A(financeiro.bloqueado?'gestao':'scouting')}>{financeiro.bloqueado?'Rever contratos':'Consultar oportunidades'}</button></section>}
 <nav aria-label="Áreas de recrutamento" className="rh-abas">{abas.map(([id,nome,descricao])=><button type="button" key={id} aria-pressed={aba===id} onClick={()=>A(id)}><strong>{nome}</strong><small>{descricao}</small></button>)}</nav>
 {!g&&<p className="ctm-note">A gestão financeira e contratual ainda não foi inicializada para este clube/ano.</p>}</section>
 {aba==='academias'&&<MercadoAcademiasHistoria c={c} onNegociar={onNegociar}/>}
 {aba==='planejamento'&&<PlanejamentoElencoHistoria c={c} data={data}/>}
 <div hidden={aba!=='scouting'}><ScoutingHistoria c={c} onAcao={onAcao} onNegociar={onNegociar}/></div>
 {j.janelaIntermediariaHabilitada&&<p className="ctm-note">Renovações em Elenco e ofertas; compras de livres e vinculados elegíveis da mesma liga em Pesquisar jogadores. Venda definitiva elegível em Elenco; empréstimos e negócios com memória pendente ainda bloqueados.</p>}
 {aba==='gestao'&&(g?<>{pedidos.length>0&&<section className="ctm-panel" aria-label="Pedidos de saída"><h3>Pedidos de saída</h3><p>Jogadores com expectativas de minutos não atendidas. Podem atrair mais propostas definitivas na próxima janela, mas nenhuma venda é automática.</p><ul>{pedidos.map(p=><li key={p.id}><strong>{p.nome}</strong> · {p.posicao} · {p.anoOrigem} · {Math.round(p.proporcao*100)}% dos minutos (meta {Math.round(p.meta*100)}%)</li>)}</ul></section>}<GestaoElenco c={c} onNegociar={onNegociar} integrada/><Dispensas c={c} onNegociar={onNegociar}/></>:<section className="ctm-panel"><p>Elenco e contratos disponíveis após a preparação do clube.</p></section>)}
 {aba==='mundo'&&<CentralTransferencias c={c}/>}</div>;
}
