import {passagensTemporada,trocouNoMeio} from './passagensTemporada.js';
import "./FechamentoSignature.css";
import CenarioDiamond from '../comum/diamond/CenarioDiamond.jsx';
import {ImpactoJogador} from '../simulacao/MundoVivo.jsx';
import TextoComLinks from '../historia/TextoComLinks.jsx';
import {pessoasDoRecorde} from '../historia/noticiasRecordes.js';
import {porCompeticaoTemporada} from './FechamentoTemporadaDados.js';
import CerimoniaBola from '../comum/CerimoniaBola.jsx';
import {nomeVaga} from '../competicoes/regrasCopasRapidas.js';
import {celebracoesTemporada} from './celebracoesTemporada.js';
import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {TacaCompeticao} from '../comum/trofeus.jsx';
import {agruparConquistasTecnico} from '../treinador/conquistasTecnico.js';
import {bloquearRolagem} from '../comum/bloqueioRolagem.js';
import {escudoDe,bandeiraDe} from '../comum/arte.js';
import {NACIONALIDADES} from '../dados/data.js';
import './FechamentoTemporada.css';
import LinkEntidade from '../historia/LinkEntidade.jsx';

/** A carreira já foi fechada; esta tela apenas apresenta o registro salvo. */
export default function FechamentoTemporada({signature=false,c,card,onContinuar,celebracaoIndice=0,onCelebracao}){
 const ref=useRef(null),trava=useRef(false),[indice,I]=useState(0);
 const ordem=['copaMundo','continentalSelecao','continental','mundial','liga','segunda','copa','estadual','bolaOuro','botaOuro'];
 const grupos=agruparConquistasTecnico(card.titulos||[]).sort((a,b)=>ordem.indexOf(a.tipo)-ordem.indexOf(b.tipo)),historico=agruparConquistasTecnico(c.lista||[]),selecionado=grupos[indice]||grupos[0],ganhou=grupos.length>0;
 const carreira=selecionado&&historico.find(g=>g.id===selecionado.id),n=carreira?.quantidade||selecionado?.quantidade||0;
 const eventos=celebracoesTemporada(card),evento=eventos[celebracaoIndice];
 const avancar=async()=>{if(trava.current)return;trava.current=true;try{await onCelebracao?.(celebracaoIndice+1);}finally{trava.current=false;}};
 const continuar=async()=>{if(trava.current)return;trava.current=true;try{await onContinuar();}finally{trava.current=false;}};
 useEffect(()=>{const el=ref.current,anterior=document.activeElement;el.showModal();const liberar=bloquearRolagem(document.body);return()=>{el.close();liberar();anterior?.focus({preventScroll:true});};},[]);
 // "Ver resumo" e "Continuar carreira" ocupam o mesmo lugar: um toque duplo pularia o resumo.
 const [visto,V]=useState(evento),chegou=!!visto&&!evento,botao=useRef(null);
 useEffect(()=>{if(!chegou)return;const t=setTimeout(()=>V(null),400);return()=>clearTimeout(t);},[chegou]);
 const esperou=useRef(false);useEffect(()=>{if(chegou)esperou.current=true;else if(esperou.current){esperou.current=false;botao.current?.focus({preventScroll:true});}},[chegou]);
 const antes=card.ovrAntes??card.ovr??card.ovrDepois,depois=card.ovrDepois??card.ovr,delta=depois-antes;
 const nacional=selecionado&&['copaMundo','continentalSelecao'].includes(selecionado.tipo),nomeEquipe=nacional?NACIONALIDADES.find(n=>n.id===c.nac)?.label||c.nac:card.clube,emblema=nacional?bandeiraDe(c.nac):escudoDe(card.clube);
 const premio=selecionado&&['bolaOuro','botaOuro'].includes(selecionado.tipo);
 const ganhouTipo=(tipo,nome)=>(card.titulos||[]).some(t=>t.tipo===tipo&&(!nome||t.nome===nome));
 const campanha=campanhaDaTemporada(card,ganhouTipo);
 const destaques=(card.destaques||[]);
 const pessoasRecordes=[...(card.recordesEventos||[]).flatMap(pessoasDoRecorde),...(card.jornada?.noticias||[]).flatMap(n=>n.pessoas||[])];
 const extras=[...(card.jornada?.mensagens||[]).map(m=>`${m.de}: ${m.texto}`),...(card.jornada?.noticias||[]).slice(0,3).map(m=>`${m.titulo}: ${m.detalhe}`),...destaques.slice(3)];
 const fatos=[
  card.bola?.pos<=10&&{icone:'⚽',texto:`Bola de Ouro: ${card.bola.pos}º`},
  card.artilharia&&card.gols>0&&{icone:'⚽',texto:`${card.gols} gols${ganhouTipo('botaOuro')?' · Bota de Ouro':''}`},
  Number.isFinite(card.torcida)&&{icone:'📣',texto:`Torcida ${card.torcida}${card.torcidaDelta?` (${card.torcidaDelta>0?'+':''}${card.torcidaDelta})`:''}`},
  card.lesao&&{icone:'🩹',texto:`Lesão: ${card.lesao}`},
  card.fidelidade&&{icone:'🏠',texto:`${card.fidelidade}º ano seguido no clube`},
 ].filter(Boolean);
 const numeros=<div className="ft-numeros">{[['Jogos',card.jogos],['Gols',card.gols],['Assistências',card.assist]].map(([rotulo,valor])=><div key={rotulo}><strong>{valor??0}</strong><span>{rotulo}</span></div>)}</div>;
 return createPortal(<dialog ref={ref} className={`ft-modal ${signature?'ft-signature':''} ${evento?'ft-apresentacao':''} ${ganhou&&(!evento||evento.tipo!=='bolaOuro'||evento.posicao===1)?'ft-campeao':''}`} aria-label={evento?`Resultado da temporada ${card.ano} · ${evento.tipo==='bolaOuro'?'Bola de Ouro':evento.tipo==='titulo'?'Título conquistado':evento.titulo}`:`Fim da temporada ${card.ano}`} onCancel={e=>{e.preventDefault();evento?avancar():!chegou&&continuar();}}>
  {evento?<><header className="ft-cabecalho"><span>TEMPORADA {card.ano}</span><strong>{celebracaoIndice+1} de {eventos.length}</strong></header><ResultadoTemporada key={evento.id} evento={evento} card={card} c={c}/><footer><button onClick={avancar}>{celebracaoIndice+1<eventos.length?'Próximo resultado':'Ver resumo da temporada'} <span>→</span></button></footer></>:<>
  <header className="ft-cabecalho"><span>TEMPORADA {card.ano}</span><strong>{ganhou?'Uma conquista para a sua história':'Temporada concluída'}</strong></header>
  <div className="ft-corpo" role={signature?"region":undefined} aria-label={signature?"Resumo da temporada":undefined}>{!signature&&<ImpactoJogador avaliacao={card.avaliacaoForca}/>}
   <section className={`ft-palco ${selecionado?'':'ft-palco-curto'}`} aria-label="Conquistas da temporada">
    <div className="ft-clube">{emblema&&<img src={emblema} alt={nacional?`Bandeira de ${nomeEquipe}`:''}/>}<span><LinkEntidade tipo={nacional?'selecao':'clube'} nome={nomeEquipe}/></span></div>
    {selecionado?<><h1>{premio?'É SEU!':'CAMPEÃO!'}</h1><div className="ft-taca" key={selecionado.id}><div className="ft-halo"/>{Array.from({length:12},(_,i)=><i key={i} className="ft-papel" style={{'--i':i}}/>)}<TacaCompeticao nome={selecionado.nome} tipo={selecionado.tipo} size={112}/><b aria-label={`${n} conquistas na carreira`}>×{n}</b></div><h2><LinkEntidade tipo={premio?'premio':'competicao'} nome={selecionado.nome}/></h2><p className="ft-anos">{carreira?.conquistas?.map(x=>x.ano).filter(Boolean).filter((a,i,v)=>v.indexOf(a)===i).sort((a,b)=>a-b).join(' · ')||card.ano}</p>{grupos.length>1&&<div className="ft-titulos" aria-label="Todas as conquistas desta temporada">{grupos.map((g,i)=><button key={g.id} aria-pressed={indice===i} onClick={()=>I(i)}>{g.nome}<small>×{historico.find(h=>h.id===g.id)?.quantidade||g.quantidade}</small></button>)}</div>}</>
     :<div className="ft-sem-taca"><strong>{card.acesso?'ACESSO!':card.rebaixado?'REBAIXADO':'SEM TÍTULOS NESTE ANO'}</strong><p><TextoComLinks>{card.acesso?`O ${card.clube} sobe para ${card.acesso.para}.`:card.rebaixado?`O ${card.clube} vai jogar ${card.rebaixado.para}.`:'Veja abaixo como foi cada competição.'}</TextoComLinks></p></div>}
    {signature&&numeros}
    <div className="ft-campanha-lista" aria-label="Campanha nas competições">{campanha.map(x=><div key={x.nome} className={`ft-comp ft-${x.tom}`}>
     <TacaCompeticao nome={x.nome} tipo={x.tipo} size={24}/><span><strong><TextoComLinks c={c}>{x.nome}</TextoComLinks></strong>{x.detalhe&&<small><TextoComLinks>{x.detalhe}</TextoComLinks></small>}</span><b><TextoComLinks c={c}>{x.res}</TextoComLinks></b></div>)}</div>
    {card.tabelaLiga?.length>0&&<MiniTabela card={card}/>}
    {card.amistososSelecao?.convocado&&<details className="ft-amistosos"><summary>Amistosos da seleção · {card.amistososSelecao.jogos} jogos · {card.amistososSelecao.gols} gols</summary>{card.amistososSelecao.partidas.map((j,i)=><p key={i}>{NACIONALIDADES.find(n=>n.id===c.nac)?.label} {j.gp} × {j.gc} {j.adv.label}<small>{j.gols} gols · {j.assist} assistências suas</small></p>)}</details>}
   </section>
   <section className="ft-resumo" aria-label={signature?"Desempenho individual":"Resumo da temporada"}>
    <h2>Seus números</h2>
    {!signature&&numeros}
    <div className="ft-evolucao"><div><span>OVR</span><strong>{antes}<i>→</i>{depois}</strong><small>{delta>0?'+':''}{delta} na temporada</small></div><div><span>Nota</span><strong>{Number.isFinite(card.nota)?card.nota.toFixed(1):'—'}</strong><small>{card.status||'Temporada registrada'}</small></div></div>
    {signature&&<ImpactoJogador avaliacao={card.avaliacaoForca}/>}
    {trocouNoMeio(card)&&<div className="ft-por-competicao" aria-label="Seus clubes na temporada">{passagensTemporada(card).map(p=><p key={p.clube}><strong><LinkEntidade tipo="clube" nome={p.clube}/></strong><span>{p.semNumeros?'até a janela':`${p.jogos} jogos · ${p.gols} gols · ${p.assist} assist.`}</span></p>)}</div>}
    {fatos.length>0&&<div className="ft-fatos">{fatos.map(f=><span key={f.texto}><i aria-hidden="true">{f.icone}</i><TextoComLinks>{f.texto}</TextoComLinks></span>)}</div>}
    {porCompeticaoTemporada(card).length>1&&<div className="ft-por-competicao" aria-label="Seus números por competição">{porCompeticaoTemporada(card).map(x=><p key={`${x.clube||""}:${x.nome}`}><strong><LinkEntidade tipo="competicao" nome={x.nome}/>{x.clube&&<small> · {x.clube}</small>}</strong><span>{x.jogos} jogos · {x.gols} gols · {x.assist} assist.</span></p>)}</div>}
    {card.selecao?.convocado&&<p className="ft-internacional">Seleção · {card.selecao.jogos||0} jogos · {card.selecao.gols||0} gols · {card.selecao.assist||0} assistências</p>}
    {card.manchetes?.length>0&&<><h2 className="ft-sub">Na imprensa</h2><ul className="ft-manchetes" aria-label="Manchetes sobre você">{card.manchetes.map((m,i)=><li key={i}><span><TextoComLinks>{m.texto}</TextoComLinks></span>{(m.torcida||m.moral)?<small>{m.torcida?`Torcida ${m.torcida>0?'+':''}${m.torcida}`:''}{m.torcida&&m.moral?' · ':''}{m.moral?`Moral ${m.moral>0?'+':''}${m.moral}`:''}</small>:null}</li>)}</ul></>}
    {destaques.length>0&&<><h2 className="ft-sub">O que marcou o ano</h2><ul className="ft-destaques">{destaques.slice(0,3).map((t,i)=><li key={i}><TextoComLinks pessoas={pessoasRecordes}>{t}</TextoComLinks></li>)}</ul></>}
    {card.jornada?.mensagens?.[0]&&<aside className="ft-mensagem"><small>{card.jornada.mensagens[0].de}{card.jornada.mensagens[0].ficticio?' · personagem fictício':''}</small><p><TextoComLinks>{card.jornada.mensagens[0].texto}</TextoComLinks></p></aside>}
    {extras.length>0&&<details className="ft-campanha"><summary>Mais acontecimentos ({extras.length})</summary>{extras.map((t,i)=><p key={i}><TextoComLinks pessoas={pessoasRecordes}>{t}</TextoComLinks></p>)}</details>}
   </section>
  </div>
  <footer><button ref={botao} disabled={chegou} onClick={continuar}>Continuar carreira <span>→</span></button><small>Temporada registrada. Vamos ao próximo capítulo.</small></footer>
 </>}
 </dialog>,document.body);
}

