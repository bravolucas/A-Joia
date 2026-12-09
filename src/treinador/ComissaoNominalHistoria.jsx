import React,{useState} from 'react';
import {delegacaoTreinoHistoria,preparadorDelegacaoHistoria} from './delegacaoHistoria.js';
import {candidatosComissaoDisponiveisHistoria} from './comissaoNominalHistoria.js';
import {consultarComissaoNominalHistoria} from './mercadoTecnico.js';
import {CARGOS_COMISSAO_TECNICO,comissaoAtivaGestao} from './comissaoTecnico.js';
import {formatarEuro} from '../simulacao/economia.js';
const cargo=id=>CARGOS_COMISSAO_TECNICO.find(c=>c.id===id)?.nome||id;
export default function ComissaoNominalHistoria({c,onNegociar}){
 const [q,Q]=useState(null),[ocupado,O]=useState(false),[mensagem,M]=useState('');
 const t=c.tecnico;
 if(t.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!t.clube)return null;
 const lista=candidatosComissaoDisponiveisHistoria(c),g=t.gestao,ativos=g?.clube===t.clube&&g.ano===t.ano?comissaoAtivaGestao(g):[];
 const delegado=delegacaoTreinoHistoria(t),preparador=preparadorDelegacaoHistoria(t),podeDelegar=['pretemporada','calendario'].includes(t.fase)&&!t.partidaManualHistoria&&!t.copasEmJogo?.pausa&&!t.demitido&&!t.desempregado&&!t.aposentado;
 const delegar=async modo=>{if(ocupado||!onNegociar)return;O(true);M('');try{const r=await onNegociar('delegacao-treino-historia',modo,{clube:t.clube,ano:t.ano});M(r?.texto||'Operação não confirmada.');}catch(e){M(e.message);}finally{O(false);}};
 const confirmar=async()=>{if(ocupado||!q||!onNegociar)return;O(true);M('');try{const r=await onNegociar('comissao-nominal-historia',q.id,{cotacao:q});M(r?.texto||'Operação não confirmada.');if(r&&!r.erro)Q(null);}catch(e){M(e.message);}finally{O(false);}};
 return <section className="ctm-panel" aria-label="Comissão técnica nominal"><h3>Comissão técnica</h3><p>Ex-jogadores disponíveis para integrar sua equipe. Os efeitos de cada função são os mesmos da comissão já existente.</p>
 <h4>Equipe contratada</h4>{ativos.length?<ul>{ativos.map(p=><li key={p.id}>{cargo(p.id)} · {p.nome||'Profissional da comissão'} · {formatarEuro(p.salario)}/mês</li>)}</ul>:<p className="ctm-note">Nenhum profissional contratado nesta temporada.</p>}
 <h4>Responsabilidades da comissão</h4><p>Treinamento: <strong>{delegado?(preparador.nome||'Preparador contratado'):'Você'}</strong></p><p className="ctm-note">O preparador decide a intensidade com base no intervalo, carga e disponibilidade. Escolher um plano manual retoma o controle. Não autoriza contratações nem alterações na escalação.</p><div><button type="button" disabled={ocupado||!onNegociar||!podeDelegar||!preparador||!!delegado} onClick={()=>delegar('preparador')}>Delegar treino ao preparador</button> <button type="button" disabled={ocupado||!onNegociar||!podeDelegar||!delegado} onClick={()=>delegar('manual')}>Retomar controle</button></div>{!preparador&&<p className="ctm-note">Contrate um preparador para habilitar a delegação.</p>}{t.ultimoTreinoHistoria?.ano===t.ano&&t.ultimoTreinoHistoria?.clube===t.clube&&t.ultimoTreinoHistoria?.delegado&&<p>Último treino delegado: {t.ultimoTreinoHistoria.plano} · {t.ultimoTreinoHistoria.motivoDelegacao}</p>}
 <h4>Profissionais disponíveis</h4>{!lista.length?<p className="ctm-note">Nenhum ex-jogador disponível nesta edição.</p>:<div className="ctm-table-scroll"><table className="ctm-table"><thead><tr><th>Nome</th><th>Cargo</th><th>Idade</th><th>Ação</th></tr></thead><tbody>{lista.map(p=><tr key={p.id}><td>{p.nome}</td><td>{cargo(p.cargo)}</td><td>{p.idade}</td><td><button type="button" disabled={ocupado||!onNegociar} onClick={()=>{Q(consultarComissaoNominalHistoria(c,p.id));M('');}}>Consultar contrato</button></td></tr>)}</tbody></table></div>}
 {q&&<div><p>{q.nome? q.nome+' · '+cargo(q.cargo):'Contratação'}: {q.motivo}</p>{Number.isFinite(q.custo)&&<p>{formatarEuro(q.salario)}/mês · Total {formatarEuro(q.custo)} · 1 temporada</p>}{q.status==='negociavel'&&<button type="button" className="ct-primary" disabled={ocupado} onClick={confirmar}>Confirmar contratação</button>}<button type="button" disabled={ocupado} onClick={()=>Q(null)}>Cancelar</button></div>}
 {mensagem&&<p role="status">{mensagem}</p>}</section>;
}
