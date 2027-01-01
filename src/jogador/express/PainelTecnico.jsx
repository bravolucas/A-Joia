// Mesma tela da carreira de jogador, agora no banco: um toque joga a temporada.
import {insigniasExpress} from './insignias.js';
import {FaixaInsignias} from './Insignias.jsx';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {bandeiraDe} from '../../comum/arte.js';
import {CONFEDERACAO_POR_NACAO,NACIONALIDADES} from '../../dados/data.js';
import {CLUBES_EXPRESS as CLUBES,LIGAS_EXPRESS as LIGAS} from './catalogoExpress.js';
import {formatarEuro} from '../../simulacao/economia.js';
import {TacaCompeticao} from '../../comum/trofeus.jsx';
import {agendaSelecaoExpress} from './selecoesTecnicoExpress.js';
import Compartilhar from './Compartilhar.jsx';
import {cartaoDoTecnico} from './cartaoCarreira.js';
import {dilemaTecnicoExpress} from './dilemasTecnico.js';
import {painelCarreiraExpress} from './painelCarreira.js';
import {agrupar,camposDe,Detalhe,LinhaAno,MarcaPainel,NotaViva,QuadroDilema,conquistas,corDe,coresDe,Contador,Escudo,esperar,Festa,MosaicoFinal,reduzido,Vitrine} from './PainelAnual.jsx';

const nacaoDe=id=>NACIONALIDADES.find(n=>n.id===id)?.label||id;
const VAGAS={'demissao-desempenho':'Técnico demitido','fim-contrato':'Contrato encerrado',aposentadoria:'Técnico aposentado','contratado-outro-clube':'Técnico saiu'};
const nivelRep=r=>r>=85?'joia':r>=70?'ouro':r>=50?'prata':'bronze';
const somar=l=>l.reduce((s,a)=>({jogos:s.jogos+(a.jogos||0),vitorias:s.vitorias+(a.vitorias||0),empates:s.empates+(a.empates||0),derrotas:s.derrotas+(a.derrotas||0)}),{jogos:0,vitorias:0,empates:0,derrotas:0});
function Rep({valor,grande,pulso}){if(pulso!=null)return <NotaViva valor={valor} pulso={pulso} rotulo="REP" nivel={nivelRep(valor)}/>;return <span className={'pa-ovr'+(grande?' pa-ovr-grande':'')} data-nivel={nivelRep(valor)}>{grande&&<small>REP</small>}<strong><Contador valor={valor}/></strong></span>;}
function Marca({nome,nac,size}){const b=nac&&bandeiraDe(nac);return b?<img className="pa-escudo pa-nacao" style={{width:size,height:size*.7}} src={b} alt="" aria-hidden="true"/>:<Escudo nome={nome} size={size}/>;}
const Dados=({itens})=><dl className="pa-numeros">{itens.map(([n,v])=><div key={n}><dt>{n}</dt><dd>{typeof v==='number'?<Contador valor={v}/>:v}</dd></div>)}</dl>;
const aproveitamento=s=>s.jogos?Math.round((s.vitorias*3+s.empates)/(s.jogos*3)*100)+'%':'—';