/** Cada competição do ano com o resultado já à vista. */
export function campanhaDaTemporada(card,ganhouTipo=(tipo,nome)=>(card.titulos||[]).some(t=>t.tipo===tipo&&(!nome||t.nome===nome))){
 const tom=res=>/Campeão|Acesso/i.test(res)?'ouro':/Rebaixado/i.test(res)?'ruim':/Vice|Final|Semi/i.test(res)?'bom':'neutro';
 const lista=[];
 if(card.ligaNome){
  const campeao=card.posLiga===1;
  const res=campeao?'Campeão':card.posLiga?`${card.posLiga}º lugar`:'—';
  const detalhe=[card.totalLiga?`${card.posLiga||'—'}º de ${card.totalLiga}`:null,card.acesso?`Acesso para ${card.acesso.para}`:null,card.rebaixado?`Rebaixado para ${card.rebaixado.para}`:null,!campeao&&card.tabelaLiga?.[0]?`Campeão: ${card.tabelaLiga[0]}`:null].filter(Boolean).join(' · ');
  lista.push({nome:card.ligaNome,tipo:'liga',res:card.rebaixado?'Rebaixado':card.acesso&&!campeao?'Acesso':res,detalhe});
 }
 if(card.estadual?.nome)lista.push({nome:card.estadual.nome,tipo:'estadual',res:card.estadual.fase,detalhe:card.estadual.formato});
 if(card.vagaProximaTemporada)lista.push({nome:`Vaga internacional · ${card.ano+1}`,tipo:'continental',res:nomeVaga(card.vagaProximaTemporada.competicao),detalhe:(card.vagaProximaTemporada.entrada==='pre'?'Fase preliminar · ':'')+card.vagaProximaTemporada.motivo});
 if(card.copaNac?.nome){const res=ganhouTipo('copa',card.copaNac.nome)?'Campeão':card.copaNac.fase;lista.push({nome:card.copaNac.nome,tipo:'copa',res:res==='Campeão'||res==='Vice-campeão'?res:`Caiu: ${String(res).replace(/^Eliminado:\s*/i,'').toLowerCase()}`});}
 if(card.continental?.nome){const res=ganhouTipo('continental')?'Campeão':card.continental.faseNome;lista.push({nome:card.continental.nome,tipo:'continental',res:res==='Campeão'||res==='Vice-campeão'||res==='Final'?res:`Caiu: ${String(res).replace(/^Eliminado:\s*/i,'').toLowerCase()}`});}
 if(card.mundialRes)lista.push({nome:'Mundial de Clubes',tipo:'mundial',res:card.mundialRes});
 if(card.selecao?.nome)lista.push({nome:card.selecao.nome,tipo:/copa do mundo/i.test(card.selecao.nome)?'copaMundo':'continentalSelecao',res:card.selecao.convocado?(card.selecao.resultado||'Convocado'):'Fora da lista'});
 return lista.map(x=>({...x,tom:tom(x.res)}));
}

