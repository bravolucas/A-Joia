import React,{useState} from 'react';
import {perfilAtletaHistoria,GRUPOS_ATRIBUTOS_HISTORIA,potencialObservadoHistoria} from '../simulacao/perfilAtletaHistoria.js';
import './PerfilFormacaoHistoria.css';
const nomes={tecnico:'Técnicos',fisico:'Físicos',mental:'Mentais',finalizacao:'Finalização',passe:'Passe',drible:'Drible',desarme:'Desarme',cruzamento:'Cruzamento',reflexos:'Reflexos',velocidade:'Velocidade',resistencia:'Resistência',forca:'Força',agilidade:'Agilidade',decisao:'Decisão',posicionamento:'Posicionamento',concentracao:'Concentração',visao:'Visão',compostura:'Compostura'};
export default function PerfilFormacaoHistoria({c,atletas=[]}){
 const [selecionado,S]=useState(''),t=c.tecnico;
 if(t.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!t.clube)return null;
 const lista=atletas.filter(p=>p.clubeNome===t.clube&&!p.aposentado&&!p.voce);
 if(!lista.length)return null;
 const p=lista.find(p=>String(p.mundoId??p.id)===selecionado)||lista[0],perfil=perfilAtletaHistoria(p);
 if(!perfil)return null;
 return <section className="ctm-panel pfh" aria-label="Perfil de desenvolvimento"><div className="ctm-panel-heading"><div><span className="ctm-eyebrow">FORMAÇÃO E DESENVOLVIMENTO</span><h3>Perfil individual</h3><p>Projeção de atributos do jogo, não medição real. O OVR considera evolução anual por idade, utilização, treino e perfil; os atributos ainda são projeções, não variáveis independentes do motor de partidas.</p></div></div><label>Atleta<select value={String(p.mundoId??p.id)} onChange={e=>S(e.target.value)}>{lista.map(j=><option key={j.mundoId??j.id} value={String(j.mundoId??j.id)}>{j.nome} · {j.posicao}</option>)}</select></label><div className="pfh-resumo"><strong>OVR {perfil.capacidade.atual}</strong><span>{p.posicao} · {p.idade??'—'} anos</span><span>Projeção: {potencialObservadoHistoria(p)}</span></div><div className="pfh-grupos">{Object.entries(GRUPOS_ATRIBUTOS_HISTORIA).map(([grupo,keys])=><article key={grupo}><h4>{nomes[grupo]}</h4>{keys.map(k=><div key={k} className="pfh-atributo"><span>{nomes[k]}</span><meter min={1} max={99} value={perfil.atributos[k]} aria-label={nomes[k]}/><b>{perfil.atributos[k]}</b></div>)}</article>)}</div></section>;
}
