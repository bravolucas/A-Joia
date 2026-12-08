import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Gema} from '../comum/components.jsx';
import {escudoDe} from '../comum/arte.js';
import {TacaCompeticao} from '../comum/trofeus.jsx';
import {imagemLogoLiga} from '../competicoes/logosLigas.js';
import {temaLiga} from '../competicoes/temasLigas.js';
import {NACIONALIDADES, POSICOES, CLUBES, LIGAS, ANO_INICIO, CONFEDERACAO_POR_NACAO} from '../dados/data.js';
import {SAVE_EXPRESS_ANUAL} from '../simulacao/chavesCarreira.js';
import {lerPersistente,gravarPersistente} from '../simulacao/armazenamentoMundo.js';
import {criarCarreiraExpress,avancarCarreiraExpress,TREINOS_EXPRESS} from './express/carreira.js';
import {situacaoExpress} from './express/situacoes.js';
import ColecaoExpress from './express/CartaExpress.jsx';
import {personalizarCarta} from './express/cartas.js';
import {registrarAcervoExpress} from './express/acervo.js';
import SeletorAparencia from '../comum/SeletorAparencia.jsx';
import PersonagemCinematico from '../comum/PersonagemCinematico.jsx';
import './Carreiras.css';
import './express/ExpressTemporada.css';

const logosLocais = import.meta.glob('../../arte/ligas/logos/*.png', {eager:true, query:'?url', import:'default'});

function Emblema({src, nome, size=48, liga=false}) {
  const [falhou,setFalhou] = useState(null);
  const style = {'--ex-size':size+'px'};
  const classe = 'ex-emblema'+(liga?' ex-marca-liga':'');
  return src && falhou !== src
    ? <img className={classe} style={style} src={src} alt="" aria-hidden="true" loading="lazy" decoding="async" onError={()=>setFalhou(src)}/>
    : <span className="ex-emblema ex-emblema-fallback" style={style} aria-hidden="true">{String(nome||'').split(/\s+/).map(x=>x[0]).join('').slice(0,3).toUpperCase()}</span>;
}

function EscudoExpress({nome,size}) {
  return <Emblema nome={nome} size={size} src={escudoDe(nome)}/>;
}

function MarcaLiga({nome,id,size=32}) {
  const chave = temaLiga(nome,id).id;
  const local = logosLocais['../../arte/ligas/logos/'+chave+'.png'];
  return <Emblema nome={nome} size={size} src={local||imagemLogoLiga(chave)} liga/>;
}

function IdentidadeClube({nome,ligaId,ligaNome,detalhe}) {
  if(!nome)return null;
  const clube=CLUBES.find(c=>c.nome===nome);
  const id=ligaId||clube?.liga, liga=ligaNome||LIGAS[id]?.nome||'Clube';
  return <div className="ex-clube">
    <EscudoExpress nome={nome} size={66}/>
    <div className="ex-clube-texto">
      <strong>{nome}</strong>
      <div className="ex-liga-inline"><MarcaLiga nome={liga} id={id} size={28}/><small>{liga}</small></div>
      {detalhe&&<small>{detalhe}</small>}
    </div>
  </div>;
}


