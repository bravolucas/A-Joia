import CenarioDiamond from '../comum/diamond/CenarioDiamond.jsx';
import {mostrarObservacaoTreinoDiamond} from '../comum/diamond/cenariosExperienciaDiamond.js';
import {estiloCenarioDiamond} from '../comum/diamond/estiloCenarioDiamond.js';
import React from 'react';
import {projetarTreinoHistoria,aplicarTreinoProjetadoHistoria,planoTreinoVigenteHistoria,PLANOS_TREINO_HISTORIA} from './treinamentoHistoria.js';
import {painelMedicoHistoria,reabilitacaoHistoria} from './departamentoMedicoHistoria.js';
import {elencoPainelTecnico} from './painelTecnico.js';
import './PainelMedicoHistoria.css';
const nomeGravidade={leve:'Leve',moderada:'Moderada',grave:'Grave'};
const nomeSessao={descanso:'Descanso',recuperacao:'Recuperação',tecnica:'Técnica',tatica:'Tática',fisico:'Físico'};
export function PainelMedicoHistoria({c,data,onPlano,ocupado=false}){
 if(!Number.isFinite(data))return null;
 const elenco=elencoPainelTecnico(c),treino=projetarTreinoHistoria(c.tecnico,elenco,{data}),medico=aplicarTreinoProjetadoHistoria(c.tecnico,treino);
 const lista=painelMedicoHistoria(medico,elenco,{data}),reabilitando=reabilitacaoHistoria(medico,{data}),emRetorno=elenco.filter(j=>reabilitando.has(String(j.mundoId??j.id))),plano=planoTreinoVigenteHistoria(c.tecnico);
 return <section className="ct-medico-historia" aria-label="Departamento médico">
  <header style={estiloCenarioDiamond("r12-departamento-medico")}><div><small>DEPARTAMENTO MÉDICO</small><h3>Disponibilidade do elenco</h3></div><strong>{lista.length} {lista.length===1?'desfalque':'desfalques'}</strong></header>
  {lista.length?<ul>{lista.map(j=><li key={j.id}><div><b>{j.nome}</b><small>{j.posicao} · {nomeGravidade[j.gravidade]||'Em recuperação'}</small></div><span>{j.diasRestantes} {j.diasRestantes===1?'dia':'dias'}</span></li>)}</ul>:<p>Nenhum afastamento por lesão previsto para a próxima data.</p>}
  {emRetorno.length>0&&<><CenarioDiamond id="r35-recuperacao-indoor"/><strong>Retorno gradual ao ritmo</strong><ul>{emRetorno.map(j=><li key={j.mundoId??j.id}><div><b>{j.nome}</b><small>Liberado, com redução temporária de condição</small></div><span>{reabilitando.get(String(j.mundoId??j.id)).diasRestantes} dias</span></li>)}</ul></>}
  {onPlano&&<>{mostrarObservacaoTreinoDiamond({tecnico:c.tecnico,onPlano,treino})&&<CenarioDiamond id="r37-observacao-treino"/>}<label>Intensidade do treinamento<select value={plano.id} disabled={ocupado} onChange={e=>onPlano(e.target.value)}>{PLANOS_TREINO_HISTORIA.map(p=><option key={p.id} value={p.id}>{p.nome}</option>)}</select></label><small>{plano.descricao}{treino?` · ${treino.dias} dia(s) de treino previstos`:''}</small></>}
  {treino?.sessoesF5?.length>0&&<details><summary>Microciclo até o próximo jogo</summary><ul>{treino.sessoesF5.map(s=><li key={s.dia}><div><b>{nomeSessao[s.tipo]}</b><small>{treino.dia-s.dia} dia(s) antes da partida</small></div></li>)}</ul><p>Carga líquida: {treino.carga>0?'+':''}{treino.carga} · bônus tático temporário: {treino.bonus.toFixed(2)}</p><small>Prévia coletiva. O motor aplica a carga resultante uma única vez na preparação da partida; não registra presença individual.</small></details>}
  <small>Estimativa de recuperação para o próximo compromisso. Suspensões são tratadas separadamente.</small>
 </section>;
}
