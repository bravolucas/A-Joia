import React,{useMemo,useState,useRef} from 'react';
import {compararDestinosH8,confirmarAcaoMercadoH8} from './historia2/mercado.js';
import TextoComLinks from '../historia/TextoComLinks.jsx';
import {catalogoMercadoJogador,diagnosticoMercadoJogador,ovrDe} from './rapido.js';
import {formatarEuro} from '../simulacao/economia.js';
import {escudoDe} from '../comum/arte.js';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import './MercadoEmpresario.css';

const LIMIT=12;
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

export default function MercadoEmpresario({c,onAcao,interesses=[]}){
 const [pais,P]=useState('todos'),[liga,L]=useState('todas'),[busca,B]=useState('');
 const [pagina,G]=useState(1),[selecionado,S]=useState(''),[aviso,V]=useState('');
 const [comparados,C]=useState([]),[ocupado,O]=useState(false),trava=useRef(false);
 const parametro=typeof window!=='undefined'?new URLSearchParams(window.location.search).get('historia2'):null;
 const preview=(['preview','pilot','engine'].includes(parametro)||(c.historia2?.ativo===true&&parametro!=='legado'))&&!c.tecnico&&!c.aposentado;
 const catalogo=useMemo(()=>catalogoMercadoJogador(c),[c]);
 const paises=useMemo(()=>[...new Set(catalogo.map(x=>x.pais))].sort((a,b)=>a.localeCompare(b,'pt-BR')),[catalogo]);
 const ligas=useMemo(()=>[...new Map(catalogo.filter(x=>pais==='todos'||x.pais===pais).map(x=>[x.liga,{id:x.liga,nome:x.ligaNome}])).values()].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR')),[catalogo,pais]);
 const filtrados=useMemo(()=>catalogo.filter(x=>(pais==='todos'||x.pais===pais)&&(liga==='todas'||x.liga===liga)&&normalize(x.nome).includes(normalize(busca))),[catalogo,pais,liga,busca]);
 const totalPaginas=Math.max(1,Math.ceil(filtrados.length/LIMIT)),pagAtual=Math.min(pagina,totalPaginas);
 const visiveis=filtrados.slice((pagAtual-1)*LIMIT,pagAtual*LIMIT);
 const alvo=catalogo.find(x=>x.nome===selecionado);
 const analise=useMemo(()=>alvo?diagnosticoMercadoJogador(c,alvo.nome):null,[c,alvo?.nome]);
 const sondagens=c.sondagensEmpresario||[];
 const sondagensAno=sondagens.filter(s=>s.ano===c.ano);
 const pendentes=sondagens.filter(s=>s.ano<=c.ano&&s.status==='aguardando');
 const contatoDe=nome=>sondagensAno.find(s=>s.clube===nome)||sondagens.find(s=>s.ano===c.ano-1&&s.clube===nome&&s.status==='positivo');
 const statusDe=nome=>contatoDe(nome)?.status;
 const comparacao=useMemo(()=>preview?compararDestinosH8(c,catalogo,comparados,nome=>diagnosticoMercadoJogador(c,nome)):[],[preview,c,catalogo,comparados]);
 const avisar=async(tipo,valor)=>{
  if(trava.current)return;
  trava.current=true;O(true);V('');
  try{V(await confirmarAcaoMercadoH8(onAcao,tipo,valor));}
  catch(e){V(e?.message||'Não foi possível enviar a solicitação.');}
  finally{trava.current=false;O(false);}
 };
 const mudarPais=valor=>{P(valor);L('todas');G(1);S('');};
 const mudarLiga=valor=>{L(valor);G(1);S('');};
 const indisponivel=c.idade<18||!!c.emprestimo;
 const estadoRotulo={aguardando:'Aguardando resposta',positivo:'Aberto a negociar',negativo:'Resposta negativa'};
 // A análise abre junto do clube escolhido: ao lado da lista ou logo abaixo dele no celular.
 const detalhe=alvo&&analise&&<article className="me-detalhe">
   <header><div className="me-alvo-nome">{escudoDe(alvo.nome)&&<img src={escudoDe(alvo.nome)} alt=""/>}<div><h4><LinkEntidade tipo="clube" nome={alvo.nome}/></h4><small>{alvo.pais} · <TextoComLinks>{alvo.ligaNome}</TextoComLinks></small></div></div><span>Força {Math.round(alvo.forca)}</span></header>
   <div className="me-dados">
    <div><small>Seu nível / clube</small><strong>{ovrDe(c)} / {Math.round(alvo.forca)}</strong><span>{analise.distancia>=0?'Nível competitivo':analise.distancia>=-5?'Desafio possível':'Salto exigente'}</span></div>
    <div><small>Disputa na posição</small><strong>{analise.concorrencia}</strong><span>{analise.melhor?analise.melhor.nome+' · OVR '+analise.qualidadeConcorrente:'Sem titular identificado no elenco'}</span></div>
    <div><small>Custo de transferência</small><strong>{analise.custo?formatarEuro(analise.custo):'Sem taxa'}</strong><span>Verba para uma contratação: {formatarEuro(analise.investimentoMaximo)} {analise.caixaConhecido?'(caixa do save)':'(estimativa)'}</span></div>
   </div>
   {preview&&alvo.nome!==c.clubeNome&&alvo.nome!==c.emprestimo?.destino&&<button type="button" className="me-retornar" aria-pressed={comparados.includes(alvo.nome)} disabled={!comparados.includes(alvo.nome)&&comparados.length>=3} onClick={()=>C(v=>v.includes(alvo.nome)?v.filter(n=>n!==alvo.nome):v.length<3?[...v,alvo.nome]:v)}>{comparados.includes(alvo.nome)?'Remover da comparação':'Comparar destino ('+comparados.length+'/3)'}</button>}
   <p className="me-incerteza">Esses fatores ajudam o empresário a avaliar a sondagem. A decisão cabe ao clube: nenhum resultado é garantido.</p>
   {alvo.nome===c.clubeNome?<span className="me-proprio">Você já defende este clube.</span>:statusDe(alvo.nome)?<div className="me-acoes-retorno"><span className={'me-estado me-'+statusDe(alvo.nome)}>{estadoRotulo[statusDe(alvo.nome)]}</span>{statusDe(alvo.nome)==='positivo'&&<button className="me-sondar" disabled={ocupado} type="button" onClick={()=>avisar('negociarSondagem',alvo.nome)}>Consultar proposta formal</button>}</div>:<button className="me-sondar" disabled={indisponivel||ocupado} type="button" onClick={()=>avisar('interesse',alvo.nome)}>Pedir ao empresário para sondar este clube</button>}
  </article>;
 const conversas=<div className="me-retornos">
   {c.ultimaDevolutivaEmpresario?.ano===c.ano&&<p className="me-ultima-devolutiva" role="status">Seu empresário retornou com {c.ultimaDevolutivaEmpresario.total} resposta(s) após a temporada, sendo {c.ultimaDevolutivaEmpresario.positivas} positiva(s).</p>}
   <header><div><h4>Conversas do empresário</h4><small>Respostas desta temporada e histórico recente</small></div>{pendentes.length>0&&<button type="button" className="me-retornar" disabled={ocupado} onClick={()=>avisar('retornos')}>Receber retorno ({pendentes.length})</button>}</header>
   {!sondagens.length&&<p className="me-vazio">Você ainda não procurou clubes. Escolha uma equipe acima e peça a primeira sondagem.</p>}
   {sondagens.slice(-12).reverse().map((s,i)=><article key={s.ano+'-'+s.clube+'-'+i} className="me-conversa"><div><strong><LinkEntidade tipo="clube" nome={s.clube}/></strong><small>Temporada {s.ano} · {estadoRotulo[s.status]||'Sondagem'}</small></div><p><TextoComLinks>{s.texto}</TextoComLinks></p></article>)}
  </div>;
 return <section className="me-painel" aria-label="Mercado de clubes do empresário">
  <header className="me-cabecalho"><div><h3>Explorar clubes</h3><p>Escolha um clube para ver como você se encaixa nele e peça ao empresário para sondar.</p></div><span className="me-contador">{catalogo.length} clubes</span></header>
  {sondagens.length>0&&conversas}
  {indisponivel&&<p className="me-alerta">As sondagens ficam disponíveis a partir dos 18 anos, quando você não estiver emprestado.</p>}
  <div className="me-filtros">
   <label>País<select aria-label="Selecionar país" value={pais} onChange={e=>mudarPais(e.target.value)}><option value="todos">Todos os países</option>{paises.map(x=><option key={x} value={x}>{x}</option>)}</select></label>
   <label>Liga<select aria-label="Selecionar liga" value={liga} onChange={e=>mudarLiga(e.target.value)}><option value="todas">Todas as ligas</option>{ligas.map(x=><option key={x.id} value={x.id}>{x.nome}</option>)}</select></label>
   <label>Buscar clube<input aria-label="Buscar clube" value={busca} onChange={e=>{B(e.target.value);G(1);}} placeholder="Nome do clube..."/></label>
  </div>
  <p className="me-resultados">{filtrados.length} {filtrados.length===1?'clube encontrado':'clubes encontrados'} · OVR do seu jogador: <strong>{ovrDe(c)}</strong></p>
  <div className="me-lista">
   {!visiveis.includes(alvo)&&detalhe}
   {visiveis.map(clube=>{
    const status=statusDe(clube.nome);
    // Como no FM: o nome abre a página do clube; o resto da linha seleciona para análise.
    const escolher=()=>{S(clube.nome);V('');};
    return <React.Fragment key={clube.nome}><div className={'me-clube '+(selecionado===clube.nome?'me-selecionado':'')} onClick={e=>{if(!e.target.closest('button'))escolher();}}>
      {escudoDe(clube.nome)?<img alt="" src={escudoDe(clube.nome)} loading="lazy"/>:<span className="me-escudo-fallback">{clube.nome.slice(0,2).toUpperCase()}</span>}
      <span className="me-clube-texto"><strong><LinkEntidade tipo="clube" nome={clube.nome}/></strong><small><TextoComLinks>{clube.ligaNome}</TextoComLinks> · {clube.pais}</small></span><span className="me-forca">Força {Math.round(clube.forca)}</span>
      {status&&<span className={'me-estado me-'+status}>{estadoRotulo[status]}</span>}
      <button type="button" className="me-seta" onClick={escolher} aria-pressed={selecionado===clube.nome} aria-label={`Analisar ${clube.nome}`}>›</button>
    </div>{alvo===clube&&detalhe}</React.Fragment>;
   })}
   {!visiveis.length&&<p className="me-vazio">Não encontramos clubes com esses filtros.</p>}
  </div>
  {totalPaginas>1&&<nav className="me-paginacao" aria-label="Páginas dos clubes"><button type="button" disabled={pagAtual<=1} onClick={()=>{G(pagAtual-1);S('');}}>Anterior</button><span>{pagAtual} de {totalPaginas}</span><button type="button" disabled={pagAtual>=totalPaginas} onClick={()=>{G(pagAtual+1);S('');}}>Próxima</button></nav>}
  {preview&&comparacao.length>0&&<article className="me-detalhe" aria-label="Comparação de destinos"><header><h4>Comparar destinos · {comparacao.length}/3</h4><button type="button" className="me-retornar" onClick={()=>C([])}>Limpar</button></header>
   {comparacao.map(x=><section key={x.clube} className="me-conversa"><div><strong><LinkEntidade tipo="clube" nome={x.clube}/></strong><small>{x.liga} · {x.pais}</small><button type="button" className="me-retornar" onClick={()=>C(v=>v.filter(n=>n!==x.clube))}>Remover</button></div><div className="me-dados"><div><small>Força / diferença</small><strong>{Number.isFinite(x.forca)?Math.round(x.forca):'—'} / {x.distancia??'—'}</strong></div><div><small>Concorrência</small><strong>{x.concorrencia??'—'}</strong><span>{x.concorrente??'Sem referência'} {x.ovrConcorrente??''}</span></div><div><small>Custo / verba</small><strong>{x.custo===null?'—':formatarEuro(x.custo)} / {x.verba===null?'—':formatarEuro(x.verba)}</strong><span>{x.caixaConhecido?'Caixa do save':'Estimativa'} · {x.semVerba?'Verba insuficiente':'Sem impedimento identificado'}</span></div><div><small>Sondagem</small><strong>{estadoRotulo[x.sondagem]||'Sem contato registrado'}</strong></div></div></section>)}
   <p className="me-incerteza">Comparação de dados atuais. Não é proposta, promessa de contratação ou garantia de titularidade.</p></article>}
  {!sondagens.length&&conversas}
  {!!interesses.length&&<details className="me-observadores"><summary>Clubes que já acompanham você ({interesses.length})</summary>{interesses.map(s=><p key={s.clube}><LinkEntidade tipo="clube" nome={s.clube}/> · <TextoComLinks>{s.liga}</TextoComLinks> · {s.nivel}</p>)}</details>}
  {aviso&&<p role="status" className="me-aviso">{aviso}</p>}
 </section>;
}
