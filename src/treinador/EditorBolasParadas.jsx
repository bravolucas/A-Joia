import React,{useMemo,useState} from 'react';
import {normalizarPosicao} from '../simulacao/profundidadeElenco.js';
import {preferenciasBolasParadasHistoria,planejarRotinaBolasParadasHistoria} from './rotinasBolasParadasHistoria.js';
import {elencoPainelTecnico} from './painelTecnico.js';
import {nomeCurto} from './ElencoSignature.jsx';
import {useAcaoClube} from './acaoClube.js';

// Meio campo visto do alto, com o gol em cima: [x,y] em % para cada função.
const LUGARES={
 cobrador:[[84,10]],
 alvos:{'primeiro-pau':[[64,27],[36,37]],'segundo-pau':[[31,27],[57,39]],curta:[[80,33],[45,27]]},
 cobertura:[[30,80],[70,80]],
 marcadores:{zona:[[19,26],[38,39],[61,26],[80,39]],individual:[[24,38],[50,26],[76,38]],mista:[[29,26],[60,26],[76,41]]},
 rebote:[[32,75],[68,75]],
};
const ESQUEMAS=[['Ataque','ofensiva','Rotina ofensiva',[['primeiro-pau','Primeiro pau'],['segundo-pau','Segundo pau'],['curta','Cobrança curta']],[['cobrador','Cobrador','Cobra'],['alvos','Alvos ofensivos','Cabeceia'],['cobertura','Cobertura','Fica atrás']]],
 ['Defesa','defensiva','Rotina defensiva',[['zona','Por zona'],['individual','Individual'],['mista','Mista']],[['marcadores','Marcadores','Marca'],['rebote','Rebote','Rebote']]]];
const lugares=(papel,rotina)=>Array.isArray(LUGARES[papel])?LUGARES[papel]:LUGARES[papel][rotina];
/** Escanteios: a rotina de cada lado e quem faz o quê, escolhido direto no campo. */
export default function EditorBolasParadas({c,onNegociar,bloqueado}){
 const t=c.tecnico,atual=preferenciasBolasParadasHistoria(t),{ocupado,mensagem,agir,limpar}=useAcaoClube(onNegociar);
 const [rotina,R]=useState({ofensiva:atual.ofensiva,defensiva:atual.defensiva}),[manuais,SM]=useState(atual.manuais||{}),[mudou,MU]=useState(false),trava=ocupado||bloqueado;
 const elenco=useMemo(()=>elencoPainelTecnico(c),[c]),chave=p=>String(p.mundoId??p.id);
 const elegiveis=useMemo(()=>[...new Map(elenco.filter(p=>p&&(p.mundoId!=null||p.id!=null)&&normalizarPosicao(p.posicao)&&normalizarPosicao(p.posicao)!=='GOL'&&!p.aposentado&&!p.indisponivel&&!p.suspenso&&!(p.lesao?.jogosRestantes>0)).map(p=>[chave(p),p])).values()],[elenco]);
 const plano=useMemo(()=>planejarRotinaBolasParadasHistoria(elenco,{...rotina,manuais}),[elenco,rotina,manuais]);
 const mexer=()=>{MU(true);limpar();},mudarRotina=(lado,v)=>{R(r=>({...r,[lado]:v}));if(lado==='defensiva')SM(p=>({...p,marcadores:(p.marcadores||[]).slice(0,v==='zona'?4:3)}));mexer();};
 const selecionar=(papel,i,id)=>{SM(prev=>{const lista=[...(prev[papel]||[])];if(id)lista[i]=id;else lista.splice(i,1);return {...prev,[papel]:lista.filter(Boolean)};});mexer();};
 const salvar=async()=>{const r=await agir('bolas-paradas-f46','rotina',{clube:t.clube,ano:t.ano,...rotina,manuais});if(r&&!r.erro)MU(false);};
 return <article className="cl-bolas" aria-label="Editor de bolas paradas"><div className="cl-duas">{ESQUEMAS.map(([titulo,lado,rotulo,opcoes,papeis])=><section key={lado} className="cl-painel" aria-label={titulo}><header><h3>{titulo==='Ataque'?'Escanteio a favor':'Escanteio contra'}</h3><select aria-label={rotulo} value={rotina[lado]} disabled={trava} onChange={e=>mudarRotina(lado,e.target.value)}>{opcoes.map(([id,nome])=><option key={id} value={id}>{nome}</option>)}</select></header>
   <div className="cl-area"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M2 3H98V97H2Z M20 3V47H80V3 M36 3V19H64V3 M42 3V0H58V3 M40 47Q50 58 60 47" fill="none" stroke="#ffffff80" strokeWidth="1.6" vectorEffect="non-scaling-stroke"/></svg>
    {papeis.flatMap(([papel,nome,curto])=>lugares(papel,rotina[lado]).map(([x,y],i)=>{const grupo=papeis.map(p=>p[0]),valor=manuais[papel]?.[i]||'',reservados=new Set(grupo.flatMap(k=>(manuais[k]||[]).filter((_,j)=>k!==papel||j!==i))),j=plano?.[papel]?.[i];
     return <label key={papel+i} style={{left:x+'%',top:y+'%'}} data-papel={papel} data-manual={!!valor||undefined}><small>{curto}</small><b>{j?nomeCurto(j.nome):'Sem opção'}</b><select aria-label={nome+' '+(i+1)} value={valor} disabled={trava} onChange={e=>selecionar(papel,i,e.target.value)}><option value="">Automático</option>{elegiveis.map(p=><option key={chave(p)} value={chave(p)} disabled={reservados.has(chave(p))}>{p.nome}</option>)}{valor&&!elegiveis.some(p=>chave(p)===valor)&&<option value={valor}>Fora do elenco ou sem condição</option>}</select></label>;}))}</div></section>)}</div>
  <footer className="cl-salvar"><p>Toque em um nome para trocar. Quem você não escolher, o jogo escolhe pelos atributos.</p><p role="status">{mensagem}</p><button type="button" className="cl-botao mk-principal" disabled={trava||!onNegociar||!mudou} onClick={salvar}>Salvar rotinas</button></footer></article>;
}
