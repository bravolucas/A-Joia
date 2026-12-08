import React from 'react';
import {painelMedicoHistoria} from './departamentoMedicoHistoria.js';
import {elencoPainelTecnico} from './painelTecnico.js';
import './PainelMedicoHistoria.css';
const nomeGravidade={leve:'Leve',moderada:'Moderada',grave:'Grave'};
export function PainelMedicoHistoria({c,data}){
 if(!Number.isFinite(data))return null;
 const lista=painelMedicoHistoria(c.tecnico,elencoPainelTecnico(c),{data});
 return <section className="ct-medico-historia" aria-label="Departamento médico">
  <header><div><small>DEPARTAMENTO MÉDICO</small><h3>Disponibilidade do elenco</h3></div><strong>{lista.length} {lista.length===1?'desfalque':'desfalques'}</strong></header>
  {lista.length?<ul>{lista.map(j=><li key={j.id}><div><b>{j.nome}</b><small>{j.posicao} · {nomeGravidade[j.gravidade]||'Em recuperação'}</small></div><span>{j.diasRestantes} {j.diasRestantes===1?'dia':'dias'}</span></li>)}</ul>:<p>Nenhum afastamento por lesão de partida registrado para a próxima data.</p>}
  <small>Estimativa de recuperação para o próximo compromisso. Suspensões são tratadas separadamente.</small>
 </section>;
}
