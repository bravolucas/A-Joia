import React,{useDeferredValue,useEffect,useMemo,useRef,useState} from 'react';
import {estadoScoutingHistoria,pesquisarScoutingHistoria,compararScoutingHistoria,LIMITE_OBSERVACAO_HISTORIA} from './scoutingHistoria.js';
import {filtrosVisaoMercadoF8,selecionarVisaoMercadoF8} from './visoesMercadoF8.js';
import {preverEscalacaoTecnico} from './previsaoEscalacaoTecnico.js';
import {NOMES_ATRIBUTOS_HISTORIA as NOMES} from '../simulacao/perfilAtletaHistoria.js';
import {agruparTimesMercado,sugerirMercado,titularDaPosicao,atributosDaPosicao} from './mercadoPesquisa.js';
import {Escudo} from './uiTreinador.jsx';
import {Bandeira,CartaoAtleta,Lupa,dinheiro,prazoContrato} from './uiMercado.jsx';
import FichaMercado from './FichaMercado.jsx';
import MercadoTimes from './MercadoTimes.jsx';
import MercadoReforcos from './MercadoReforcos.jsx';
import MercadoJogadores,{FILTROS_VAZIOS} from './MercadoJogadores.jsx';
import NegociacaoMercado from './NegociacaoMercado.jsx';
const MODOS=[['reforcos','Reforços'],['times','Times'],['jogadores','Jogadores'],['observados','Observados']],num=v=>v===''?null:Number(v);

