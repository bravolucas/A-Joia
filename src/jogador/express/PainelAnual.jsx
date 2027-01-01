// Painel único da carreira Express: identidade, vitrine e decisão de um lado; a linha do
// tempo dos 16 aos 39 anos do outro. Nada abre por cima e nada muda de tela até o fim.
import React,{useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {ARTE,bandeiraDe,escudoDe} from '../../comum/arte.js';
import {TacaCompeticao} from '../../comum/trofeus.jsx';
import {NACIONALIDADES} from './nacoesExpress.js';
import {CLUBES_EXPRESS as CLUBES,LIGAS_EXPRESS as LIGAS} from './catalogoExpress.js';
import {contratoAtual,euroMercado,saiLivre,salarioOferta,valorExpress} from './economiaExpress.js';
import {insigniasExpress} from './insignias.js';
import {FaixaInsignias} from './Insignias.jsx';
import Transferencia,{dadosTransferencia} from './Transferencia.jsx';
import {painelCarreiraExpress,ovrDoAno} from './painelCarreira.js';
import {papelExpress} from './atleta.js';
import {legadoTorcidas} from './torcida.js';
import {Gema} from '../../comum/Gema.jsx';
import Compartilhar from './Compartilhar.jsx';
import {cartaoDoAtleta} from './cartaoCarreira.js';
import {paletaDe,tintaSobre} from './temaClube.js';
import './PainelAnual.css';

const IDADES=Array.from({length:24},(_,i)=>16+i);
const FORCAS=new Map(CLUBES.map(c=>[c.nome,c.forca]));
const clubeDe=nome=>CLUBES.find(c=>c.nome===nome);
// Clubes de cor quase preta ganham um cinza legível; o escudo continua identificando.
export const corDe=nome=>{const cor=clubeDe(nome)?.cor||'#64748b',m=/^#([0-9a-f]{6})$/i.exec(cor);if(!m)return cor;const n=parseInt(m[1],16),luz=.299*(n>>16)+.587*(n>>8&255)+.114*(n&255);return luz<42?'#54575d':cor;};
// Linha do tempo e identidade usam o par do clube: preto com branco, vermelho com preto…
export const coresDe=nome=>({'--pa-cor':corDe(nome),'--pa-tinta':tintaSobre(corDe(nome)),'--pa-sombra':tintaSobre(corDe(nome))==='#ffffff'?'#000b':'transparent','--pa-cor2':clubeDe(nome)?paletaDe({clube:nome}).segunda:'transparent'});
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
const ESTADOS=Object.fromEntries(CLUBES.filter(c=>c.estado).map(c=>[c.nome,c.estado]));
export const legadoDe=(estado,clubeAtual=null)=>legadoTorcidas(estado.temporadas,{clubeAtual,estados:ESTADOS,posicao:estado.perfil.posicao});
/** Marca do jogo no alto do painel. */
export function MarcaPainel({modo,direita}){return <div className="pa-marca"><Gema size={26}/><strong>A JOIA</strong><span>{modo}</span>{direita&&<b>{direita}</b>}</div>;}
/** Legado: o que cada torcida pensa do atleta, com o clube atual em cima. */
export function Legado({itens}){
 const lista=[...itens].reverse().sort((a,b)=>b.atual-a.atual);
 return <aside className="pa-legado" aria-label="Legado nas torcidas"><h2>Legado</h2>{lista.length?<ul>{lista.map(c=><li key={c.nome} data-tom={c.tom} data-atual={c.atual} title={c.nome+': '+c.frase}><Escudo nome={c.nome} size={38}/><span className="pa-legado-clube">{c.nome}</span><strong key={c.status}>{c.status}</strong><span className="pa-termometro" role="img" aria-label={'Carinho da torcida: '+c.termometro+' de 100'}><i style={{width:c.termometro+'%',background:`hsl(${Math.round(c.termometro*1.5)} 68% 54%)`}}/></span></li>)}</ul>:<p>Jogue a primeira temporada para a torcida formar opinião.</p>}</aside>;
}
/** Taça repetida: as cópias ficam quase coladas e se abrem ao passar o mouse, com a etiqueta. */
export function PilhaTaca({taca,size=40}){
 const n=taca.quantidade||1,copias=Math.min(n,8);
 return <span className="pa-pilha" data-quantidade={n} style={{'--pa-taca':size+'px','--pa-junto':n===2?-.88:n===3?-.92:-.95}} role="img" aria-label={taca.nome+(n>1?', '+n+' vezes':'')} tabIndex={n>1?0:undefined}>
  {Array.from({length:copias},(_,i)=><span key={i} className="pa-pilha-item" style={{zIndex:i+1}} aria-hidden="true"><TacaCompeticao nome={taca.nome} tipo={taca.tipo} size={size}/></span>)}
  {n>1&&<b className="pa-pilha-numero" aria-hidden="true">{n}</b>}
  <span className="pa-pilha-dica" aria-hidden="true">{n>1&&n+'x '}{taca.nome}</span>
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
export const camposDe=goleiro=>goleiro?[['jogos','Jogos','J'],['defesas','Defesas','D'],['cleanSheets','Sem sofrer gols','SG']]:[['jogos','Jogos','J'],['gols','Gols','G'],['assist','Assistências','A']];
function Numeros({dados,goleiro,curto=false}){
 return <dl className="pa-numeros">{camposDe(goleiro).map(([k,nome,sigla])=><div key={k}><dt>{curto?<abbr title={nome}>{sigla}</abbr>:nome}</dt><dd><Contador valor={dados?.[k]??0}/></dd></div>)}</dl>;
}
// Algarismos por onde cada casa passa, de um número ao outro, sem repetir o vizinho.
const casas=(de,para)=>{
 const n=Math.max(String(de).length,String(para).length),passo=para>de?1:-1,colunas=Array.from({length:n},()=>[]);
 for(let v=de;;v+=passo){[...String(v).padStart(n,' ')].forEach((c,i)=>{if(colunas[i].at(-1)!==c)colunas[i].push(c);});if(v===para)return colunas;}
};
/** Tambor: a nota roda casa por casa, para cima quando sobe e para baixo quando cai. */
function Tambor({de,para}){
 const subiu=para>de,colunas=casas(de,para);
 return <span className="pa-tambor" aria-hidden="true">{colunas.map((c,i)=><span key={i} className="pa-tambor-casa"><span className="pa-tambor-fita" data-parada={c.length===1} style={{'--de':(subiu?0:1-c.length)+'em','--ate':(subiu?1-c.length:0)+'em','--casa':colunas.length-1-i}}>{(subiu?c:[...c].reverse()).map((x,k)=><span key={k}>{x}</span>)}</span></span>)}</span>;
}
const RACHADURAS=['M50 0 44 20 55 34 42 52 50 68','M44 20 26 28 18 44','M55 34 74 42 84 60','M42 52 28 66 32 84'];
const NOTA_VIVA=2100,TAMBOR=1000;
/** Nota grande: a cada temporada (pulso) o número roda até o novo valor. Sobe com brilho azul, onda e faíscas; cai em vermelho, treme e racha; fica amarela se não mudou. */
export function NotaViva({valor,pulso,rotulo='OVR',nivel,base}){
 const antes=useRef({valor,pulso,nivel}),[mudou,setMudou]=useState(null),[rodando,setRodando]=useState(false);
 useLayoutEffect(()=>{
  const a=antes.current;antes.current={valor,pulso,nivel};
  if(a.pulso===pulso)return;
  // Com base, a nota volta de um bônus do ano: o aviso conta só o que mudou de verdade.
  const d=valor-(base??a.valor);setMudou({d,de:a.valor,k:pulso,ativo:true,virou:base==null&&a.nivel!==nivel});setRodando(valor!==a.valor&&!reduzido());
  const r=setTimeout(()=>setRodando(false),TAMBOR),t=setTimeout(()=>setMudou({d,k:pulso,ativo:false}),NOTA_VIVA);return()=>{clearTimeout(r);clearTimeout(t);setRodando(false);};
 },[valor,pulso]);
 const ativo=mudou?.ativo,rumo=mudou?(mudou.d>0?'subiu':mudou.d<0?'caiu':'manteve'):null,tamanho=Math.abs(mudou?.d||0),forca=tamanho>=6?3:tamanho>=3?2:1;
 return <span className="pa-gema" data-rumo={ativo?rumo:undefined} data-forca={ativo&&tamanho?forca:undefined} data-virou={ativo&&mudou.virou||undefined}>
  {ativo&&<i className="pa-gema-luz" key={'l'+mudou.k}/>}
  <span className="pa-ovr pa-ovr-grande" data-nivel={nivel}>{ativo&&<i className="pa-gema-cor" key={'c'+mudou.k}/>}
   {ativo&&rumo==='caiu'&&<svg className="pa-gema-racha" key={'r'+mudou.k} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{RACHADURAS.slice(0,forca+1).map((d,i)=><path key={i} d={d} pathLength="1" style={{'--i':i}}/>)}</svg>}
   {ativo&&mudou.virou&&rumo==='subiu'&&<i className="pa-gema-reflexo" key={'v'+mudou.k}/>}
   <small>{rotulo}</small><strong>{rodando&&ativo?<Tambor key={mudou.k} de={mudou.de} para={valor}/>:valor}</strong></span>
  {ativo&&tamanho>0&&<span className="pa-gema-efeitos" key={'e'+mudou.k} aria-hidden="true">{rumo==='subiu'&&<i className="pa-gema-onda"/>}{Array.from({length:4+forca*3},(_,i)=><i key={i} className="pa-gema-faisca" style={{'--x':(8+i*37%84)+'%','--desvio':(i%2?1:-1)*(4+i*5%13)+'px','--curso':(34+i*17%30+forca*8)+'px','--espera':(i*53%260)+'ms'}}/>)}</span>}
  {mudou&&<b key={'d'+mudou.k} className="pa-delta" data-rumo={rumo} aria-label={mudou.d?(mudou.d>0?'Subiu ':'Caiu ')+tamanho:'Sem mudança'}>{mudou.d>0?'▲ '+mudou.d:mudou.d<0?'▼ '+-mudou.d:'='}</b>}</span>;
}
function Ovr({valor,grande=false}){return <span className={'pa-ovr'+(grande?' pa-ovr-grande':'')} data-nivel={nivel(valor)}>{grande&&<small>OVR</small>}<strong><Contador valor={valor}/></strong></span>;}

function Cabecalho({estado,clube,ligaId,ovrAno,pulso,base}){
 const p=estado.perfil,bandeira=bandeiraDe(p.nac),dono=estado.emprestimo?.dono;
 return <div className="pa-topo"><NotaViva valor={ovrAno??p.ovr} pulso={pulso} nivel={nivel(ovrAno??p.ovr)} base={base}/>
  <div className="pa-identidade" style={{'--pa-cor':corDe(clube)}}>
   <div className="pa-identidade-linha"><span className="pa-selo">{bandeira&&<img src={bandeira} alt=""/>}{p.nac}</span><span className="pa-selo pa-selo-posicao">#{p.numero??10} {p.posicao}</span><span className="pa-dado"><small>Idade</small><b>{p.idade}</b></span></div>
   <div className="pa-identidade-linha"><span className="pa-clube-nome">{clube?<Escudo nome={clube} size={26}/>:null}<strong>{clube||'Sem clube'}</strong>{dono&&dono!==clube&&<small>emprestado pelo {dono}</small>}</span><span className="pa-dado"><small>Valor</small><b>{euroCurto(valorExpress({...p,liga:ligaId}))}</b></span></div>
  </div></div>;
}
/** Uma temporada de jogador na linha do tempo. */
export function LinhaAno({a,campos,aberta,nova,onAbrir}){
 const itens=conquistas(a).filter(t=>t.tipo!=='selecao');
 return <tr className={'pa-ano'+(nova?' pa-nova':'')} style={coresDe(a.clube)} data-aberta={aberta}>
  <td><span className="pa-idade">{a.idade}</span></td>
  <td><button type="button" className="pa-abrir" aria-label={'Ver temporada '+a.ano+' no '+a.clube} onClick={()=>onAbrir(a.ano)}>{a.emprestimo&&<span className="pa-seta" title={'Emprestado pelo '+a.emprestimo}>↳</span>}<Escudo nome={a.clube} size={19}/><span className="pa-ano-clube">{a.clube}</span>{a.acesso&&<span className={'pa-acesso pa-'+(a.acesso==='Acesso'?'subiu':'caiu')} title={a.acesso}>{a.acesso==='Acesso'?'▲':'▼'}</span>}{itens.slice(0,4).map((t,k)=><span key={k} className="pa-ano-taca" title={t.nome}><TacaCompeticao nome={t.nome} tipo={t.tipo} size={17}/></span>)}{itens.length>4&&<span className="pa-ano-mais" title={itens.slice(4).map(t=>t.nome).join(', ')}>+{itens.length-4}</span>}</button></td>
  <td><Ovr valor={ovrDoAno(a)}/></td>{campos.map(([k])=><td key={k}>{a.statsClube?.[k]??'—'}</td>)}
 </tr>;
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
   return <LinhaAno key={i} a={a} campos={campos} aberta={aberta===a.ano} nova={nova===a.ano} onAbrir={onAbrir}/>;})}</tbody>
  <tfoot><tr className={dados.convocacoes?'':'pa-futuro'}><td>{bandeira&&<img className="pa-bandeira" src={bandeira} alt=""/>}</td><td><span className="pa-ano-clube">{nacao}</span>{tacasSelecao.map(t=><PilhaTaca key={t.nome} taca={t} size={17}/>)}</td><td/>{campos.map(([k])=><td key={k}>{dados.selecao[k]}</td>)}</tr></tfoot></table>
 </div></section>;
}
export function Detalhe({ano,onFechar}){
 const ref=useRef(null);useEffect(()=>{ref.current?.focus();},[ano.ano]);
 return <section className="pa-detalhe" aria-label={'Temporada '+ano.ano} style={{'--pa-cor':corDe(ano.clube)}} tabIndex={-1} ref={ref} onKeyDown={e=>e.key==='Escape'&&onFechar()}>
  <header><Escudo nome={ano.clube} size={34}/><div><h2>{ano.ano} · {ano.clube}</h2><p>{ano.posLiga}º em {ano.ligaNome} · {ano.papel} · nota {ano.nota?.toFixed(2).replace('.',',')}</p></div><button type="button" className="pa-fechar" onClick={onFechar} aria-label="Fechar temporada">×</button></header>
  {ano.dilema&&<p className="pa-detalhe-dilema" data-tom={ano.dilema.tom}><b>{ano.dilema.titulo}:</b> {ano.dilema.legenda||ano.dilema.nome}. {ano.dilema.texto}.</p>}
  {ano.situacao?.id==='briga-por-vaga'&&<p className="pa-detalhe-dilema" data-tom={ano.situacao.opcao==='ganhou'?'bom':'ruim'}><b>Brigar por vaga:</b> {ano.situacao.nome}.</p>}
  {ano.volta&&<p className="pa-detalhe-dilema" data-tom="bom"><b>Volta do ídolo:</b> a torcida chamou e ele voltou.</p>}
  {ano.reencontro&&<p className="pa-detalhe-dilema" data-tom={ano.reencontro.recepcao==='vaias'?'ruim':'bom'}><b>Reencontro, {ano.reencontro.clube} {ano.reencontro.golsContra} x {ano.reencontro.golsPro} {ano.clube}:</b> {ano.reencontro.texto}</p>}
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
 venda:['À venda','O clube decidiu negociar você. Escolha a próxima camisa.'],
 emprestimo:['Hora de jogar','O clube sugere um ano de empréstimo. Você pode aceitar ou ficar e brigar por vaga.'],
 retorno:['Fim do empréstimo','O ano emprestado acabou. Fique de vez ou siga outro caminho.'],
 renovar:['Fim do empréstimo','O clube quer você por mais um ano, ainda emprestado.']
};
function CartaClube({nome,rotulo,ligaId,ligaNome,papel,tipo,menor,chamado,salario,topo,...resto}){
 return <button type="button" className={'pa-carta pa-carta-clube ex-oferta'+(menor?' pa-carta-menor':'')+(chamado?' pa-carta-chamado':'')} style={{'--pa-cor':corDe(nome)}} {...resto}>
  <small className="pa-carta-rotulo">{rotulo}</small><strong>{nome}</strong><Escudo nome={nome} size={menor?40:72}/><span className="pa-carta-liga">{ligaNome||LIGAS[ligaId]?.nome}</span>{papel&&<span className="pa-papel" data-papel={papel}>{papel}</span>}{salario>0&&<span className="pa-salario" data-topo={!!topo}>{euroMercado(salario)} <small>/mês</small></span>}{tipo&&<small className="pa-carta-tipo">{tipo}</small>}</button>;
}
const FOTOS={racha:'vestiario',craque:'salaApresentacao',cobranca:'salaApresentacao',base:'treino',entrevista:'mental',preparador:'equipamentos',medalhao:'vestiario',esquema:'mental',organizada:'protesto',corda:'protesto',nutricao:'casa','treino-extra':'equipamentos',retiro:'porDoSol',improviso:'treino',concorrente:'salaApresentacao',aprendiz:'vestiario',crise:'protesto',vaias:'protesto',saudade:'aviao',faculdade:'casa',tatuagem:'festa',video:'mental',churrasco:'festa',joelho:'fisio',faixa:'vestiario',mundial:'torcida',comemoracao:'torcida',reality:'casa',empresario:'contrato',audio:'coletiva',cartaz:'torcida',penalti:'refletores',salario:'contrato',idioma:'mental',madrugada:'casa',amuleto:'equipamentos',documentario:'vestiario',promessa:'coletiva',escolinha:'porDoSol',mentor:'treino',carrinho:'lesao',despedida:'tunel','rival-liga':'salaApresentacao',altitude:'porDoSol','perna-ruim':'treino',faltas:'refletores',reflexo:'treino','penaltis-goleiro':'mental',balanca:'fisio',musculos:'equipamentos',duelo:'tunel',metodo:'equipamentos',teto:'coletiva',cabeca:'mental',relogio:'treino',personal:'equipamentos','personal-estrelas':'treino','personal-garagem':'refletores','doping-vitamina':'casa','doping-frasco':'vestiario','lendario-corpo':'porDoSol','lendario-camera':'refletores','lendario-carta':'casa','lendario-time':'mental',honra:'tunel'};
export const fotoDilema=id=>ARTE[FOTOS[id]];
// "+8 OVR na temporada" vira número grande com o resto embaixo.
const lerResultado=r=>{const [,forte,resto]=r.texto.match(/^([+−]\d+ OVR|Suspenso|Lesão):? (.+)$/)||[null,r.texto,''];return {forte,resto:[resto,r.extra].filter(Boolean).join(' · ')};};
/** Sorteio dos eventos raros: a carta gira entre o bom (frente) e o ruim (verso) e para no que saiu. */
function CartaSorteio({resultados,destino,parou}){
 return <span className="pa-sorteio" aria-hidden="true" data-parou={parou}><span className="pa-sorteio-carta" style={{'--pa-voltas':destino===0?'1080deg':'900deg'}}>{resultados.map((r,i)=>{const {forte,resto}=lerResultado(r);return <span key={i} className="pa-sorteio-face" data-tom={r.tom} data-verso={i===1}><b>{forte}</b>{resto&&<small>{resto}</small>}</span>;})}</span>
  {parou&&resultados[destino].tom==='bom'&&Array.from({length:16},(_,i)=>{const lado=i%2?1:-1;return <i key={i} className="pa-confete" style={{'--lado':lado>0?'100%':'0%','--x':lado*(18+i*23%70)+'px','--y':-(46+i*31%64)+'px','--cor':['#f7d774','#3df0a4','#fff','#7dd3fc'][(i>>1)%4],'--giro':(i%3?1:-1)*(220+i*40)+'deg'}}/>;})}</span>;
}
export function OpcaoDilema({opcao,sorteado,girando,destino,...resto}){
 const carta=destino!=null&&opcao.resultados.length===2;
 return <button type="button" className="pa-opcao" data-girando={girando&&!carta} {...resto}>
  <strong>{opcao.nome}</strong>
  <span className="pa-resultados" data-carta={carta||undefined}>{carta&&<CartaSorteio resultados={opcao.resultados} destino={destino} parou={sorteado!=null}/>}{opcao.resultados.map((r,i)=><span key={i} className="pa-resultado" data-tom={r.tom} data-sorteado={sorteado===i} data-perdeu={sorteado!=null&&sorteado!==i}><span>{r.texto}{r.extra&&<small>{r.extra}</small>}</span>{r.p!=null&&<b>{Math.round(r.p*100)}%</b>}</span>)}</span></button>;
}
/** Cenas curtas do ano: volta do ídolo e reencontro com o ex-clube. Somem sozinhas; clicar pula. */
export function Cena({cena,onFim}){
 const fim=useRef(onFim);fim.current=onFim;
 useEffect(()=>{const t=setTimeout(()=>fim.current(),reduzido()?1200:3000);return()=>clearTimeout(t);},[]);
 const r=cena.reencontro;
 return <button type="button" className="pa-cena" data-tom={r?r.recepcao:'volta'} style={{'--pa-cor':corDe(r?r.clube:cena.clube),'--pa-foto':`url(${r?ARTE.torcida:ARTE.tunel})`}} onClick={()=>fim.current()} aria-label={(r?'Reencontro com '+r.clube:'Volta do ídolo ao '+cena.clube)+'. Continuar'}>
  <small>{r?'Reencontro':'Volta do ídolo'}</small>
  {r?<><span className="pa-cena-placar"><Escudo nome={r.clube} size={84}/><b>{r.golsContra}<i>x</i>{r.golsPro}</b><Escudo nome={cena.clube} size={84}/></span><strong>{r.recepcao==='vaias'?'VAIAS':r.recepcao==='aplausos'?'APLAUSOS':'RESPEITO'}</strong><span>{r.texto}</span></>
   :<><Escudo nome={cena.clube} size={120}/><strong>ELE VOLTOU</strong><span>O {cena.clube} chamou e o estádio encheu para receber.</span></>}</button>;
}
const RAROS={virada:'Evento raro · A virada',lendario:'Evento raro · Ano lendário',despedida:'Última temporada'};
/** Acontecimento do ano: a resposta em cima e os clubes embaixo, na mesma tela. */
export function QuadroDilema({dilema,resposta,onResposta,travado,quadro,clubes}){
 const o=dilema.opcoes.find(x=>x.id===resposta);
 return <><div className="pa-evento" data-raro={dilema.raro} data-luz={!!quadro?.girando||undefined} data-desfecho={dilema.raro&&quadro?.sorteado!=null?o?.resultados[quadro.sorteado]?.tom:undefined} style={{'--pa-foto':fotoDilema(dilema.id)?`url(${fotoDilema(dilema.id)})`:'none'}}>{dilema.raro&&<small className="pa-raro">{RAROS[dilema.raro]}</small>}<h2>{dilema.titulo}</h2><p>{dilema.texto}</p><div className="pa-opcoes" role="group" aria-label="Sua resposta" data-quantas={dilema.opcoes.length}>{dilema.opcoes.map(x=><OpcaoDilema key={x.id} opcao={x} disabled={travado} aria-pressed={resposta===x.id} data-apagada={!!quadro&&resposta!==x.id} girando={resposta===x.id&&!!quadro?.girando} sorteado={resposta===x.id?quadro?.sorteado:null} destino={dilema.raro&&resposta===x.id?quadro?.destino:null} onClick={()=>onResposta(x.id)}/>)}</div></div>
  <p className="pa-passo" data-pronto={!!o} data-legenda={quadro?.legenda?quadro.tom:undefined}>{quadro?.legenda?quadro.legenda:!o?'Primeiro, sua resposta. Depois, o clube.':o.clubes?.length===1?'Essa resposta só vale em um clube.':'Agora escolha onde jogar o ano.'}</p>{clubes}</>;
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
 const legado=useMemo(()=>new Map(legadoDe(estado).map(c=>[c.nome,c])),[estado]);
 const p=estado.perfil,goleiro=p.posicao==='GOL',bandeira=bandeiraDe(p.nac);
 const clubes=useMemo(()=>{const m=new Map();for(const a of dados.anos){const c=m.get(a.clube)||{nome:a.clube,jogos:0,gols:0,assist:0,defesas:0,cleanSheets:0,anos:[],titulos:[]};for(const k of ['jogos','gols','assist','defesas','cleanSheets'])c[k]+=a.statsClube?.[k]||0;c.anos.push(a.ano);c.titulos.push(...(a.titulos||[]).filter(t=>t.tipo!=='selecao'));m.set(a.clube,c);}return [...m.values()];},[dados]);
 const n=clubes.length,colunas=n<=6?n:Math.ceil(n/(n>18?3:2)),pico=Math.max(p.pico||0,...estado.temporadas.map(t=>ovrDoAno(t)||0));
 const topo=estado.temporadas.reduce((a,b)=>ovrDoAno(b)>ovrDoAno(a)?b:a);
 const valor=Math.max(...estado.temporadas.map(t=>valorExpress({...p,ovr:ovrDoAno(t),idade:t.idade,liga:t.ligaId})));
 const premios=agrupar(estado.temporadas.flatMap(t=>t.premios||[])),selecao=agrupar(estado.temporadas.flatMap(t=>(t.titulos||[]).filter(x=>x.tipo==='selecao')));
 const minimo=Math.min(...estado.temporadas.map(ovrDoAno)),faixa=estado.temporadas.map((t,i)=>[i/(estado.temporadas.length-1||1)*100,30-(ovrDoAno(t)-minimo)/Math.max(1,pico-minimo)*28]);
 return <section className="pa-final" aria-label="Resumo da carreira"><MarcaPainel modo="Fim de carreira" direita={dados.anos[0]?.ano+' – '+dados.anos.at(-1)?.ano}/><div className="pa-final-topo">
  <div className="pa-final-atleta"><div><small>Carreira encerrada</small><h1>{p.nome}</h1><p><span className="pa-selo">#{p.numero??10}</span><span className="pa-selo pa-selo-posicao">{p.posicao}</span></p></div><div className="pa-final-valor"><small>Valor máximo</small><b>{euroCurto(valor)}</b></div><Ovr valor={pico} grande/>
   <svg className="pa-curva" viewBox="0 0 100 32" preserveAspectRatio="none" role="img" aria-label={'OVR ano a ano: auge de '+pico+' aos '+topo.idade+' anos'}><polyline points={faixa.map(x=>x.join(',')).join(' ')} fill="none" vectorEffect="non-scaling-stroke"/></svg>
   <Numeros dados={estado.totais} goleiro={goleiro}/></div>
  <div className="pa-final-selecao">{bandeira&&<img src={bandeira} alt=""/>}<div><small>Seleção</small><b>{NACIONALIDADES.find(x=>x.id===p.nac)?.label||p.nac}</b></div><Numeros dados={dados.selecao} goleiro={goleiro} curto/><Vitrine itens={selecao} size={44}/></div>
  <div className="pa-final-premios"><small>Prêmios</small><Vitrine itens={premios} size={premios.length>6?40:52}/></div></div>
  <FaixaInsignias nomes itens={insigniasExpress({temporadas:estado.temporadas,tecnico:estado.tecnicoExpress?.temporadas,posicao:p.posicao,fim:true})}/>
  <div className="pa-mosaico" style={{'--pa-colunas':colunas}} data-muitos={n>12}>{clubes.map((c,i)=><article key={c.nome} aria-label={c.nome} style={{'--pa-cor':corDe(c.nome),animationDelay:120+i*70+'ms'}}><span className="pa-mosaico-fundo" aria-hidden="true"><Escudo nome={c.nome} size={190}/></span><Escudo nome={c.nome} size={52}/><strong>{c.nome}</strong><small>{c.anos.length===1?c.anos[0]:c.anos.length+' temporadas'}</small>{legado.has(c.nome)&&<span className="pa-status" data-tom={legado.get(c.nome).tom} title={legado.get(c.nome).frase}>{legado.get(c.nome).status}</span>}<Numeros dados={c} goleiro={goleiro} curto/>{c.titulos.length>0&&<Vitrine itens={agrupar(c.titulos)} size={n<=4?54:n<=8?44:36}/>}</article>)}</div>
  <div className="pa-final-acoes"><Compartilhar montar={()=>cartaoDoAtleta({estado,dados,legado:[...legado.values()],pico,titulos:agrupar([...estado.temporadas.flatMap(t=>t.titulos||[])]),premios})} nome={p.nome}/>{acoes}</div></section>;
}
/**
 * @param janela próxima decisão já calculada (null no primeiro clube e no fim)
 * @param onAcao grava e devolve o novo estado
 */
