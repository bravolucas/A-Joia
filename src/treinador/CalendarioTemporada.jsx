import MarcaLigaDiamond from '../comum/diamond/MarcaLigaDiamond.jsx';
import {temaLiga} from '../competicoes/temasLigas.js';
import ResumoPartida from '../comum/ResumoPartida.jsx';
import React,{useMemo,useState} from 'react';
import {Escudo} from './uiTreinador.jsx';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import TextoComLinks from '../historia/TextoComLinks.jsx';
import {corCompeticao} from '../competicoes/corCompeticao.js';
import {rodadaAutomaticaCopa} from './copasEscolha.js';
import {rotuloDia,rotuloData} from '../competicoes/calendarioCopas.js';
import {INTERVENCOES_TECNICO,proximoCompromissoTecnico,agendaCalendarioTecnico,tabelaCalendarioTecnico,forcaClubeTecnico} from './tecnico.js';
import {LIGAS} from '../dados/data.js';
import './CalendarioTemporada.css';
import PainelCompeticoes from '../jogador/PainelCompeticoes.jsx';
import {DueloCalendario,FaixaJogos,jogoDaAgenda} from '../jogador/CalendarioSignature.jsx';

/* Calendário da temporada (Modo Rápido · treinador): liga e copas nas mesmas datas.
   Jogar a próxima partida escolhendo a estratégia, pular a próxima (estratégia padrão)
   ou simular até uma data sem paradas, como no Football Manager. */
