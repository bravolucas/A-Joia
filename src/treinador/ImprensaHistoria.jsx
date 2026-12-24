import {estiloCenarioDiamond} from '../comum/diamond/estiloCenarioDiamond.js';
import React,{useState} from 'react';
import {painelImprensaHistoria,RESPOSTAS_IMPRENSA_HISTORIA,veiculosImprensaTecnico,manchetesImprensaTecnico} from './imprensaHistoria.js';
export default function ImprensaHistoria({c,onAcao}){
 const t=c.tecnico,p=painelImprensaHistoria(t),[ocupado,O]=useState(false),[mensagem,M]=useState('');
 if(!p)return null;
 const responder=async id=>{if(ocupado||!onAcao||!p.entrevista)return;O(true);M('');try{const r=await onAcao('entrevista-historia',id,{clube:t.clube,ano:t.ano,id:p.entrevista.id});M(r?.texto||'Operação não confirmada.');}catch(e){M(e.message);}finally{O(false);}};
 return <section className="ctm-panel dx-imprensa" aria-label="Imprensa e torcida"><div className="ctm-panel-heading" style={estiloCenarioDiamond("r05-sala-imprensa")}><div><span className="ctm-eyebrow">REPERCUSSÃO · {t.ano}</span><h3>Imprensa e torcida</h3><p>Notícias simuladas a partir dos placares registrados. A pressão usa os indicadores atuais do clube.</p></div></div>
 <div className="ctm-metrics">{[['Pressão',p.pressao],['Torcida',p.torcida],['Diretoria',p.diretoria]].map(([n,v])=><article key={n}><span>{n}</span><strong>{v}/100</strong></article>)}</div>
 {(()=>{const v=veiculosImprensaTecnico(t);return v?<><h4>Relação com os veículos</h4><ul aria-label="Relação com os veículos">{v.map(x=><li key={x.id}><strong>{x.nome}</strong> · {x.rotulo} ({x.relacao}) <small>{x.descricao}</small></li>)}</ul></>:null;})()}
 <h4>Últimos resultados</h4>{p.noticias.length?<ul>{manchetesImprensaTecnico(t).map(n=><li key={n.id}><small>{n.veiculo}</small> {n.titulo} · {n.competicao}</li>)}</ul>:<p className="ctm-note">Sem partidas verificadas nesta edição.</p>}
 {p.entrevista&&<div className="ctm-club-information"><h4>Coletiva de imprensa</h4><p>{p.entrevista.pergunta}</p>{RESPOSTAS_IMPRENSA_HISTORIA.map(r=><button type="button" key={r.id} disabled={ocupado||!onAcao} onClick={()=>responder(r.id)}><strong>{r.nome}</strong> · {r.texto}</button>)}</div>}
 {!!p.respostas.length&&<details><summary>Entrevistas respondidas ({p.respostas.length})</summary><ul>{[...p.respostas].reverse().map(r=><li key={r.id}>{RESPOSTAS_IMPRENSA_HISTORIA.find(x=>x.id===r.opcao)?.nome} · Torcida {r.delta.torcida>=0?'+':''}{r.delta.torcida} · Moral +{r.delta.moral}</li>)}</ul></details>}
 {mensagem&&<p role="status">{mensagem}</p>}</section>;
}
