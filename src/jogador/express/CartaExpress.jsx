import React,{useState} from 'react';
import PersonagemCinematico from '../../comum/PersonagemCinematico.jsx';
import {bandeiraDe,escudoDe} from '../../comum/arte.js';
import {TacaCompeticao} from '../../comum/trofeus.jsx';
import {CLUBES_EXPRESS as CLUBES} from './catalogoExpress.js';
import {rangoCarta,EDICOES_CARTA,cartasDaCarreira,visualCarta,FUNDOS_CARTA,POSES_CARTA,cartaFormal,posePermitidaCarta,resolverPoseCarta,familiaCarta,cartasTreinadorExpress} from './cartas.js';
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
const PRESTIGIO=new Set(['tecnicoHall','tecnicoMundial','tecnicoHistorico','tecnicoContinental','elite','protagonista','estrela','mundial','lendario','bola','copaMundo','hall']);
export function CartaExpress({carta,pose,mini=false}){
 const tema=temaDe(carta),clube=CLUBES.find(c=>c.nome===carta.clube);
 const nivel=carta.edicao||tema.id,premium=PRESTIGIO.has(nivel);
 const poseFinal=resolverPoseCarta(carta,pose),familia=familiaCarta(carta);
 const escudo=clube&&escudoDe(clube.nome),bandeira=bandeiraDe(carta.nac),bandeiraEquipe=carta.nacEquipe&&bandeiraDe(carta.nacEquipe),trofeu=carta.trofeu||tema.trofeu;
 return <article className={'cx-carta cx-'+(carta.edicao||tema.id)} style={cores(tema)} data-fundo={carta.visual?.fundo||'original'} data-prestigio={premium?'sim':'nao'} data-familia={familia} data-formal={cartaFormal(carta.edicao)?'sim':'nao'} data-mini={mini?'sim':'nao'} data-profissao={carta.profissao||'jogador'} aria-label={carta.nome+', '+(carta.profissao==='treinador'?'Reputação ':'OVR ')+carta.ovr+', '+tema.nome}>
  <MolduraCarta estilo={nivel} fundo={carta.visual?.fundo} mini={mini}/>
  {premium&&<div className="cx-aura" aria-hidden="true"/>}
  <div className="cx-assinatura" aria-hidden="true">A JOIA</div>
  <div className="cx-identidade"><strong>{carta.ovr}</strong><span>{carta.posicao}</span>{bandeira&&<img src={bandeira} alt={carta.nac}/>} {escudo&&<img src={escudo} alt={clube.nome}/>} {bandeiraEquipe&&<img src={bandeiraEquipe} alt={carta.nacEquipe}/>}</div>
  <PersonagemCinematico pose={poseFinal} semente={carta.codigo+':'+carta.id+':'+carta.ano} clube={cartaFormal(carta.edicao)?null:clube} idade={carta.idade} aparencia={carta.aparencia} className="cx-retrato" enquadramento="busto" permitirLegado={false} style={{filter:'none'}}/>
  {premium&&!mini&&<div className="cx-brilho" aria-hidden="true"/>}
  {familia==='acervo'&&<div className="cx-insignia-acervo" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M20 2 37 13 31 32 20 38 9 32 3 13Z M20 8 30 16 20 31 10 16Z M10 16H30M20 8V31" fill="none" stroke="currentColor" strokeWidth="1.2"/></svg></div>}
  {trofeu&&<div className="cx-trofeu"><TacaCompeticao nome={trofeu} tipo={carta.tipoTrofeu||tema.tipo} size={65}/></div>}
  <div className="cx-rodape">{premium&&<i className="cx-selo" aria-hidden="true"><svg viewBox="0 0 48 10"><path d="M1 5H17L24 1 31 5H47M17 5 24 9 31 5" fill="none" stroke="currentColor" strokeWidth="1.2"/></svg></i>}<strong title={carta.nome}>{carta.nome}</strong><span>{tema.nome}</span>{carta.profissao==='treinador'&&<small>{carta.clube||'Treinador'}</small>}{carta.detalhe&&<small>{carta.detalhe}</small>}<small>{carta.ano} · {carta.idade} anos</small></div>
 </article>;
}
function GaleriaFundos({carta,fundo,ocupado,onEscolher}){
 const [aberta,setAberta]=useState(false),tema=temaDe(carta),nivel=carta.edicao||tema.id;
 return <details className="cx-galeria-fundos" onToggle={e=>setAberta(e.currentTarget.open)}>
  <summary>Comparar os 12 fundos</summary>
  {aberta&&<div className="cx-fundos-grid" role="group" aria-label="Galeria de fundos das cartas">
   {FUNDOS_CARTA.map(([id,nome])=><button type="button" key={id} data-fundo-opcao={id||'original'} disabled={ocupado} aria-pressed={fundo===id} onClick={()=>onEscolher(id)}>
    <span className="cx-fundo-amostra"><MolduraCarta estilo={nivel} fundo={id} mini/></span><span>{nome}</span>
   </button>)}
  </div>}
 </details>;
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
 <p className="cx-editor-alvo">Personalizando <strong>{escolhida.id==='atual'?'carta atual':escolhida.detalhe||temaDe(escolhida).nome}</strong></p>
 <label className="cx-pose">Retrato da carta atual<select disabled={ocupado} value={atual.visual.pose} onChange={e=>{setId('atual');onPersonalizar?.('atual',{pose:e.target.value})}}><OpcoesRetrato/></select></label>
 {escolhida.id!=='atual'&&<label className="cx-controle">Retrato da carta selecionada<select disabled={ocupado} value={posePermitidaCarta(escolhida.edicao,visual.pose)?visual.pose:''} onChange={e=>onPersonalizar?.(escolhida.id,{pose:e.target.value})}><OpcoesRetrato cerimonia={cartaFormal(escolhida.edicao)}/></select></label>}
 <label className="cx-controle">Fundo da carta<select disabled={ocupado} value={visual.fundo} onChange={e=>onPersonalizar?.(escolhida.id,{fundo:e.target.value})}>{FUNDOS_CARTA.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>
 <GaleriaFundos carta={escolhida} fundo={visual.fundo} ocupado={ocupado} onEscolher={fundo=>onPersonalizar?.(escolhida.id,{fundo})}/>
 <button className="cx-reset" type="button" disabled={ocupado||(!visual.fundo&&!visual.pose)} onClick={()=>onPersonalizar?.(escolhida.id,{fundo:'',pose:''})}>Restaurar visual original</button>
 <small>Alterações apenas visuais. Overall, categoria e conquistas permanecem iguais.</small>
 </div>
 <details open={estado.etapa==='fim'?true:undefined} className="cx-album"><summary>Cartas conquistadas · {cartas.length}</summary>
 <div className="cx-miniaturas"><button type="button" className="cx-mini" style={cores(temaDe(atual))} aria-pressed={escolhida.id==='atual'} onClick={()=>setId('atual')}><MolduraCarta estilo={temaDe(atual).id} fundo={atual.visual.fundo} mini/><b>{atual.ovr}</b><span>Atual</span></button>
 {cartas.map(c=><button type="button" className="cx-mini" style={cores(temaDe(c))} key={c.id} aria-pressed={escolhida.id===c.id} onClick={()=>setId(c.id)}><MolduraCarta estilo={c.edicao||temaDe(c).id} fundo={c.visual?.fundo} mini/><b>{c.ovr}</b><span>{c.detalhe||temaDe(c).nome}</span><small>{c.ano}</small></button>)}</div>
 </details></section>;
}

export function ColecaoTreinadorExpress({estado,onPersonalizar,ocupado=false}){
 const [id,setId]=useState(null),cartas=cartasTreinadorExpress(estado),escolhida=cartas.find(c=>c.id===id)||cartas.find(c=>c.edicao==='tecnicoHall')||cartas.at(-1);
 if(!escolhida)return <section className="cx-colecao"><h2>Cartas de treinador</h2><p>Conclua sua primeira temporada para começar a coleção técnica.</p></section>;
 const visual=escolhida.visual;
 return <section className="cx-colecao" aria-label="Coleção de treinador"><h2>Cartas de treinador · {cartas.length}</h2><CartaExpress carta={escolhida}/><div className="cx-editor">
 <p className="cx-editor-alvo">Personalizando <strong>{escolhida.detalhe}</strong></p>
 <label className="cx-controle">Retrato<select disabled={ocupado} value={posePermitidaCarta(escolhida.edicao,visual.pose)?visual.pose:''} onChange={e=>onPersonalizar?.(escolhida.id,{pose:e.target.value})}><OpcoesRetrato cerimonia/></select></label>
 <label className="cx-controle">Fundo<select disabled={ocupado} value={visual.fundo} onChange={e=>onPersonalizar?.(escolhida.id,{fundo:e.target.value})}>{FUNDOS_CARTA.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>
 <GaleriaFundos carta={escolhida} fundo={visual.fundo} ocupado={ocupado} onEscolher={fundo=>onPersonalizar?.(escolhida.id,{fundo})}/>
 <button className="cx-reset" type="button" disabled={ocupado||(!visual.fundo&&!visual.pose)} onClick={()=>onPersonalizar?.(escolhida.id,{fundo:'',pose:''})}>Restaurar visual original</button>
 <small>A coleção técnica não modifica overall, reputação ou conquistas.</small></div>
 <details className="cx-album"><summary>Cartas conquistadas · {cartas.length}</summary><div className="cx-miniaturas">{cartas.map(c=><button type="button" className="cx-mini" style={cores(temaDe(c))} key={c.id} aria-pressed={c.id===escolhida.id} onClick={()=>setId(c.id)}><MolduraCarta estilo={c.edicao} fundo={c.visual?.fundo} mini/><b>{c.ovr}</b><span>{c.detalhe}</span><small>{c.ano}</small></button>)}</div></details></section>;
}
