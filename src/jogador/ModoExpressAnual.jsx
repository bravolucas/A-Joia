import RetratoDiamond from '../comum/diamond/RetratoDiamond.jsx';
import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Gema} from '../comum/components.jsx';
import {formatarEuro,valorMercadoEuro} from '../simulacao/economia.js';
import {escudoDe} from '../comum/arte.js';
import {TacaCompeticao} from '../comum/trofeus.jsx';
import {imagemLogoLiga} from '../competicoes/logosLigas.js';
import {temaLiga} from '../competicoes/temasLigas.js';
import {NACIONALIDADES, POSICOES, CLUBES, LIGAS, ANO_INICIO, CONFEDERACAO_POR_NACAO} from '../dados/data.js';
import {SAVE_EXPRESS_ANUAL} from '../simulacao/chavesCarreira.js';
import {lerPersistente,gravarPersistente} from '../simulacao/armazenamentoMundo.js';
import {criarCarreiraExpress,avancarCarreiraExpress,PLANOS_TREINADOR_EXPRESS} from './express/carreira.js';
import ColecaoExpress,{ColecaoTreinadorExpress} from './express/CartaExpress.jsx';
import {personalizarCarta} from './express/cartas.js';
import {registrarAcervoExpress} from './express/acervo.js';
import {painelCarreiraExpress} from './express/painelCarreira.js';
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
 const [indice,setIndice]=useState(0),dialogo=useRef(null);
 const itens=conquistas(temporada),titulo=itens[indice],ultimo=indice===itens.length-1;
 React.useLayoutEffect(()=>{
  const el=dialogo.current;
  if(!el)return;
  el.showModal();
  return ()=>{if(el.open)el.close();};
 },[]);
 if(!titulo)return null;
 const premio=titulo.tipo==='premio';
 return <dialog ref={dialogo} className="ex-aviso-titulo" aria-labelledby="ex-celebracao-titulo" onCancel={e=>{e.preventDefault();onFechar();}}>
  <button className="ex-celebracao-fechar" type="button" aria-label="Fechar celebração" onClick={onFechar}>×</button>
  <div className="ex-aviso-titulo-conteudo" key={indice}>
   <span className="ex-celebracao-kicker">{premio?'RECONHECIMENTO INDIVIDUAL':'TÍTULO CONQUISTADO'}</span>
   <h2 id="ex-celebracao-titulo">{premio?'PREMIADO!':'CAMPEÃO!'}</h2>
   <div className="ex-celebracao-taca"><TacaCompeticao tipo={titulo.tipo} nome={titulo.nome} size={184}/></div>
   <strong className="ex-celebracao-nome">{titulo.nome}</strong>
   <div className="ex-celebracao-equipe"><EscudoExpress nome={temporada.clube} size={28}/><span>{titulo.tipo==='selecao'?titulo.clube||'Seleção nacional':temporada.clube} · {temporada.ano}</span></div>
   {itens.length>1&&<small className="ex-celebracao-contador">Conquista {indice+1} de {itens.length}</small>}
  </div>
  <button type="button" className="ex-celebracao-avancar" onClick={()=>ultimo?onFechar():setIndice(i=>i+1)}>{ultimo?'Continuar carreira':'Próxima conquista'}</button>
 </dialog>;
}
function OvrAnimado({card,nova=false,aguardar=false}){
 const antes=Number.isFinite(card.ovrAntes)?card.ovrAntes:card.ovrDepois;
 const depois=card.ovrDepois,delta=depois-antes;
 const [valor,setValor]=useState(()=>nova&&delta?antes:depois);
 const [movendo,setMovendo]=useState(false);
 const direcao=delta>0?'subiu':delta<0?'caiu':'estavel';
 useEffect(()=>{
  if(!nova||!delta){setValor(depois);setMovendo(false);return;}
  if(aguardar){setValor(antes);setMovendo(false);return;}
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(media.matches){setValor(depois);setMovendo(false);return;}
  let frame=0,base=null;
  setValor(antes);setMovendo(true);
  const passo=t=>{
   if(base===null)base=t;
   const p=Math.min(1,(t-base)/1350);
   const etapas=Math.floor(Math.abs(delta)*p);
   setValor(antes+Math.sign(delta)*etapas);
   if(p<1)frame=requestAnimationFrame(passo);
   else{setValor(depois);setMovendo(false);}
  };
  const reduzir=e=>{if(e.matches){cancelAnimationFrame(frame);setValor(depois);setMovendo(false);}};
  media.addEventListener?.('change',reduzir);
  frame=requestAnimationFrame(passo);
  return ()=>{cancelAnimationFrame(frame);media.removeEventListener?.('change',reduzir);};
 },[antes,depois,delta,nova,aguardar]);
 return <div className={'ex-ovr-resumo ex-ovr-'+direcao} data-estado={direcao} data-animando={movendo?'sim':'nao'} aria-label={'Overall: '+antes+' para '+depois}>
  <span className="ex-ovr-label">OVR</span>
  <div className="ex-ovr-contador"><strong className="ex-ovr-valor" data-valor={valor} aria-hidden="true">{valor}</strong><span className={'ex-ovr-delta'+(movendo?' ex-ovr-movendo':'')} aria-hidden="true">{delta>0?'↑ +':delta<0?'↓ −':''}{Math.abs(delta)}</span></div>
  <small>{delta>0?'EVOLUÇÃO':delta<0?'REGRESSÃO':'SEM ALTERAÇÃO'}</small>
 </div>;
}
function Numeros({dados={},goleiro=false}){
 const itens=goleiro?[['Jogos',dados.jogos],['Defesas',dados.defesas],['Sem sofrer gols',dados.cleanSheets]]:[['Jogos',dados.jogos],['Gols',dados.gols],['Assistências',dados.assist]];
 return <dl className="expresso-numeros">{itens.map(([nome,n])=><div key={nome}><dt>{nome}</dt><dd>{n??0}</dd></div>)}</dl>;
}
function TrajetoriaRapida({estado,onHistorico}){
 const p=estado.perfil,goleiro=p.posicao==='GOL';
 const dados=useMemo(()=>painelCarreiraExpress(estado.temporadas),[estado.temporadas]);
 const anos=[...dados.anos].reverse(),nacao=NACIONALIDADES.find(n=>n.id===p.nac)?.label||p.nac;
 const campos=goleiro?['jogos','defesas','cleanSheets']:['jogos','gols','assist'];
 return <section className="ex-v7-trajetoria" aria-label="Trajetória recente e histórico completo">
 <header><h2>Histórico de carreira</h2><button type="button" onClick={onHistorico}>Ver histórico completo</button></header>
 <div className="ex-v7-totais"><span>Totais por clubes{dados.incompleto?' (registros disponíveis)':''}</span><Numeros dados={dados.clubes} goleiro={goleiro}/><span>{anos.length} temporadas · {estado.temporadas.reduce((n,a)=>n+(a.titulos||[]).filter(t=>t.tipo!=='selecao').length,0)} títulos por clubes</span></div>
 <table className="ex-historico-compacto" aria-label="Temporadas por clubes"><thead><tr><th scope="col">Ano</th><th scope="col">Clube</th><th scope="col">J</th><th scope="col">{goleiro?'D':'G'}</th><th scope="col">{goleiro?'SG':'A'}</th><th scope="col">OVR</th></tr></thead><tbody>{anos.map(a=><React.Fragment key={a.ano}><tr><td>{a.ano}</td><td><span className="ex-v7-equipe"><EscudoExpress nome={a.clube} size={23}/><span>{a.clube}</span></span></td>{campos.map(k=><td key={k}>{a.statsClube[k]??'—'}</td>)}<td>{a.ovrDepois??'—'}</td></tr>{conquistas(a).some(t=>t.tipo!=='selecao')&&<tr className="ex-historico-tacas"><td/><td colSpan={5}><span className="ex-v7-tacas">{conquistas(a).filter(t=>t.tipo!=='selecao').map((t,i)=><span key={i} title={t.nome} aria-label={t.nome}><TacaCompeticao nome={t.nome} tipo={t.tipo} size={22}/></span>)}</span></td></tr>}</React.Fragment>)}</tbody></table>
 {!anos.length&&<p>Sua primeira temporada aparecerá aqui.</p>}
 <section className="ex-selecao-resumo" aria-label="Estatísticas da seleção"><header><h2>Seleção · {nacao}</h2><small>{dados.convocacoes} {dados.convocacoes===1?'convocação':'convocações'}</small></header><Numeros dados={dados.selecao} goleiro={goleiro}/>{dados.internacionais.length>0?<ul className="ex-selecao-campanhas">{[...dados.internacionais].reverse().map(a=><li key={a.ano+'|'+a.nome}><span><strong>{a.ano} · {a.nome||'Seleção'}</strong><small>{a.resultado||'Convocado'} · {a.incompleto?'Estatísticas indisponíveis':a.stats.jogos+' J'}</small></span>{a.titulos.map((t,i)=><span key={i} title={t.nome} aria-label={t.nome}><TacaCompeticao nome={t.nome} tipo={t.tipo} size={28}/></span>)}</li>)}</ul>:<p>Nenhuma convocação registrada.</p>}
 {dados.incompleto&&<p>Algumas temporadas antigas não separam os números de clube e seleção. Totais exibem apenas os registros identificados.</p>}
 </section>
 </section>;
}

