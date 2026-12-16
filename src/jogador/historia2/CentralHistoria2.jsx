import React,{useState} from 'react';
import './CentralHistoria2.css';
const valor=v=>v??'—';
function Dados({dados}){return <dl className="h2-dados">{dados.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{valor(v)}</dd></div>)}</dl>}
export default function CentralHistoria2({modelo,onFicha,onOvr,onLegado}){
 const [aba,A]=useState('inicio');
 if(!modelo)return null;
 const {atleta,contrato,agenda,proxima,ligaConfirmada,temporadaAnterior,mensagens,totalMensagens}=modelo;
 return <section className="h2-central" aria-label="Central do jogador História 2.0">
  <header className="h2-cab"><div><span>HISTÓRIA 2.0 · PRÉVIA H2</span><h2>{atleta.nome||'Seu atleta'}</h2><p>{[atleta.clube,atleta.posicao,atleta.idade!==null?atleta.idade+' anos':null,atleta.ano].filter(x=>x!==null).join(' · ')}</p></div><div className="h2-ovr"><small>OVR</small><strong>{valor(atleta.ovr)}</strong></div></header>
  <nav className="h2-nav" aria-label="Áreas da central">{[['inicio','Visão geral'],['agenda','Agenda'],['mensagens','Mensagens']].map(([id,n])=><button key={id} type="button" aria-pressed={aba===id} onClick={()=>A(id)}>{n}{id==='mensagens'&&totalMensagens>0?' ('+totalMensagens+')':''}</button>)}</nav>
  <p className="h2-proxima"><span>PRÓXIMA AÇÃO</span><strong>{proxima}</strong><small>Use os controles da carreira abaixo para avançar.</small></p>
  {aba==='inicio'&&<div className="h2-grade">
   <article><h3>Situação no clube</h3><Dados dados={ [['Papel contratual',contrato.papel],['Confiança no projeto',atleta.confianca],['Moral',atleta.moral],['Contrato (temporadas)',contrato.restantes],['Empréstimo',contrato.emprestimo]]}/></article>
   <article><h3>{ligaConfirmada?'Liga · participação registrada':temporadaAnterior?'Temporada concluída · '+temporadaAnterior.ano:'Desempenho'}</h3>{ligaConfirmada||temporadaAnterior?<Dados dados={ [['Jogos',(ligaConfirmada||temporadaAnterior).jogos],['Gols',(ligaConfirmada||temporadaAnterior).gols],['Assistências',(ligaConfirmada||temporadaAnterior).assistencias]]}/>:<p>Sem participação confirmada disponível.</p>}</article>
  </div>}
  {aba==='inicio'&&modelo.participacao&&<article><h3>Participação individual · registros H6</h3><Dados dados={ [['Partidas registradas',modelo.participacao.partidas],['Fichas disponíveis',modelo.participacao.fichas],['Cobertura',modelo.participacao.cobertura===null?null:Math.round(modelo.participacao.cobertura*100)+'%'],['Jogos com participação',modelo.participacao.jogos],['Titularidades',modelo.participacao.titularidades],['Minutos registrados',modelo.participacao.minutos],['Gols registrados',modelo.participacao.gols],['Assistências registradas',modelo.participacao.assistencias]]}/><small>{modelo.participacao.conflito?'Conflito de registro: dados não liberados para evolução.':'Amostra observada; não representa todos os jogos da temporada.'}</small></article>}
  {aba==='inicio'&&modelo.titularidade&&<article><h3>Disputa pela posição · diagnóstico</h3><Dados dados={ [['Treinador atual',modelo.titularidade.treinador?.nome],['Concorrência',({'alta':'Alta','disputada':'Disputada','favoravel':'Favorável','sem-referencia':'Sem referência','desconhecida':'Desconhecida'})[modelo.titularidade.concorrencia]],['Concorrentes disponíveis',modelo.titularidade.candidatosAptos],['Acima do seu OVR',modelo.titularidade.acima]]}/><small>{modelo.titularidade.aviso}</small></article>}
  {aba==='agenda'&&<article><h3>{agenda?.titulo||'Agenda atual'}</h3>{agenda?<Dados dados={ [['Adversário',agenda.adversario],['Competição',agenda.competicao],['Rodada',agenda.rodada],['Fase',agenda.fase]]}/>:<p>Não há próximo compromisso confirmado nesta etapa.</p>}</article>}
  {aba==='mensagens'&&<article><h3>Caixa de entrada</h3>{mensagens.length?<ul className="h2-mensagens">{mensagens.map(m=><li key={m.id}><strong>{m.titulo}</strong>{m.descricao&&<p>{m.descricao}</p>}</li>)}</ul>:<p>Nenhuma mensagem registrada nesta etapa.</p>}{totalMensagens>mensagens.length&&<small>Exibindo {mensagens.length} de {totalMensagens} registros.</small>}</article>}
  <footer className="h2-nav">{[[onFicha,'Ficha'],[onOvr,'Evolução'],[onLegado,'Conquistas']].filter(([fn])=>typeof fn==='function').map(([fn,n])=><button type="button" key={n} onClick={fn}>{n}</button>)}</footer>
 </section>
}
