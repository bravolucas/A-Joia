import React,{useState} from 'react';
import {perfilAtletaHistoria,potencialObservadoHistoria} from '../simulacao/perfilAtletaHistoria.js';
import {atributosExpandidosHistoria,NOMES_ATRIBUTOS_EXPANDIDOS} from '../simulacao/atributosExpandidosHistoria.js';
import ComparacaoFuncaoHistoria from './ComparacaoFuncaoHistoria.jsx';
import './PerfilFormacaoHistoria.css';
const nomes={tecnico:'Técnicos',fisico:'Físicos',mental:'Mentais'};
export default function PerfilFormacaoHistoria({c,atletas=[]}){
 const [selecionado,S]=useState(''),t=c.tecnico;
 if(t.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!t.clube)return null;
 const lista=atletas.filter(p=>p.clubeNome===t.clube&&!p.aposentado&&!p.voce);
 if(!lista.length)return null;
 const p=lista.find(p=>String(p.mundoId??p.id)===selecionado)||lista[0],perfil=perfilAtletaHistoria(p);
 if(!perfil)return null;
 const expandido=atributosExpandidosHistoria(p,perfil);
 return <section className="ctm-panel pfh" aria-label="Perfil de desenvolvimento"><div className="ctm-panel-heading"><div><span className="ctm-eyebrow">FORMAÇÃO E DESENVOLVIMENTO</span><h3>Perfil individual</h3><p>Atributos de jogo simulados, em escala de 1 a 20. Os atributos adicionais são projeções dos valores atuais, não medições reais ou novos dados persistidos. O OVR permanece canônico.</p></div></div><label>Atleta<select value={String(p.mundoId??p.id)} onChange={e=>S(e.target.value)}>{lista.map(j=><option key={j.mundoId??j.id} value={String(j.mundoId??j.id)}>{j.nome} · {j.posicao}</option>)}</select></label><div className="pfh-resumo"><strong>OVR {perfil.capacidade.atual}</strong><span>{p.posicao} · {p.idade??'—'} anos</span><span>Projeção: {potencialObservadoHistoria(p)}</span></div><div className="pfh-grupos"><article><h4>Perfil posicional</h4><p>Pé: {perfil.posicional.pe||'Não informado'} · {perfil.posicional.origemPe==='simulado'?'Simulado':perfil.posicional.origemPe==='cadastro'?'Cadastro':'Dado desconhecido'}</p><p>Versatilidade simulada: {perfil.posicional.versatilidade}/100</p><div className="pfh-atributo"><span>Pé esquerdo</span><meter min={0} max={100} value={perfil.posicional.esquerdo??0}/><b>{perfil.posicional.esquerdo??'—'}</b></div><div className="pfh-atributo"><span>Pé direito</span><meter min={0} max={100} value={perfil.posicional.direito??0}/><b>{perfil.posicional.direito??'—'}</b></div>{Object.entries(perfil.posicional.familiaridade).map(([pos,n])=><div key={pos} className="pfh-atributo"><span>{pos}</span><meter min={0} max={100} value={n} aria-label={'Familiaridade '+pos}/><b>{n}</b></div>)}</article>{Object.entries(expandido.grupos).map(([grupo,keys])=><article key={grupo}><h4>{grupo==='tecnico'&&expandido.goleiro?'Goleiro':nomes[grupo]}</h4>{keys.map(k=><div key={k} className="pfh-atributo"><span>{NOMES_ATRIBUTOS_EXPANDIDOS[k]}</span><meter min={1} max={20} value={expandido.atributos[k]} aria-label={NOMES_ATRIBUTOS_EXPANDIDOS[k]}/><b>{expandido.atributos[k]}</b></div>)}</article>)}</div><ComparacaoFuncaoHistoria p={p} atletas={lista}/></section>;
}