const ROTULO_RESULTADO={V:'V',E:'E',D:'D'};
function Placar({j,clube,nomeLiga}){
 const meu=j.casa===clube?'casa':'fora';
 const [aberto,setAberto]=useState(false);
 return <li className={`cal-recente cal-${j.resultado||'E'}`}><small>{rotuloDia(j.data,j.ano)} · {j.competicao==='liga'?`${nomeLiga||"Liga"} · ${j.fase||`rodada ${j.rodada}`}`:<LinkEntidade tipo="competicao" nome={j.competicao}/>}</small>
  <span><b className={meu==='casa'?'cal-eu':''}><LinkEntidade tipo="clube" nome={j.casa}/></b> <strong>{j.golsCasa} × {j.golsFora}</strong> <b className={meu==='fora'?'cal-eu':''}><LinkEntidade tipo="clube" nome={j.fora}/></b></span>
  <i aria-label={j.resultado==='V'?'Vitória':j.resultado==='D'?'Derrota':'Empate'}>{ROTULO_RESULTADO[j.resultado]||'E'}</i>
  {j.lances&&<small>{j.lances.jogou?`⚽ ${j.lances.gols||0} · 🎯 ${j.lances.assist||0}`:'Não entrou em campo'}</small>}{(j.lances||j.cronologia)&&<details className="cal-resumo-partida" style={{gridColumn:'1/-1'}} onToggle={e=>setAberto(e.currentTarget.open)}><summary>Ver resumo da partida</summary>{aberto&&<ResumoPartida jogo={j} usuario={clube} lances={j.lances||{cronologia:j.cronologia}} mostrarParticipacao={!!j.lances} penaltis={j.penaltis} vencedor={j.vencedor}/>}</details>}</li>;
}
/** Dados do calendário do treinador para o painel. */
import {dossieAdversarioTecnico,projecaoTemporadaTecnico} from './dossieAdversario.js';
export function dadosCalendarioTecnico(t,nomeLiga){
 const p=t.temporadaPausada;
 return {ano:t.ano,clube:t.clube,...(t.partidaManualHistoria?{manualEmCurso:t.partidaManualHistoria.sessao.estado.ate}:{}),simulacaoLiga:t.simulacaoLiga||'jogo-a-jogo',forca:forcaClubeTecnico(t),nomeLiga,ligaId:t.liga,proximo:proximoCompromissoTecnico(t),agenda:agendaCalendarioTecnico(t),tabela:tabelaCalendarioTecnico(t),
  recentes:(t.calendarioRecentes||[]).filter(x=>x.ano===t.ano),totalJogos:p?.calendario?.filter(x=>!x.folga).length,mundo:p?.mundo};
}
export default function CalendarioTemporada({dados,ocupado,onAcao,onAbrirCopa,onAbrirLiga,signature=false,modoJogador=false,carreira=null,extra=null,avisos=null}){
 const {ano,clube,nomeLiga,proximo:prox,agenda=[],tabela=[],recentes=[],totalJogos,mundo,manualEmCurso}=dados;
 const manualPendente=Number.isInteger(manualEmCurso);
 const t={ano,clube};
 const [verTodas,setVerTodas]=useState(false);
 const [completa,setCompleta]=useState(false);
 const palco=signature,[foco,setFoco]=useState(null);
 const minha=tabela.find(x=>x.meuClube);
 const lista=useMemo(()=>{
  const itens=agenda.map(x=>({...x,chave:`l${x.indice}`}));
  if(prox?.tipo==='playoff')itens.push({...prox,chave:prox.chave});
  if(prox&&prox.tipo==='copa')itens.push({tipo:'copa',data:prox.data,campanha:prox.campanha,decisao:prox.decisao,chave:'copa'});
  return itens.sort((a,b)=>a.data-b.data||(a.tipo==='copa'?-1:1));
 },[agenda,prox]);
 // Filtro por competição: só o que já tem data marcada ou resultado recente.
 const [filtro,setFiltro]=useState(null);
 const compDaData=x=>x.tipo==='copa'?x.campanha.nome:nomeLiga,compDoJogo=j=>j.competicao==='liga'?nomeLiga:j.competicao;
 const filtros=palco?[...new Set([...lista.map(compDaData),...recentes.map(compDoJogo)])]:[];
 const ativo=filtros.includes(filtro)?filtro:null;
 const datasFiltradas=ativo?lista.filter(x=>compDaData(x)===ativo):lista,recentesFiltrados=ativo?recentes.filter(j=>compDoJogo(j)===ativo):recentes;
 const visiveis=verTodas?datasFiltradas:datasFiltradas.slice(0,8);
 const meses=[];for(const x of visiveis){const m=rotuloData(x.data,t.ano);if(meses.at(-1)?.mes!==m)meses.push({mes:m,itens:[]});meses.at(-1).itens.push(x);}
 const noticias=mundo?.noticias||[];
 const lideres=Object.entries(mundo?.ligas||{}).filter(([,e])=>e.classificacao?.[0]?.jogos>0).map(([liga,e])=>({liga,lider:e.classificacao[0],progresso:e.progresso})).slice(0,8);
 const acao=a=>{if(!ocupado){setFoco(null);onAcao?.(a);}};
 const adv=['liga','playoff'].includes(prox?.tipo)?(typeof prox.adversario==='string'?{nome:prox.adversario,casa:prox.casa,forca:prox.forca}:prox.adversario):null,d=prox?.tipo==='copa'?prox.decisao:null;
 const copaIA=prox?.tipo==='copa'&&prox.campanha.gruposSincronizadosHistoria&&rodadaAutomaticaCopa(prox.campanha);
 const alvo=palco&&foco?lista.slice(1).find(x=>x.chave===foco):null;
 const confronto=palco?jogoDaAgenda(alvo||(prox?{...prox}:null),clube,dados.forca):null;
 const topo=<header className="cal-topo" style={{'--dx-liga-cor':temaLiga(nomeLiga,dados.ligaId).cor}}><MarcaLigaDiamond nome={nomeLiga} ligaId={dados.ligaId}><div><small>CALENDÁRIO · TEMPORADA {t.ano}{dados.simulacaoLiga==='principais'?' · PRINCIPAIS JOGOS':''}</small><h2>{prox?rotuloDia(prox.data,t.ano):'Temporada encerrada'}</h2></div></MarcaLigaDiamond>
   {minha&&<div className="cal-situacao"><strong>{minha.posicao}º</strong><span>{minha.pontos} pts · {minha.jogos}{totalJogos?`/${totalJogos}`:''} jogos</span></div>}{!modoJogador&&minha&&minha.jogos>=3&&(()=>{const pr=projecaoTemporadaTecnico({forca:dados.forca,agenda,tabela,total:totalJogos});return pr&&pr.jogosRestantes>0?<div className="cal-situacao" aria-label="Projeção da temporada"><strong>{pr.posicao}º</strong><span>projeção · {pr.pontos} pts</span></div>:null;})()}</header>;
 const ritmo=<section className="cal-ritmo" aria-label="Ritmo da simulação"><h3>Como simular a temporada?</h3><div role="group" aria-label="Simulação das ligas">{[["jogo-a-jogo","Jogo a jogo","Decida em todas as rodadas"],["principais","Jogos importantes","Clássicos e jogos decisivos; copas interativas"]].map(([id,titulo,desc])=><button type="button" key={id} disabled={ocupado} aria-pressed={(dados.simulacaoLiga||"jogo-a-jogo")===id} onClick={()=>acao({modo:"ritmoLiga",ritmo:id})}><strong>{titulo}</strong><small>{desc}</small></button>)}</div><p>Você pode alterar o ritmo durante a carreira, sem perder os resultados já registrados.</p></section>;
 const proximo=prox&&<div className="cal-proximo" aria-label="Próximo compromisso">
   <small>{palco?'Próximo jogo':'PRÓXIMO COMPROMISSO'} · {prox.tipo==='playoff'?`Playoffs da Série B · jogo de ${prox.fase}`:prox.tipo==='liga'?`${nomeLiga} · ${prox.fase||`rodada ${prox.rodada}${prox.total?` de ${prox.total}`:''}`}`:prox.tipo==='copa'?<><LinkEntidade tipo="competicao" nome={prox.campanha.nome}/>{d?` · ${d.fase}`:''}</>:prox.marco?.titulo}</small>
   {confronto?<DueloCalendario jogo={confronto}/>:adv&&(adv.folga?<p className="cal-folga">Rodada de folga: o {clube} não joga.</p>
    :<div className="ct-season-preview"><Escudo nome={adv.nome} size={48}/><div><strong><LinkEntidade tipo="clube" nome={adv.nome}/></strong><span>{adv.casa?'Em casa':'Fora de casa'}{Number.isFinite(adv.forca)?` · Força ${Math.round(adv.forca)}`:''}</span></div></div>)}
   {!confronto&&d&&<div className="ct-season-preview"><Escudo nome={d.adversario} size={48}/><div><strong><LinkEntidade tipo={['copaMundo','continentalSelecao'].includes(prox.campanha.tipo)?'selecao':'clube'} nome={d.adversario}/></strong><span>{d.penaltis?'Decisão nos pênaltis':d.casa?'Em casa':'Fora de casa'} · Força {Math.round(d.forcaAdv)}</span></div></div>}
   {prox.tipo==='copa'&&!d&&<p className="cal-folga">{copaIA?'Rodada dos demais clubes · seu clube não joga.':'Resultado da partida de copa registrado.'}</p>}
   {['momento','selecao','marco'].includes(prox.tipo)&&<p className="cal-folga">{prox.tipo==='momento'?'Um lance decisivo espera por você.':prox.tipo==='selecao'?'Compromisso com a seleção.':prox.marco?.titulo||'Marco do calendário.'}</p>}
   {prox.automatica&&<button className="ct-primary" disabled={ocupado} onClick={()=>acao({modo:'principais'})}>Avançar até o próximo jogo importante →</button>}
   {prox.motivoImportancia&&<p className="cal-instrucao">Jogo importante · {prox.motivoImportancia}</p>}
   {adv&&!adv.folga&&!modoJogador&&(()=>{const d=dossieAdversarioTecnico({clube,forca:dados.forca,adversario:adv,tabela,recentes});if(!d)return null;const nome={manter:'Manter o plano',atacar:'Atacar',proteger:'Proteger'};return <details className="cal-dossie" aria-label="Dossiê do adversário"><summary>Dossiê do adversário · auxiliar sugere {nome[d.sugestao]}</summary>{d.tabela&&<p>{d.tabela.posicao}º · {d.tabela.pontos} pts em {d.tabela.jogos} jogos{d.tabela.golsPorJogo!=null?` · marca ${d.tabela.golsPorJogo.toFixed(1)} e sofre ${d.tabela.sofridosPorJogo.toFixed(1)} por jogo`:''}</p>}{d.diferenca!=null&&<p>Força: {d.minhaForca!=null?Math.round(d.minhaForca):'—'} × {d.forca!=null?Math.round(d.forca):'—'} ({({favoravel:'vantagem sua',desfavoravel:'vantagem deles',equilibrado:'equilibrado'})[d.equilibrio]})</p>}<ul>{d.leituras.map(l=><li key={l}>{l}</li>)}</ul><p><strong>Auxiliar:</strong> {d.motivo}</p>{d.confrontos.length>0&&<p>Já se enfrentaram nesta temporada: {d.confrontos.map(x=>`${x.placar} (${x.mando})`).join(', ')}.</p>}</details>;})()}
   {adv&&!adv.folga&&!prox.automatica&&onAbrirLiga&&<button className="ct-primary" disabled={ocupado} onClick={onAbrirLiga}>{manualPendente?`Retomar comando · ${manualEmCurso}′`:'Retomar partida'} <span aria-hidden="true">→</span></button>}
   {adv&&!adv.folga&&!prox.automatica&&!onAbrirLiga&&<><p className="cal-instrucao">{modoJogador?'Jogar a partida: escolha como o time vai encarar o jogo.':'Jogar a partida: escolha a estratégia.'}</p><div className="ct-decisions cal-estrategias">{INTERVENCOES_TECNICO.map(op=><button key={op.id} disabled={ocupado} onClick={()=>acao({modo:'jogar',estrategia:op.id})}><strong>{op.nome}</strong><span>{op.descricao}</span></button>)}</div></>}
   {!['liga','playoff'].includes(prox.tipo)&&<button className="ct-primary" disabled={ocupado} onClick={onAbrirCopa}>{manualPendente?`Retomar comando · ${manualEmCurso}′`:prox.tipo==='copa'?(d?'Jogar e escolher a estratégia':copaIA?'Acompanhar rodada dos demais clubes':'Ver resultado e continuar'):'Abrir'}<span aria-hidden="true">→</span></button>}
   {manualPendente&&<p className="cal-instrucao">Partida em andamento. Retome o comando antes de avançar o calendário.</p>}
   <div className="cal-pulos">
    <button type="button" disabled={ocupado||manualPendente} onClick={()=>acao({modo:'pular'})}>{adv?.folga?'Avançar a rodada':'Pular próxima partida'}<small>Estratégia padrão</small></button>
    <button type="button" disabled={ocupado||manualPendente} onClick={()=>acao({modo:"ritmoLiga",ritmo:"principais"})}>Simular jogos importantes<small>Para nas decisões e copas</small></button>
    <button type="button" disabled={ocupado||manualPendente} onClick={()=>acao({modo:'ate',data:Infinity})}>Simular até o fim da temporada<small>Sem paradas</small></button>
   </div>
  </div>;
 const proximoFoco=alvo&&<div className="cal-proximo" aria-label="Jogo selecionado">
   <small>{rotuloDia(alvo.data,t.ano)} · {confronto?.competicao||nomeLiga}</small>
   {confronto?<DueloCalendario jogo={confronto}/>:<p className="cal-folga">Rodada de folga: o {clube} não joga.</p>}
   <button type="button" className="ct-primary" disabled={ocupado||manualPendente} onClick={()=>acao({modo:'ate',data:alvo.data})}>Simular até este dia <span aria-hidden="true">→</span></button>
   <p className="cal-instrucao">Tudo antes desta data é simulado com a estratégia padrão.</p>
   <div className="cal-pulos"><button type="button" onClick={()=>setFoco(null)}>Voltar ao próximo jogo</button></div>
  </div>;

 const finalizar=!prox&&modoJogador&&<button className="ct-primary" disabled={ocupado||manualPendente} onClick={()=>acao({modo:'ate',data:Infinity})}>Finalizar temporada<span aria-hidden="true">→</span></button>;

 const datas=<details className="cal-lista" open>
   <summary>Calendário · simular até uma data</summary>
   <p className="cal-instrucao">Escolha um dia: tudo antes dele é simulado com a estratégia padrão, sem paradas, e o jogo volta a você nesse dia.</p>
   {meses.map(m=><div key={m.mes} className="cal-mes"><h3>{m.mes}</h3><ol>{m.itens.map((x,i)=>{
    const primeiro=x===lista[0],rival=palco&&jogoDaAgenda(x,clube)?.rival.nome;
    return <li key={x.chave} className={x.tipo==='copa'?'cal-item cal-item-copa':'cal-item'} style={palco?{'--comp':corCompeticao(compDaData(x),x.tipo==='copa'?null:dados.ligaId,x.campanha?.tipo)}:undefined}>
     <time>{rotuloDia(x.data,t.ano).split(' ')[0]}</time>{palco&&(rival?<Escudo nome={rival} size={30}/>:<i/>)}
     <span className="cal-item-jogo">{x.tipo==='copa'?<><LinkEntidade tipo="competicao" nome={x.campanha.nome}/>{x.decisao?<> · <LinkEntidade tipo="clube" nome={x.decisao.adversario}/></>:''}</>
      :x.adversario?.folga?<em>Folga · rodada {x.rodada}</em>:<>{x.tipo==='playoff'?`Playoff · ${x.fase}`:x.fase?`${nomeLiga} · ${x.fase}`:`${nomeLiga} ${x.rodada}ª`} · {(x.adversario?.casa??x.casa)?'vs':'em'} <LinkEntidade tipo="clube" nome={x.adversario?.nome??x.adversario}/></>}</span>
     {primeiro?<span className="cal-hoje">Próximo</span>:<button type="button" disabled={ocupado||manualPendente} onClick={()=>acao({modo:'ate',data:x.data})} aria-label={`Simular até ${rotuloDia(x.data,t.ano)}`}>Ir para este dia</button>}
    </li>;})}</ol></div>)}
   {ativo&&!datasFiltradas.length&&<p className="cal-folga">Nenhuma data marcada para {ativo}.</p>}
   {datasFiltradas.length>8&&<button type="button" className="cal-mais" onClick={()=>setVerTodas(v=>!v)}>{verTodas?'Mostrar menos':`Ver calendário completo (${datasFiltradas.length} datas)`}</button>}
   <p className="cal-nota">As partidas de copa entram no calendário assim que o sorteio e a fase anterior definem a data.</p>
  </details>;

 const ultimos=recentesFiltrados.length>0&&<section className="cal-bloco" aria-label="Últimos resultados"><h3>Últimos resultados</h3><ol className="cal-recentes">{recentesFiltrados.slice(0,5).map((j,i)=><Placar key={j.partidaId??`${j.ano}|${j.data}|${j.competicao}|${j.casa}|${j.fora}|${i}`} j={j} clube={t.clube} nomeLiga={nomeLiga}/>)}</ol></section>;

 const montarTabela=zonas=><><table className="cal-tabela"><thead><tr><th>#</th><th>Clube</th><th>J</th><th>SG</th><th>Pts</th></tr></thead><tbody>
   {tabela.filter((x,i)=>signature&&completa||i<6||x.meuClube).map(x=><tr key={x.nome} className={x.meuClube?'cal-eu':''} data-zona={zonas?.de(x.posicao)||undefined}><td>{x.posicao}</td><td><span className={signature?"sig-time":undefined}>{signature&&<Escudo nome={x.nome} size={23}/>}<LinkEntidade tipo="clube" nome={x.nome}/></span></td><td>{x.jogos}</td><td>{x.saldoGols??(x.golsPro??0)-(x.golsContra??0)}</td><td><b>{x.pontos}</b></td></tr>)}
  </tbody></table>
  {signature&&tabela.some((x,i)=>i>=6&&!x.meuClube)&&<button type="button" className="sig-expandir" aria-expanded={completa} onClick={()=>setCompleta(v=>!v)}>{completa?'Mostrar resumo':'Ver classificação completa'}</button>}</>;
 const posicoes=!(palco&&modoJogador)&&tabela.length>0&&<section className="cal-bloco" aria-label="Classificação da liga"><h3>{signature?"Classificação · ":""}{nomeLiga}</h3>{montarTabela()}</section>;

 const pelomundo=(noticias.length>0||lideres.length>0)&&<section className="cal-bloco" aria-label="Pelo mundo"><h3>Pelo mundo</h3>
   {noticias.length>0&&<ul className="cal-noticias">{noticias.map((n,i)=><li key={i}><small>{LIGAS[n.liga]?.nome||n.liga}</small><span><TextoComLinks>{n.texto}</TextoComLinks></span></li>)}</ul>}
   {lideres.length>0&&<ul className="cal-lideres">{lideres.map(x=><li key={x.liga}><small>{LIGAS[x.liga]?.nome||x.liga}{x.progresso>=1?' · encerrada':''}</small><span><LinkEntidade tipo="clube" nome={x.lider.nome}/> <b>{x.lider.pontos} pts</b></span></li>)}</ul>}
  </section>;
 // Na História, o próximo jogo ocupa o palco e o resto fica em duas colunas; o jogador tem também o painel de competições.
 if(palco)return <section className="cal-temporada" aria-label="Calendário da temporada">
  <div className="cal-palco">{topo}{proximoFoco||proximo||finalizar}
   <FaixaJogos recentes={recentes} lista={lista} clube={clube} ano={ano} foco={alvo?.chave} onFoco={setFoco}/></div>
  {modoJogador&&<PainelCompeticoes c={carreira} dados={dados} situacaoLiga={minha?.jogos?`${minha.posicao}º · ${minha.pontos} pts`:'Ainda não começou'} classificacao={tabela.length>0&&montarTabela}/>}
  {avisos}
  {filtros.length>1&&<div className="cal-filtro" role="group" aria-label="Filtrar calendário por competição">{[null,...filtros].map(f=><button type="button" key={f||'todas'} aria-pressed={f===ativo} onClick={()=>{setFiltro(f);setVerTodas(false);}}>{f||'Todos os jogos'}</button>)}</div>}
  <div className="cal-colunas"><div>{extra}{datas}{ritmo}</div><div>{posicoes}{ultimos}{pelomundo}</div></div>
 </section>;
 return <section className="cal-temporada" aria-label="Calendário da temporada">
  {extra}{topo}{ritmo}{proximo}{finalizar}{datas}{ultimos}{posicoes}{pelomundo}
 </section>;
}
