import React,{useState} from 'react';
import {FUNCOES_HISTORIA,compararFuncaoHistoria,avaliarFuncaoHistoria} from '../simulacao/funcoesAtletaHistoria.js';
import {NOMES_ATRIBUTOS_EXPANDIDOS} from '../simulacao/atributosExpandidosHistoria.js';
import {normalizarPosicao} from '../simulacao/profundidadeElenco.js';
const id=p=>String(p.mundoId??p.id);
export default function ComparacaoFuncaoHistoria({p,atletas}){
 const [funcao,F]=useState(''),[vaga,V]=useState(''),[outro,O]=useState('');
 const gol=normalizarPosicao(p.posicao)==='GOL';
 const funcoes=Object.entries(FUNCOES_HISTORIA).filter(([,f])=>(f.posicoes[0]==='GOL')===gol);
 const chave=funcoes.some(([k])=>k===funcao)?funcao:funcoes.find(([,f])=>f.posicoes.includes(normalizarPosicao(p.posicao)))?.[0]||funcoes[0][0],f=FUNCOES_HISTORIA[chave];
 const pos=f.posicoes.includes(vaga)?vaga:f.posicoes.includes(normalizarPosicao(p.posicao))?normalizarPosicao(p.posicao):f.posicoes[0];
 const candidatos=atletas.filter(a=>id(a)!==id(p)&&(normalizarPosicao(a.posicao)==='GOL')===gol);
 const b=candidatos.find(a=>id(a)===outro)||candidatos[0];
 const r=b?compararFuncaoHistoria(p,b,chave,pos):null,a=r?.primeiro||avaliarFuncaoHistoria(p,chave,pos);
 return <section className="pfh-comparacao" aria-label="Comparar por função"><h4>Comparação por função</h4><p>Adequação simulada à função escolhida (0–100). Não é o OVR do atleta nem uma alteração na escalação.</p><div className="pfh-filtros"><label>Função<select value={chave} onChange={e=>{F(e.target.value);V('');}}>{funcoes.map(([k,v])=><option key={k} value={k}>{v.nome}</option>)}</select></label><label>Posição<select value={pos} onChange={e=>V(e.target.value)}>{f.posicoes.map(v=><option key={v}>{v}</option>)}</select></label><label>Comparar com<select value={b?id(b):''} onChange={e=>O(e.target.value)}>{b?candidatos.map(j=><option key={id(j)} value={id(j)}>{j.nome} · {j.posicao}</option>):<option value="">Sem outro atleta disponível</option>}</select></label></div>
 {a&&<div className="pfh-notas"><div><span>{p.nome}</span><strong>{a.nota}/100</strong><small>Ajuste posicional: {(a.penalidade*100).toFixed(1)}%</small></div>{r&&<div><span>{b.nome}</span><strong>{r.segundo.nota}/100</strong><small>Ajuste posicional: {(r.segundo.penalidade*100).toFixed(1)}%</small></div>}</div>}
 {a&&<table className="pfh-comparacao-tabela"><thead><tr><th>Atributo relevante</th><th>{p.nome}</th>{r&&<th>{b.nome}</th>}</tr></thead><tbody>{a.principais.map((x,i)=><tr key={x.atributo}><td>{NOMES_ATRIBUTOS_EXPANDIDOS[x.atributo]}</td><td>{x.valor}</td>{r&&<td>{r.segundo.principais[i].valor}</td>}</tr>)}</tbody></table>}
 </section>;
}
