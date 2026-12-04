import React,{useState} from 'react';
import PersonagemCinematico from '../../comum/PersonagemCinematico.jsx';
import {bandeiraDe,escudoDe} from '../../comum/arte.js';
import {TacaCompeticao} from '../../comum/trofeus.jsx';
import {CLUBES} from '../../dados/data.js';
import {rangoCarta,EDICOES_CARTA,cartasDaCarreira} from './cartas.js';
import {MolduraCarta} from './MolduraCarta.jsx';
import './CartaExpress.css';

function temaDe(carta){return EDICOES_CARTA[carta.edicao]||rangoCarta(carta.ovr);}
function cores(tema){return {'--cx-base':tema.base,'--cx-claro':tema.claro,'--cx-borda':tema.borda,'--cx-tinta':tema.tinta};}
export function CartaExpress({carta,pose}){
 const tema=temaDe(carta),clube=CLUBES.find(c=>c.nome===carta.clube);
 const escudo=clube&&escudoDe(clube.nome),bandeira=bandeiraDe(carta.nac),trofeu=carta.trofeu||tema.trofeu;
 return <article className={'cx-carta cx-'+(carta.edicao||tema.id)} style={cores(tema)} aria-label={carta.nome+', OVR '+carta.ovr+', '+tema.nome}>
  <MolduraCarta estilo={carta.edicao||tema.id}/>
  <div className="cx-identidade"><strong>{carta.ovr}</strong><span>{carta.posicao}</span>{bandeira&&<img src={bandeira} alt={carta.nac}/>} {escudo&&<img src={escudo} alt={clube.nome}/>}</div>
  <PersonagemCinematico pose={pose||tema.pose} semente={carta.codigo} clube={carta.edicao==='bola'||carta.edicao==='hall'?null:clube} idade={carta.idade} aparencia={carta.aparencia} className="cx-retrato" permitirLegado={false} style={{filter:'none'}}/>
  {trofeu&&<div className="cx-trofeu"><TacaCompeticao nome={trofeu} tipo={carta.tipoTrofeu||tema.tipo} size={65}/></div>}
  <div className="cx-rodape"><strong>{carta.nome}</strong><span>{tema.nome}</span>{carta.detalhe&&<small>{carta.detalhe}</small>}<small>{carta.ano} · {carta.idade} anos</small></div>
 </article>;
}
const POSES=[['neutro','Retrato'],['determinacao','Concentrado'],['gratidao','Agradecimento'],['capitania','Capitão'],['comemoracao','Comemoração'],['gol','Gol'],['gala','Cerimônia']];
export default function ColecaoExpress({estado}){
 const [id,setId]=useState(()=>estado.etapa==='fim'?'hall':'atual'),[pose,setPose]=useState('');
 const p=estado.perfil,cartas=cartasDaCarreira(estado),ultima=estado.temporadas.at(-1);
 const atual={id:'atual',nome:p.nome,ovr:p.ovr,posicao:p.posicao,nac:p.nac,clube:estado.clube,idade:p.idade,ano:estado.etapa==='resumo'?ultima?.ano:estado.ano,codigo:p.codigo,aparencia:p.aparencia};
 const escolhida=cartas.find(c=>c.id===id)||atual;
 return <section className="cx-colecao" aria-label="Coleção de cartas">
 <h2>{estado.etapa==='fim'?'Hall da Fama':'Sua carta'}</h2>
 <CartaExpress carta={escolhida} pose={id==='atual'?pose:undefined}/>
 <label className="cx-pose">Retrato da carta atual<select value={pose} onChange={e=>{setId('atual');setPose(e.target.value)}}><option value="">Automático por nível</option>{POSES.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>
 <details open={estado.etapa==='fim'?true:undefined} className="cx-album"><summary>Cartas conquistadas · {cartas.length}</summary>
 <div className="cx-miniaturas"><button type="button" className="cx-mini" style={cores(temaDe(atual))} aria-pressed={id==='atual'} onClick={()=>setId('atual')}><MolduraCarta estilo={temaDe(atual).id} mini/><b>{atual.ovr}</b><span>Atual</span></button>
 {cartas.map(c=><button type="button" className="cx-mini" style={cores(temaDe(c))} key={c.id} aria-pressed={id===c.id} onClick={()=>setId(c.id)}><MolduraCarta estilo={c.edicao||temaDe(c).id} mini/><b>{c.ovr}</b><span>{c.detalhe||temaDe(c).nome}</span><small>{c.ano}</small></button>)}</div>
 </details></section>;
}