function MiniTabela({card}){
 const ordem=card.tabelaLiga,minha=ordem.indexOf(card.clube);
 const idx=[...new Set([0,1,2,...(minha>2?[minha-1,minha]:[]),...(minha>=0&&minha<ordem.length-1&&minha>2?[minha+1]:[])])].filter(i=>i>=0&&i<ordem.length);
 return <ol className="ft-tabela" aria-label={`Classificação final · ${card.ligaNome}`}>{idx.map((i,k)=><React.Fragment key={i}>{k>0&&i-idx[k-1]>1&&<li className="ft-pula" aria-hidden="true">⋯</li>}<li className={i===minha?'ft-eu':''}><span>{i+1}º</span>{escudoDe(ordem[i])&&<img src={escudoDe(ordem[i])} alt=""/>}<strong><LinkEntidade tipo="clube" nome={ordem[i]}/></strong></li></React.Fragment>)}</ol>;
}

function ResultadoTemporada({evento:e,card,c}){
 const premio=e.tipo==='bolaOuro',titulo=e.tipo==='titulo',positivo=e.tipo!=='rebaixamento';
 if(premio)return <>{e.posicao===1&&<CenarioDiamond id="r40-premiacao-individual" classe="dx-cenario-celebracao"/>}<CerimoniaBola aparencia={c.aparencia} idade={c.idade} nome={c.nome} posicao={e.posicao} finalistas={card.bola?.top||[]} ano={card.ano}/></>;
 const nacional=['copaMundo','continentalSelecao'].includes(e.taca),equipe=nacional?NACIONALIDADES.find(n=>n.id===c.nac)?.label||c.nac:card.clube,escudo=nacional?bandeiraDe(c.nac):escudoDe(card.clube);
 return <section className={`ft-resultado ft-resultado-${e.tipo}`} aria-label="Resultado exclusivo">{titulo&&<CenarioDiamond id="r27-conquista-titulo" classe="dx-cenario-celebracao"/>}
  <span className="ft-resultado-kicker">{premio?'RECONHECIMENTO MUNDIAL':titulo?'TÍTULO CONQUISTADO':'DESTINO DA TEMPORADA'}</span>
  <h1>{premio?e.posicao===1?'MELHOR DO MUNDO!':`${e.posicao}º MELHOR DO MUNDO`:e.titulo==='REBAIXADO'?'REBAIXADO':titulo?'CAMPEÃO!':'ACESSO!'}</h1>
  <div className="ft-resultado-arte">{(titulo||premio)?<div className="ft-taca"><div className="ft-halo"/>{positivo&&Array.from({length:12},(_,i)=><i key={i} className="ft-papel" style={{'--i':i}}/>)}<TacaCompeticao nome={e.titulo} tipo={e.taca} size={190}/>{premio&&<b>{e.posicao}º</b>}</div>:<span className="ft-divisao-simbolo" aria-hidden="true">{positivo?'↗':'↘'}</span>}</div>
  <h2>{premio?<LinkEntidade tipo="premio" nome="Bola de Ouro"/>:titulo?<LinkEntidade tipo="competicao" nome={e.titulo}/>:e.destino}</h2>
  <div className="ft-clube">{escudo&&<img src={escudo} alt={nacional?`Bandeira de ${equipe}`:''}/>}<span>{premio?<LinkEntidade tipo="jogador" id="voce" nome={c.nome}/>:<LinkEntidade tipo={nacional?'selecao':'clube'} nome={equipe}/>}</span></div>
  <p>{premio?(e.posicao===1?'Seu nome no topo do futebol mundial.':'Você está entre os três melhores jogadores do mundo.'):titulo?'Uma nova taça na sua história.':positivo?`O ${equipe} conquistou a subida de divisão.`:`O ${equipe} caiu de divisão. É hora de reconstruir.`}</p>
 </section>;
}