const CAT={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:ANO_INICIO,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
const conquistas=c=>[...(c.titulos||[]),...(c.premios||[])];
function galeria(anos){
 const m=new Map();
 for(const ano of anos)for(const t of conquistas(ano)){const k=t.tipo+':'+t.nome;m.set(k,{...t,quantidade:(m.get(k)?.quantidade||0)+1});}
 return [...m.values()];
}
function Trofeus({itens,titulo='Conquistas'}){
 if(!itens.length)return null;
 return <section className="ex-conquistas"><h2>{titulo}</h2><ul className="ex-vitrine">{itens.map((t,i)=><li key={t.tipo+':'+t.nome+':'+i}><TacaCompeticao tipo={t.tipo} nome={t.nome} size={78}/><strong>{t.nome}{t.quantidade>1?' ×'+t.quantidade:''}</strong></li>)}</ul></section>;
}
function AvisoTitulo({temporada,onFechar}){
 const [indice,setIndice]=useState(0);
 const titulo=temporada.titulos[indice];
 const ultimo=indice===temporada.titulos.length-1;
 const avancar=()=>ultimo?onFechar():setIndice(indice+1);
 useEffect(()=>{
  const timer=setTimeout(()=>ultimo?onFechar():setIndice(i=>i+1),3600);
  return ()=>clearTimeout(timer);
 },[indice,ultimo,onFechar]);
 return <aside className="ex-aviso-titulo" aria-label="Celebração de título">
  <div className="ex-aviso-titulo-conteudo" key={indice} role="status">
   <TacaCompeticao tipo={titulo.tipo} nome={titulo.nome} size={66}/>
   <div><span>Campeão</span><strong>{titulo.nome}</strong><small>{temporada.ano}{temporada.titulos.length>1&&` · ${indice+1}/${temporada.titulos.length}`}</small></div>
  </div>
  <button type="button" aria-label={ultimo?'Fechar celebração':'Ver próximo título'} onClick={avancar}>{ultimo?'×':'›'}</button>
 </aside>;
}
function Numeros({dados={},goleiro=false}){
 const itens=goleiro?[['Jogos',dados.jogos],['Defesas',dados.defesas],['Sem sofrer gols',dados.cleanSheets]]:[['Jogos',dados.jogos],['Gols',dados.gols],['Assistências',dados.assist]];
 return <dl className="expresso-numeros">{itens.map(([nome,n])=><div key={nome}><dt>{nome}</dt><dd>{n??0}</dd></div>)}</dl>;
}
function TrajetoriaRapida({estado,onHistorico}){
 const p=estado.perfil,anos=estado.temporadas.slice(-5).reverse(),goleiro=p.posicao==='GOL';
 const totais=estado.totais??Object.fromEntries(['jogos','gols','assist','defesas','cleanSheets'].map(k=>[k,estado.temporadas.reduce((n,a)=>n+(Number.isFinite(a[k])?a[k]:0),0)]));
 return <section className="ex-v7-trajetoria" aria-label="Trajetória recente">
 <header><h2>Carreira</h2><button type="button" onClick={onHistorico}>Ver histórico completo</button></header>
 <div className="ex-v7-totais"><Numeros dados={totais} goleiro={goleiro}/><span>{estado.temporadas.length} temporadas · {estado.temporadas.reduce((n,a)=>n+(a.titulos||[]).length,0)} títulos</span></div>
 <div className="ex-v7-linha ex-v7-colunas"><span>Ano</span><span>Clube</span><span>J</span><span>{goleiro?'D':'G'}</span><span>{goleiro?'SG':'A'}</span><span>OVR</span></div>
 {anos.map(a=><div className="ex-v7-linha" key={a.ano}><span>{a.ano}</span><span className="ex-v7-equipe"><EscudoExpress nome={a.clube} size={25}/><span>{a.clube}</span></span><b>{a.jogos??0}</b><b>{(goleiro?a.defesas:a.gols)??0}</b><b>{(goleiro?a.cleanSheets:a.assist)??0}</b><b>{a.ovrDepois??'—'}</b>{!!conquistas(a).length&&<span className="ex-v7-tacas">{conquistas(a).map((t,i)=><span key={i} title={t.nome}><TacaCompeticao nome={t.nome} tipo={t.tipo} size={22}/></span>)}</span>}</div>)}
 {!anos.length&&<p>Sua primeira temporada aparecerá aqui.</p>}
 </section>;
}
function Criacao({criar,ocupado}){
 const [nome,setNome]=useState('');
 const [aparencia,setAparencia]=useState({tom:'original',cabelo:'original'});
 return <><h1>Crie seu atleta</h1><p>Uma carreira inteira, uma temporada por vez.</p><form onSubmit={e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));if(nome.trim().length>=2)criar({...d,nome:nome.trim(),aparencia,codigo:globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random()});}}>
 <label>Nome do atleta<input name="nome" value={nome} onChange={e=>setNome(e.target.value)} minLength={2} maxLength={24} required autoComplete="nickname"/></label>
 <div className="treinador-campos"><label>Nacionalidade<select name="nac" defaultValue="BRA">{NACIONALIDADES.map(n=><option key={n.id} value={n.id}>{n.label}</option>)}</select></label><label>Posição<select name="posicao" defaultValue="ATA">{POSICOES.map(n=><option key={n.id} value={n.id}>{n.label}</option>)}</select></label></div>
 <SeletorAparencia valor={aparencia} onChange={setAparencia}/>
 <button className="expresso-primario" disabled={ocupado||nome.trim().length<2}>Ver ofertas da base</button></form></>;
}
function Ofertas({estado,acao,ocupado,integrada=false}){
 const inicial=estado.etapa==='clube',p=estado.perfil,atual=CLUBES.find(c=>c.nome===estado.clube),ligaId=estado.divisoes?.[estado.clube]||atual?.liga;
 return <>{integrada?<h2>Próxima temporada · {estado.ano}</h2>:<h1>{inicial?'Seu primeiro clube':'Janela de transferências'}</h1>}
 {!integrada&&<p className="ex-intro">{inicial?'Escolha onde começa sua história.':'Seu próximo passo na carreira.'}</p>}
 {!inicial&&atual&&<section className="ex-clube-atual" aria-label="Clube atual">{integrada?<div className="ex-v6-atual-compacto"><EscudoExpress nome={estado.clube} size={32}/><div><strong>{estado.clube}</strong><small>Força base {atual.forca} · Seu OVR {p.ovr}</small></div></div>:<><span className="ex-rotulo">CLUBE ATUAL</span><IdentidadeClube nome={estado.clube} ligaId={ligaId} detalhe={'Força base '+atual.forca+' · Seu OVR '+p.ovr}/></>}<button className="expresso-primario" disabled={ocupado} onClick={()=>acao({tipo:'clube',clube:estado.clube})}>Permanecer no {estado.clube}</button></section>}
 <div className="ex-ofertas-titulo"><span className="ex-rotulo">{inicial?'OFERTAS DA BASE':'NOVAS PROPOSTAS'}</span><span>{estado.ofertas.length} {estado.ofertas.length===1?'opção':'opções'}</span></div>
 <div className="expresso-escolhas">{estado.ofertas.map(o=><button key={o.clube} className="ex-oferta" style={{'--ex-cor':o.cor||'#8dc7ff'}} disabled={ocupado} onClick={()=>acao({tipo:'clube',clube:o.clube})}><EscudoExpress nome={o.clube} size={52}/><span className="ex-clube-texto"><strong>{o.clube}</strong><span className="ex-liga-inline"><MarcaLiga nome={o.ligaNome} id={o.ligaId} size={23}/><small>{o.ligaNome}</small></span><small>{o.tipo} · {o.status}</small></span><span className="ex-forca">{o.forca}<small>FORÇA BASE</small></span><span className="ex-seta" aria-hidden="true">›</span></button>)}</div></>;
}
const focoIcone={equilibrio:'◎',evolucao:'↗',ataque:'⚽',preservar:'+'};
function DecisaoTemporada({estado,ligaId,acao,ocupado}){
 const p=estado.perfil,situacao=situacaoExpress(estado);
 return <><h1>Como você vai jogar?</h1><div className="ex-identidade"><IdentidadeClube nome={estado.clube} ligaId={ligaId} detalhe={p.idade+' anos · OVR '+p.ovr}/></div>
 <p className="ex-intro">Uma escolha. Uma temporada inteira.</p>
 {situacao&&<section className="ex-situacao" aria-label="Situação da temporada"><span className="ex-rotulo">MOMENTO DA CARREIRA</span><h2>{situacao.titulo}</h2><p>{situacao.texto}</p><div className="expresso-escolhas ex-focos">{situacao.opcoes.map(o=><button key={o.id} className={'ex-foco ex-foco-'+o.treino} disabled={ocupado} onClick={()=>acao({tipo:'situacao',opcao:o.id})}><span className="ex-foco-icone" aria-hidden="true">{focoIcone[o.treino]}</span><span className="ex-foco-texto"><strong>{o.nome}</strong><small>{o.desc}</small></span><span className="ex-seta" aria-hidden="true">›</span></button>)}</div></section>}
 <details className="ex-focos-opcionais" open={!situacao||undefined}><summary>Outros focos de treinamento</summary><div className="expresso-escolhas ex-focos">{TREINOS_EXPRESS.filter(t=>p.posicao!=='GOL'||t.id!=='ataque').map(t=><button key={t.id} className={'ex-foco ex-foco-'+t.id} disabled={ocupado} onClick={()=>acao({tipo:'simular',treino:t.id})}><span className="ex-foco-icone" aria-hidden="true">{focoIcone[t.id]}</span><span className="ex-foco-texto"><strong>{t.nome}</strong><small>{t.desc}</small></span><span className="ex-seta" aria-hidden="true">›</span></button>)}</div></details></>;
}
function pesoConquista(t){
 return t.nome==='Copa do Mundo'?100:t.nome==='Bola de Ouro'?90:t.nome==='Champions League'||t.nome==='Libertadores'?80:t.tipo==='continental'?65:t.tipo==='liga'?50:t.tipo==='copa'?40:30;
}
function Encerramento({card,acao,ocupado,idade,perfil}){
 const itens=conquistas(card).sort((a,b)=>pesoConquista(b)-pesoConquista(a));
 const delta=card.ovrDepois-card.ovrAntes;
 const ganhou=itens.length>0;
 const vice=!ganhou&&(card.campanhas||[]).find(c=>c.tipo!=='liga'&&c.resultado==='Final'&&c.campeao!==card.clube);
 const [indice,setIndice]=useState(()=>Math.max(0,itens.findIndex(t=>t.tipo!=='premio')));
 const premio=itens[indice]||itens[0];
 const clubeCena=premio?.tipo==='selecao'?null:CLUBES.find(c=>c.nome===card.clube);
 return <section className={'ex-fim-temporada'+(ganhou?' ex-fim-campeao':'')} aria-label="Encerramento da temporada">
 <div className="ex-fim-identidade"><EscudoExpress nome={card.clube} size={44}/><div><strong>{card.clube}</strong><span>{card.ano} · {card.posLiga}º lugar na liga</span></div><div className="ex-fim-ovr"><small>OVERALL</small><strong>{card.ovrDepois}</strong><span className={delta>0?'ex-ovr-positivo':delta<0?'ex-ovr-negativo':''}>{delta>0?'+'+delta:delta===0?'—':delta}</span></div></div>
 {ganhou?<div className="ex-palco" key={card.ano}>
 <p className="ex-palco-kicker">{premio?.tipo==='premio'?'RECONHECIMENTO INDIVIDUAL':'TEMPORADA DE CONQUISTAS'}</p>
 <h2>{premio?.tipo==='premio'?'PREMIADO!':'CAMPEÃO!'}</h2>
 <div className="ex-v6-cena" data-cena={premio?.tipo==='premio'?'gala':'titulo'}>
  <PersonagemCinematico className="ex-v6-personagem" pose={premio?.tipo==='premio'?(premio.nome==='Bola de Ouro'?'premio-1':'gala'):'comemoracao'} clube={premio?.tipo==='premio'?null:clubeCena} aparencia={perfil.aparencia} idade={card.idade} semente={perfil.codigo+'|'+card.ano+'|'+premio?.nome} permitirLegado={false}/>
  <div className="ex-v6-taca-destaque"><TacaCompeticao nome={premio.nome} tipo={premio.tipo} size={132}/><strong>{premio.nome}</strong><span>{premio.tipo==='premio'?'Prêmio individual':'Título conquistado'}</span></div>
 </div>
 <ul className="ex-palco-tacas ex-v6-seletor-conquistas" aria-label="Troféus conquistados">
 {itens.map((t,i)=><li key={t.tipo+':'+t.nome}><button type="button" disabled={ocupado} aria-pressed={i===indice} onClick={()=>setIndice(i)}><strong>{t.nome}</strong><small>{t.tipo==='premio'?'Prêmio individual':'Campeão'}</small></button></li>)}
 </ul>
 </div>:vice?<div className="ex-v6-vice"><PersonagemCinematico className="ex-v6-personagem" pose="decepcao" clube={CLUBES.find(c=>c.nome===card.clube)} aparencia={perfil.aparencia} idade={card.idade} semente={perfil.codigo+'|'+card.ano+'|vice'} permitirLegado={false}/><div><span className="ex-rotulo">POR POUCO</span><h2>Vice-campeão</h2><p>{vice.nome}</p><small>Campeão: {vice.campeao||'Adversário'}</small></div></div>:<div className="ex-palco-sem-titulo"><strong>Temporada encerrada</strong><span>Sem títulos ou prêmios nesta temporada.</span></div>}
 {idade>=40&&<button type="button" className="expresso-primario ex-avancar" disabled={ocupado} onClick={()=>acao({tipo:'continuar'})}>Ver o legado <span aria-hidden="true">→</span></button>}
 </section>;
}
function Resumo({card,estado,acao,ocupado}){
 const p=estado.perfil;
 return <><h1>Resumo da temporada</h1><Encerramento key={card.ano} card={card} acao={acao} ocupado={ocupado} idade={p.idade} perfil={p}/>
 <Numeros dados={card} goleiro={p.posicao==='GOL'}/>
 {card.situacao?.opcao&&<p className="ex-nota">Decisão: {card.situacao.nome}</p>}
 {Number.isFinite(card.forcaClube)&&<p className="ex-nota">Força do clube na temporada: {Math.round(card.forcaClube)} · {card.faseClube>=3?'Boa fase':card.faseClube<=-3?'Fase difícil':'Estabilidade esportiva'}</p>}
 <p className="ex-nota">Nota {card.nota.toFixed(2)} · {card.papel}{card.lesao?' · Lesão na temporada':''}{card.acesso?' · '+card.acesso:''}</p>
 <section className="ex-campanhas" aria-label="Campanhas da temporada"><h2>Resultados da temporada</h2>{(card.campanhas||[]).map((c,i)=><div className="ex-campanha" key={c.nome+':'+i}>{c.nome===card.ligaNome?<MarcaLiga nome={c.nome} id={card.ligaId} size={40}/>:<TacaCompeticao nome={c.nome} tipo={c.tipo} size={33}/>}<div><strong>{c.nome}</strong><small>{c.resultado}{c.campeao&&c.campeao!==card.clube?' · Campeão: '+c.campeao:''}</small></div></div>)}</section>
 {card.bolaOuro?.posicao&&<details className="ex-premio"><summary>Bola de Ouro · {card.bolaOuro.posicao}º lugar</summary><ol>{card.bolaOuro.top3.map(a=><li key={a.id}>{a.nome} · {a.clube}</li>)}</ol></details>}
 {p.idade>=33&&p.idade<40&&<div className="expresso-acoes"><button disabled={ocupado} onClick={()=>acao({tipo:'aposentar'})}>Aposentar</button></div>}</>;
}
export default function ModoExpressAnual({onSair,nova}){
 const [estado,setEstado]=useState(()=>{if(nova)return null;const s=lerPersistente(SAVE_EXPRESS_ANUAL);return s?.versao===1?s:null;});
 const [ocupado,setOcupado]=useState(false),[erro,setErro]=useState(''),[aba,setAba]=useState('carreira');
 const [avisoTitulo,setAvisoTitulo]=useState(null);
 const fecharAviso=React.useCallback(()=>setAvisoTitulo(null),[]);
 const lock=useRef(false),painel=useRef(null);
 async function enviar(fn,{focar=true}={}){
 if(lock.current)return;lock.current=true;setOcupado(true);setErro('');
 try{await new Promise(r=>setTimeout(r,0));const prox=fn();if(prox!==estado){
 // Antes de substituir o slot, preservar a carreira anterior; se falhar, não sobrescrever.
 if(!estado){const anterior=lerPersistente(SAVE_EXPRESS_ANUAL);if(anterior)registrarAcervoExpress(anterior);}
 const salvo=gravarPersistente(SAVE_EXPRESS_ANUAL,prox);if(!salvo.ok)throw Error('Não foi possível salvar.');if(salvo.pendente)await salvo.pendente;setEstado(prox);
 if(prox.temporadas.length>(estado?.temporadas.length??0)){
  const novaTemporada=prox.temporadas.at(-1);
  setAvisoTitulo(novaTemporada?.titulos?.length?novaTemporada:null);
 }
 if(focar){setAba('carreira');painel.current?.focus({preventScroll:true});painel.current?.scrollIntoView({block:'start',behavior:'instant'});}
 try{registrarAcervoExpress(prox);}catch(e){setErro('Carreira salva. Não foi possível atualizar o acervo: '+e.message);}}}
 catch(e){setErro(e.message||'Não foi possível avançar.');}finally{lock.current=false;setOcupado(false);}
 }
 const acao=a=>enviar(()=>avancarCarreiraExpress(estado,a,CAT));
 const personalizar=(id,visual)=>enviar(()=>personalizarCarta(estado,id,visual),{focar:false});
 const janela=useMemo(()=>estado?.etapa==='resumo'&&estado.perfil.idade<40?avancarCarreiraExpress(estado,{tipo:'continuar'},CAT):null,[estado]);
 const p=estado?.perfil,card=estado?.temporadas.at(-1),clube=estado&&CLUBES.find(c=>c.nome===estado.clube),ligaId=estado?.divisoes?.[estado.clube]||clube?.liga;
 return <div className="expresso ex-anual">{avisoTitulo&&<AvisoTitulo key={avisoTitulo.ano} temporada={avisoTitulo} onFechar={fecharAviso}/>}<header className="expresso-barra"><button onClick={onSair} disabled={ocupado}><Gema size={24}/> Voltar ao menu</button><span>Modo Express</span></header><main className={'expresso-layout ex-v6 ex-v7 ex-etapa-'+(estado?.etapa||'criacao')+(p&&estado.etapa!=='fim'&&aba==='carreira'?' ex-v7-carreira':'')}>
 {p&&<div className="ex-v6-cabecalho"><div><span className="expresso-kicker">CARREIRA EXPRESS</span><h1>{p.nome}</h1><p>{p.idade} anos · {p.posicao} · {p.nac}</p>{estado.clube&&<span className="ex-v7-clube"><EscudoExpress nome={estado.clube} size={23}/>{estado.clube}</span>}</div><div className="ex-v6-ovr"><small>OVR</small><strong>{p.ovr}</strong></div></div>}
 {p&&estado.etapa!=='fim'&&<nav className="ex-v6-nav" aria-label="Navegação da carreira">{[['carreira','Carreira'],['historico','Histórico'],['titulos','Títulos'],['cartas','Cartas']].map(([id,nome])=><button key={id} type="button" disabled={ocupado} aria-pressed={aba===id} onClick={()=>setAba(id)}>{nome}</button>)}</nav>}
 <section hidden={!!p&&estado.etapa!=='fim'&&aba!=='carreira'} className="expresso-painel ex-v6-principal" ref={painel} tabIndex={-1} aria-busy={ocupado}><span className="expresso-kicker">{estado?.etapa==='resumo'?'Temporada '+card.ano:estado?'Temporada '+estado.ano:'Nova carreira'}</span>
 {!estado&&<Criacao criar={d=>enviar(()=>criarCarreiraExpress(d,CAT))} ocupado={ocupado}/>}
 {['clube','mercado'].includes(estado?.etapa)&&<Ofertas estado={estado} acao={acao} ocupado={ocupado}/>}
 {estado?.etapa==='decisao'&&<DecisaoTemporada estado={estado} ligaId={ligaId} acao={acao} ocupado={ocupado}/>}
 {estado?.etapa==='resumo'&&<div className={'ex-v6-resumo-layout'+(janela?.etapa==='mercado'?' ex-v6-com-mercado':'')}><div className="ex-v6-resumo-col">{janela?.etapa==='mercado'&&<a className="ex-v6-pular-mercado" href="#ex-v6-propostas">Ver propostas ↓</a>}<Resumo card={card} estado={estado} acao={acao} ocupado={ocupado}/></div>{janela?.etapa==='mercado'&&<section id="ex-v6-propostas" className="ex-v6-mercado" aria-label="Propostas da próxima temporada"><Ofertas estado={janela} acao={acao} ocupado={ocupado} integrada/></section>}</div>}
 {estado?.etapa==='fim'&&<><h1>Fim de carreira</h1><p>{p.nome} · {estado.temporadas.length} temporadas · Pico OVR {p.pico}</p><Numeros dados={estado.totais} goleiro={p.posicao==='GOL'}/><ColecaoExpress estado={estado} onPersonalizar={personalizar} ocupado={ocupado}/><Trofeus itens={galeria(estado.temporadas)} titulo="Galeria de conquistas"/><button className="expresso-primario" onClick={onSair}>Voltar ao menu</button></>}
 {ocupado&&<p role="status">Processando…</p>}{erro&&<p role="alert">{erro}</p>}</section>
 {p&&estado.etapa!=='fim'&&aba==='carreira'&&<TrajetoriaRapida estado={estado} onHistorico={()=>setAba('historico')}/>}
 {p&&<aside hidden={estado.etapa!=='fim'&&aba==='carreira'} className="expresso-painel expresso-trajetoria ex-v6-acervo" aria-label="Trajetória"><span className="expresso-kicker">Trajetória</span><h2>{p.nome}</h2><p>{p.idade} anos · OVR {p.ovr} · {p.nac}</p>{estado.clube&&<div className="ex-trajetoria-clube"><IdentidadeClube nome={estado.clube} ligaId={ligaId}/></div>}
 {estado.etapa!=='fim'&&aba==='cartas'&&<ColecaoExpress estado={estado} onPersonalizar={personalizar} ocupado={ocupado}/>}
 {aba==='titulos'&&<><Numeros dados={estado.totais} goleiro={p.posicao==='GOL'}/><Trofeus itens={galeria(estado.temporadas)} titulo="Galeria de conquistas"/>{!estado.temporadas.some(a=>conquistas(a).length)&&<p>Nenhuma conquista registrada ainda.</p>}</>}
 {(aba==='historico'||estado.etapa==='fim')&&<section className="ex-historico" aria-label="Histórico da carreira"><h2>Histórico · {estado.temporadas.length} temporadas</h2><ol>{[...estado.temporadas].reverse().map(a=><li key={a.ano}><div className="ex-ano"><EscudoExpress nome={a.clube} size={34}/><div><strong>{a.ano} · {a.clube}</strong><div className="ex-liga-inline"><MarcaLiga nome={a.ligaNome} id={a.ligaId} size={23}/><span>{a.ligaNome}</span></div><span>{a.jogos} J · {p.posicao==='GOL'?a.defesas+' D':a.gols+' G · '+a.assist+' A'} · OVR {a.ovrDepois}</span></div></div>{!!conquistas(a).length&&<div className="ex-mini-tacas">{conquistas(a).map((t,i)=><span key={i} title={t.nome} aria-label={t.nome}><TacaCompeticao nome={t.nome} tipo={t.tipo} size={25}/></span>)}</div>}</li>)}</ol></section>}</aside>}</main></div>;
}