function Busca({ligas,todos,onLiga,onTime,onAtleta,onAtalho,onBuscar}){
 const [texto,T]=useState(''),[aberta,A]=useState(false),q=useDeferredValue(texto),caixa=useRef(null);
 const s=useMemo(()=>sugerirMercado(ligas,todos,q),[ligas,todos,q]),vazio=s&&!s.ligas.length&&!s.times.length&&!s.jogadores.length;
 const ir=f=>{T('');A(false);f();};
 return <form className="mk-busca" role="search" ref={caixa} onSubmit={e=>{e.preventDefault();if(texto.trim())ir(()=>onBuscar(texto.trim()));}} onBlur={e=>{if(!caixa.current?.contains(e.relatedTarget))A(false);}} onKeyDown={e=>{if(e.key==='Escape')A(false);}}>
  <label><Lupa/><input type="search" aria-label="Jogador, time ou liga" placeholder="Jogador, time ou liga" value={texto} autoComplete="off" onFocus={()=>A(true)} onChange={e=>{T(e.target.value);A(true);}}/></label>
  {aberta&&s&&<div className="mk-sugestoes" role="group" aria-label="Sugestões" tabIndex={-1}>
   {s.ligas.length>0&&<><h4>Ligas</h4>{s.ligas.map(l=><button type="button" key={l.id} onClick={()=>ir(()=>onLiga(l.id))}><Bandeira nac={l.bandeira}/><span>{l.nome}<small>{l.clubes.length} times</small></span><em>Ver times</em></button>)}</>}
   {s.times.length>0&&<><h4>Times</h4>{s.times.map(x=><button type="button" key={x.nome} onClick={()=>ir(()=>onTime(x))}><Escudo nome={x.nome} size={34}/><span>{x.nome}<small>{x.atletas.length} jogadores</small></span><em>Ver elenco</em></button>)}</>}
   {s.jogadores.length>0&&<><h4>Jogadores</h4>{s.jogadores.map(j=><button type="button" key={j.id} onClick={()=>ir(()=>onAtleta(j,texto.trim()))}><Escudo nome={j.clube||''} size={34}/><span>{j.nome}<small>{j.posicao} · {j.idade??'—'} anos · {j.clube||'sem clube'}</small></span><em>{dinheiro(j.valor)}</em></button>)}</>}
   {s.atalho&&<><h4>Atalho</h4><button type="button" onClick={()=>ir(()=>onAtalho(s.atalho))}><span>{s.atalho.texto}</span></button></>}
   {vazio&&<p>Nada encontrado com “{q}”.</p>}</div>}
 </form>;
}
function Comparacao({atletas,onTirar,onVoltar,onAbrir}){
 const chaves=[...new Set(atletas.flatMap(j=>atributosDaPosicao(j.posicao)))],banda=(j,k)=>Object.assign({},...Object.values(j.relatorio?.atributosObservadosF7||{}))[k]?.join('–')||'?';
 const linhas=[['Posição',j=>j.posicao],['Idade',j=>(j.idade??'—')+' anos'],['OVR',j=>j.relatorio?.faixa.join('–')||'?',1],['Potencial',j=>j.relatorio?.potencialFaixa?.join('–')||'?',1],['Valor',j=>dinheiro(j.valor)],['Salário/mês',j=>dinheiro(j.salario)],['Contrato',j=>prazoContrato(j.contrato)],...chaves.map(k=>[NOMES[k],j=>banda(j,k),1])];
 return <section className="mk-comparacao ctm-panel" aria-label="Comparação de jogadores"><header><h2>Comparação</h2><button type="button" onClick={onVoltar}>‹ Voltar</button></header><div tabIndex={0} role="region" aria-label="Tabela de comparação"><table><thead><tr><th scope="col"><span className="mk-oculto">Dado</span></th>{atletas.map(j=><th scope="col" key={j.id}>{j.clube&&<Escudo nome={j.clube} size={48}/>}<button type="button" className="mk-nome" onClick={()=>onAbrir(j.id)}>{j.nome}</button><button type="button" onClick={()=>onTirar(j.id)} aria-label={'Retirar '+j.nome}>Retirar</button></th>)}</tr></thead><tbody>{linhas.map(([n,f,forte])=><tr key={n}><th scope="row">{n}</th>{atletas.map(j=><td key={j.id} data-forte={forte&&f(j)!=='?'||undefined}>{f(j)}</td>)}</tr>)}</tbody></table></div><p className="mk-rodape">“?” é o que os relatórios ainda não mostram. Atributos aparecem só no relatório aprofundado.</p></section>;
}
/** Contratar: uma busca só, quatro jeitos de procurar e a mesma ficha em todos. */
const SEM_TIME=[];
export default function MercadoHistoria({c,elenco,plano,financas,onAcao,onNegociar,pedido}){
 const s=estadoScoutingHistoria(c),t=c.tecnico;
 const [modo,MO]=useState('reforcos'),[f,F]=useState(FILTROS_VAZIOS),[sel,SEL]=useState(null),[liga,LG]=useState(t.liga),[clube,CL]=useState(null),[timeAberto,TA]=useState(false),[posicao,P]=useState(null),[ids,C]=useState([]),[tela,T]=useState(null),[mensagem,M]=useState(''),raiz=useRef(null);
 const todos=useMemo(()=>pesquisarScoutingHistoria(c,{ordem:'nome'}),[c]),ligas=useMemo(()=>agruparTimesMercado(todos),[todos]),porId=useMemo(()=>new Map(todos.map(j=>[j.id,j])),[todos]);
 const previsao=useMemo(()=>preverEscalacaoTecnico(c,elenco),[c,elenco]),titulares=previsao?.titulares||SEM_TIME,donos=useMemo(()=>new Map(elenco.map(j=>[String(j.mundoId??j.id),j])),[elenco]);
 const necessidades=plano?.necessidades||[],prioridades=useMemo(()=>necessidades.filter(n=>n.prioridade!=='coberta').map(n=>n.posicao),[necessidades]);
 const fd=useDeferredValue(f);
 const resultados=useMemo(()=>{if(modo!=='jogadores')return [];const [ordem,direcao]=fd.ordem.split('|');return selecionarVisaoMercadoF8(pesquisarScoutingHistoria(c,{busca:fd.busca,posicao:fd.posicao,idadeMax:num(fd.idade),idadeMin:num(fd.idadeMin),...filtrosVisaoMercadoF8(fd.visao),liga:fd.liga,nacionalidade:fd.nac,contratoMax:num(fd.contrato),valorMax:num(fd.valor),salarioMax:num(fd.salario),ovrMin:num(fd.ovr),potencialMin:num(fd.potMin),potencialMax:num(fd.potMax),incluirSecundarias:fd.secundarias,dentroOrcamento:fd.orcamento,ordem,direcao,prioridades}),fd.visao).filter(j=>!fd.clube||j.clube===fd.clube);},[c,fd,modo,prioridades]);
 const alvoPos=posicao||prioridades[0]||titulares.find(j=>j.setor==='MC')?.setor||titulares[0]?.setor||'MC';
 const reforcos=useMemo(()=>{if(modo!=='reforcos')return {cabem:true,lista:[],total:0};const nota=j=>j.relatorio?.faixa[0]??-1,ordena=l=>l.sort((a,b)=>nota(b)-nota(a));const dentro=pesquisarScoutingHistoria(c,{posicao:alvoPos,dentroOrcamento:true,ordem:'valor',direcao:'desc'}),total=todos.filter(j=>j.posicao===alvoPos).length;
  return dentro.length?{cabem:true,lista:ordena(dentro).slice(0,6),total}:{cabem:false,lista:pesquisarScoutingHistoria(c,{posicao:alvoPos,ordem:'valor',direcao:'asc'}).slice(0,6),total};},[c,modo,alvoPos,todos]);
 const observados=useMemo(()=>todos.filter(j=>j.observado),[todos]),obsoletos=s.observados.filter(id=>!porId.has(id)),comparados=useMemo(()=>compararScoutingHistoria(c,ids),[c,ids]);
 // As outras abas abrem aqui uma posição, a ficha de um jogador ou uma lista já filtrada.
 useEffect(()=>{if(!pedido)return;if(pedido.filtro)irJogadores(pedido.filtro);else if(pedido.atleta){irJogadores({busca:porId.get(pedido.atleta)?.nome||''});SEL(pedido.atleta);}else{mudarModo('reforcos');if(pedido.posicao)P(pedido.posicao);}},[pedido]);
 const padrao=modo==='jogadores'?resultados[0]:modo==='observados'?observados[0]:null,atleta=(sel!==null&&porId.get(sel))||padrao||null,aberta=sel!==null&&!!atleta;
 useEffect(()=>{if(tela)raiz.current?.scrollIntoView({block:'start',behavior:'instant'});},[tela]);
 const mudarModo=m=>{MO(m);SEL(null);TA(false);T(null);M('');},abrir=id=>{SEL(id);T(null);M('');},acao=(tipo,id)=>onAcao({tipo,id,clube:s.clube,ano:s.ano});
 const comparar=id=>C(v=>v.includes(id)?v.filter(x=>x!==id):v.length<3?[...v,id]:v);
 const jt=atleta&&titularDaPosicao(titulares,atleta.posicao),titular=jt?{...jt,jogador:donos.get(String(jt.id))}:null;
 const ficha=atleta&&(modo==='jogadores'||modo==='observados'||aberta)?<>{aberta&&<div className="mk-fundo" aria-hidden="true" onClick={()=>SEL(null)}/>}<FichaMercado atleta={atleta} titular={titular} s={s} financas={financas} aberta={aberta} comparando={ids} voltar={modo==='times'?'Elenco':modo==='reforcos'?'Opções':null} onFechar={()=>SEL(null)} onNegociar={onNegociar&&(tipo=>{SEL(atleta.id);T({nome:'negociacao',tipo});M('');})} acao={acao} onComparar={comparar}/></>:null;
 const irJogadores=p=>{F({...FILTROS_VAZIOS,...p});mudarModo('jogadores');};
 return <section className="mk-contratar" aria-label="Contratar" ref={raiz}>
  {tela?.nome==='negociacao'&&atleta?<NegociacaoMercado key={atleta.id+tela.tipo} c={c} atleta={atleta} tipo={tela.tipo} onNegociar={onNegociar} onVoltar={()=>T(null)} onFechado={texto=>{T(null);SEL(null);M(texto||'Negócio confirmado.');}}/>
  :tela?.nome==='comparacao'&&comparados.length?<Comparacao atletas={comparados} onTirar={comparar} onVoltar={()=>T(null)} onAbrir={id=>{mudarModo('jogadores');abrir(id);}}/>:<>
   <div className="mk-barra"><nav className="mk-segmentos" aria-label="Como procurar">{MODOS.map(([id,nome])=><button type="button" key={id} aria-pressed={modo===id} onClick={()=>mudarModo(id)}>{nome}{id==='observados'&&s.observados.length>0&&<b>{s.observados.length}</b>}</button>)}</nav>
    <Busca ligas={ligas} todos={todos} onLiga={id=>{mudarModo('times');LG(id);CL(null);}} onTime={x=>{mudarModo('times');LG(x.liga);CL(x.nome);TA(true);}} onAtleta={(j,texto)=>{irJogadores({busca:texto});SEL(j.id);}} onAtalho={a=>irJogadores({clube:a.clube,idade:String(a.idadeMax)})} onBuscar={busca=>irJogadores({busca})}/></div>
   {mensagem&&<p role="status" className="mk-aviso">{mensagem}</p>}
   {modo==='reforcos'&&<MercadoReforcos clube={c.tecnico.clube} formacao={previsao?.formacao} titulares={titulares} necessidades={necessidades} posicao={alvoPos} onPosicao={p=>{P(p);SEL(null);}} candidatos={reforcos.lista} cabem={reforcos.cabem} total={reforcos.total} atual={sel} onAbrir={abrir} onVerTodos={()=>irJogadores({posicao:alvoPos})} ficha={ficha}/>}
   {modo==='times'&&<>{timeAberto&&!aberta&&<div className="mk-fundo" aria-hidden="true" onClick={()=>TA(false)}/>}<MercadoTimes ligas={ligas} liga={liga} clube={clube} aberta={timeAberto} onLiga={id=>{LG(id);CL(null);SEL(null);TA(false);}} onClube={n=>{CL(n);SEL(null);TA(true);}} onFechar={()=>TA(false)} onAtleta={abrir} ficha={ficha}/></>}
   {modo==='jogadores'&&<MercadoJogadores f={f} onFiltrar={p=>{F(v=>({...v,...p}));SEL(null);}} onLimpar={()=>{F(FILTROS_VAZIOS);SEL(null);}} resultados={resultados} atual={atleta?.id} onAbrir={abrir} ficha={ficha}/>}
   {modo==='observados'&&<div className="mk-observados"><div><header><h2>{observados.length} de {LIMITE_OBSERVACAO_HISTORIA} observados</h2></header>{observados.length?<div className="mk-lista">{observados.map(j=><CartaoAtleta key={j.id} j={j} atual={atleta?.id===j.id} onAbrir={abrir}/>)}</div>:<p className="mk-vazio">Toque em “Observar” na ficha de um jogador para acompanhá-lo por aqui.</p>}{obsoletos.length>0&&<div className="mk-lugares">{obsoletos.map(id=><button type="button" key={id} onClick={()=>acao('remover',id)}>Remover registro antigo {id}</button>)}</div>}</div>{ficha}</div>}
   {ids.length>0&&<div className="mk-bandeja" role="region" aria-label="Jogadores na comparação"><span>{comparados.map(j=>j.nome).join(' · ')}</span><button type="button" onClick={()=>C([])}>Limpar</button><button type="button" className="mk-principal" disabled={comparados.length<2} onClick={()=>T({nome:'comparacao'})}>{comparados.length<2?'Escolha mais um':`Comparar ${comparados.length}`}</button></div>}
  </>}
 </section>;
}
