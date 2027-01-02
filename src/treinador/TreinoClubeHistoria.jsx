import React,{useMemo,useState} from 'react';
import {estiloCenarioDiamond} from '../comum/diamond/estiloCenarioDiamond.js';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import {projetarTreinoHistoria,aplicarTreinoProjetadoHistoria,ajustarCondicaoTreinoHistoria,planoTreinoVigenteHistoria,PLANOS_TREINO_HISTORIA} from './treinamentoHistoria.js';
import {painelMedicoHistoria,reabilitacaoHistoria} from './departamentoMedicoHistoria.js';
import {condicaoAtletaHistoria,disponibilidadeFisicaHistoria} from './condicaoFisicaHistoria.js';
import {delegacaoTreinoHistoria,podeOperarComissaoHistoria,preparadorDelegacaoHistoria} from './delegacaoHistoria.js';
import {elencoPainelTecnico} from './painelTecnico.js';
import {useAcaoClube} from './acaoClube.js';
import {Escudo} from './uiTreinador.jsx';
import {Decisor} from './uiClube.jsx';

const SESSAO={descanso:'Descanso',recuperacao:'Recuperação',tecnica:'Técnica',tatica:'Tática',fisico:'Físico'},GRAVIDADE={leve:'Lesão leve',moderada:'Lesão moderada',grave:'Lesão grave'};
const EFEITO={recuperacao:['Descansa o elenco','Risco baixo','Sem ganho no jogo'],equilibrado:['Mantém o ritmo','Risco baixo','Pequeno ganho no jogo'],intenso:['Cansa mais o elenco','Mais risco de lesão','Maior ganho no jogo']};
const plural=(n,um,varios)=>`${n} ${n===1?um:varios}`,chave=j=>String(j.mundoId??j.id);
/** Treino até o próximo jogo: quem decide, a intensidade, os dias e como o elenco chega. */
export default function TreinoClubeHistoria({c,proximo,ocupado,onPlano,onNegociar,onComissao}){
 const t=c.tecnico,data=proximo?.data,acao=useAcaoClube(onNegociar),[todos,T]=useState(false),trava=ocupado||acao.ocupado;
 const d=useMemo(()=>{
  const elenco=elencoPainelTecnico(c);if(!Number.isFinite(data))return {elenco,treino:null,lesionados:[],retorno:[],fisico:null};
  const treino=projetarTreinoHistoria(t,elenco,{data}),medico=aplicarTreinoProjetadoHistoria(t,treino),reab=reabilitacaoHistoria(medico,{data}),lesionados=painelMedicoHistoria(medico,elenco,{data}),fora=new Set(lesionados.map(j=>j.id)),fadiga=disponibilidadeFisicaHistoria(t,{data});
  return {elenco,treino,lesionados,retorno:elenco.filter(j=>reab.has(chave(j))).map(j=>({...j,dias:reab.get(chave(j)).diasRestantes})),fisico:elenco.filter(j=>!fora.has(chave(j))).map(j=>ajustarCondicaoTreinoHistoria(condicaoAtletaHistoria(j,fadiga.get(chave(j))),treino,reab.get(chave(j)))).sort((a,b)=>a.condicaoHistoria-b.condicaoHistoria)};
 },[c,t,data]);
 const {treino,lesionados,retorno,fisico}=d,preparador=preparadorDelegacaoHistoria(t),delegado=delegacaoTreinoHistoria(t),vigente=delegado&&treino?.plano||planoTreinoVigenteHistoria(t).id;
 const delegar=modo=>acao.agir('delegacao-treino-historia',modo,{clube:t.clube,ano:t.ano}),cansados=fisico?.filter(j=>j.condicaoHistoria<85).length||0;
 return <div className="cl-treino">
  <header className="cl-foto" style={estiloCenarioDiamond('r03-centro-treinamento')}><div><h2>{treino?`${plural(treino.dias,'dia','dias')} de treino até o jogo`:proximo?'Sem tempo para treinar antes do jogo':'O treino começa com a temporada'}</h2><p>{proximo?.adversario?.nome?<><Escudo nome={proximo.adversario.nome} size={26}/>Próximo jogo contra <LinkEntidade tipo="clube" nome={proximo.adversario.nome}/></>:proximo?'O adversário ainda não foi definido.':'Escolha a intensidade assim que o calendário abrir.'}</p></div></header>
  {acao.mensagem&&<p role="status" className="mk-aviso">{acao.mensagem}</p>}
  {treino?.sessoesF5?.length>0&&<section className="cl-painel cl-dias" aria-label="Dias até o jogo"><h3>Dias até o jogo</h3><ol className="cl-semana">{treino.sessoesF5.map(s=><li key={s.dia} data-sessao={s.tipo}><small>{treino.dia-s.dia===1?'Véspera':`Faltam ${treino.dia-s.dia}`}</small><strong>{SESSAO[s.tipo]}</strong></li>)}<li data-sessao="jogo"><small>Dia do jogo</small>{proximo?.adversario?.nome?<Escudo nome={proximo.adversario.nome} size={34}/>:<strong>Jogo</strong>}</li></ol></section>}
  <div className="cl-duas cl-larga"><div className="cl-coluna">
   <section className="cl-painel" aria-label="Intensidade do treino"><header><h3>Intensidade</h3><Decisor rotulo="Quem decide o treino" pessoa={preparador?.nome||preparador&&'Preparador'} delegado={!!delegado} travado={trava||!podeOperarComissaoHistoria(t)} onDelegar={()=>delegar('preparador')} onRetomar={()=>delegar('manual')}/></header>
    <div className="cl-planos">{PLANOS_TREINO_HISTORIA.map(p=><button type="button" key={p.id} data-plano={p.id} aria-pressed={vigente===p.id} disabled={trava||!onPlano} onClick={()=>onPlano(p.id)}><strong>{p.nome}</strong>{EFEITO[p.id].map(x=><span key={x}>{x}</span>)}</button>)}</div>
    {delegado?<p className="mk-rodape">{treino?.motivoDelegacao||'O preparador escolhe a intensidade antes de cada jogo.'} Se você escolher outra, volta a decidir.</p>:!preparador&&<p className="mk-rodape">Com um preparador na comissão, você pode deixar essa decisão com ele. <button type="button" className="cl-link" onClick={onComissao}>Ver comissão</button></p>}</section>
   <section className="cl-painel" aria-label="Departamento médico"><h3>Departamento médico</h3>{lesionados.length+retorno.length?<ul className="cl-medico">{lesionados.map(j=><li key={j.id} data-fora><div><strong>{j.nome}</strong><small>{j.posicao} · {GRAVIDADE[j.gravidade]||'Em recuperação'}</small></div><b>{plural(j.diasRestantes,'dia','dias')}</b></li>)}{retorno.map(j=><li key={chave(j)}><div><strong>{j.nome}</strong><small>{j.posicao} · Voltando, ainda sem ritmo</small></div><b>{plural(j.dias,'dia','dias')}</b></li>)}</ul>:<p className="cl-tudo-bem" data-ok={!!fisico||undefined}>{fisico?'Ninguém machucado para o próximo jogo.':'Os desfalques aparecem quando houver jogo marcado.'}</p>}</section>
  </div><div className="cl-coluna">
   {fisico?.length>0&&<section className="cl-painel" aria-label="Condição do elenco"><header><h3>Como o elenco chega</h3><em data-falta={cansados>0||undefined}>{cansados?plural(cansados,'cansado','cansados'):'Todos descansados'}</em></header><ul className="cl-fisico">{(todos?fisico:fisico.slice(0,8)).map(j=><li key={chave(j)}><span><b>{j.posicao}</b> {j.nome}</span><i data-tom={j.condicaoHistoria>=85?'bom':j.condicaoHistoria>=70?undefined:'falta'} style={{'--v':j.condicaoHistoria+'%'}}/><strong>{j.condicaoHistoria}%</strong></li>)}</ul>{fisico.length>8&&<button type="button" className="cl-botao" aria-expanded={todos} onClick={()=>T(v=>!v)}>{todos?'Ver só os mais cansados':`Ver os ${fisico.length} jogadores`}</button>}</section>}
  </div></div></div>;
}
