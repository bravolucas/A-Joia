import React,{useState} from 'react';
import PersonagemCinematico from '../../comum/PersonagemCinematico.jsx';
import {bandeiraDe,escudoDe} from '../../comum/arte.js';
import {TacaCompeticao} from '../../comum/trofeus.jsx';
import {CLUBES} from '../../dados/data.js';
import {rangoCarta,EDICOES_CARTA,cartasDaCarreira,visualCarta,FUNDOS_CARTA,POSES_CARTA} from './cartas.js';
import {MolduraCarta} from './MolduraCarta.jsx';
import './CartaExpress.css';

function temaDe(carta){return EDICOES_CARTA[carta.edicao]||rangoCarta(carta.ovr);}
function cores(tema){return {'--cx-base':tema.base,'--cx-claro':tema.claro,'--cx-borda':tema.borda,'--cx-tinta':tema.tinta};}
function OpcoesRetrato({cerimonia=false}){
 const opcoes=cerimonia?POSES_CARTA.filter(([v,,g])=>v===''||v==='gala'||g==='Cerimônia'):POSES_CARTA;
 const grupos=['Automático','Retratos','Em campo','Comemorações','Cerimônia'];
 return grupos.map(g=>{
  const lista=opcoes.filter(([, ,grupo])=>(grupo||'Automático')===g);
  return lista.length>0&&<optgroup key={g} label={g}>{lista.map(([v,n])=><option key={v} value={v}>{n}</option>)}</optgroup>;
 });
}
const PRESTIGIO=new Set(['elite','protagonista','estrela','mundial','lendario','bola','copaMundo','hall']);
export function CartaExpress({carta,pose,mini=false}){
 const tema=temaDe(carta),clube=CLUBES.find(c=>c.nome===carta.clube);
 const nivel=carta.edicao||tema.id,premium=PRESTIGIO.has(nivel);
 const poseEscolhida=pose||carta.visual?.pose||tema.pose;
 const poseFinal=carta.edicao==='bola'&&poseEscolhida!=='gala'&&!poseEscolhida.startsWith('arquivo:gala-')?'gala':poseEscolhida;
 const escudo=clube&&escudoDe(clube.nome),bandeira=bandeiraDe(carta.nac),trofeu=carta.trofeu||tema.trofeu;
 return <article className={'cx-carta cx-'+(carta.edicao||tema.id)} style={cores(tema)} data-fundo={carta.visual?.fundo||'original'} data-prestigio={premium?'sim':'nao'} data-mini={mini?'sim':'nao'} aria-label={carta.nome+', OVR '+carta.ovr+', '+tema.nome}>
  <MolduraCarta estilo={nivel} fundo={carta.visual?.fundo} mini={mini}/>
  {premium&&<div className="cx-aura" aria-hidden="true"/>}
  <div className="cx-identidade"><strong>{carta.ovr}</strong><span>{carta.posicao}</span>{bandeira&&<img src={bandeira} alt={carta.nac}/>} {escudo&&<img src={escudo} alt={clube.nome}/>}</div>
  <PersonagemCinematico pose={poseFinal} semente={carta.codigo+':'+carta.id+':'+carta.ano} clube={carta.edicao==='bola'||carta.edicao==='hall'?null:clube} idade={carta.idade} aparencia={carta.aparencia} className="cx-retrato" enquadramento="busto" permitirLegado={false} style={{filter:'none'}}/>
  {premium&&!mini&&<div className="cx-brilho" aria-hidden="true"/>}
  {trofeu&&<div className="cx-trofeu"><TacaCompeticao nome={trofeu} tipo={carta.tipoTrofeu||tema.tipo} size={65}/></div>}
  <div className="cx-rodape">{premium&&<i className="cx-selo" aria-hidden="true"><svg viewBox="0 0 48 10"><path d="M1 5H17L24 1 31 5H47M17 5 24 9 31 5" fill="none" stroke="currentColor" strokeWidth="1.2"/></svg></i>}<strong>{carta.nome}</strong><span>{tema.nome}</span>{carta.detalhe&&<small>{carta.detalhe}</small>}<small>{carta.ano} · {carta.idade} anos</small></div>
 </article>;
}
export default function ColecaoExpress({estado,onPersonalizar,ocupado=false}){
 const [id,setId]=useState(()=>estado.etapa==='fim'?'hall':'atual');
 const p=estado.perfil,cartas=cartasDaCarreira(estado),ultima=estado.temporadas.at(-1);
 const atual={id:'atual',nome:p.nome,ovr:p.ovr,posicao:p.posicao,nac:p.nac,clube:estado.clube,idade:p.idade,ano:estado.etapa==='resumo'?ultima?.ano:estado.ano,codigo:p.codigo,aparencia:p.aparencia,visual:visualCarta(estado,'atual')};
 const escolhida=cartas.find(c=>c.id===id)||atual;
 const visual=escolhida.visual||visualCarta(estado,escolhida.id);
 return <section className="cx-colecao" aria-label="Coleção de cartas">
 <h2>{estado.etapa==='fim'?'Hall da Fama':'Sua carta'}</h2>
 <CartaExpress carta={escolhida}/>
 <div className="cx-editor">
 <label className="cx-pose">Retrato da carta atual<select disabled={ocupado} value={atual.visual.pose} onChange={e=>{setId('atual');onPersonalizar?.('atual',{pose:e.target.value})}}><OpcoesRetrato/></select></label>
 {escolhida.id!=='atual'&&<label className="cx-controle">Retrato da carta selecionada<select disabled={ocupado} value={escolhida.edicao==='bola'&&visual.pose!=='gala'&&!visual.pose.startsWith('arquivo:gala-')?'':visual.pose} onChange={e=>onPersonalizar?.(escolhida.id,{pose:e.target.value})}><OpcoesRetrato cerimonia={escolhida.edicao==='bola'}/></select></label>}
 <label className="cx-controle">Fundo da carta<select disabled={ocupado} value={visual.fundo} onChange={e=>onPersonalizar?.(escolhida.id,{fundo:e.target.value})}>{FUNDOS_CARTA.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>
 <button className="cx-reset" type="button" disabled={ocupado||(!visual.fundo&&!visual.pose)} onClick={()=>onPersonalizar?.(escolhida.id,{fundo:'',pose:''})}>Restaurar visual original</button>
 <small>Alterações apenas visuais. Overall, categoria e conquistas permanecem iguais.</small>
 </div>
 <details open={estado.etapa==='fim'?true:undefined} className="cx-album"><summary>Cartas conquistadas · {cartas.length}</summary>
 <div className="cx-miniaturas"><button type="button" className="cx-mini" style={cores(temaDe(atual))} aria-pressed={escolhida.id==='atual'} onClick={()=>setId('atual')}><MolduraCarta estilo={temaDe(atual).id} fundo={atual.visual.fundo} mini/><b>{atual.ovr}</b><span>Atual</span></button>
 {cartas.map(c=><button type="button" className="cx-mini" style={cores(temaDe(c))} key={c.id} aria-pressed={escolhida.id===c.id} onClick={()=>setId(c.id)}><MolduraCarta estilo={c.edicao||temaDe(c).id} fundo={c.visual?.fundo} mini/><b>{c.ovr}</b><span>{c.detalhe||temaDe(c).nome}</span><small>{c.ano}</small></button>)}</div>
 </details></section>;
}
