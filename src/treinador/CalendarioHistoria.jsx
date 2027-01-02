import React,{useMemo,useRef,useState} from 'react';
import {estiloCenarioDiamond} from '../comum/diamond/estiloCenarioDiamond.js';
import {TacaCompeticao} from '../comum/trofeus.jsx';
import ResumoPartida from '../comum/ResumoPartida.jsx';
import {corCompeticao,nomeDaLiga} from '../competicoes/corCompeticao.js';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import TextoComLinks from '../historia/TextoComLinks.jsx';
import {idJogadorPorNome} from '../historia/navegacaoEntidades.js';
import {agendaUniversoHistoria,proximasRodadasMundoHistoria} from '../simulacao/agendaUniversoHistoria.js';
import PainelCompeticoes from '../jogador/PainelCompeticoes.jsx';
import TabelaLiga from './TabelaLiga.jsx';
import {painelMedicoHistoria} from './departamentoMedicoHistoria.js';
import {elencoPainelTecnico,jogosPainelTecnico} from './painelTecnico.js';
import {calendarioDoJogador,dataPorExtenso,diaAbsoluto,diaDoMes,jogosCalendarioHistoria,mesDe,nomeDoMes,treinosCalendarioHistoria} from './calendarioHistoria.js';
import {dossieAdversarioTecnico} from './dossieAdversario.js';
import {Escudo} from './uiTreinador.jsx';
import {useCorClube} from './uiMercado.jsx';
import './MercadoHistoria.css';
import './CalendarioHistoria.css';

const ABAS=[['jogos','Meus jogos'],['resultados','Resultados'],['mundo','Pelo mundo']],ABAS_JOGADOR=[...ABAS.slice(0,2),['competicoes','Competições'],ABAS[2]];
const ETAPAS={momento:['Lance decisivo','Um lance decisivo espera por você.'],selecao:['Seleção','Você tem um compromisso com a seleção.'],janela:['Janela de transferências','Há uma decisão esperando por você.']};
const NOMES={V:'Vitória',E:'Empate',D:'Derrota'},SESSAO={descanso:'Descanso',recuperacao:'Recuperação',tecnica:'Técnica',tatica:'Tática',fisico:'Físico'},SUGESTAO={manter:'manter o plano',atacar:'atacar',proteger:'proteger a equipe'};
export const temCalendarioHistoria=t=>t.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&!!t.clube&&!t.demitido&&!t.desempregado;
const plural=(n,um,varios)=>`${n} ${n===1?um:varios}`;
function Selo({r}){return <i className="cx-selo" data-r={r} aria-label={NOMES[r]}>{r}</i>;}
function Escalacao({e}){
 const nome=p=><LinkEntidade tipo="jogador" id={p?.id??p?.mundoId} nome={p?.nome||'Vaga sem atleta apto'}/>;
 return <div className="cx-escalacao"><div><h4>Titulares</h4><ol>{(e.titulares||[]).map((p,i)=><li key={i}><b>{p.vaga}</b><span>{nome(p.jogador)}{p.jogador?.improvisado?<small> improvisado</small>:p.jogador?.baseTemporariaHistoria?<small> da base</small>:null}</span></li>)}</ol></div>
  {e.banco?.length>0&&<div><h4>Reservas</h4><ol>{e.banco.map((p,i)=><li key={i}><b>{p.posicao}</b><span>{nome(p)}</span></li>)}</ol></div>}</div>;
}
/** O que o atleta fez na partida. */
function Voce({l}){return l?<p className="cx-voce">{l.jogou?<><b>Você</b> {[`${l.minutos??90} min`,plural(l.gols||0,'gol','gols'),plural(l.assist||0,'assistência','assistências')].join(' · ')}</>:'Você não entrou em campo'}</p>:null;}
/** Resumo e escalação de um jogo disputado; só monta o conteúdo quando alguém abre. */
function Detalhes({j,clube}){
 const [aberto,A]=useState(null);const cronologia=j.cronologia||j.lances?.cronologia;if(!cronologia&&!j.escalacao&&!j.lances)return null;const botao=(id,nome)=><button type="button" className="cx-botao" aria-expanded={aberto===id} onClick={()=>A(aberto===id?null:id)}>{nome}</button>;
 return <div className="cx-detalhes"><div><Voce l={j.lances}/>{cronologia&&botao('resumo','Resumo da partida')}{j.escalacao&&botao('escalacao',`Escalação ${j.escalacao.formacao||''}`)}</div>
  {aberto==='resumo'&&<ResumoPartida jogo={j} usuario={clube} lances={j.lances||{cronologia}} mostrarParticipacao={!!j.lances} penaltis={j.penaltis} vencedor={j.vencedor}/>}{aberto==='escalacao'&&<Escalacao e={j.escalacao}/>}</div>;
}
function Lado({nome,tipo,texto}){return <div style={useCorClube(nome)}><Escudo nome={nome} size={78}/><h3><LinkEntidade tipo={tipo} nome={nome}/></h3><small>{texto}</small></div>;}

