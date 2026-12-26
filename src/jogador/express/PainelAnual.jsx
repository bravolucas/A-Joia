// Painel único da carreira Express: identidade, vitrine e decisão de um lado; a linha do
// tempo dos 16 aos 39 anos do outro. Nada abre por cima e nada muda de tela até o fim.
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {ARTE,bandeiraDe,escudoDe} from '../../comum/arte.js';
import {TacaCompeticao} from '../../comum/trofeus.jsx';
import {CLUBES,LIGAS,NACIONALIDADES} from '../../dados/data.js';
import {valorMercadoEuro} from '../../simulacao/economia.js';
import {painelCarreiraExpress} from './painelCarreira.js';
import {papelExpress} from './atleta.js';
import './PainelAnual.css';

const IDADES=Array.from({length:24},(_,i)=>16+i);
const clubeDe=nome=>CLUBES.find(c=>c.nome===nome);
// Clubes de cor quase preta ganham um cinza legível; o escudo continua identificando.
export const corDe=nome=>{const cor=clubeDe(nome)?.cor||'#64748b',m=/^#([0-9a-f]{6})$/i.exec(cor);if(!m)return cor;const n=parseInt(m[1],16),luz=.299*(n>>16)+.587*(n>>8&255)+.114*(n&255);return luz<42?'#4b5160':cor;};
const nivel=ovr=>ovr>=90?'joia':ovr>=80?'ouro':ovr>=70?'prata':'bronze';
export const conquistas=c=>[...(c?.titulos||[]),...(c?.premios||[])];
const euroCurto=mil=>{const v=mil*1000;return v>=1e6?'€'+(v/1e6).toLocaleString('pt-BR',{maximumFractionDigits:v<1e7?1:0})+' mi':'€'+Math.round(v/1e3)+' mil';};
export const esperar=ms=>new Promise(r=>setTimeout(r,ms));
export const reduzido=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export const agrupar=itens=>{const m=new Map();for(const t of itens){const k=t.tipo+':'+t.nome;m.set(k,{...t,quantidade:(m.get(k)?.quantidade||0)+1});}return [...m.values()];};

export function Escudo({nome,size=24}){
 const src=escudoDe(nome),[falhou,setFalhou]=useState(null);
 return src&&falhou!==src?<img className="pa-escudo" style={{width:size,height:size}} src={src} alt="" aria-hidden="true" onError={()=>setFalhou(src)}/>
  :<span className="pa-escudo pa-escudo-letras" style={{width:size,height:size,fontSize:size*.34,background:corDe(nome)}} aria-hidden="true">{String(nome||'?').split(/\s+/).map(x=>x[0]).join('').slice(0,3).toUpperCase()}</span>;
}
/** Taça repetida: as cópias se empilham e se abrem ao passar o mouse; o número diz quantas são. */
export function PilhaTaca({taca,size=40}){
 const n=taca.quantidade||1,copias=Math.min(n,5);
 return <span className="pa-pilha" data-quantidade={n} style={{'--pa-taca':size+'px'}} role="img" aria-label={taca.nome+(n>1?', '+n+' vezes':'')} title={taca.nome+(n>1?' ×'+n:'')} tabIndex={n>1?0:undefined}>
  {Array.from({length:copias},(_,i)=><span key={i} className="pa-pilha-item" style={{zIndex:copias-i}} aria-hidden="true"><TacaCompeticao nome={taca.nome} tipo={taca.tipo} size={size}/></span>)}
  {n>1&&<b className="pa-pilha-numero" aria-hidden="true">{n}</b>}
 </span>;
}
export function Vitrine({itens,size=40,vazia='Vitrine vazia'}){
 if(!itens.length)return <p className="pa-vitrine-vazia">{vazia}</p>;
 return <div className="pa-vitrine">{itens.map(t=><PilhaTaca key={t.tipo+t.nome} taca={t} size={size}/>)}</div>;
}
export function Contador({valor}){
 const [v,setV]=useState(valor),de=useRef(valor);
 useEffect(()=>{
  const a=de.current;de.current=valor;
  if(a===valor||!Number.isFinite(a)||!Number.isFinite(valor)||reduzido()){setV(valor);return;}
  let f=0,t0=null;const passo=t=>{t0??=t;const p=Math.min(1,(t-t0)/600);setV(Math.round(a+(valor-a)*p));if(p<1)f=requestAnimationFrame(passo);};
  f=requestAnimationFrame(passo);return()=>cancelAnimationFrame(f);
 },[valor]);
 return <>{v??0}</>;
}
const camposDe=goleiro=>goleiro?[['jogos','Jogos','J'],['defesas','Defesas','D'],['cleanSheets','Sem sofrer gols','SG']]:[['jogos','Jogos','J'],['gols','Gols','G'],['assist','Assistências','A']];
function Numeros({dados,goleiro,curto=false}){
 return <dl className="pa-numeros">{camposDe(goleiro).map(([k,nome,sigla])=><div key={k}><dt>{curto?<abbr title={nome}>{sigla}</abbr>:nome}</dt><dd><Contador valor={dados?.[k]??0}/></dd></div>)}</dl>;
}
function Ovr({valor,grande=false}){return <span className={'pa-ovr'+(grande?' pa-ovr-grande':'')} data-nivel={nivel(valor)}>{grande&&<small>OVR</small>}<strong><Contador valor={valor}/></strong></span>;}

function Cabecalho({estado,clube,ligaId}){
 const p=estado.perfil,bandeira=bandeiraDe(p.nac),dono=estado.emprestimo?.dono;
 return <div className="pa-topo"><Ovr valor={p.ovr} grande/>
  <div className="pa-identidade" style={{'--pa-cor':corDe(clube)}}>
   <div className="pa-identidade-linha"><span className="pa-selo">{bandeira&&<img src={bandeira} alt=""/>}{p.nac}</span><span className="pa-selo pa-selo-posicao">#{p.numero??10} {p.posicao}</span><span className="pa-dado"><small>Idade</small><b>{p.idade}</b></span></div>
   <div className="pa-identidade-linha"><span className="pa-clube-nome">{clube?<Escudo nome={clube} size={26}/>:null}<strong>{clube||'Sem clube'}</strong>{dono&&dono!==clube&&<small>emprestado pelo {dono}</small>}</span><span className="pa-dado"><small>Valor</small><b>{euroCurto(valorMercadoEuro({...p,liga:ligaId}))}</b></span></div>
  </div></div>;
}
function LinhaDoTempo({estado,anos,dados,aberta,onAbrir,nova,etapa}){
 const goleiro=estado.perfil.posicao==='GOL',campos=camposDe(goleiro),porIdade=new Map(anos.map(a=>[a.idade,a])),atual=useRef(null),caixa=useRef(null);
 const idadeAtual=estado.etapa==='fim'?null:estado.perfil.idade;
 useEffect(()=>{const c=caixa.current,l=atual.current;if(c&&l&&c.scrollHeight>c.clientHeight+4)c.scrollTop=Math.max(0,l.offsetTop-c.clientHeight*.62);},[idadeAtual]);
 const nacao=NACIONALIDADES.find(n=>n.id===estado.perfil.nac)?.label||estado.perfil.nac,bandeira=bandeiraDe(estado.perfil.nac);
 const tacasSelecao=agrupar(estado.temporadas.flatMap(t=>(t.titulos||[]).filter(x=>x.tipo==='selecao')));
 return <section className="pa-linha" aria-label="Linha do tempo da carreira"><div className="pa-linha-rolagem" ref={caixa}>
  <table aria-label="Temporadas por clubes"><thead><tr><th scope="col">Idade</th><th scope="col">Clube</th><th scope="col">OVR</th>{campos.map(([k,n,s])=><th scope="col" key={k}><abbr title={n}>{s}</abbr></th>)}</tr></thead>
  <tbody>{IDADES.map(i=>{
   const a=porIdade.get(i);
   if(!a){const agora=i===idadeAtual;return <tr key={i} ref={agora?atual:null} className={agora?'pa-agora':'pa-futuro'}><td><span className="pa-idade">{i}</span></td><td colSpan={5}>{agora&&<span className="pa-escolhendo">{etapa}</span>}</td></tr>;}
   const itens=conquistas(a).filter(t=>t.tipo!=='selecao');
   return <tr key={i} className={'pa-ano'+(nova===a.ano?' pa-nova':'')} style={{'--pa-cor':corDe(a.clube)}} data-aberta={aberta===a.ano}>
    <td><span className="pa-idade">{i}</span></td>
    <td><button type="button" className="pa-abrir" aria-label={'Ver temporada '+a.ano+' no '+a.clube} onClick={()=>onAbrir(a.ano)}>{a.emprestimo&&<span className="pa-seta" title={'Emprestado pelo '+a.emprestimo}>↳</span>}<Escudo nome={a.clube} size={19}/><span className="pa-ano-clube">{a.clube}</span>{a.acesso&&<span className={'pa-acesso pa-'+(a.acesso==='Acesso'?'subiu':'caiu')} title={a.acesso}>{a.acesso==='Acesso'?'▲':'▼'}</span>}{itens.map((t,k)=><span key={k} className="pa-ano-taca" title={t.nome}><TacaCompeticao nome={t.nome} tipo={t.tipo} size={17}/></span>)}</button></td>
    <td><Ovr valor={a.ovrDepois}/></td>{campos.map(([k])=><td key={k}>{a.statsClube?.[k]??'—'}</td>)}
   </tr>;})}</tbody>
  <tfoot><tr className={dados.convocacoes?'':'pa-futuro'}><td>{bandeira&&<img className="pa-bandeira" src={bandeira} alt=""/>}</td><td><span className="pa-ano-clube">{nacao}</span>{tacasSelecao.map(t=><PilhaTaca key={t.nome} taca={t} size={17}/>)}</td><td/>{campos.map(([k])=><td key={k}>{dados.selecao[k]}</td>)}</tr></tfoot></table>
 </div></section>;
}
function Detalhe({ano,onFechar}){
 const ref=useRef(null);useEffect(()=>{ref.current?.focus();},[ano.ano]);
 return <section className="pa-detalhe" aria-label={'Temporada '+ano.ano} style={{'--pa-cor':corDe(ano.clube)}} tabIndex={-1} ref={ref} onKeyDown={e=>e.key==='Escape'&&onFechar()}>
  <header><Escudo nome={ano.clube} size={34}/><div><h2>{ano.ano} · {ano.clube}</h2><p>{ano.posLiga}º em {ano.ligaNome} · {ano.papel} · nota {ano.nota?.toFixed(2).replace('.',',')}</p></div><button type="button" className="pa-fechar" onClick={onFechar} aria-label="Fechar temporada">×</button></header>
  {ano.dilema&&<p className="pa-detalhe-dilema" data-tom={ano.dilema.tom}><b>{ano.dilema.titulo}:</b> {ano.dilema.nome}. {ano.dilema.texto}.</p>}
  {ano.lesao&&<p className="pa-detalhe-dilema" data-tom="ruim">Perdeu parte do ano por lesão.</p>}
  <ul>{(ano.campanhas||[]).map((c,i)=>{const campeao=(ano.titulos||[]).some(t=>t.nome===c.nome);return <li key={i} data-campeao={campeao}><TacaCompeticao nome={c.nome} tipo={c.tipo} size={24}/><span>{c.nome}</span><b>{campeao?'Campeão':c.resultado}</b></li>;})}
  {(ano.premios||[]).map(t=><li key={t.nome} data-campeao="true"><TacaCompeticao nome={t.nome} tipo="premio" size={24}/><span>{t.nome}</span><b>Prêmio</b></li>)}
  {ano.bolaOuro?.posicao&&!(ano.premios||[]).some(t=>t.nome==='Bola de Ouro')&&<li><TacaCompeticao nome="Bola de Ouro" tipo="premio" size={24}/><span>Bola de Ouro</span><b>{ano.bolaOuro.posicao}º lugar</b></li>}</ul>
 </section>;
}
const TEXTOS={
 base:['Primeiro clube','Três clubes abriram a porta. Onde a sua história começa?'],
 mercado:['Janela aberta','O telefone tocou. Aceite uma proposta ou fique onde está.'],
 fim:['Fim de contrato','O clube não vai renovar. Escolha a próxima camisa.'],
 emprestimo:['Hora de jogar','O clube quer ver você em campo, em outro lugar, por um ano.'],
 retorno:['Fim do empréstimo','O ano emprestado acabou. Fique de vez ou siga outro caminho.']
};
function CartaClube({nome,rotulo,ligaId,ligaNome,papel,tipo,...resto}){
 return <button type="button" className="pa-carta pa-carta-clube ex-oferta" style={{'--pa-cor':corDe(nome)}} {...resto}>
  <small className="pa-carta-rotulo">{rotulo}</small><strong>{nome}</strong><Escudo nome={nome} size={72}/><span className="pa-carta-liga">{ligaNome||LIGAS[ligaId]?.nome}</span>{papel&&<span className="pa-papel" data-papel={papel}>{papel}</span>}{tipo&&<small className="pa-carta-tipo">{tipo}</small>}</button>;
}
const FOTOS={racha:'vestiario',craque:'salaApresentacao',cobranca:'salaApresentacao',base:'treino',entrevista:'mental',preparador:'equipamentos',medalhao:'vestiario',esquema:'mental',organizada:'protesto',corda:'protesto',nutricao:'casa','treino-extra':'equipamentos',retiro:'porDoSol',improviso:'treino',concorrente:'salaApresentacao',aprendiz:'vestiario',crise:'protesto',vaias:'protesto',saudade:'aviao',faculdade:'casa',tatuagem:'festa',video:'mental',churrasco:'festa',joelho:'fisio',faixa:'vestiario',mundial:'torcida'};
export const fotoDilema=id=>ARTE[FOTOS[id]];
export function CartaDilema({opcao,foto,destino,sorteado,girando,...resto}){
 const clube=opcao.sair?destino?.clube:null;
 return <button type="button" className={'pa-carta pa-carta-dilema'+(clube?' pa-carta-saida':'')} style={{'--pa-cor':clube?corDe(clube):'#3b4252',...(!clube&&foto?{'--pa-foto':`url(${foto})`}:{})}} data-girando={girando} {...resto}>
  <strong>{opcao.nome}</strong>{clube&&<><Escudo nome={clube} size={44}/><span className="pa-carta-liga">{clube}</span></>}
  <span className="pa-resultados">{opcao.resultados.map((r,i)=><span key={i} className="pa-resultado" data-tom={r.tom} data-sorteado={sorteado===i} data-perdeu={sorteado!=null&&sorteado!==i}><span>{r.texto}{r.extra&&<small>{r.extra}</small>}</span>{r.p!=null&&<b>{Math.round(r.p*100)}%</b>}</span>)}</span></button>;
}
/** Festa: a taça salta no centro do painel e some sozinha; clicar pula. */
export function Festa({itens,rebaixado,acesso,clube,titulo:rotulo,onFim}){
 const fim=useRef(onFim);fim.current=onFim;
 useEffect(()=>{const t=setTimeout(()=>fim.current(),reduzido()?900:itens.length>1?2400:1900);return()=>clearTimeout(t);},[]);
 const queda=!itens.length&&rebaixado,titulo=rotulo||(queda?'REBAIXADO':!itens.length&&acesso?'ACESSO!':itens.every(t=>t.tipo==='premio')?'PREMIADO!':'CAMPEÃO!');
 return <button type="button" className="pa-festa" data-queda={!!queda} onClick={()=>fim.current()} aria-label={titulo+' '+(itens.map(t=>t.nome).join(', ')||clube)+'. Continuar'}>
  <span className="pa-festa-brilho"/>{!queda&&Array.from({length:18},(_,i)=><i key={i} className="pa-faisca" style={{'--pa-angulo':i*20+'deg','--pa-dist':(120+(i%3)*36)+'px','--pa-atraso':(i%4)*45+'ms','--pa-tom':['#D8B44A','#12A876','#7dd3fc'][i%3]}}/>)}
  <span className="pa-festa-tacas">{itens.length?itens.map((t,i)=><span className="pa-festa-item" key={t.nome} style={{animationDelay:i*140+'ms'}}><TacaCompeticao nome={t.nome} tipo={t.tipo} size={itens.length>3?74:108}/>{t.vez>1&&<b className="pa-festa-vez">{t.vez}ª</b>}</span>):<span className="pa-festa-item"><Escudo nome={clube} size={96}/></span>}</span>
  <strong>{titulo}</strong><span className="pa-festa-nomes">{itens.map(t=>t.nome).join(' · ')||clube}</span></button>;
}
export function MosaicoFinal({estado,dados,acoes}){
 const p=estado.perfil,goleiro=p.posicao==='GOL',bandeira=bandeiraDe(p.nac);
 const clubes=useMemo(()=>{const m=new Map();for(const a of dados.anos){const c=m.get(a.clube)||{nome:a.clube,jogos:0,gols:0,assist:0,defesas:0,cleanSheets:0,anos:[],titulos:[]};for(const k of ['jogos','gols','assist','defesas','cleanSheets'])c[k]+=a.statsClube?.[k]||0;c.anos.push(a.ano);c.titulos.push(...(a.titulos||[]).filter(t=>t.tipo!=='selecao'));m.set(a.clube,c);}return [...m.values()];},[dados]);
 const n=clubes.length,colunas=n<=6?n:Math.ceil(n/(n>18?3:2)),pico=Math.max(p.pico||0,...estado.temporadas.map(t=>t.ovrDepois||0));
 const topo=estado.temporadas.reduce((a,b)=>b.ovrDepois>a.ovrDepois?b:a);
 const valor=Math.max(...estado.temporadas.map(t=>valorMercadoEuro({...p,ovr:t.ovrDepois,idade:t.idade,liga:t.ligaId})));
 const premios=agrupar(estado.temporadas.flatMap(t=>t.premios||[])),selecao=agrupar(estado.temporadas.flatMap(t=>(t.titulos||[]).filter(x=>x.tipo==='selecao')));
 const minimo=Math.min(...estado.temporadas.map(t=>t.ovrDepois)),faixa=estado.temporadas.map((t,i)=>[i/(estado.temporadas.length-1||1)*100,30-(t.ovrDepois-minimo)/Math.max(1,pico-minimo)*28]);
 return <section className="pa-final" aria-label="Resumo da carreira"><div className="pa-final-topo">
  <div className="pa-final-atleta"><div><small>Carreira encerrada</small><h1>{p.nome}</h1><p><span className="pa-selo">#{p.numero??10}</span><span className="pa-selo pa-selo-posicao">{p.posicao}</span></p></div><div className="pa-final-valor"><small>Valor máximo</small><b>{euroCurto(valor)}</b></div><Ovr valor={pico} grande/>
   <svg className="pa-curva" viewBox="0 0 100 32" preserveAspectRatio="none" role="img" aria-label={'OVR ano a ano: auge de '+pico+' aos '+topo.idade+' anos'}><polyline points={faixa.map(x=>x.join(',')).join(' ')} fill="none" vectorEffect="non-scaling-stroke"/></svg>
   <Numeros dados={estado.totais} goleiro={goleiro}/></div>
  <div className="pa-final-selecao">{bandeira&&<img src={bandeira} alt=""/>}<div><small>Seleção</small><b>{NACIONALIDADES.find(x=>x.id===p.nac)?.label||p.nac}</b></div><Numeros dados={dados.selecao} goleiro={goleiro} curto/><Vitrine itens={selecao} size={34}/></div>
  <div className="pa-final-premios"><small>Prêmios</small><Vitrine itens={premios} size={44}/></div></div>
  <div className="pa-mosaico" style={{'--pa-colunas':colunas}} data-muitos={n>12}>{clubes.map((c,i)=><article key={c.nome} aria-label={c.nome} style={{'--pa-cor':corDe(c.nome),animationDelay:120+i*70+'ms'}}><span className="pa-mosaico-fundo" aria-hidden="true"><Escudo nome={c.nome} size={190}/></span><Escudo nome={c.nome} size={52}/><strong>{c.nome}</strong><small>{c.anos.length===1?c.anos[0]:c.anos.length+' temporadas'}</small><Numeros dados={c} goleiro={goleiro} curto/>{c.titulos.length>0&&<Vitrine itens={agrupar(c.titulos)} size={34}/>}</article>)}</div>
  <div className="pa-final-acoes">{acoes}</div></section>;
}
/**
 * @param janela próxima decisão já calculada (null no primeiro clube e no fim)
 * @param onAcao grava e devolve o novo estado
 */
export default function PainelAnual({estado,janela,onAcao,onNova,onTecnico,ocupado,erro}){
 const [quadro,setQuadro]=useState(null),[aberta,setAberta]=useState(null),[resumo,setResumo]=useState(estado.etapa==='fim');
 const vivo=useRef(true),fimFesta=useRef(null);useEffect(()=>{vivo.current=true;return()=>{vivo.current=false;};},[]);
 // Enquanto a jogada é mostrada, a decisão antiga fica na tela; os números já são os novos quando a linha entra.
 const antes=quadro?.antes,mostra=antes&&['escolha','sorteio'].includes(quadro.fase)?antes.estado:estado,decisao=quadro?antes.decisao:janela||estado;
 const dados=useMemo(()=>painelCarreiraExpress(mostra.temporadas),[mostra.temporadas]);
 const goleiro=mostra.perfil.posicao==='GOL',ultima=mostra.temporadas.at(-1);
 const encerrada=estado.etapa==='fim'||(estado.etapa==='resumo'&&estado.perfil.idade>=40);
 const guardadas=quadro?.fase==='linha'||quadro?.fase==='festa'?mostra.temporadas.slice(0,-1):mostra.temporadas;
 const vitrine=agrupar(guardadas.flatMap(conquistas));
 const clube=mostra.clube,ligaId=mostra.divisoes?.[clube]||clubeDe(clube)?.liga;
 async function escolher(id,acao,{chance=false}={}){
  if(quadro||ocupado)return;
  setAberta(null);const base={antes:{estado,decisao:janela||estado},id};const rapido=reduzido();
  setQuadro({...base,fase:'escolha'});
  const [prox]=await Promise.all([onAcao(acao),esperar(rapido?60:320)]);
  if(!vivo.current)return;
  const nova=prox?.temporadas?.at(-1);
  if(!prox||!nova||prox.temporadas.length===estado.temporadas.length){setQuadro(null);return;}
  if(chance){setQuadro({...base,fase:'sorteio',girando:true});await esperar(rapido?100:950);if(!vivo.current)return;setQuadro({...base,fase:'sorteio',sorteado:nova.dilema?.resultado});await esperar(rapido?350:800);if(!vivo.current)return;}
  setQuadro({...base,fase:'linha',ano:nova.ano});await esperar(rapido?80:750);if(!vivo.current)return;
  const itens=conquistas(nova).map(t=>({...t,vez:prox.temporadas.flatMap(conquistas).filter(x=>x.nome===t.nome&&x.tipo===t.tipo).length}));
  const caiu=nova.acesso==='Rebaixamento',subiu=nova.acesso==='Acesso';
  if(itens.length||caiu||subiu){setQuadro({...base,fase:'festa',ano:nova.ano,festa:{itens,rebaixado:caiu,acesso:subiu,clube:nova.clube}});await new Promise(r=>{fimFesta.current=r;});if(!vivo.current)return;}
  setQuadro(null);
 }
 if(resumo&&estado.etapa==='fim')return <div className="pa-moldura pa-moldura-final"><MosaicoFinal estado={estado} dados={dados} acoes={<>{!estado.tecnicoExpress&&<button type="button" className="pa-botao" disabled={ocupado} onClick={onTecnico}>Continuar como treinador</button>}<button type="button" className="pa-botao pa-botao-claro" disabled={ocupado} onClick={onNova}>Jogar de novo</button></>}/></div>;
 const tipo=decisao.etapa==='clube'?'base':decisao.janela||'mercado',ano=quadro?null:aberta&&dados.anos.find(a=>a.ano===aberta);
 const travado=!!quadro||ocupado,estadoCarta=id=>({disabled:travado,'data-escolhida':quadro?.id===id,'data-apagada':!!quadro&&quadro.id!==id});
 const papelNo=nome=>{const c=clubeDe(nome);return c?papelExpress(decisao.perfil.ovr,c.forca,decisao.perfil.idade).nome:null;};
 const aposentar=!quadro&&estado.etapa==='resumo'&&estado.perfil.idade>=33&&estado.perfil.idade<40;
 let cartas=null,titulo,texto;
 if(!encerrada||quadro){
  if(tipo==='dilema'){titulo=decisao.dilema.titulo;texto=decisao.dilema.texto;
   cartas=decisao.dilema.opcoes.map(o=><CartaDilema key={o.id} opcao={o} foto={fotoDilema(decisao.dilema.id)} destino={decisao.dilema.destino} {...estadoCarta(o.id)} girando={quadro?.id===o.id&&!!quadro.girando} sorteado={quadro?.id===o.id?quadro.sorteado:null} onClick={()=>escolher(o.id,{tipo:'dilema',opcao:o.id},{chance:o.resultados.length>1})}/>);}
  else if(decisao.etapa==='decisao'){titulo='Tudo pronto';texto='Temporada '+decisao.ano+' no '+decisao.clube+'.';cartas=<button type="button" className="pa-botao pa-botao-claro" disabled={travado} onClick={()=>escolher('simular',{tipo:'simular',treino:'equilibrio'})}>Simular temporada no {decisao.clube}</button>;}
  else{[titulo,texto]=TEXTOS[tipo]||TEXTOS.mercado;
   const lista=decisao.ofertas.map(o=>({...o,rotulo:o.emprestimo?'Emprestado ao':tipo==='retorno'?'Assinar com':'Jogar no',acao:o.emprestimo?{tipo:'emprestimo',clube:o.clube}:{tipo:'clube-e-simular',clube:o.clube}}));
   if(tipo!=='base'&&tipo!=='emprestimo'&&decisao.permanencia!==null)lista.push({clube:decisao.clube,ligaId:decisao.divisoes?.[decisao.clube]||clubeDe(decisao.clube)?.liga,rotulo:tipo==='retorno'?'Ficar de vez no':'Ficar no',status:papelNo(decisao.clube),acao:{tipo:'clube-e-simular',clube:decisao.clube}});
   if(tipo==='retorno'&&decisao.dono)lista.push({clube:decisao.dono,ligaId:decisao.divisoes?.[decisao.dono]||clubeDe(decisao.dono)?.liga,rotulo:'Voltar ao',status:papelNo(decisao.dono),acao:{tipo:'clube-e-simular',clube:decisao.dono}});
   cartas=lista.map(o=>{const id=(o.emprestimo?'e:':'')+o.clube;return <CartaClube key={id} nome={o.clube} rotulo={o.rotulo} ligaId={o.ligaId} ligaNome={o.ligaNome} papel={o.status} {...estadoCarta(id)} onClick={()=>escolher(id,o.acao)}/>;});}
 }
 return <div className="pa-moldura" aria-busy={travado}>
  <div className="pa-lado"><Cabecalho estado={mostra} clube={clube} ligaId={ligaId}/>
   <Numeros dados={mostra.totais} goleiro={goleiro}/><Vitrine itens={vitrine} size={40}/>
   {ano?<Detalhe ano={ano} onFechar={()=>setAberta(null)}/>:encerrada&&!quadro?<section className="pa-fim" aria-label="Fim da carreira"><h2>Fim de jogo</h2><p>{estado.temporadas.length} temporadas, {new Set(estado.temporadas.map(t=>t.clube)).size} clubes, {estado.temporadas.reduce((n,t)=>n+(t.titulos||[]).length,0)} títulos.</p><div><button type="button" className="pa-botao pa-botao-claro" disabled={ocupado} onClick={async()=>{if(estado.etapa!=='fim')await onAcao({tipo:'continuar'});setResumo(true);}}>Ver resumo da carreira</button><button type="button" className="pa-botao" disabled={ocupado} onClick={onNova}>Jogar de novo</button></div></section>
   :<section className="pa-decisao" aria-label="Decisão da temporada" key={'d'+(quadro?antes.estado.ano:estado.ano)}><h2>{titulo}</h2><p>{texto}</p><div className="pa-cartas" data-quantas={React.Children.count(cartas)}>{cartas}</div>{aposentar&&<button type="button" className="pa-aposentar" disabled={ocupado} onClick={async()=>{if(window.confirm('Encerrar a carreira agora?')){await onAcao({tipo:'aposentar'});setResumo(true);}}}>Pendurar as chuteiras</button>}</section>}
   {erro&&<p role="alert" className="pa-erro">{erro}</p>}</div>
  <LinhaDoTempo estado={mostra} anos={dados.anos} dados={dados} aberta={aberta} onAbrir={a=>!quadro&&setAberta(aberta===a?null:a)} nova={quadro?.ano} etapa={tipo==='dilema'?'Decisão de carreira…':'Escolhendo clube…'}/>
  {quadro?.fase==='festa'&&<Festa {...quadro.festa} onFim={()=>fimFesta.current?.()}/>}
  <p className="pa-leitor" role="status">{ultima&&!quadro?`${ultima.ano}: ${ultima.jogos} jogos, OVR ${ultima.ovrDepois}`:''}</p>
 </div>;
}