function Criacao({criar,ocupado}){
 const [nome,setNome]=useState(''),[posicao,setPosicao]=useState('ATA');
 const [aparencia,setAparencia]=useState({tom:'original',cabelo:'original'});
 return <><h1>Crie seu atleta</h1><p>Uma carreira inteira, uma temporada por vez.</p><form onSubmit={e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));if(nome.trim().length>=2)criar({...d,nome:nome.trim(),aparencia:{...aparencia,tom:'original'},codigo:globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random()});}}>
 <label>Nome do atleta<input name="nome" value={nome} onChange={e=>setNome(e.target.value)} minLength={2} maxLength={24} required autoComplete="nickname"/></label>
 <div className="treinador-campos"><label>Nacionalidade<select name="nac" defaultValue="BRA">{NACIONALIDADES.map(n=><option key={n.id} value={n.id}>{n.label}</option>)}</select></label>
 <label>Número da camisa<input name="numero" type="number" min="1" max="99" defaultValue="10" required/></label></div>
 <fieldset className="ex-posicoes"><legend>Posição</legend><input type="hidden" name="posicao" value={posicao}/>
 <div className="ex-mini-campo">{[['PE','ATA','PD'],['ME','SA','MD'],[null,'MEI',null],[null,'MC',null],[null,'VOL',null],['LE','ZAG','LD'],[null,'GOL',null]].flatMap((linha,l)=>linha.map((id,c)=>id&&<button type="button" key={id} style={{gridRow:l+1,gridColumn:c+1}} aria-label={POSICOES.find(p=>p.id===id).label} aria-pressed={posicao===id} onClick={()=>setPosicao(id)}>{id}</button>))}</div></fieldset>
 <SeletorAparencia valor={aparencia} onChange={setAparencia} somenteTomOriginal/>
 <button className="expresso-primario" disabled={ocupado||nome.trim().length<2}>Ver ofertas da base</button></form></>;
}
function Ofertas({estado,acao,ocupado,integrada=false}){
 const inicial=estado.etapa==='clube',p=estado.perfil,atual=CLUBES.find(c=>c.nome===estado.clube),ligaId=estado.divisoes?.[estado.clube]||atual?.liga;
 return <>{integrada?<h2>Próxima temporada · {estado.ano}</h2>:<h1>{inicial?'Seu primeiro clube':'Janela de transferências'}</h1>}
 {!integrada&&<p className="ex-intro">{inicial?'Escolha onde começa sua história.':'Seu próximo passo na carreira.'}</p>}
 {!inicial&&atual&&estado.permanencia!==null&&<section className="ex-clube-atual" aria-label="Clube atual">{integrada?<div className="ex-v6-atual-compacto"><EscudoExpress nome={estado.clube} size={32}/><div><strong>{estado.clube}</strong><small>Força base {atual.forca} · Seu OVR {p.ovr}</small></div></div>:<><span className="ex-rotulo">CLUBE ATUAL</span><IdentidadeClube nome={estado.clube} ligaId={ligaId} detalhe={'Força base '+atual.forca+' · Seu OVR '+p.ovr}/></>}<button className="expresso-primario" disabled={ocupado} onClick={()=>acao({tipo:'clube-e-simular',clube:estado.clube})}>{estado.permanencia==='contrato'?'Continuar contrato no ':'Permanecer no '}{estado.clube}</button></section>}
 <div className="ex-ofertas-titulo"><span className="ex-rotulo">{inicial?'OFERTAS DA BASE':'NOVAS PROPOSTAS'}</span><span>{estado.ofertas.length} {estado.ofertas.length===1?'opção':'opções'}</span></div>
 <div className="expresso-escolhas">{estado.ofertas.map(o=><button key={o.clube} className="ex-oferta" style={{'--ex-cor':o.cor||'#8dc7ff'}} disabled={ocupado} onClick={()=>acao({tipo:'clube-e-simular',clube:o.clube})}><EscudoExpress nome={o.clube} size={52}/><span className="ex-clube-texto"><strong>{o.clube}</strong><span className="ex-liga-inline"><MarcaLiga nome={o.ligaNome} id={o.ligaId} size={23}/><small>{o.ligaNome}</small></span><small>{o.tipo} · {o.status}</small></span><span className="ex-forca">{o.forca}<small>FORÇA BASE</small></span><span className="ex-seta" aria-hidden="true">›</span></button>)}</div></>;
}
function pesoConquista(t){
 return t.nome==='Copa do Mundo'?100:t.nome==='Bola de Ouro'?90:t.nome==='Champions League'||t.nome==='Libertadores'?80:t.tipo==='continental'?65:t.tipo==='liga'?50:t.tipo==='copa'?40:30;
}
function Encerramento({card,ocupado,perfil,treinador=false}){
 const itens=conquistas(card).sort((a,b)=>pesoConquista(b)-pesoConquista(a));
 const antes=treinador?card.reputacaoAntes:card.ovrAntes,depois=treinador?card.reputacaoDepois:card.ovrDepois;
 const delta=Number.isFinite(antes)&&Number.isFinite(depois)?depois-antes:0;
 const ganhou=itens.length>0;
 const vice=!ganhou&&(card.campanhas||[]).find(c=>c.tipo!=='liga'&&['Final','Vice-campeão'].includes(c.resultado)&&c.campeao!==card.clube);
 const [indice,setIndice]=useState(()=>Math.max(0,itens.findIndex(t=>t.tipo!=='premio')));
 const premio=itens[indice]||itens[0];
 const clubeCena=premio?.tipo==='selecao'?null:CLUBES.find(c=>c.nome===card.clube);
 return <section className={'ex-fim-temporada'+(ganhou?' ex-fim-campeao':'')} aria-label="Encerramento da temporada">
 <div className="ex-fim-identidade"><EscudoExpress nome={card.clube} size={44}/><div><strong>{card.clube}</strong><span>{card.ano} · {card.tipoEquipe==='selecao'?'Seleção nacional':card.posLiga+'º lugar na liga'}</span></div><div className="ex-fim-ovr"><small>{treinador?'REPUTAÇÃO':'OVERALL'}</small><strong>{depois??'—'}</strong><span className={delta>0?'ex-ovr-positivo':delta<0?'ex-ovr-negativo':''}>{delta>0?'+'+delta:delta===0?'—':delta}</span></div></div>
 {ganhou?<div className="ex-palco" key={card.ano}>
 <p className="ex-palco-kicker">{premio?.tipo==='premio'?'RECONHECIMENTO INDIVIDUAL':'TEMPORADA DE CONQUISTAS'}</p>
 <h2>{premio?.tipo==='premio'?'PREMIADO!':'CAMPEÃO!'}</h2>
 <div className="ex-v6-cena" data-cena={premio?.tipo==='premio'?'gala':'titulo'}>
  <PersonagemCinematico className="ex-v6-personagem" pose={treinador?'gala':premio?.tipo==='premio'?(premio.nome==='Bola de Ouro'?'premio-1':'gala'):'comemoracao'} clube={treinador||premio?.tipo==='premio'?null:clubeCena} aparencia={perfil.aparencia} idade={card.idade} semente={perfil.codigo+'|'+card.ano+'|'+premio?.nome} permitirLegado={false}/>
  <div className="ex-v6-taca-destaque">{treinador&&premio?.tipo==='premio'?<span className="ex-tec-medalha" aria-hidden="true">★</span>:<TacaCompeticao nome={premio.nome} tipo={premio.tipo} size={132}/>}<strong>{premio.nome}</strong><span>{premio.tipo==='premio'?'Prêmio individual':'Título conquistado'}</span></div>
 </div>
 <ul className="ex-palco-tacas ex-v6-seletor-conquistas" aria-label="Troféus conquistados">
 {itens.map((t,i)=><li key={t.tipo+':'+t.nome}><button type="button" disabled={ocupado} aria-pressed={i===indice} onClick={()=>setIndice(i)}><strong>{t.nome}</strong><small>{t.tipo==='premio'?'Prêmio individual':'Campeão'}</small></button></li>)}
 </ul>
 </div>:vice?<div className="ex-v6-vice"><PersonagemCinematico className="ex-v6-personagem" pose={treinador?"gala-decepcao":"decepcao"} clube={treinador?null:CLUBES.find(c=>c.nome===card.clube)} aparencia={perfil.aparencia} idade={card.idade} semente={perfil.codigo+'|'+card.ano+'|vice'} permitirLegado={false}/><div><span className="ex-rotulo">POR POUCO</span><h2>Vice-campeão</h2><p>{vice.nome}</p><small>Campeão: {vice.campeao||'Adversário'}</small></div></div>:<div className="ex-palco-sem-titulo"><strong>Temporada encerrada</strong><span>Sem títulos ou prêmios nesta temporada.</span></div>}
 </section>;
}
function Resumo({card,estado,acao,ocupado,novaTemporada=false,aguardarCelebracao=false}){
 const p=estado.perfil;
 return <><h1>Resumo da temporada</h1>
 <OvrAnimado key={card.ano} card={card} nova={novaTemporada} aguardar={aguardarCelebracao}/>
 <p className="ex-estatisticas-rotulo">Desempenho anual · clube e seleção</p>
 <Numeros dados={card} goleiro={p.posicao==='GOL'}/>
 <details className="ex-detalhes-temporada"><summary>Conquistas e resultados</summary>
 {(card.selecoes||[card.selecao]).filter(r=>r?.convocado).map(r=><p className="ex-nota" key={r.nome}>Convocado · {r.nome} · {r.resultado||'Participação'}</p>)}
 <Encerramento key={card.ano} card={card} ocupado={ocupado} perfil={p}/>
 {card.situacao?.opcao&&<p className="ex-nota">Decisão: {card.situacao.nome}</p>}
 {Number.isFinite(card.forcaClube)&&<p className="ex-nota">Força do clube na temporada: {Math.round(card.forcaClube)} · {card.faseClube>=3?'Boa fase':card.faseClube<=-3?'Fase difícil':'Estabilidade esportiva'}</p>}
 <p className="ex-nota">Nota {card.nota.toFixed(2)} · {card.papel}{card.lesao?' · Lesão na temporada':''}{card.acesso?' · '+card.acesso:''}</p>
 <section className="ex-campanhas" aria-label="Campanhas da temporada"><h2>Resultados da temporada</h2>{(card.campanhas||[]).map((c,i)=><div className="ex-campanha" key={c.nome+':'+i}>{c.nome===card.ligaNome?<MarcaLiga nome={c.nome} id={card.ligaId} size={40}/>:<TacaCompeticao nome={c.nome} tipo={c.tipo} size={33}/>}<div><strong>{c.nome}</strong><small>{c.resultado}{c.campeao&&c.campeao!==card.clube?' · Campeão: '+c.campeao:''}</small></div></div>)}</section>
 {card.bolaOuro?.posicao&&<details className="ex-premio"><summary>Bola de Ouro · {card.bolaOuro.posicao}º lugar</summary><ol>{card.bolaOuro.top3.map(a=><li key={a.id}>{a.nome} · {a.clube}</li>)}</ol></details>}
 </details>
 {p.idade>=40&&<button type="button" className="expresso-primario ex-avancar" disabled={ocupado} onClick={()=>acao({tipo:'continuar'})}>Ver o legado</button>}
 {p.idade>=33&&p.idade<40&&<div className="expresso-acoes"><button disabled={ocupado} onClick={()=>acao({tipo:'aposentar'})}>Aposentar</button></div>}</>;
}
function HistoricoTreinadorExpress({t}){
 return <section className="ex-historico" aria-label="Histórico como treinador"><h2>Treinador · {t.temporadas.length} temporadas</h2>{!!t.periodosSemClube?.length&&<p className="ex-nota">Anos sem clube: {t.periodosSemClube.join(', ')}</p>}<ol>{[...t.temporadas].reverse().map(a=><li key={a.ano}><div className="ex-ano"><EscudoExpress nome={a.clube} size={34}/><div><strong>{a.ano} · {a.clube}</strong><div className="ex-liga-inline"><MarcaLiga nome={a.ligaNome} id={a.ligaId} size={23}/><span>{a.ligaNome}</span></div><span>{a.tipoEquipe==='selecao'?a.resultado:a.posLiga+'º · '+a.pontos+' pts'} · {a.titulos.length} títulos{a.premios?.length?' · '+a.premios.length+' prêmio':''}</span>{a.campanhas?.filter(c=>c.tipo==='estadual').map(c=><small key={c.nome}>{c.nome} · {c.resultado}</small>)}</div></div>{!!a.titulos.length&&<div className="ex-mini-tacas">{a.titulos.map(x=><span key={x.nome} title={x.nome}><TacaCompeticao nome={x.nome} tipo={x.tipo} size={25}/></span>)}</div>}</li>)}</ol></section>;
}
function MercadoTreinadorExpress({estado,acao,ocupado}){
 const t=estado.tecnicoExpress,atual=CLUBES.find(c=>c.nome===t.clube),liga=estado.divisoes?.[t.clube]||atual?.liga;
 return <section className="ex-v6-mercado" aria-label="Propostas como treinador"><h2>{t.fase==='clube'&&!t.temporadas.length&&!t.periodosSemClube?.length?'Seu primeiro clube':'Próxima temporada · '+estado.ano}</h2>
 {t.clube&&<section className="ex-clube-atual"><div className="ex-v6-atual-compacto"><EscudoExpress nome={t.clube} size={32}/><div><strong>{t.clube}</strong><small>{LIGAS[liga]?.nome||'Clube atual'}</small></div></div><button className="expresso-primario" disabled={ocupado} onClick={()=>acao({tipo:'clube-tecnico',clube:t.clube})}>Permanecer no {t.clube}</button></section>}
 {!t.ofertas.length&&<p className="ex-nota">Nenhuma vaga compatível nesta janela.</p>}{!t.clube&&!t.selecao&&t.idade<85&&<button className="expresso-primario" disabled={ocupado} onClick={()=>acao({tipo:'aguardar-tecnico'})}>Aguardar próxima temporada</button>}{t.selecao&&<button className="expresso-primario" disabled={ocupado} onClick={()=>acao({tipo:'selecao-tecnico',nac:t.selecao})}>Permanecer na seleção {NACIONALIDADES.find(n=>n.id===t.selecao)?.label||t.selecao}</button>}{!!t.ofertasSelecao?.length&&<section className="ex-campanhas"><h2>Convites de seleções</h2>{t.ofertasSelecao.map(o=><button key={o.nac} className="ex-oferta" disabled={ocupado} onClick={()=>acao({tipo:'selecao-tecnico',nac:o.nac})}><span className="ex-clube-texto"><strong>{o.nome}</strong><small>{o.motivo}</small></span><span className="ex-forca">{Math.round(o.forca)}<small>FORÇA</small></span></button>)}</section>}<div className="ex-ofertas-titulo"><span className="ex-rotulo">PROPOSTAS DE CLUBES</span><span>{t.ofertas.length} opções</span></div><div className="expresso-escolhas">{t.ofertas.map(o=><button key={o.clube} className="ex-oferta" disabled={ocupado} onClick={()=>acao({tipo:'clube-tecnico',clube:o.clube})}><EscudoExpress nome={o.clube} size={52}/><span className="ex-clube-texto"><strong>{o.clube}</strong><span className="ex-liga-inline"><MarcaLiga nome={o.ligaNome} id={o.ligaId} size={23}/><small>{o.ligaNome}</small></span>{o.motivo&&<small>{o.motivo}</small>}{o.motivoVaga&&<small>{({'demissao-desempenho':'Vaga após demissão','fim-contrato':'Contrato anterior encerrado','aposentadoria':'Técnico aposentado','contratado-outro-clube':'Técnico contratado por outro clube','saida-usuario':'Cargo disponível','demissao-usuario':'Cargo disponível'})[o.motivoVaga]||'Vaga disponível'}</small>}</span><span className="ex-forca">{Math.round(o.forca)}<small>FORÇA</small></span><span className="ex-seta" aria-hidden="true">›</span></button>)}</div></section>;
}
function CenaTecnicoExpress({estado,final=false}){
 const t=estado.tecnicoExpress,m=t.mudanca;
 if(!final&&!m)return null;
 const nome=n=>NACIONALIDADES.find(x=>x.id===n)?.label||n;
 const destino=final?null:nome(m.para),origem=final?nome(t.clubeFinal):nome(m.de);
 return <section className="ex-tec-cena" data-tipo={final?'legado':m.tipo} aria-label={final?'Encerramento da carreira':'Apresentação profissional'}>
 <div className="ex-tec-cena-texto"><span className="ex-rotulo">{final?'FIM DE UMA ERA':m.tipo==='estreia'?'O PRIMEIRO PROJETO':m.tipo==='retorno'?'DE VOLTA AO BANCO':'UM NOVO CAPÍTULO'}</span><h2>{final?'Uma vida no futebol':destino}</h2><p>{final?estado.perfil.nome+' · '+t.idade+' anos':origem?'Despedida de '+origem+' · Apresentação em '+destino:'Apresentação oficial como treinador'}</p>{final&&<p>{estado.temporadas.length} temporadas como jogador · {t.temporadas.length} como treinador</p>}</div>
 <div className="ex-tec-retrato"><PersonagemCinematico pose={final?'arquivo:gala-gratidao':'arquivo:gala-aceno'} aparencia={estado.perfil.aparencia} idade={t.idade} semente={estado.perfil.codigo+'|'+estado.ano+'|transicao-tecnico'} className="ex-v6-personagem" permitirLegado={false}/></div></section>;
}
function PodioTecnicoExpress({premio}){
 if(!premio)return null;
 return <section className="ex-tec-podio" aria-label="Premiação do treinador"><span className="ex-rotulo">PRÊMIO INTERNO A JOIA</span><h2>Treinador do ano · {premio.posicao}º lugar</h2><p>Classificação por mérito esportivo da liga.</p><ol>{premio.top3.map((p,i)=><li key={p.id} data-pos={i+1}><strong>{i+1}º</strong><div><b>{p.nome}</b><small>{p.clube} · {p.posicaoLiga}º na liga</small></div><span>{p.pontos} pts</span></li>)}</ol></section>;
}
function TreinadorExpress({estado,acao,ocupado}){
 const t=estado.tecnicoExpress,ultima=t.temporadas.at(-1),liga=estado.divisoes?.[t.clube]||CLUBES.find(c=>c.nome===t.clube)?.liga;
 const aposentadoria=t.idade>=85,mercado=t.fase==='resumo'&&!aposentadoria;
 const sair=()=>{if(aposentadoria||window.confirm('Encerrar definitivamente a carreira como treinador?'))acao({tipo:'aposentar-tecnico'});};
 const totais=t.temporadas.reduce((s,a)=>({jogos:s.jogos+a.jogos,vitorias:s.vitorias+a.vitorias,titulos:s.titulos+a.titulos.length}),{jogos:0,vitorias:0,titulos:0});
 return <><span className="ex-rotulo">TREINADOR EXPRESS</span>
 {t.fase==='clube'&&<><p className="ex-intro">{t.periodosSemClube?.length||t.temporadas.length?'Sem clube no momento. Escolha um projeto ou aguarde a próxima temporada.':'Sua história continua no banco. Escolha onde começa a carreira técnica.'}</p><MercadoTreinadorExpress estado={estado} acao={acao} ocupado={ocupado}/></>}
 {t.fase==='decisao'&&<><CenaTecnicoExpress estado={estado}/><h1>Como você vai comandar?</h1><div className="ex-identidade"><IdentidadeClube nome={t.selecao?NACIONALIDADES.find(n=>n.id===t.selecao)?.label:t.clube} ligaId={liga} ligaNome={t.selecao?'Seleção nacional':undefined} detalhe={t.idade+' anos · Reputação '+t.reputacao}/></div><p className="ex-intro">Uma escolha. Uma temporada inteira.</p><section className="ex-situacao"><span className="ex-rotulo">PREPARAÇÃO DA TEMPORADA</span><div className="expresso-escolhas ex-focos">{PLANOS_TREINADOR_EXPRESS.map((p,i)=><button key={p.id} className={'ex-foco ex-foco-'+['equilibrio','evolucao','preservar'][i]} disabled={ocupado} onClick={()=>acao({tipo:'simular-tecnico',plano:p.id})}><span className="ex-foco-icone" aria-hidden="true">{['◎','↗','+'][i]}</span><span className="ex-foco-texto"><strong>{p.nome}</strong><small>{p.desc}</small></span><span className="ex-seta" aria-hidden="true">›</span></button>)}</div></section></>}
 {ultima&&t.fase==='resumo'&&<div className={'ex-v6-resumo-layout'+(mercado?' ex-v6-com-mercado':'')}><div className="ex-v6-resumo-col">{mercado&&<a className="ex-v6-pular-mercado" href="#ex-propostas-tecnico">Ver propostas ↓</a>}<h1>Resumo da temporada</h1><Encerramento key={ultima.ano} card={{...ultima,reputacaoDepois:ultima.reputacaoDepois??t.reputacao}} perfil={estado.perfil} idade={t.idade} ocupado={ocupado} acao={acao} treinador/><PodioTecnicoExpress premio={ultima.premiacaoTecnica}/><dl className="expresso-numeros">{[['Jogos',ultima.jogos],['Vitórias',ultima.vitorias],[ultima.tipoEquipe==='selecao'?'Gols marcados':'Pontos',ultima.tipoEquipe==='selecao'?ultima.golsPro:ultima.pontos]].map(([nome,n])=><div key={nome}><dt>{nome}</dt><dd>{n}</dd></div>)}</dl><p className="ex-nota">{ultima.empates} empates · {ultima.derrotas} derrotas{ultima.acesso?' · '+ultima.acesso:''}</p>{Number.isFinite(ultima.forcaNominal)&&<p className="ex-nota">Força nominal {Math.round(ultima.forcaNominal)} · Efetiva {Math.round(ultima.forcaClube)} · {ultima.estilo==='ofensivo'?'Ataque':ultima.estilo==='defensivo'?'Defesa':'Equilíbrio'}</p>}{Number.isFinite(ultima.diretoria)&&<p className="ex-nota">Diretoria {ultima.diretoria}/100 · Torcida {ultima.torcida}/100</p>}{ultima.demitido&&<p className="ex-nota" role="status">A diretoria encerrou seu contrato. Procure um novo projeto ou aguarde uma temporada.</p>}{ultima.balancoClube&&<details className="ex-premio"><summary>Gestão automática do clube</summary><p>Caixa {formatarEuro(ultima.balancoClube.caixa)} · Dívida {formatarEuro(ultima.balancoClube.divida)}</p><p>Resultado operacional {formatarEuro(ultima.balancoClube.resultado)} · Compras {formatarEuro(ultima.balancoClube.compras)} · Vendas {formatarEuro(ultima.balancoClube.vendas)}</p><p>Força para a próxima temporada: {Math.round(ultima.balancoClube.forcaProxima)}</p></details>}<section className="ex-campanhas"><h2>Resultados da temporada</h2>{ultima.campanhas.map(c=><div key={c.nome} className="ex-campanha">{c.nome===ultima.ligaNome?<MarcaLiga nome={c.nome} id={ultima.ligaId} size={40}/>:<TacaCompeticao nome={c.nome} tipo={c.tipo} size={33}/>}<div><strong>{c.nome}</strong><small>{c.resultado}{c.campeao&&c.campeao!==ultima.clube?' · Campeão: '+c.campeao:''}</small></div></div>)}</section></div>{mercado&&<div id="ex-propostas-tecnico"><MercadoTreinadorExpress estado={estado} acao={acao} ocupado={ocupado}/></div>}</div>}
 {t.fase==='fim'&&<><CenaTecnicoExpress estado={estado} final/><h1>Legado de uma vida no futebol</h1><p>{estado.perfil.nome} · {t.idade} anos</p><section className="ex-campanhas"><h2>Como jogador</h2><Numeros dados={estado.totais} goleiro={estado.perfil.posicao==='GOL'}/><Trofeus itens={galeria(estado.temporadas)} titulo="Conquistas como jogador"/></section><section className="ex-campanhas"><h2>Como treinador</h2><dl className="expresso-numeros">{[['Jogos',totais.jogos],['Vitórias',totais.vitorias],['Títulos',totais.titulos]].map(([nome,n])=><div key={nome}><dt>{nome}</dt><dd>{n}</dd></div>)}</dl><Trofeus itens={galeria(t.temporadas)} titulo="Conquistas como treinador"/></section><HistoricoTreinadorExpress t={t}/></>}
 {t.fase!=='fim'&&<div className="expresso-acoes"><button disabled={ocupado} onClick={sair}>{aposentadoria?'Ver legado final':'Encerrar carreira de treinador'}</button></div>}</>;
}
export default function ModoExpressAnual({onSair,nova}){
 const [estado,setEstado]=useState(()=>{if(nova)return null;const s=lerPersistente(SAVE_EXPRESS_ANUAL);return s?.versao===1?{...s,fluxoDireto:true}:null;});
 const [ocupado,setOcupado]=useState(false),[erro,setErro]=useState(''),[aba,setAba]=useState('carreira');
 const [avisoTitulo,setAvisoTitulo]=useState(null),[anoAnimado,setAnoAnimado]=useState(null);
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
  setAnoAnimado(novaTemporada?.ano??null);
  setAvisoTitulo(novaTemporada&&conquistas(novaTemporada).length?novaTemporada:null);
 }
 if(focar){setAba('carreira');painel.current?.focus({preventScroll:true});painel.current?.scrollIntoView({block:'start',behavior:'instant'});}
 try{registrarAcervoExpress(prox);}catch(e){setErro('Carreira salva. Não foi possível atualizar o acervo: '+e.message);}}}
 catch(e){setErro(e.message||'Não foi possível avançar.');}finally{lock.current=false;setOcupado(false);}
 }
 const acao=a=>enviar(()=>avancarCarreiraExpress(estado,a,CAT));
 const personalizar=(id,visual)=>enviar(()=>personalizarCarta(estado,id,visual),{focar:false});
 const janela=useMemo(()=>estado?.etapa==='resumo'&&estado.perfil.idade<40?avancarCarreiraExpress(estado,{tipo:'continuar'},CAT):null,[estado]);
 const p=estado?.perfil,card=estado?.temporadas.at(-1),t=estado?.tecnicoExpress,clube=estado&&CLUBES.find(c=>c.nome===estado.clube),ligaId=estado?.divisoes?.[estado.clube]||clube?.liga;
 return <div className="expresso ex-anual">{avisoTitulo&&<AvisoTitulo key={avisoTitulo.ano} temporada={avisoTitulo} onFechar={fecharAviso}/>}<header className="expresso-barra"><button onClick={onSair} disabled={ocupado}><Gema size={24}/> Voltar ao menu</button><span>{estado?.etapa==='tecnico'?'Treinador Express':'Modo Express'}</span></header><main className={'expresso-layout ex-v6 ex-v7 ex-etapa-'+(estado?.etapa||'criacao')+(t?.fase==='resumo'?' ex-etapa-resumo':'')+(p&&estado.etapa!=='fim'&&estado.etapa!=='tecnico'&&aba==='carreira'?' ex-v7-carreira':'')}>
 {p&&<div className="ex-v6-cabecalho"><div><span className="expresso-kicker">{estado.etapa==='tecnico'?'TREINADOR EXPRESS':'CARREIRA EXPRESS'}</span><h1>{p.nome}</h1><p>{estado.etapa==='tecnico'?estado.tecnicoExpress.idade+' anos · Treinador':p.idade+' anos · #'+(p.numero??10)+' · '+p.posicao} · {NACIONALIDADES.find(n=>n.id===p.nac)?.label||p.nac}</p>{(estado.etapa==='tecnico'?t?.clube:estado.clube)&&<span className="ex-v7-clube"><EscudoExpress nome={estado.etapa==='tecnico'?t.clube:estado.clube} size={23}/>{estado.etapa==='tecnico'?t.clube:estado.clube}</span>}{estado.etapa!=='tecnico'&&<p>Valor de mercado · {new Intl.NumberFormat('pt-BR',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(1000*valorMercadoEuro({...p,liga:ligaId}))}</p>}</div><RetratoDiamond treinador={estado.etapa==='tecnico'} aparencia={p.aparencia} clube={clube} numero={p.numero} idade={estado.etapa==='tecnico'?t?.idade:p.idade} semente={p.codigo}/><div className="ex-v6-ovr"><small>{estado.etapa==='tecnico'?'REP':'OVR'}</small><strong>{estado.etapa==='tecnico'?estado.tecnicoExpress.reputacao:p.ovr}</strong></div></div>}
 {p&&estado.etapa!=='fim'&&<nav className="ex-v6-nav" aria-label="Navegação da carreira">{[['carreira','Carreira'],['historico','Histórico'],['titulos','Títulos'],['cartas','Cartas']].map(([id,nome])=><button key={id} type="button" disabled={ocupado} aria-pressed={aba===id} onClick={()=>setAba(id)}>{nome}</button>)}</nav>}
 <section hidden={!!p&&estado.etapa!=='fim'&&aba!=='carreira'} className="expresso-painel ex-v6-principal" ref={painel} tabIndex={-1} aria-busy={ocupado}><span className="expresso-kicker">{t?.fase==='resumo'?'Temporada '+t.temporadas.at(-1).ano:estado?.etapa==='resumo'?'Temporada '+card.ano:estado?'Temporada '+estado.ano:'Nova carreira'}</span>
 {!estado&&<Criacao criar={d=>enviar(()=>criarCarreiraExpress({...d,fluxoDireto:true},CAT))} ocupado={ocupado}/>}
 {['clube','mercado'].includes(estado?.etapa)&&<Ofertas estado={estado} acao={acao} ocupado={ocupado}/>}
 {estado?.etapa==='decisao'&&<button type="button" className="expresso-primario" disabled={ocupado} onClick={()=>acao({tipo:'simular',treino:'equilibrio'})}>Simular temporada no {estado.clube}</button>}
 {estado?.etapa==='resumo'&&<div className={'ex-v6-resumo-layout'+(janela?.etapa==='mercado'?' ex-v6-com-mercado':'')}><div className="ex-v6-resumo-col">{janela?.etapa==='mercado'&&<a className="ex-v6-pular-mercado" href="#ex-v6-propostas">Ver propostas ↓</a>}<Resumo card={card} estado={estado} acao={acao} ocupado={ocupado} novaTemporada={anoAnimado===card.ano} aguardarCelebracao={!!avisoTitulo}/></div>{janela?.etapa==='mercado'&&<section id="ex-v6-propostas" className="ex-v6-mercado" aria-label="Propostas da próxima temporada"><Ofertas estado={janela} acao={acao} ocupado={ocupado} integrada/></section>}</div>}
 {estado?.etapa==='tecnico'&&<TreinadorExpress estado={estado} acao={acao} ocupado={ocupado}/>}
 {estado?.etapa==='fim'&&<><h1>Fim da carreira como jogador</h1><p>{p.nome} · {estado.temporadas.length} temporadas · Pico OVR {p.pico}</p><Numeros dados={estado.totais} goleiro={p.posicao==='GOL'}/><ColecaoExpress estado={estado} onPersonalizar={personalizar} ocupado={ocupado}/><Trofeus itens={galeria(estado.temporadas)} titulo="Galeria de conquistas"/>{estado.temporadas.length>0&&!estado.tecnicoExpress&&<button className="expresso-primario" disabled={ocupado} onClick={()=>acao({tipo:'iniciar-tecnico'})}>Continuar como treinador</button>}<button onClick={onSair}>Encerrar / voltar ao menu</button></>}
 {ocupado&&<p role="status">Processando…</p>}{erro&&<p role="alert">{erro}</p>}</section>
 {p&&estado.etapa!=='fim'&&estado.etapa!=='tecnico'&&aba==='carreira'&&<TrajetoriaRapida estado={estado} onHistorico={()=>setAba('historico')}/>}
 {p&&<aside hidden={estado.etapa!=='fim'&&aba==='carreira'} className="expresso-painel expresso-trajetoria ex-v6-acervo" aria-label="Trajetória"><span className="expresso-kicker">Trajetória</span><h2>{p.nome}</h2><p>{p.idade} anos · OVR {p.ovr} · {p.nac}</p>{estado.clube&&<div className="ex-trajetoria-clube"><IdentidadeClube nome={estado.clube} ligaId={ligaId}/></div>}
 {estado.etapa!=='fim'&&aba==='cartas'&&<>{t&&<ColecaoTreinadorExpress estado={estado} onPersonalizar={personalizar} ocupado={ocupado}/>}<ColecaoExpress estado={estado} onPersonalizar={personalizar} ocupado={ocupado}/></>}
 {aba==='titulos'&&<>{t&&<Trofeus itens={galeria(t.temporadas)} titulo="Conquistas como treinador"/>}<Numeros dados={estado.totais} goleiro={p.posicao==='GOL'}/><Trofeus itens={galeria(estado.temporadas)} titulo="Galeria de conquistas"/>{!estado.temporadas.some(a=>conquistas(a).length)&&<p>Nenhuma conquista registrada ainda.</p>}</>}
 {aba==='historico'&&t&&<HistoricoTreinadorExpress t={t}/>}
 {(aba==='historico'||estado.etapa==='fim')&&<section className="ex-historico" aria-label="Histórico da carreira"><h2>{t?"Como jogador":"Histórico"} · {estado.temporadas.length} temporadas</h2><ol>{[...estado.temporadas].reverse().map(a=><li key={a.ano}><div className="ex-ano"><EscudoExpress nome={a.clube} size={34}/><div><strong>{a.ano} · {a.clube}</strong><div className="ex-liga-inline"><MarcaLiga nome={a.ligaNome} id={a.ligaId} size={23}/><span>{a.ligaNome}</span></div><span>{a.jogos} J · {p.posicao==='GOL'?a.defesas+' D':a.gols+' G · '+a.assist+' A'} · OVR {a.ovrDepois}</span></div></div>{!!conquistas(a).length&&<div className="ex-mini-tacas">{conquistas(a).map((t,i)=><span key={i} title={t.nome} aria-label={t.nome}><TacaCompeticao nome={t.nome} tipo={t.tipo} size={25}/></span>)}</div>}</li>)}</ol></section>}</aside>}</main></div>;
}