export default function PainelAnual({estado,janela,onAcao,onNova,onTecnico,convite,ocupado,erro}){
 const [quadro,setQuadro]=useState(null),[aberta,setAberta]=useState(null),[resumo,setResumo]=useState(estado.etapa==='fim'),[resposta,setResposta]=useState(null);
 const vivo=useRef(true),fimFesta=useRef(null);useEffect(()=>{vivo.current=true;return()=>{vivo.current=false;};},[]);
 // Enquanto a jogada é mostrada, a decisão antiga fica na tela; os números já são os novos quando a linha entra.
 const antes=quadro?.antes,mostra=antes&&['escolha','transferencia','sorteio','ano'].includes(quadro.fase)?antes.estado:estado,decisao=quadro?antes.decisao:janela||estado;
 const dados=useMemo(()=>painelCarreiraExpress(mostra.temporadas),[mostra.temporadas]);
 const goleiro=mostra.perfil.posicao==='GOL',ultima=mostra.temporadas.at(-1);
 const encerrada=estado.etapa==='fim'||(estado.etapa==='resumo'&&estado.perfil.idade>=40);
 const guardadas=['linha','cena','festa'].includes(quadro?.fase)?mostra.temporadas.slice(0,-1):mostra.temporadas;
 const vitrine=agrupar(guardadas.flatMap(conquistas));
 const legado=useMemo(()=>legadoDe(mostra,mostra.clube),[mostra]);
 const insignias=useMemo(()=>insigniasExpress({temporadas:guardadas,posicao:mostra.perfil.posicao,fim:encerrada}),[mostra.temporadas,guardadas.length,encerrada]);
 // No último ano não há temporada seguinte: a nota fica onde a carreira terminou.
 const ovrFinal=mostra.perfil.idade>=40?mostra.temporadas.at(-1)?.dilema?.ovrAno:undefined;
 const contrato=useMemo(()=>contratoAtual({temporadas:decisao.temporadas,forcas:FORCAS}),[decisao.temporadas]);
 const clube=mostra.clube,ligaId=mostra.divisoes?.[clube]||clubeDe(clube)?.liga;
 async function escolher(id,acao,{chance=false}={}){
  if(quadro||ocupado)return;
  setAberta(null);const base={antes:{estado,decisao:janela||estado},id};const rapido=reduzido();
  setQuadro({...base,fase:'escolha'});
  const [prox]=await Promise.all([onAcao(acao),esperar(rapido?60:480)]);
  if(!vivo.current)return;
  const nova=prox?.temporadas?.at(-1);
  if(!prox||!nova||prox.temporadas.length===estado.temporadas.length){setQuadro(null);return;}
  const troca=dadosTransferencia(estado,prox);
  if(troca){setQuadro({...base,fase:'transferencia',troca});await new Promise(r=>{fimFesta.current=r;});if(!vivo.current)return;}
  // No evento raro a carta gira um pouco mais, e a pausa do resultado fica por conta da legenda do ano.
  const raro=!!base.antes.decisao.dilema?.raro,destino=chance&&raro?nova.dilema?.resultado:undefined;
  if(chance){setQuadro({...base,fase:'sorteio',girando:true,destino});await esperar(rapido?100:raro?1450:950);if(!vivo.current)return;setQuadro({...base,fase:'sorteio',sorteado:nova.dilema?.resultado,girando:false,destino});await esperar(rapido?350:raro?300:800);if(!vivo.current)return;}
  // Bônus grande de um ano só: a nota mostra a temporada antes de voltar ao normal.
  const {ovrAno,legenda,tom,resultado}=nova.dilema||{},fim=prox.perfil.idade>=40,volta=ovrAno&&!fim?{base:nova.ovrAntes}:{};
  if(ovrAno||legenda){setQuadro({...base,fase:'ano',destino,sorteado:resultado,ovrAno,legenda,tom});await esperar(rapido?500:1700);if(!vivo.current)return;}
  setQuadro({...base,...volta,fase:'linha',ano:nova.ano});await esperar(rapido?80:750);if(!vivo.current)return;
  const itens=conquistas(nova).map(t=>({...t,vez:prox.temporadas.flatMap(conquistas).filter(x=>x.nome===t.nome&&x.tipo===t.tipo).length}));
  const caiu=nova.acesso==='Rebaixamento',subiu=nova.acesso==='Acesso';
  // A nota termina de rodar antes de a cena ou a festa cobrir a tela.
  if(nova.volta||nova.reencontro||itens.length||caiu||subiu){await esperar(rapido?0:350);if(!vivo.current)return;}
  for(const cena of [nova.volta&&{clube:nova.clube},nova.reencontro&&{clube:nova.clube,reencontro:nova.reencontro}].filter(Boolean)){setQuadro({...base,fase:'cena',ano:nova.ano,cena});await new Promise(r=>{fimFesta.current=r;});if(!vivo.current)return;}
  setResposta(null);
  if(itens.length||caiu||subiu){setQuadro({...base,fase:'festa',ano:nova.ano,festa:{itens,rebaixado:caiu,acesso:subiu,clube:nova.clube}});await new Promise(r=>{fimFesta.current=r;});if(!vivo.current)return;}
  setQuadro(null);
 }
 // Última temporada jogada (e comemorada): a carreira segue no banco, sem tela no meio.
 const acabou=estado.etapa==='resumo'&&estado.perfil.idade>=40&&!quadro&&!ocupado&&!erro;
 useEffect(()=>{if(acabou)onTecnico();},[acabou]);
 const virar=async()=>{if(!quadro&&!ocupado&&window.confirm('Encerrar a carreira de jogador e assumir o '+convite.clube+' como técnico?'))await onTecnico(convite.clube);};
 if(resumo&&estado.etapa==='fim')return <div className="pa-moldura pa-moldura-final"><MosaicoFinal estado={estado} dados={dados} acoes={<>{!estado.tecnicoExpress&&<button type="button" className="pa-botao" disabled={ocupado} onClick={()=>onTecnico()}>Continuar como treinador</button>}<button type="button" className="pa-botao pa-botao-claro" disabled={ocupado} onClick={onNova}>Jogar de novo</button></>}/></div>;
 const tipo=decisao.etapa==='clube'?'base':decisao.janela||'mercado',ano=quadro?null:aberta&&dados.anos.find(a=>a.ano===aberta);
 const travado=!!quadro||ocupado,estadoCarta=id=>({disabled:travado,'data-escolhida':quadro?.id===id,'data-apagada':!!quadro&&quadro.id!==id});
 const papelNo=nome=>{const c=clubeDe(nome);return c?papelExpress(decisao.perfil.ovr,c.forca,decisao.perfil.idade).nome:null;};
 const aposentar=!quadro&&estado.etapa==='resumo'&&estado.perfil.idade>=33&&estado.perfil.idade<40;
 let cartas=null,titulo,texto;
 if(!encerrada||quadro){
  if(decisao.etapa==='decisao'){titulo='Tudo pronto';texto='Temporada '+decisao.ano+' no '+decisao.clube+'.';cartas=<button type="button" className="pa-botao pa-botao-claro" disabled={travado} onClick={()=>escolher('simular',{tipo:'simular',treino:'equilibrio'})}>Simular temporada no {decisao.clube}</button>;}
  else{[titulo,texto]=(decisao.ofertas.some(o=>o.renovacao)&&TEXTOS.renovar)||(tipo==='fim'&&!saiLivre(decisao.permanencia,tipo,decisao.perfil.idade)&&TEXTOS.venda)||TEXTOS[tipo]||TEXTOS.mercado;
   const chama=decisao.ofertas.find(o=>o.chamado);if(chama&&tipo!=='dilema')texto='A torcida do '+chama.clube+' pede a sua volta. '+texto;
   const briga=decisao.temporadas.at(-1);if(briga?.situacao?.id==='briga-por-vaga'&&tipo!=='dilema')texto=(briga.situacao.opcao==='ganhou'?'Valeu ficar: você ganhou espaço e fez ':'Você ficou, mas seguiu no banco: ')+briga.jogos+(briga.jogos===1?' jogo. ':' jogos. ')+texto;
   const doDilema=tipo==='dilema',opcao=doDilema&&decisao.dilema.opcoes.find(o=>o.id===resposta);
   const lista=decisao.ofertas.map(o=>({...o,rotulo:o.chamado?'Voltar para o':o.renovacao?'Renovar empréstimo no':o.emprestimo?'Emprestado ao':tipo==='retorno'?'Assinar com':'Jogar no',acao:o.emprestimo?{tipo:'emprestimo',clube:o.clube}:{tipo:'clube-e-simular',clube:o.clube}}));
   if(tipo!=='base'&&decisao.permanencia!==null)lista.push({clube:decisao.clube,ligaId:decisao.divisoes?.[decisao.clube]||clubeDe(decisao.clube)?.liga,rotulo:tipo==='retorno'?'Ficar de vez no':tipo==='emprestimo'?'Brigar por vaga no':'Ficar no',status:papelNo(decisao.clube),acao:{tipo:'clube-e-simular',clube:decisao.clube}});
   if(tipo==='retorno'&&decisao.dono)lista.push({clube:decisao.dono,ligaId:decisao.divisoes?.[decisao.dono]||clubeDe(decisao.dono)?.liga,rotulo:'Voltar ao',status:papelNo(decisao.dono),acao:{tipo:'clube-e-simular',clube:decisao.dono}});
   for(const o of lista)o.salario=salarioOferta({contrato,perfil:decisao.perfil,clube:o.clube,liga:o.ligaId,forcas:FORCAS,emprestimo:o.emprestimo});
   const maior=Math.max(...lista.map(o=>o.salario)),destaca=lista.filter(o=>o.salario===maior).length===1;
   cartas=lista.map(o=>{const id=(o.emprestimo?'e:':'')+o.clube,fora=doDilema&&!quadro&&!opcao?.clubes.includes(o.clube);return <CartaClube key={id} nome={o.clube} rotulo={o.rotulo} ligaId={o.ligaId} ligaNome={o.ligaNome} papel={o.status} menor={doDilema} chamado={o.chamado} salario={o.salario} topo={destaca&&o.salario===maior} tipo={o.chamado?'♥ '+o.apelido:null} {...estadoCarta(id)} {...(fora?{disabled:true,'data-fora':!!opcao,'data-espera':!opcao}:{})} onClick={()=>doDilema?escolher(id,{tipo:'dilema',opcao:opcao.id,clube:o.clube},{chance:opcao.resultados.length>1}):escolher(id,o.acao)}/>;});
   if(convite&&!quadro&&!doDilema)cartas.push(<CartaClube key="tecnico" nome={convite.clube} rotulo="Virar técnico do" ligaId={convite.ligaId} ligaNome={convite.ligaNome} chamado tipo="Convite para o banco" disabled={travado} onClick={virar}/>);}
 }
 const grade=<div className="pa-cartas" data-quantas={React.Children.count(cartas)}>{cartas}</div>;
 return <div className="pa-moldura" aria-busy={travado}><MarcaPainel modo="Modo Express" direita={encerrada&&!quadro?'Fim':'Temporada '+(quadro?quadro.antes.estado.ano:estado.ano)}/>
  <Legado itens={legado}/>
  <div className="pa-lado"><Cabecalho estado={mostra} clube={clube} ligaId={ligaId} ovrAno={quadro?.ovrAno??ovrFinal} pulso={quadro?.ovrAno?'ano'+(mostra.temporadas.length+1):ovrFinal?'ano'+mostra.temporadas.length:mostra.temporadas.length} base={quadro?.base}/>
   <Numeros dados={mostra.totais} goleiro={goleiro}/><Vitrine itens={vitrine} size={40}/><FaixaInsignias itens={insignias}/>
   {ano?<Detalhe ano={ano} onFechar={()=>setAberta(null)}/>:encerrada&&!quadro?<section className="pa-fim" aria-label="Fim da carreira"><h2>Fim de jogo</h2><p>{estado.temporadas.length} temporadas, {new Set(estado.temporadas.map(t=>t.clube)).size} clubes, {estado.temporadas.reduce((n,t)=>n+(t.titulos||[]).length,0)} títulos.</p><div><button type="button" className="pa-botao pa-botao-claro" disabled={ocupado} onClick={async()=>{if(estado.etapa!=='fim')await onAcao({tipo:'continuar'});setResumo(true);}}>Ver resumo da carreira</button><button type="button" className="pa-botao" disabled={ocupado} onClick={onNova}>Jogar de novo</button></div></section>
   :<section className="pa-decisao" aria-label="Decisão da temporada" key={'d'+(quadro?antes.estado.ano:estado.ano)}>{tipo==='dilema'?<QuadroDilema dilema={decisao.dilema} resposta={resposta} onResposta={setResposta} travado={travado} quadro={quadro} clubes={grade}/>:<><h2>{titulo}</h2><p>{texto}</p>{grade}</>}{aposentar&&convite&&tipo==='dilema'&&<button type="button" className="pa-aposentar" disabled={ocupado} onClick={virar}>Virar técnico do {convite.clube}</button>}{aposentar&&<button type="button" className="pa-aposentar" disabled={ocupado} onClick={async()=>{if(window.confirm('Encerrar a carreira de jogador e ir para o banco?'))await onTecnico();}}>Pendurar as chuteiras</button>}</section>}
   {erro&&<p role="alert" className="pa-erro">{erro}</p>}</div>
  <LinhaDoTempo estado={mostra} anos={dados.anos} dados={dados} aberta={aberta} onAbrir={a=>!quadro&&setAberta(aberta===a?null:a)} nova={quadro?.ano} etapa={tipo==='dilema'?'Decisão de carreira…':'Escolhendo clube…'}/>
  {quadro?.fase==='transferencia'&&<Transferencia dados={quadro.troca} onFim={()=>fimFesta.current?.()}/>}
  {quadro?.fase==='cena'&&<Cena key={quadro.cena.reencontro?'r':'v'} cena={quadro.cena} onFim={()=>fimFesta.current?.()}/>}
  {quadro?.fase==='festa'&&<Festa {...quadro.festa} onFim={()=>fimFesta.current?.()}/>}
  <p className="pa-leitor" role="status">{ultima&&!quadro?`${ultima.ano}: ${ultima.jogos} jogos, OVR ${ovrDoAno(ultima)}`:''}</p>
 </div>;
}