const CABECA=[['REP','Reputação'],['Pos','Posição na liga'],['V','Vitórias'],['D','Derrotas']];
const jogosDaSelecao=a=>(a.campanhas||[]).filter(c=>c.tipo==='selecao'&&c.nome!=='Amistosos internacionais');
/** Linha do tempo única: a vida de jogador e a de técnico, idade por idade. */
function LinhaTecnico({t,jogador,goleiro,aberta,onAbrir,nova,etapa}){
 const caixa=useRef(null),atual=useRef(null),fim=t.fase==='fim',campos=camposDe(goleiro),dupla=jogador.length>0;
 const linhas=[...t.temporadas.map(a=>({ano:a.ano,a})),...(t.periodosSemClube||[]).map(x=>({ano:x,vazio:true}))].sort((x,y)=>x.ano-y.ano);
 const idadeDe=x=>t.idadeInicio+(x-t.anoInicio);
 const futuras=fim?0:Math.max(4,Math.min(24-linhas.length-jogador.length,85-t.idade));
 useEffect(()=>{const c=caixa.current,l=atual.current;if(c&&l&&c.scrollHeight>c.clientHeight+4)c.scrollTop=Math.max(0,l.offsetTop-c.clientHeight*.72);},[linhas.length]);
 const cabeca=(nome,colunas)=><tr className="pa-secao"><th scope="col">Idade</th><th scope="col">{nome}</th>{colunas.map(([s,n])=><th scope="col" key={s}><abbr title={n}>{s}</abbr></th>)}</tr>;
 return <section className="pa-linha pa-linha-tecnico" aria-label="Linha do tempo da carreira"><div className="pa-linha-rolagem" ref={caixa}><table aria-label="Carreira por idade">
 {dupla&&<tbody>{cabeca('Jogador',[['OVR','Nível'],...campos.map(([,n,s])=>[s,n])])}{jogador.map(a=><LinhaAno key={a.ano} a={a} campos={campos} aberta={aberta===a.ano} onAbrir={onAbrir}/>)}</tbody>}
 <tbody>{cabeca(dupla?'Técnico':'Time',CABECA)}
 {linhas.map(({ano:x,a,vazio})=>vazio?<tr key={x} className="pa-agora"><td><span className="pa-idade">{idadeDe(x)}</span></td><td colSpan={5}><span className="pa-escolhendo">{t.estudos?.includes(x)?'Ano de estudo':'Sem time'}</span></td></tr>
  :<tr key={x} className={'pa-ano pa-ano-tecnico'+(nova===x?' pa-nova':'')} style={coresDe(a.clube)}><td><span className="pa-idade">{a.idade}</span></td><td><button type="button" className="pa-abrir" aria-label={'Ver temporada '+x+' no '+a.clube} onClick={()=>onAbrir(x)}><Marca nome={a.clube} nac={a.nac} size={19}/><span className="pa-ano-clube">{a.clube}{jogosDaSelecao(a).slice(0,1).map(c=><small key={c.nome}>{a.titulos.some(y=>y.nome===c.nome)?'Campeão':c.resultado} · {c.nome}</small>)}</span>{a.acesso&&<span className={'pa-acesso pa-'+(a.acesso==='Acesso'?'subiu':'caiu')} title={a.acesso}>{a.acesso==='Acesso'?'▲':'▼'}</span>}{a.demitido&&<span className="pa-acesso pa-caiu" title="Demitido">✕</span>}{conquistas(a).slice(0,4).map((c,k)=><span key={k} className="pa-ano-taca" title={c.nome}><TacaCompeticao nome={c.nome} tipo={c.tipo} size={17}/></span>)}</button></td><td>{Number.isFinite(a.reputacaoDepois)?<Rep valor={a.reputacaoDepois}/>:'—'}</td><td>{a.posLiga?a.posLiga+'º':'—'}</td><td>{a.vitorias}</td><td>{a.derrotas}</td></tr>)}
 {!fim&&t.idade<85&&<tr className="pa-agora" ref={atual}><td><span className="pa-idade">{t.idade}</span></td><td colSpan={5}><span className="pa-escolhendo">{etapa}</span></td></tr>}
 {Array.from({length:Math.max(0,futuras-1)},(_,i)=><tr key={'f'+i} className="pa-futuro"><td><span className="pa-idade">{t.idade+1+i}</span></td><td colSpan={5}/></tr>)}
 </tbody></table></div></section>;
}
function DetalheTecnico({a,onFechar}){
 const p=a.premiacaoTecnica,b=a.balancoClube;
 return <section className="pa-detalhe" aria-label={'Temporada '+a.ano} style={{'--pa-cor':corDe(a.clube)}}><header><Marca nome={a.clube} nac={a.nac} size={34}/><div><h2>{a.ano} · {a.clube}</h2><p>{a.posLiga?a.posLiga+'º em '+a.ligaNome:a.ligaNome} · {a.vitorias}V {a.empates}E {a.derrotas}D</p></div><button type="button" className="pa-fechar" onClick={onFechar} aria-label="Fechar temporada">×</button></header>
 {a.demitido&&<p className="pa-detalhe-dilema" data-tom="ruim">A diretoria encerrou seu contrato no fim do ano.</p>}
 {a.dilema&&<p className="pa-detalhe-dilema" data-tom={a.dilema.tom}><b>{a.dilema.titulo}:</b> {a.dilema.nome}. {a.dilema.texto}.</p>}
 {Number.isFinite(a.diretoria)&&<p className="pa-detalhe-dilema">Diretoria {a.diretoria}/100 · Torcida {a.torcida}/100{b?' · Caixa '+formatarEuro(b.caixa):''}</p>}
 <ul>{a.campanhas.map((c,i)=>{const campeao=a.titulos.some(t=>t.nome===c.nome);return <li key={i} data-campeao={campeao}><TacaCompeticao nome={c.nome} tipo={c.tipo} size={24}/><span>{c.nome}{c.tipo==='selecao'&&c.jogos>0&&<small>{c.jogos} jogos · {c.vitorias}V {c.empates}E {c.derrotas}D</small>}{c.tipo==='selecao'&&c.campeao&&!campeao&&<small>Campeão: {c.campeao}</small>}</span><b>{campeao?'Campeão':c.resultado}</b></li>;})}{p&&<li data-campeao={p.posicao===1}><span className="pa-estrela" aria-hidden="true">★</span><span>Treinador do ano</span><b>{p.posicao}º lugar</b></li>}</ul></section>;
}
const insignias=(estado,tecnico)=>insigniasExpress({temporadas:estado.temporadas,tecnico,posicao:estado.perfil.posicao,fim:true});
function MosaicoTecnico({estado,acoes}){
 const t=estado.tecnicoExpress,total=somar(t.temporadas),times=useMemo(()=>{const m=new Map();for(const a of t.temporadas){const c=m.get(a.clube)||{nome:a.clube,nac:a.nac,anos:[]};c.anos.push(a);m.set(a.clube,c);}return [...m.values()];},[t]);
 const n=times.length,titulos=t.temporadas.flatMap(a=>a.titulos),premios=t.temporadas.flatMap(a=>a.premios||[]);
 return <section className="pa-final" aria-label="Resumo como treinador"><div className="pa-final-topo pa-final-topo-tecnico"><div className="pa-final-atleta"><div><small>Carreira no banco</small><h1>{estado.perfil.nome}</h1><p><span className="pa-selo">{t.temporadas.length} temporadas</span></p></div><div className="pa-final-valor"><small>Aproveitamento</small><b>{aproveitamento(total)}</b></div><Rep valor={Math.max(t.reputacao,...t.temporadas.map(a=>a.reputacaoDepois||0))} grande/><Dados itens={[['Jogos',total.jogos],['Vitórias',total.vitorias],['Títulos',titulos.length]]}/></div><div className="pa-final-premios"><small>Todas as taças</small><Vitrine itens={agrupar([...titulos,...premios])} size={44}/></div></div><FaixaInsignias nomes itens={insignias(estado,t.temporadas)}/>
 <div className="pa-mosaico" style={{'--pa-colunas':Math.max(1,n<=6?n:Math.ceil(n/(n>18?3:2)))}} data-muitos={n>12}>{times.map((c,i)=>{const s=somar(c.anos),tacas=agrupar(c.anos.flatMap(a=>a.titulos));return <article key={c.nome} aria-label={c.nome} style={{'--pa-cor':corDe(c.nome),animationDelay:120+i*70+'ms'}}><span className="pa-mosaico-fundo" aria-hidden="true"><Marca nome={c.nome} nac={c.nac} size={190}/></span><Marca nome={c.nome} nac={c.nac} size={52}/><strong>{c.nome}</strong><small>{c.anos.length===1?c.anos[0].ano:c.anos.length+' temporadas'}</small><Dados itens={[['V',s.vitorias],['E',s.empates],['D',s.derrotas]]}/>{tacas.length>0&&<Vitrine itens={tacas} size={34}/>}</article>;})}</div><div className="pa-final-acoes"><Compartilhar montar={()=>cartaoDoTecnico({estado,total,aproveitamento:aproveitamento(total),times,titulos:agrupar(titulos),premios:agrupar(premios)})} nome={estado.perfil.nome}/>{acoes}</div></section>;
}
/** @param onAcao recebe uma lista de ações aplicadas de uma vez e devolve o novo estado */
export default function PainelTecnico({estado,estreia,onAcao,onNova,ocupado,erro}){
 const [quadro,setQuadro]=useState(null),[aberta,setAberta]=useState(null),[aba,setFase]=useState(null),[revendo,setRevendo]=useState(false);
 const [resposta,setResposta]=useState(null);
 const vivo=useRef(true),fimFesta=useRef(null);useEffect(()=>{vivo.current=true;if(estreia?.current){estreia.current=false;const nova=estado.tecnicoExpress.temporadas.at(-1);if(nova)mostrar(estado,nova,{antes:estado,id:null});}return()=>{vivo.current=false;};},[]);
 const mostra=quadro&&['escolha','sorteio'].includes(quadro.fase)?quadro.antes:estado,decisao=quadro?quadro.antes:estado,t=mostra.tecnicoExpress,d=decisao.tecnicoExpress;
 const dadosJogador=useMemo(()=>painelCarreiraExpress(estado.temporadas),[estado.temporadas]);
 // Resumo final: abre no banco; só cai no de jogador se ele jogou e nunca treinou.
 const fase=aba||(t.temporadas.length||!estado.temporadas.length?'tecnico':'jogador');
 const total=somar(t.temporadas),guardadas=quadro&&!['escolha','sorteio'].includes(quadro.fase)?t.temporadas.slice(0,-1):t.temporadas;
 const dilema=useMemo(()=>dilemaTecnicoExpress(decisao),[decisao]);
 async function escolher(id,acoes,{chance=false}={}){
  if(quadro||ocupado)return;
  setAberta(null);const antes=estado,base={antes,id},rapido=reduzido();setQuadro({...base,fase:'escolha'});
  const [prox]=await Promise.all([onAcao(acoes),esperar(rapido?60:480)]);if(!vivo.current)return;
  const nova=prox?.tecnicoExpress.temporadas.at(-1);
  if(!nova||prox.tecnicoExpress.temporadas.length===antes.tecnicoExpress.temporadas.length){setQuadro(null);return;}
  if(chance){setQuadro({...base,fase:'sorteio',girando:true});await esperar(rapido?100:950);if(!vivo.current)return;setQuadro({...base,fase:'sorteio',sorteado:nova.dilema?.resultado});await esperar(rapido?350:800);if(!vivo.current)return;}
  await mostrar(prox,nova,base);
 }
 async function mostrar(prox,nova,base){
  setQuadro({...base,fase:'linha',ano:nova.ano});await esperar(reduzido()?80:750);if(!vivo.current)return;
  const todas=prox.tecnicoExpress.temporadas.flatMap(conquistas),itens=conquistas(nova).map(c=>({...c,vez:todas.filter(x=>x.nome===c.nome&&x.tipo===c.tipo).length}));
  const caiu=nova.acesso==='Rebaixamento',subiu=nova.acesso==='Acesso';
  setResposta(null);
  // Torneio de seleção aparece mesmo sem taça: a competição e até onde o time foi.
  const torneio=!itens.length&&jogosDaSelecao(nova).at(-1);
  if(torneio||itens.length||caiu||subiu||nova.demitido){await esperar(reduzido()?0:350);if(!vivo.current)return;}
  if(torneio){const fora=/^Não/.test(torneio.resultado);setQuadro({...base,fase:'festa',ano:nova.ano,festa:{itens:[{nome:torneio.nome,tipo:'selecao'}],clube:nova.clube,titulo:(fora?'Fora da vaga':/^Classificada/.test(torneio.resultado)?'Vaga garantida':torneio.resultado).toUpperCase()}});await new Promise(r=>{fimFesta.current=r;});if(!vivo.current)return;}
  else if(itens.length||caiu||subiu||nova.demitido){setQuadro({...base,fase:'festa',ano:nova.ano,festa:{itens,rebaixado:caiu||nova.demitido,acesso:subiu,clube:nova.clube,...(nova.demitido&&!itens.length?{titulo:'DEMITIDO'}:{})}});await new Promise(r=>{fimFesta.current=r;});if(!vivo.current)return;}
  setQuadro(null);
 }
 const encerrar=async()=>{if(d.idade>=85||window.confirm('Encerrar definitivamente a carreira como treinador?')){await onAcao([{tipo:'aposentar-tecnico'}]);}};
 if(estado.tecnicoExpress.fase==='fim')return <div className="pa-moldura pa-moldura-final">{estado.temporadas.length>0&&t.temporadas.length>0&&<nav className="pa-abas" aria-label="Carreiras">{[['tecnico','Como treinador'],['jogador','Como jogador']].map(([id,nome])=><button key={id} type="button" aria-pressed={fase===id} onClick={()=>setFase(id)}>{nome}</button>)}</nav>}
  {fase==='tecnico'?<MosaicoTecnico estado={estado} acoes={<button type="button" className="pa-botao pa-botao-claro" disabled={ocupado} onClick={onNova}>Jogar de novo</button>}/>:<MosaicoFinal estado={estado} dados={dadosJogador} acoes={<button type="button" className="pa-botao pa-botao-claro" disabled={ocupado} onClick={onNova}>Jogar de novo</button>}/>}</div>;
 if(revendo)return <div className="pa-moldura pa-moldura-final"><MosaicoFinal estado={estado} dados={dadosJogador} acoes={<button type="button" className="pa-botao pa-botao-claro" onClick={()=>setRevendo(false)}>Voltar ao banco</button>}/></div>;
 const travado=!!quadro||ocupado,ano=!quadro&&aberta&&t.temporadas.find(a=>a.ano===aberta),ultimaT=d.temporadas.at(-1);
 const semProposta=!d.clube&&!d.selecao&&!d.ofertas?.length&&!d.ofertasSelecao?.length;
 const simular={tipo:'simular-tecnico'},opcoes=[],passado=!quadro&&aberta&&dadosJogador.anos.find(a=>a.ano===aberta),goleiro=estado.perfil.posicao==='GOL';
 const agenda=nac=>agendaSelecaoExpress({confederacao:CONFEDERACAO_POR_NACAO[nac]||'UEFA',ano:decisao.ano,nac,mundo:d.mundoSelecoes}).join(' + ');
 const time=t.selecao?nacaoDe(t.selecao):t.clube||(quadro&&!['escolha','sorteio'].includes(quadro.fase)?t.temporadas.at(-1)?.clube:null);
 if(d.fase!=='decisao'&&d.idade<85){
  for(const o of (d.ofertas||[]))opcoes.push({id:o.clube,nome:o.clube,rotulo:'Treinar o',sub:o.ligaNome||LIGAS[o.ligaId]?.nome,nota:VAGAS[o.motivoVaga]||'Vaga aberta',acoes:[{tipo:'clube-tecnico',clube:o.clube},simular]});
  for(const o of (d.ofertasSelecao||[]).filter(o=>o.nac!==d.selecao).slice(0,1))opcoes.push({id:'s:'+o.nac,nome:o.nome||nacaoDe(o.nac),nac:o.nac,rotulo:'Assumir a seleção',sub:agenda(o.nac),nota:'Convite da federação',acoes:[{tipo:'selecao-tecnico',nac:o.nac},simular]});
  if(d.clube)opcoes.push({id:d.clube,nome:d.clube,rotulo:'Ficar no',sub:LIGAS[decisao.divisoes?.[d.clube]||CLUBES.find(c=>c.nome===d.clube)?.liga]?.nome,nota:'Diretoria '+d.diretoria+'/100',fica:true,acoes:[{tipo:'clube-tecnico',clube:d.clube},simular]});
  if(d.selecao)opcoes.push({id:'s:'+d.selecao,nome:nacaoDe(d.selecao),nac:d.selecao,rotulo:'Ficar na seleção',sub:agenda(d.selecao),nota:'Seguir o ciclo',fica:true,acoes:[{tipo:'selecao-tecnico',nac:d.selecao},simular]});
  if(semProposta)opcoes.push({id:'aguardar',nome:'Estudar',rotulo:'Sem propostas',sub:'Um ano de curso e estágio',nota:'Reputação sobe até ter proposta',acoes:[{tipo:'aguardar-tecnico',estudar:true}]});
  else if(!d.clube&&!d.selecao)opcoes.push({id:'aguardar',nome:'Aguardar',rotulo:'Sem time',sub:'Um ano parado',nota:'Novas vagas em '+(decisao.ano+1),acoes:[{tipo:'aguardar-tecnico'}]});
 }
 const voltou=d.estudos?.at(-1)===decisao.ano-1;
 const texto=dilema?[dilema.titulo,dilema.texto]:d.fase==='decisao'?['Tudo pronto','Temporada '+decisao.ano+'.']:semProposta?['Nenhuma proposta','Sua reputação está abaixo do que os clubes com vaga pedem. Um ano de estudo muda isso.']:!ultimaT&&!d.periodosSemClube?.length?['Primeiro time no banco',estado.perfil.soloTecnico?'Ninguém conhece você ainda. Quem vai apostar primeiro?':'Você parou aos '+d.idadeInicio+', com '+(estado.totais?.jogos||0)+' jogos. Estes clubes querem você como técnico.']:voltou&&!d.clube&&!d.selecao?['De volta ao mercado','O ano de estudo valeu: sua reputação subiu e os clubes ligaram.']:d.demitido?['Demitido','Hora de achar um novo projeto ou esperar um ano.']:d.clube||d.selecao?['Próxima temporada','Fique no projeto ou aceite um convite.']:['Sem time','Escolha um projeto ou espere a próxima janela.'];
 const estadoCarta=id=>({disabled:travado,'data-escolhida':quadro?.id===id,'data-apagada':!!quadro&&quadro.id!==id});
 const grade=<div className="pa-cartas" data-quantas={opcoes.filter(o=>!dilema||!o.nac).length}>{opcoes.filter(o=>!dilema||!o.nac).map(o=><button key={o.id} type="button" className={'pa-carta pa-carta-clube'+(dilema?' pa-carta-menor':'')} style={{'--pa-cor':o.id==='aguardar'?'#3b4252':corDe(o.nome)}} {...estadoCarta(o.id)} {...(dilema&&!resposta&&!quadro?{disabled:true,'data-espera':true}:{})} onClick={()=>dilema?escolher(o.id,[{tipo:'dilema-tecnico',opcao:resposta,clube:o.nome}],{chance:dilema.opcoes.find(x=>x.id===resposta).resultados.length>1}):escolher(o.id,o.acoes)}><small className="pa-carta-rotulo">{o.rotulo}</small><strong>{o.nome}</strong>{o.id!=='aguardar'&&<Marca nome={o.nome} nac={o.nac} size={dilema?38:opcoes.length>3?48:66}/>}<span className="pa-carta-liga">{o.sub}</span><span className="pa-papel">{o.nota}</span></button>)}</div>;
 return <div className="pa-moldura pa-moldura-tecnico" aria-busy={travado}><MarcaPainel modo="Treinador Express" direita={'Temporada '+decisao.ano}/><div className="pa-lado">
  <div className="pa-topo"><Rep valor={t.reputacao} pulso={t.temporadas.length+(t.estudos?.length||0)}/><div className="pa-identidade" style={{'--pa-cor':t.selecao?'var(--pa-clube)':corDe(time)}}><div className="pa-identidade-linha"><span className="pa-selo">{estado.perfil.nome}</span><span className="pa-selo pa-selo-posicao">Treinador</span><span className="pa-dado"><small>Idade</small><b>{t.idade}</b></span></div><div className="pa-identidade-linha"><span className="pa-clube-nome">{time&&<Marca nome={time} nac={t.selecao} size={26}/>}<strong>{time||'Sem time'}</strong></span><span className="pa-dado"><small>Aprov.</small><b>{aproveitamento(total)}</b></span></div></div></div>
  <Dados itens={[['Jogos',total.jogos],['Vitórias',total.vitorias],['Derrotas',total.derrotas]]}/><Vitrine itens={agrupar([...estado.temporadas,...guardadas].flatMap(conquistas))} size={40}/><FaixaInsignias itens={insignias(estado,guardadas)}/>
  {passado?<Detalhe ano={passado} onFechar={()=>setAberta(null)}/>:ano?<DetalheTecnico a={ano} onFechar={()=>setAberta(null)}/>:d.idade>=85&&!quadro?<section className="pa-fim" aria-label="Fim da carreira"><h2>Fim de uma era</h2><p>{d.temporadas.length} temporadas no banco.</p><div><button type="button" className="pa-botao pa-botao-claro" disabled={ocupado} onClick={encerrar}>Ver legado final</button></div></section>
  :<section className="pa-decisao" aria-label="Decisão da temporada" key={decisao.ano+d.fase}>{!dilema&&<><h2>{texto[0]}</h2><p>{texto[1]}</p></>}
   {d.fase==='decisao'?<button type="button" className="pa-botao pa-botao-claro" disabled={travado} onClick={()=>escolher('simular',[simular])}>Jogar a temporada {d.selecao?'na seleção':'no '+d.clube}</button>
   :dilema?<QuadroDilema dilema={dilema} resposta={resposta} onResposta={setResposta} travado={travado} quadro={quadro} clubes={grade}/>:grade}
   {(d.temporadas.length>0||d.fase!=='decisao')&&<button type="button" className="pa-aposentar" disabled={travado} onClick={encerrar}>Encerrar carreira de treinador</button>}{estado.temporadas.length>0&&<button type="button" className="pa-aposentar" disabled={travado} onClick={()=>setRevendo(true)}>Ver resumo como jogador</button>}</section>}
  {erro&&<p role="alert" className="pa-erro">{erro}</p>}</div>
  <LinhaTecnico t={t} jogador={dadosJogador.anos} goleiro={goleiro} aberta={aberta} onAbrir={x=>!quadro&&setAberta(aberta===x?null:x)} nova={quadro?.ano} etapa={dilema?'Decisão no banco…':'Escolhendo time…'}/>
  {quadro?.fase==='festa'&&<Festa {...quadro.festa} onFim={()=>fimFesta.current?.()}/>}
 </div>;
}
