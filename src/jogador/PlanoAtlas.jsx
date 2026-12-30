import React from 'react';
import './DiaDeJogoAtlas.css';

// Diagramas conceituais. Não representam a escalação do treinador.
const rotas = {
  manter: ['M36 53 74 30 116 53 74 67Z', [[36,53],[74,30],[116,53],[74,67]]],
  atacar: ['M31 65 44 28 M75 55V14 M119 65 106 28', [[31,65],[75,55],[119,65]]],
  proteger: ['M25 37 48 55 75 59 102 55 125 37', [[25,37],[48,55],[75,59],[102,55],[125,37]]]
};

function Quadro({id}) {
  const [linha,pontos]=rotas[id] || rotas.manter;
  return <svg className="atlas-quadro" viewBox="0 0 150 86" aria-hidden="true" fill="none">
    <g stroke="currentColor" opacity=".38">
      <path d="M19 7H131L148 80H2Z M46 7 44 27H106L104 7 M61 7V15H89V7 M65 27Q75 37 85 27 M54 80A21 14 0 0 1 96 80"/>
      <path d="M14 31H136 M8 56H142" strokeWidth="12" opacity=".18"/>
    </g>
    <path className="atlas-rota" d={linha} stroke="currentColor" strokeWidth="2" strokeDasharray="5 3"/>
    {id==='atacar'&&<path d="M37 32 44 25 46 35 M69 20 75 12 81 20 M104 35 106 25 113 32" stroke="currentColor" strokeWidth="3"/>}
    {pontos.map(([x,y])=><circle key={x+'-'+y} cx={x} cy={y} r="4.5" fill="currentColor" stroke="#08204b" strokeWidth="1.5"/>)}
  </svg>;
}

function navegar(event) {
  const passo={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[event.key];
  if(!passo || event.altKey || event.ctrlKey || event.metaKey)return;
  const botoes=[...event.currentTarget.querySelectorAll('button:enabled')];
  const i=botoes.indexOf(event.target);
  if(i<0)return;
  event.preventDefault();
  botoes[(i+passo+botoes.length)%botoes.length].focus();
}

export default function PlanoAtlas({opcoes,ocupado,onEscolher}) {
  return <div className="cce-opcoes atlas-planos" role="group" aria-label="Plano de jogo" onKeyDown={navegar}>
    {opcoes.map(op=><button type="button" key={op.id} disabled={ocupado} onClick={()=>onEscolher(op.id)}>
      <Quadro id={op.id}/>
      <div className="atlas-legenda">
        <b>{op.nome}</b>
        <div>{op.texto||op.descricao}</div>
        <small>{op.risco}</small>
      </div>
      <i aria-hidden="true">›</i>
    </button>)}
  </div>;
}