/** Calendário da História, do treinador ou do jogador (com `card`): o mês, a temporada inteira, os resultados e as outras ligas. */
export default function CalendarioHistoria({c,card=null,dados,ocupado,ativo=true,onAcao,onAbrirJogo,onRetomar}){
 const atleta=useMemo(()=>card&&calendarioDoJogador(card,dados),[card,dados]),t=atleta?atleta.t:c.tecnico,{clube,ano,nomeLiga,ligaId}=dados,[aba,A]=useState('jogos'),[visao,V]=useState('mes'),[escolhido,S]=useState(null),[comp,C]=useState(''),[antes,B]=useState(false),[todasLigas,L]=useState(false),[dossie,D]=useState(false),painel=useRef(null);
 const d=useMemo(()=>{
  const jogos=jogosCalendarioHistoria(t,dados,atleta?atleta.registrados:jogosPainelTecnico(t)),treino=atleta?{total:0,dias:new Map()}:treinosCalendarioHistoria(c,dados.proximo);
  const machucados=!atleta&&Number.isFinite(dados.proximo?.data)?painelMedicoHistoria(t,elencoPainelTecnico(c),{data:dados.proximo.data}).length:null;
  const mundo=t.temporadaPausada?.mundo,rodadas=proximasRodadasMundoHistoria(mundo,t.liga).filter(e=>e.ano===ano).sort((a,b)=>a.data-b.data||nomeDaLiga(a.liga).localeCompare(nomeDaLiga(b.liga),'pt-BR'));
  const avisos=!atleta&&agendaUniversoHistoria(t,{})?.semData||[],janela=t.janelaIntermediariaHistoria;
  return {...jogos,treino,machucados,mundo,rodadas,avisos,janela:janela?.clube===clube&&janela.ano===ano&&Number.isFinite(janela.data)?janela:null};
 },[c,t,atleta,dados,ano,clube]);
 const cor=nome=>({'--comp':corCompeticao(nome,nome===nomeLiga?ligaId:null)});
 const {passados,futuros,semData}=d,todos=[...futuros,...passados],prox=dados.proximo,naVez=futuros.find(x=>x.proximo);
 const sel=todos.find(x=>x.chave===escolhido)||naVez||futuros[0]||passados[0]||null;
 const competicoes=[...new Set([...todos,...semData].map(x=>x.competicao))],visiveis=lista=>comp?lista.filter(x=>x.competicao===comp):lista;
 const meses=todos.map(x=>mesDe(x.data)),primeiro=Math.min(...meses),ultimo=Math.max(...meses),atual=mesDe((naVez||futuros[0]||passados[0])?.data??1);
 const [mesAberto,M]=useState(null),mes=mesAberto??atual,manual=Number.isInteger(dados.manualEmCurso),parado=ocupado||manual||!ativo;
 const abrirJogo=x=>{S(x.chave);D(false);if(window.matchMedia('(max-width:900px)').matches)painel.current?.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});};
 const simular=x=>{S(null);M(null);onAcao({modo:'ate',data:x.data});};
 const legenda=<div className="cx-legenda" aria-label="Cores das competições">{competicoes.map(n=><span key={n} style={cor(n)}><LinkEntidade tipo="competicao" nome={n}/></span>)}</div>;

 const umMes=m=>{
  const dias=new Map();for(const x of todos)if(mesDe(x.data)===m){const k=diaDoMes(x.data);dias.set(k,[...(dias.get(k)||[]),x]);}
  const js=[...dias.values()].flat(),n=r=>js.filter(x=>x.resultado===r).length,jogados=js.filter(x=>x.passado).length,falta=js.filter(x=>!x.passado&&!x.folga).length;
  return <section key={m} className="cx-mes" aria-label={nomeDoMes(m,ano)}><header><h2>{nomeDoMes(m,ano)}</h2><span>{[falta&&plural(falta,'jogo marcado','jogos marcados'),jogados&&[n('V')&&plural(n('V'),'vitória','vitórias'),n('E')&&plural(n('E'),'empate','empates'),n('D')&&plural(n('D'),'derrota','derrotas')].filter(Boolean).join(', ')].filter(Boolean).join(' · ')||'Sem jogos'}</span></header>
   <ol>{Array.from({length:28},(_,i)=>i+1).map(dia=>{const doDia=dias.get(dia),sessao=!doDia&&d.treino.dias.get(m*28+dia-1),janela=d.janela&&diaAbsoluto(d.janela.data)===m*28+dia-1;
    return <li key={dia} data-jogos={doDia?.length} data-sessao={sessao||undefined}>{!doDia&&<><small>{dia}</small>{sessao?<span>{SESSAO[sessao]}</span>:janela&&<span>Janela</span>}</>}
     {doDia?.map(x=><button type="button" key={x.chave} style={cor(x.competicao)} data-proximo={x.proximo||undefined} aria-pressed={sel?.chave===x.chave} onClick={()=>abrirJogo(x)} aria-label={`${dataPorExtenso(x.data)}, ${x.competicao}: ${x.passado?`${x.casa} ${x.placar} ${x.fora}, ${NOMES[x.resultado].toLowerCase()}`:x.rival?`${x.rival}, ${x.emCasa?'em casa':'fora'}`:'sem jogo do seu clube'}`}>
      <small>{dia}</small><TacaCompeticao tipo="liga" nome={x.competicao} size={22}/>{x.rival&&<Escudo nome={x.rival} size={38}/>}<b>{x.passado?x.placar:x.proximo?'Próximo':x.rival?x.emCasa?'Casa':'Fora':'Folga'}</b>{x.passado&&<Selo r={x.resultado}/>}</button>)}</li>;})}</ol></section>;
 };
 const linha=x=><li key={x.chave} className="cx-linha" style={cor(x.competicao)} data-passado={x.passado||undefined}><b>{diaDoMes(x.data)}</b>{x.rival?<Escudo nome={x.rival} size={32}/>:<i/>}<div><strong>{x.rival?<LinkEntidade tipo={x.tipoRival||'clube'} nome={x.rival}/>:'Folga'}</strong><small><LinkEntidade tipo="competicao" nome={x.competicao}/>{x.rodada?`, ${x.rodada}ª`:''}{x.rival?` · ${x.emCasa?'Casa':'Fora'}`:''}</small></div>
  {x.passado?<><em>{x.placar}</em><Selo r={x.resultado}/></>:x.proximo?<button type="button" className="cx-vez" onClick={()=>{V('mes');M(null);abrirJogo(x);}}>Próximo</button>:<button type="button" className="cx-botao" disabled={parado} aria-label={`Simular até ${dataPorExtenso(x.data)}`} onClick={()=>simular(x)}>Simular</button>}</li>;
 const temporada=()=>{const porMes=new Map();for(const x of [...todos].sort((a,b)=>a.data-b.data))porMes.set(mesDe(x.data),[...(porMes.get(mesDe(x.data))||[]),x]);const lista=[...porMes].filter(([m])=>antes||m>=atual),escondidos=porMes.size-[...porMes].filter(([m])=>m>=atual).length;
  return <>{escondidos>0&&<button type="button" className="cx-botao cx-antes" aria-expanded={antes} onClick={()=>B(v=>!v)}>{antes?'Esconder os meses que já passaram':'Mostrar os meses que já passaram'}</button>}<div className="cx-temporada">{lista.map(([m,js])=><section key={m} aria-label={nomeDoMes(m,ano)}><h3>{nomeDoMes(m,ano)}</h3><ol>{js.map(linha)}</ol></section>)}</div></>;};

 const textoManual=manual?`Retomar comando, ${dados.manualEmCurso}′`:null,minha=dados.tabela?.find(x=>x.meuClube);
 const relatorio=!atleta&&sel?.proximo&&prox.tipo!=='copa'&&sel.jogo?dossieAdversarioTecnico({clube,forca:dados.forca,adversario:typeof prox.adversario==='string'?{nome:prox.adversario,casa:prox.casa,forca:prox.forca}:prox.adversario,tabela:dados.tabela,recentes:dados.recentes}):null;
 const meus=atleta&&sel&&(sel.competicao===nomeLiga?dados.lances?.liga:dados.lances?.copas?.[sel.competicao]);
 const acoes=sel&&!sel.passado&&(sel.proximo?<>{prox.automatica?<button type="button" className="cx-principal" disabled={parado} onClick={()=>onAcao({modo:'principais'})}>Ir até o próximo jogo importante</button>:sel.folga&&prox.tipo==='liga'?<button type="button" className="cx-principal" disabled={parado} onClick={()=>onAcao({modo:'pular'})}>Avançar a rodada</button>:<button type="button" className="cx-principal" disabled={ocupado} onClick={()=>ativo?onAbrirJogo(prox.tipo):onRetomar()}>{textoManual||(prox.tipo==='copa'&&!prox.decisao?'Continuar a competição':'Retomar partida')}</button>}
   {relatorio&&<button type="button" className="cx-botao" aria-expanded={dossie} onClick={()=>D(v=>!v)}>{dossie?'Fechar dossiê':'Ver dossiê do adversário'}</button>}
   {dossie&&relatorio&&<div className="cx-dossie">{relatorio.tabela&&<p><b>{relatorio.tabela.posicao}º lugar</b>, {relatorio.tabela.pontos} pontos em {relatorio.tabela.jogos} jogos</p>}<ul>{relatorio.leituras.map(l=><li key={l}>{l}</li>)}</ul><p><b>O auxiliar sugere {SUGESTAO[relatorio.sugestao]}.</b> {relatorio.motivo}</p>{relatorio.confrontos.length>0&&<p>Nesta temporada: {relatorio.confrontos.map(x=>`${x.placar} (${x.mando})`).join(', ')}.</p>}</div>}
   {prox.motivoImportancia&&<p>Jogo importante: {prox.motivoImportancia}.</p>}{atleta?meus&&<><h3>Você nesta competição</h3><dl><div><dt>Jogos</dt><dd>{meus.jogos||0}</dd></div><div><dt>Gols</dt><dd>{meus.gols||0}</dd></div><div><dt>Assistências</dt><dd>{meus.assist||0}</dd></div></dl></>:<dl><div><dt>Treino</dt><dd>{plural(d.treino.total,'dia','dias')}</dd></div><div><dt>Machucados</dt><dd>{d.machucados??'—'}</dd></div><div><dt>Posição</dt><dd>{minha?.posicao?`${minha.posicao}º`:'—'}</dd></div></dl>}
   {visao==='mes'&&<p>Toque em outro jogo para ver os detalhes ou simular até aquele dia.</p>}</>
  :<><button type="button" className="cx-principal" disabled={parado} onClick={()=>simular(sel)}>Simular até este dia</button><p>Os jogos antes desta data são simulados com a estratégia padrão. O comando volta a você neste dia.</p></>);
 const lados=sel?.passado?[sel.casa,sel.fora].map((n,i)=>[n,i?'Visitante':'Mandante']):sel?.jogo?.lados.map((l,i)=>[l.nome,`${i?'Visitante':'Mandante'}${Number.isFinite(l.forca)?` · Força ${Math.round(l.forca)}`:''}`]);
 const lado=<aside ref={painel} className="cx-painel" aria-label="Jogo selecionado" style={sel?cor(sel.competicao):undefined}>{sel?<><header><TacaCompeticao tipo="liga" nome={sel.competicao} size={40}/><div><h2><LinkEntidade tipo="competicao" nome={sel.competicao}/></h2><p>{[sel.fase,dataPorExtenso(sel.data)].filter(Boolean).join(' · ')}</p></div></header>
   {lados?<div className="cx-duelo"><Lado nome={lados[0][0]} tipo={sel.tipoRival||'clube'} texto={lados[0][1]}/><b>{sel.passado?sel.placar:'×'}</b><Lado nome={lados[1][0]} tipo={sel.tipoRival||'clube'} texto={lados[1][1]}/></div>:<p className="cx-folga">{sel.tipo==='copa'?'O seu clube não joga nesta data.':'Rodada de folga: o seu clube não joga.'}</p>}
   <div className="cx-acoes">{sel.passado?<><p className="cx-final"><Selo r={sel.resultado}/>{NOMES[sel.resultado]}</p><Detalhes key={sel.chave} j={sel.jogo} clube={clube}/></>:acoes}{manual&&<p>Há uma partida em andamento. Termine o jogo antes de simular.</p>}{naVez&&!sel.proximo&&<button type="button" className="cx-botao" onClick={()=>{S(null);M(null);}}>Voltar ao próximo jogo</button>}</div></>
  :<div className="cx-vazio" style={estiloCenarioDiamond('r02-area-tecnica')}><h2>A temporada ainda não começou</h2><p>Os jogos aparecem aqui quando o calendário abrir.</p></div>}</aside>;
 const etapa=prox&&(prox.tipo==='marco'?[prox.marco?.titulo||'Nova etapa da temporada',prox.marco?.nome]:ETAPAS[prox.tipo]);
 const marco=etapa&&<section className="cx-marco"><div><h2>{etapa[0]}</h2><p>{etapa[1]}</p></div><button type="button" className="cx-principal" disabled={ocupado} onClick={()=>ativo?onAbrirJogo(prox.tipo):onRetomar()}>{prox.tipo==='marco'?'Confirmar etapa':'Abrir'}</button></section>;

 const resultados=()=>{const lista=visiveis([...passados,...semData]);return <section className="cx-resultados" aria-label="Partidas com resultado registrado">{competicoes.length>1&&<div className="cx-filtros" role="group" aria-label="Filtrar competição">{['',...competicoes].map(n=><button type="button" key={n||'todas'} style={n?cor(n):undefined} aria-pressed={comp===n} onClick={()=>C(n)}>{n||'Todas'}</button>)}</div>}
  {lista.length?<ol>{lista.map(x=><li key={x.chave} style={cor(x.competicao)}><div className="cx-jogo"><div><strong>{x.data!=null?dataPorExtenso(x.data):x.fase||'Sem data'}{x.jogo.ano&&x.jogo.ano!==ano?` de ${x.jogo.ano}`:''}</strong><small><LinkEntidade tipo="competicao" nome={x.competicao}/>{x.data!=null&&x.fase?`, ${x.fase.toLowerCase()}`:''}</small></div><span><LinkEntidade tipo={x.tipoRival} nome={x.casa}/><Escudo nome={x.casa} size={32}/></span><b>{x.placar}</b><span><Escudo nome={x.fora} size={32}/><LinkEntidade tipo={x.tipoRival} nome={x.fora}/></span><Selo r={x.resultado}/></div><Detalhes j={x.jogo} clube={clube}/></li>)}</ol>:<p className="mk-vazio">{comp?'Nenhum resultado nesta competição.':'Os resultados aparecem aqui conforme a temporada avança.'}</p>}</section>;};

 const mundo=()=>{const rodadas=todasLigas?d.rodadas:d.rodadas.slice(0,10),noticias=d.mundo?.noticias||[];
  if(!d.rodadas.length&&!noticias.length)return <p className="mk-vazio">As outras ligas aparecem aqui quando a temporada começar.</p>;
  return <div className="cx-mundo">{rodadas.length>0&&<section aria-label="Próximas rodadas"><h3>Próximas rodadas</h3><ol>{rodadas.map(e=>{const lider=d.mundo.ligas?.[e.liga]?.classificacao?.[0],nome=nomeDaLiga(e.liga),temLider=lider?.jogos>0;
    return <li key={e.id}><time>{dataPorExtenso(e.data).replace(/ de (...).*/,' $1')}</time><TacaCompeticao tipo="liga" nome={nome} size={38}/><div><strong><LinkEntidade tipo="competicao" nome={nome}/></strong><small>Rodada {e.rodada} de {e.total}</small></div>{temLider&&<><Escudo nome={lider.nome} size={38}/><div><strong><LinkEntidade tipo="clube" nome={lider.nome}/></strong><small>Líder com {plural(lider.pontos,'ponto','pontos')}</small></div></>}</li>;})}</ol>{d.rodadas.length>10&&<button type="button" className="cx-botao" aria-expanded={todasLigas} onClick={()=>L(v=>!v)}>{todasLigas?'Mostrar menos':`Ver as ${d.rodadas.length} ligas`}</button>}</section>}
   {noticias.length>0&&<section aria-label="Destaques da rodada"><h3>Destaques da rodada</h3><ul>{noticias.map((n,i)=><Noticia key={i} n={n} c={c} mundo={d.mundo}/>)}</ul></section>}</div>;};
 // O jogador não tem outra tela para escolher o ritmo; o treinador faz isso na Visão geral.
 const ritmo=dados.simulacaoLiga||'jogo-a-jogo',avancar=atleta&&<section className="cx-avancar" aria-label="Avançar a temporada"><h3>Avançar a temporada</h3>{prox?<div>{!(prox.tipo==='liga'&&naVez?.folga)&&<button type="button" className="cx-botao" disabled={parado} onClick={()=>onAcao({modo:'pular'})}>Pular próxima partida</button>}<button type="button" className="cx-botao" disabled={parado} onClick={()=>onAcao({modo:'ate',data:Infinity})}>Simular até o fim da temporada</button></div>:<button type="button" className="cx-principal" disabled={parado} onClick={()=>onAcao({modo:'ate',data:Infinity})}>Finalizar temporada</button>}
  <div className="mk-segmentos" role="group" aria-label="Simulação das ligas">{[['jogo-a-jogo','Jogo a jogo'],['principais','Jogos importantes']].map(([id,nome])=><button type="button" key={id} disabled={ocupado} aria-pressed={ritmo===id} onClick={()=>onAcao({modo:'ritmoLiga',ritmo:id})}>{nome}</button>)}</div><p>{ritmo==='principais'?'A temporada para só nos clássicos, nos jogos decisivos e nas copas.':'Você decide em todas as rodadas.'}</p></section>;
 const notas=aba==='mundo'?d.avisos.filter(x=>x.startsWith('Série C')).map(()=>'A Série C tem calendário próprio e não aparece nesta lista.'):aba==='jogos'&&ativo?['Jogos de copa entram no calendário assim que o adversário e a data são definidos.']:[];
 return <section className="rh cx" aria-label={atleta?'Calendário da temporada':'Calendário do treinador'}>
  <header className="mk-topo"><div><h1>Calendário</h1><p>{clube} · {ano}{atleta&&minha?.jogos>0&&` · ${minha.posicao}º, ${plural(minha.pontos,'ponto','pontos')}`}</p></div><nav aria-label="Áreas do calendário">{(atleta?ABAS_JOGADOR:ABAS).map(([id,nome])=><button type="button" key={id} aria-pressed={aba===id} onClick={()=>A(id)}>{nome}</button>)}</nav></header>
  {ocupado&&<p role="status" className="mk-aviso">Avançando o calendário…</p>}
  {aba==='jogos'&&<>{marco}<div className="cx-mesa" data-visao={visao}><div className="cx-agenda">{todos.length>0&&<div className="cx-barra"><div className="mk-segmentos" role="group" aria-label="Visão do calendário">{[['mes','Mês'],['temporada','Temporada inteira']].map(([id,nome])=><button type="button" key={id} aria-pressed={visao===id} onClick={()=>V(id)}>{nome}</button>)}</div>{legenda}</div>}
    {todos.length>0&&(visao==='mes'?<><div className="cx-passar"><button type="button" className="cx-botao" disabled={mes<=primeiro} onClick={()=>M(mes-1)}><span aria-hidden="true">←</span> Mês anterior</button><button type="button" className="cx-botao" disabled={mes>=ultimo} onClick={()=>M(mes+1)}>Próximo mês <span aria-hidden="true">→</span></button></div>{umMes(mes)}{mes>primeiro&&umMes(mes-1)}</>:temporada())}</div>{(visao==='mes'||!todos.length)?<div className="cx-lado">{lado}{avancar}</div>:avancar}</div></>}
  {aba==='competicoes'&&<PainelCompeticoes c={c} dados={dados} situacaoLiga={minha?.jogos?`${minha.posicao}º · ${minha.pontos} pts`:'Ainda não começou'} classificacao={dados.tabela?.length>0&&(zonas=><TabelaLiga tabela={dados.tabela} zonas={zonas} signature/>)}/>}
  {aba==='resultados'&&resultados()}{aba==='mundo'&&mundo()}
  {notas.map(n=><p className="cx-nota" key={n}>{n}</p>)}
 </section>;
}
function Noticia({n,c,mundo}){
 const m=/^(.+?) brilhou pelo (.+?): (\d+) gol\(s\), nota ([\d.]+) na rodada (\d+)\.$/.exec(n.texto||''),liga=nomeDaLiga(n.liga),times=mundo?.ligas?.[n.liga]?.classificacao||[];
 const citado=m?m[2]:times.map(x=>x.nome).filter(x=>n.texto?.includes(x)).sort((a,b)=>n.texto.indexOf(a)-n.texto.indexOf(b)||b.length-a.length)[0],xaras=m?(mundo?.elencos?.[m[2]]||[]).filter(p=>p.nome===m[1]):[],id=xaras.length===1?String(xaras[0].id):m&&idJogadorPorNome(c,m[1]);
 return <li>{citado?<Escudo nome={citado} size={38}/>:<TacaCompeticao tipo="liga" nome={liga} size={38}/>}<p>{m?<>{id?<LinkEntidade tipo="jogador" id={id} nome={m[1]}/>:m[1]}, do <LinkEntidade tipo="clube" nome={m[2]}/>, {+m[3]?`fez ${plural(+m[3],'gol','gols')}`:'foi o melhor em campo'} na rodada {m[5]} da liga <LinkEntidade tipo="competicao" nome={liga}/>.</>:<><TextoComLinks c={c}>{n.texto}</TextoComLinks> <small><LinkEntidade tipo="competicao" nome={liga}/></small></>}</p>{m&&<em>{m[4].replace('.',',')}</em>}</li>;
}
