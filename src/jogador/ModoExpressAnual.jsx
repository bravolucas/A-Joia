import React, {useRef, useState, useEffect} from 'react';
import {Gema} from '../comum/components.jsx';
import {escudoDe,bandeiraDe} from '../comum/arte.js';
import {TacaCompeticao} from '../comum/trofeus.jsx';
import {imagemLogoLiga} from '../competicoes/logosLigas.js';
import {temaLiga} from '../competicoes/temasLigas.js';
import {NACIONALIDADES, POSICOES, CLUBES, LIGAS, ANO_INICIO, CONFEDERACAO_POR_NACAO} from '../dados/data.js';
import {SAVE_EXPRESS_ANUAL} from '../simulacao/chavesCarreira.js';
import {lerPersistente,gravarPersistente} from '../simulacao/armazenamentoMundo.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from './express/carreira.js';
import {eventoCarreiraExpress} from './express/eventosCarreira.js';
import {forcaClubeExpress,legadoClubesExpress} from './express/mundo.js';
import ColecaoExpress, {CartaExpress} from './express/CartaExpress.jsx';
import RetratoExpress,{modelosExpress} from './express/RetratoExpress.jsx';
import tunel from '../../arte/inicio/tunel-a-joia.webp';
import {resumoLegadoExpress} from './express/economia.js';
import {resumoTrajetoriaExpress} from './express/trajetoria.js';
import {registrarAcervoExpress} from './express/acervo.js';
import SeletorAparencia from '../comum/SeletorAparencia.jsx';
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
function Numeros({dados,goleiro=false}){
 const itens=goleiro?[['Jogos',dados.jogos],['Defesas',dados.defesas],['Sem sofrer gols',dados.cleanSheets]]:[['Jogos',dados.jogos],['Gols',dados.gols],['Assistências',dados.assist]];
 return <dl className="expresso-numeros">{itens.map(([nome,n])=><div key={nome}><dt>{nome}</dt><dd>{n??0}</dd></div>)}</dl>;
}
const POSICOES_EXPRESS=[['GOL','Goleiro'],['ZAG','Zagueiro'],['LE','Lateral esquerdo'],['LD','Lateral direito'],['VOL','Volante'],['MC','Meio-campo'],['MEI','Meia armador'],['PE','Ponta esquerda'],['PD','Ponta direita'],['ATA','Atacante']];
function MiniVitrine({itens}){
 return <div className="ex-estante-mini" aria-label="Vitrine de troféus">{itens.length?itens.map(t=><span className="ex-trofeu-mini" key={t.tipo+':'+t.nome} title={t.nome+' ×'+t.quantidade} aria-label={t.nome+' '+t.quantidade}><TacaCompeticao nome={t.nome} tipo={t.tipo} size={34}/>{t.quantidade>1&&<b>{t.quantidade}</b>}</span>):<span className="ex-estante-vazia"><span aria-hidden="true">♜</span> Vitrine vazia</span>}</div>;
}
function TrajetoriaHistorico({estado}){
 const p=estado.perfil,goleiro=p.posicao==='GOL',r=resumoTrajetoriaExpress(estado.temporadas),nac=NACIONALIDADES.find(n=>n.id===p.nac);
 return <section className="ex-trajetoria-dados" aria-label="Números e histórico da carreira"><Numeros dados={r.total} goleiro={goleiro}/><MiniVitrine itens={galeria(estado.temporadas).sort((a,b)=>pesoConquista(b)-pesoConquista(a))}/>
 <div className="ex-linha-tempo"><table aria-label="Histórico por idade"><thead><tr><th>Idade</th><th>Clube</th><th>OVR</th><th>J</th><th>{goleiro?'DEF':'G'}</th><th>{goleiro?'SG':'A'}</th></tr></thead><tbody>
 {Array.from({length:24},(_,i)=>16+i).map(idade=>{const a=r.linhas.find(x=>x.idade===idade),atual=!a&&idade===p.idade&&estado.etapa!=='fim';return <tr key={idade} className={a?'ex-linha-disputada':atual?'ex-linha-atual':'ex-linha-futura'}><td><span className="ex-idade">{idade}</span></td><td><div className="ex-hist-clube">{(a?.clube||(atual&&estado.clube))&&<EscudoExpress nome={a?.clube||estado.clube} size={20}/>}<span>{a?.clube||(atual?(estado.etapa==='mercado'?'Escolhendo clube…':estado.clube||'Escolhendo clube…'):'—')}</span></div>{a&&!!conquistas(a).length&&<div className="ex-hist-tacas">{conquistas(a).map((t,i)=><span title={t.nome} key={i}><TacaCompeticao nome={t.nome} tipo={t.tipo} size={18}/></span>)}</div>}</td><td>{(a||atual)&&<span className="ex-hist-ovr">{a?.ovrAntes??p.ovr}</span>}</td><td>{a?.jogos??''}</td><td>{a?(goleiro?a.defesas:a.gols):''}</td><td>{a?(goleiro?a.cleanSheets:a.assist):''}</td></tr>})}
 </tbody><tfoot><tr><td>{bandeiraDe(p.nac)&&<img className="ex-hist-bandeira" src={bandeiraDe(p.nac)} alt=""/>}</td><td>{nac?.label||p.nac}<div className="ex-hist-tacas">{r.selecao.titulos.map((t,i)=><span key={i} title={t.nome}><TacaCompeticao nome={t.nome} tipo={t.tipo} size={18}/></span>)}</div></td><td>—</td><td>{r.selecao.jogos}</td><td>{goleiro?r.selecao.defesas:r.selecao.gols}</td><td>{goleiro?r.selecao.cleanSheets:r.selecao.assist}</td></tr></tfoot></table></div></section>;
}
function Criacao({criar,ocupado}){
 const [nome,setNome]=useState(''),[nac,setNac]=useState('BRA'),[posicao,setPosicao]=useState('ATA'),[numero,setNumero]=useState('9');
 const [aparencia,setAparencia]=useState({tom:'original',cabelo:'original'}),[identidade,setIdentidade]=useState('original');
 const modelos=modelosExpress(posicao),modelo=modelos.some(m=>m.id===identidade)?identidade:'original';
 return <div className="ex-criacao-grid"><section className="ex-criacao-hero" style={{'--ex-tunel':`url(${tunel})`}}><div className="ex-criacao-marca"><Gema size={28}/><span>A JOIA / EXPRESS</span></div><h2>Do primeiro contrato<br/>ao legado.</h2><p>Uma temporada, uma escolha, uma nova história.</p><div className="ex-preview-carta"><CartaExpress carta={{nome:nome.trim()||'Sua joia',nac,posicao,numero:+numero||9,ovr:null,edicao:'bronze',idade:16,ano:ANO_INICIO,codigo:'preview-express',identidade:modelo,aparencia}}/></div><small>PRÉVIA · seu nível inicial será revelado ao iniciar</small><div className="ex-criacao-etapas"><span>01 Criar atleta</span><span>02 Escolher clube</span><span>03 Construir legado</span></div></section><div className="ex-criacao-form"><h1>Crie seu atleta</h1><p>Quem será a próxima joia do futebol?</p><form onSubmit={e=>{e.preventDefault();if(nome.trim().length>=2)criar({nome:nome.trim(),nac,posicao,numero:+numero,identidade:modelo,aparencia,codigo:globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random()});}}>
 <label>Nome do atleta<input name="nome" value={nome} onChange={e=>setNome(e.target.value)} minLength={2} maxLength={24} required autoComplete="nickname"/></label>
 <div className="treinador-campos"><label>Nacionalidade<select name="nac" value={nac} onChange={e=>setNac(e.target.value)}>{NACIONALIDADES.map(n=><option key={n.id} value={n.id}>{n.label}</option>)}</select></label><label>Número da camisa<input name="numero" type="number" min={1} max={99} step={1} required value={numero} onChange={e=>setNumero(e.target.value)}/></label></div>
 <label>Posição<select name="posicao" value={posicao} onChange={e=>setPosicao(e.target.value)}>{POSICOES_EXPRESS.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
 {modelos.length>1&&<label>Modelo do atleta<select value={modelo} onChange={e=>setIdentidade(e.target.value)}>{modelos.map(m=><option key={m.id} value={m.id}>{m.nome}</option>)}</select></label>}
 {modelo==='original'&&<SeletorAparencia valor={aparencia} onChange={setAparencia}/>}
 <button className="expresso-primario" disabled={ocupado||nome.trim().length<2}>Ver ofertas da base <span aria-hidden="true">→</span></button></form></div></div>;
}
function RevelacaoBase({ofertas}){
 const [aberto,setAberto]=useState(false);
 useEffect(()=>{const timer=setTimeout(()=>setAberto(true),1450);return()=>clearTimeout(timer)},[]);
 return <div className={'ex-revelacao'+(aberto?' ex-revelada':'')} aria-label="Revelação das três propostas"><div className="ex-mesa-ofertas">{ofertas.map((o,i)=><div key={o.clube} className="ex-maleta" style={{'--ex-atraso':i*100+'ms'}}><div className="ex-maleta-tampa"/><div className="ex-maleta-base"><EscudoExpress nome={o.clube} size={50}/><span>{o.clube}</span></div></div>)}</div><button type="button" className="ex-pular-revelacao" onClick={()=>setAberto(true)} disabled={aberto}>{aberto?'Três propostas na mesa':'Revelar agora'}</button></div>;
}
function Ofertas({estado,acao,ocupado}){
 const inicial=estado.etapa==='clube',p=estado.perfil,atual=CLUBES.find(c=>c.nome===estado.clube),ligaId=estado.divisoes?.[estado.clube]||atual?.liga;
 return <><h1>{inicial?'Seu primeiro clube':'Janela de transferências'}</h1>
 <p className="ex-intro">{inicial?'Escolha onde começa sua história.':'Seu próximo passo na carreira.'}</p>
 {inicial&&<RevelacaoBase ofertas={estado.ofertas}/>}
 {estado.retornoEmprestimo&&<p className="ex-nota" role="status">Fim do empréstimo em {estado.retornoEmprestimo.destino}. Você retornou ao {estado.retornoEmprestimo.origem}.</p>}
 {!inicial&&atual&&<section className="ex-clube-atual" aria-label="Clube atual"><span className="ex-rotulo">CLUBE ATUAL</span><IdentidadeClube nome={estado.clube} ligaId={ligaId} detalhe={'Força '+forcaClubeExpress(estado,atual).toFixed(1)+' · Seu OVR '+p.ovr}/><small>{estado.renovacao?.obrigatorio?'Contrato encerrado · sem renovação':estado.renovacao?.renovar?'Proposta de renovação por '+estado.renovacao.contrato.duracao+' temporada(s)':estado.contrato?'Contrato até '+(estado.contrato.fim-1):'Vínculo ativo'}</small><button className="expresso-primario" disabled={ocupado||(estado.renovacao?.obrigatorio&&estado.ofertas.length>0)} onClick={()=>acao({tipo:'clube',clube:estado.clube})}>{estado.renovacao?.obrigatorio&&estado.ofertas.length?'Escolha outro clube':estado.renovacao?.renovar?'Renovar com '+estado.clube:'Permanecer no '+estado.clube}</button></section>}
 <div className="ex-ofertas-titulo"><span className="ex-rotulo">{inicial?'OFERTAS DA BASE':'NOVAS PROPOSTAS'}</span><span>{estado.ofertas.length} {estado.ofertas.length===1?'opção':'opções'}</span></div>
 <div className="expresso-escolhas">{estado.ofertas.map(o=><button key={o.clube} className="ex-oferta" style={{'--ex-cor':o.cor||'#8dc7ff'}} disabled={ocupado} onClick={()=>acao({tipo:'clube',clube:o.clube})}><EscudoExpress nome={o.clube} size={52}/><span className="ex-clube-texto"><strong>{o.clube}</strong><span className="ex-liga-inline"><MarcaLiga nome={o.ligaNome} id={o.ligaId} size={23}/><small>{o.ligaNome}</small></span><small>{o.tipo} · {o.status}{o.duracao?' · '+o.duracao+' temporada(s)':''}{o.salarioAnual?' · '+moedaExpress(o.salarioAnual)+'/ano':''}</small></span><span className="ex-forca">{o.forca}<small>FORÇA</small></span><span className="ex-seta" aria-hidden="true">›</span></button>)}</div>
 {!inicial&&estado.emprestimoOferta&&<section className="ex-clube-atual" aria-label="Proposta de empréstimo"><span className="ex-rotulo">EMPRÉSTIMO · 1 TEMPORADA</span><IdentidadeClube nome={estado.emprestimoOferta.clube} ligaId={estado.emprestimoOferta.ligaId} detalhe={'Força '+estado.emprestimoOferta.forca+' · '+estado.emprestimoOferta.status}/><small>Mais oportunidades de jogar. Seu contrato com {estado.clube} permanece ativo.</small><button className="expresso-primario" disabled={ocupado} onClick={()=>acao({tipo:'emprestimo',clube:estado.emprestimoOferta.clube})}>Aceitar empréstimo</button></section>}</>;
}
function DecisaoTemporada({estado,ligaId,acao,ocupado}){
 const p=estado.perfil,clube=CLUBES.find(c=>c.nome===estado.clube);
 if(!clube)return <p role="alert">Clube indisponível.</p>;
 const evento=eventoCarreiraExpress(estado,{...clube,forca:forcaClubeExpress(estado,clube)});
 return <><h1>{evento.titulo}</h1><div className="ex-identidade"><IdentidadeClube nome={estado.clube} ligaId={ligaId} detalhe={p.idade+' anos · OVR '+p.ovr}/></div>
 {estado.emprestimo&&<p className="ex-nota">Emprestado por {estado.emprestimo.origem} · retorno ao fim da temporada</p>}
 <div className="ex-decisao-cena" style={{'--ex-tunel':`url(${tunel})`}}><RetratoExpress identidade={p.identidade} pose={evento.id==='crise'||evento.id==='recuperacao'?'decepcao':evento.id==='destaque'||evento.id==='revelacao'?'comemoracao':'determinacao'} semente={p.codigo+estado.ano} clube={clube} aparencia={p.aparencia} numero={p.numero} idade={p.idade} className="ex-decisao-retrato"/><p className="ex-intro">{evento.texto}</p></div>
 <div className="expresso-escolhas ex-focos">{evento.opcoes.map((o,i)=><button key={o.id} className="ex-foco" disabled={ocupado} onClick={()=>acao({tipo:'decidir',id:o.id})}><span className="ex-foco-icone" aria-hidden="true">{['↗','◎','◇'][i]}</span><span className="ex-foco-texto"><strong>{o.nome}</strong><small>{o.desc}</small></span><span className="ex-seta" aria-hidden="true">›</span></button>)}</div></>;
}
function pesoConquista(t){
 return t.nome==='Copa do Mundo'?100:t.nome==='Bola de Ouro'?90:t.nome==='Champions League'||t.nome==='Libertadores'?80:t.tipo==='continental'?65:t.tipo==='liga'?50:t.tipo==='copa'?40:30;
}
const moedaExpress=v=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'EUR',notation:'compact',maximumFractionDigits:1}).format(v||0);
function PainelLegado({estado}){
 const l=resumoLegadoExpress(estado);
 return <aside className="ex-legado" aria-label="Legado da carreira"><span className="expresso-kicker">FORA DE CAMPO</span><h2>Seu legado</h2><div className="ex-legado-financas"><span>Patrimônio estimado</span><strong>{moedaExpress(l.patrimonio)}</strong><small>{l.comDados<l.temporadas?'Somente temporadas com registro financeiro':'Economia fictícia do jogo'}</small><span>Valor de mercado</span><b>{moedaExpress(l.valorMercado)}</b></div>
 <h3>Relação com os clubes</h3>{l.relacoes.length?l.relacoes.slice(0,4).map(c=><div className="ex-legado-clube" key={c.nome}><EscudoExpress nome={c.nome} size={30}/><div><strong>{c.nome}</strong><small data-status={c.status}>{c.status}</small></div></div>):<p>A sua história começa aqui.</p>}
 <h3>Feitos notáveis</h3>{l.feitos.length?<ul className="ex-feitos">{l.feitos.slice(0,5).map(f=><li key={f.id}><span aria-hidden="true">◆</span><div><strong>{f.nome}</strong><small>{f.ano}</small></div></li>)}</ul>:<p>Seus primeiros marcos aparecerão aqui.</p>}</aside>;
}
function CelebracaoExpress({itens,ano}){
 const [aberta,setAberta]=useState(true);
 useEffect(()=>{const timer=setTimeout(()=>setAberta(false),2400);return()=>clearTimeout(timer)},[]);
 if(!aberta)return null;
 const t=itens[0];
 return <div className="ex-celebracao" role="status" aria-label="Celebração da conquista"><div className="ex-celebracao-luz"/><div className="ex-celebracao-conteudo"><span className="ex-rotulo">{ano} · NOVA CONQUISTA</span><div className="ex-celebracao-taca"><TacaCompeticao tipo={t.tipo} nome={t.nome} size={176}/></div><h2>{t.tipo==='premio'?'PREMIADO!':'CAMPEÃO!'}</h2><strong>{t.nome}</strong>{itens.length>1&&<small>+ {itens.length-1} conquista(s) nesta temporada</small>}<button type="button" onClick={()=>setAberta(false)}>Continuar</button></div></div>;
}
function Encerramento({card,acao,ocupado,idade}){
 const itens=conquistas(card).sort((a,b)=>pesoConquista(b)-pesoConquista(a));
 const delta=card.ovrDepois-card.ovrAntes;
 const ganhou=itens.length>0;
 return <section className={'ex-fim-temporada'+(ganhou?' ex-fim-campeao':'')} aria-label="Encerramento da temporada">
 <div className="ex-fim-identidade"><EscudoExpress nome={card.clube} size={44}/><div><strong>{card.clube}</strong><span>{card.ano} · {card.posLiga}º lugar na liga</span></div><div className="ex-fim-ovr"><small>OVERALL</small><strong>{card.ovrDepois}</strong><span className={delta>0?'ex-ovr-positivo':delta<0?'ex-ovr-negativo':''}>{delta>0?'+'+delta:delta===0?'—':delta}</span></div></div>
 {ganhou?<div className="ex-palco" key={card.ano}><CelebracaoExpress key={card.ano} itens={itens} ano={card.ano}/>
 <p className="ex-palco-kicker">{card.titulos?.length?'TEMPORADA DE CONQUISTAS':'RECONHECIMENTO INDIVIDUAL'}</p>
 <h2>{card.titulos?.length?'CAMPEÃO!':'PREMIADO!'}</h2>
 <ul className={'ex-palco-tacas'+(itens.length===1?' ex-palco-unica':'')} aria-label="Troféus conquistados">
 {itens.map((t,i)=><li key={t.tipo+':'+t.nome} className={i===0?'ex-palco-principal':''}><div className="ex-palco-imagem"><TacaCompeticao nome={t.nome} tipo={t.tipo} size={i===0?144:100}/></div><strong>{t.nome}</strong><span>{t.tipo==='premio'?'Prêmio individual':'Campeão'}</span></li>)}
 </ul>
 </div>:<div className="ex-palco-sem-titulo"><strong>Temporada encerrada</strong><span>Sem títulos ou prêmios nesta temporada.</span></div>}
 <button type="button" className="expresso-primario ex-avancar" disabled={ocupado} onClick={()=>acao({tipo:'continuar'})}>{idade>=40?'Ver o legado':'Próxima temporada'} <span aria-hidden="true">→</span></button>
 </section>;
}
function Resumo({card,estado,acao,ocupado}){
 const p=estado.perfil;
 return <><h1>Resumo da temporada</h1><Encerramento card={card} acao={acao} ocupado={ocupado} idade={p.idade}/>
 <Numeros dados={card} goleiro={p.posicao==='GOL'}/>
 {(()=>{const l=(estado.legadoClubes||legadoClubesExpress(estado.temporadas))[card.clube];return l&&<p className="ex-nota">Torcida: {l.status} · {l.jogos} jogos pelo clube · {l.titulos} títulos</p>})()}
 {Number.isFinite(card.forcaClube)&&<p className="ex-nota">Força do clube: {card.forcaClube.toFixed(1)} → {Number(estado.forcasClubes?.[card.clube]??card.forcaClube).toFixed(1)}</p>}
 {card.emprestimo&&<p className="ex-nota">Temporada por empréstimo · clube de origem: {card.emprestimo.origem}</p>}
 {card.eventoCarreira&&<p className="ex-nota">Escolha: {card.eventoCarreira.nome}</p>}
 {card.momento&&card.momento!=='regular'&&<p className="ex-nota" style={{color:card.momento==='ascensao'?'#7ae6b0':'#ffad99'}}>{card.momento==='ascensao'?'Fase de ascensão · confiança em alta':'Fase difícil · desempenho sob pressão'}</p>}
 <p className="ex-nota">Nota {card.nota.toFixed(2)} · {card.papel}{card.lesao?' · Lesão na temporada':''}{card.acesso?' · '+card.acesso:''}</p>
 <details className="ex-campanhas"><summary>Campanhas da temporada</summary>{card.campanhas.map((c,i)=><div className="ex-campanha" key={c.nome+':'+i}>{c.nome===card.ligaNome?<MarcaLiga nome={c.nome} id={card.ligaId} size={40}/>:<TacaCompeticao nome={c.nome} tipo={c.tipo} size={33}/>}<div><strong>{c.nome}</strong><small>{c.resultado}{c.campeao&&c.campeao!==card.clube?' · Campeão: '+c.campeao:''}</small></div></div>)}</details>
 {card.bolaOuro?.posicao&&<details className="ex-premio"><summary>Bola de Ouro · {card.bolaOuro.posicao}º lugar</summary><ol>{card.bolaOuro.top3.map(a=><li key={a.id}>{a.nome} · {a.clube}</li>)}</ol></details>}
 {p.idade>=33&&p.idade<40&&<div className="expresso-acoes"><button disabled={ocupado} onClick={()=>acao({tipo:'aposentar'})}>Aposentar</button></div>}</>;
}
export default function ModoExpressAnual({onSair,nova}){
 const [estado,setEstado]=useState(()=>{if(nova)return null;const s=lerPersistente(SAVE_EXPRESS_ANUAL);return s?.versao===1?s:null;});
 const [ocupado,setOcupado]=useState(false),[erro,setErro]=useState('');
 const lock=useRef(false),painel=useRef(null);
 async function enviar(fn,{focar=true}={}){
 if(lock.current)return;lock.current=true;setOcupado(true);setErro('');
 try{await new Promise(r=>setTimeout(r,0));const prox=fn();if(prox!==estado){
 // Antes de substituir o slot, preservar a carreira anterior; se falhar, não sobrescrever.
 if(!estado){const anterior=lerPersistente(SAVE_EXPRESS_ANUAL);if(anterior)registrarAcervoExpress(anterior);}
 const salvo=gravarPersistente(SAVE_EXPRESS_ANUAL,prox);if(!salvo.ok)throw Error('Não foi possível salvar.');if(salvo.pendente)await salvo.pendente;setEstado(prox);if(focar)painel.current?.focus();
 try{registrarAcervoExpress(prox);}catch(e){setErro('Carreira salva. Não foi possível atualizar o acervo: '+e.message);}}}
 catch(e){setErro(e.message||'Não foi possível avançar.');}finally{lock.current=false;setOcupado(false);}
 }
 const acao=a=>enviar(()=>avancarCarreiraExpress(estado,a,CAT));

 const p=estado?.perfil,card=estado?.temporadas.at(-1),clube=estado&&CLUBES.find(c=>c.nome===estado.clube),ligaId=estado?.divisoes?.[estado.clube]||clube?.liga;
 return <div className="expresso ex-anual"><header className="expresso-barra"><button onClick={onSair} disabled={ocupado}><Gema size={24}/> Voltar ao menu</button><span>Modo Express</span></header><main className={'expresso-layout ex-etapa-'+(estado?.etapa||'criacao')}><section className="expresso-painel" ref={painel} tabIndex={-1} aria-busy={ocupado}><span className="expresso-kicker">{estado?.etapa==='resumo'?'Temporada '+card.ano:estado?'Temporada '+estado.ano:'Nova carreira'}</span>
 {!estado&&<Criacao criar={d=>enviar(()=>criarCarreiraExpress(d,CAT))} ocupado={ocupado}/>}
 {['clube','mercado'].includes(estado?.etapa)&&<Ofertas estado={estado} acao={acao} ocupado={ocupado}/>}
 {estado?.etapa==='decisao'&&<DecisaoTemporada estado={estado} ligaId={ligaId} acao={acao} ocupado={ocupado}/>}
 {estado?.etapa==='resumo'&&<Resumo card={card} estado={estado} acao={acao} ocupado={ocupado}/>}
 {estado?.etapa==='fim'&&<><h1>Fim de carreira</h1><p>{p.nome} · {estado.temporadas.length} temporadas · Pico OVR {p.pico}</p><Numeros dados={estado.totais} goleiro={p.posicao==='GOL'}/><ColecaoExpress estado={estado}/><Trofeus itens={galeria(estado.temporadas)} titulo="Galeria de conquistas"/><button className="expresso-primario" onClick={onSair}>Voltar ao menu</button></>}
 {ocupado&&<p role="status">Processando…</p>}{erro&&<p role="alert">{erro}</p>}</section>
 {p&&estado.etapa!=='fim'&&<PainelLegado estado={estado}/>}
 {p&&<aside className="expresso-painel expresso-trajetoria" aria-label="Trajetória"><span className="expresso-kicker">Trajetória</span><h2>{p.nome}</h2><p>{p.idade} anos · Nº {p.numero??9} · OVR {p.ovr} · {p.nac}{p.reputacao!=null?' · Reputação '+p.reputacao:''}</p>{p.forma!=null&&<p className="ex-nota">Forma: {p.forma>=1.4?'Em alta':p.forma<=-1.4?'Em baixa':'Estável'} · Confiança {p.moral??65}/100</p>}{estado.clube&&<div className="ex-trajetoria-clube"><IdentidadeClube nome={estado.clube} ligaId={ligaId}/></div>}
 {estado.etapa!=='fim'&&<ColecaoExpress estado={estado}/>}
 <TrajetoriaHistorico estado={estado}/></aside>}</main></div>;
}
