import React,{useLayoutEffect,useRef,useState} from 'react';
import './CentralSignature.css';
import './CabecalhoAtlas.css';
import PersonagemCentral,{poseCentralDisponivel} from '../comum/PersonagemCentral.jsx';
import {eventoRealCentral,poseContextualCentral} from '../comum/posesCentral.js';
import {ClubDot} from '../comum/components.jsx';
import {clubeDe,ovrDe,peDe} from './rapido.js';
import TextoComLinks from '../historia/TextoComLinks.jsx';
import BotaoHistoria from '../historia/HistoriaFutebol.jsx';

function irPara(id){
 const alvo=document.getElementById(id);
 if(!alvo)return;
 const reduzir=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 alvo.focus({preventScroll:true});
 alvo.scrollIntoView({block:'start',behavior:reduzir?'instant':'smooth'});
}

function navegarAtalhos(event){
 if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
 const botoes=Array.from(event.currentTarget.querySelectorAll('button'));
 const atual=botoes.indexOf(event.target);
 if(atual<0)return;
 const n=botoes.length;
 const destino={ArrowLeft:(atual+n-1)%n,ArrowRight:(atual+1)%n,Home:0,End:n-1}[event.key];
 if(destino===undefined)return;
 event.preventDefault();
 botoes[destino].focus({preventScroll:true});
}

export default function CentralSignature({treino,encerrando,c,clube,posicao,numero,acao,pendente,onFicha,onEstante,onInbox,onClube,pendencias=0,eventoId,eventoAberto=false,desafioResultado,desafioRevelado=false,simulando=false}){
 const slotRef=useRef(null);
 const navRef=useRef(null);
 useLayoutEffect(()=>{
  const slot=slotRef.current, nav=navRef.current;
  const central=slot?.closest('.csg-central'),hud=slot?.closest('.rp-jogador')?.querySelector(':scope > header');
  if(!slot||!nav||!central||!hud)return;
  let frame=0;
  const ajustar=()=>{
   frame=0;
   const caixa=slot.getBoundingClientRect(), topo=hud.getBoundingClientRect().bottom;
   const alturaHud=hud.getBoundingClientRect().height;
   const alturaNav=nav.getBoundingClientRect().height;
   const fixo=caixa.top<topo;
   // Mantém a mesma instância e o espaço original do menu para não saltar a página.
   if(slot.dataset.docked!=='true')slot.style.setProperty('--csg-slot-height',`${alturaNav}px`);
   slot.style.setProperty('--csg-dock-left',`${caixa.left}px`);
   slot.style.setProperty('--csg-dock-width',`${caixa.width}px`);
   slot.style.setProperty('--csg-dock-top',`${Math.max(0,topo)}px`);
   central.style.setProperty('--csg-hud-height',`${alturaHud}px`);
   central.style.setProperty('--csg-nav-height',`${alturaNav}px`);
   slot.dataset.docked=String(fixo);
  };
  const agendar=()=>{if(!frame)frame=requestAnimationFrame(ajustar);};
  ajustar();
  const observer=new ResizeObserver(agendar);
  observer.observe(hud);observer.observe(slot);observer.observe(nav);
  window.addEventListener('scroll',agendar,{passive:true});
  window.addEventListener('resize',agendar);
  return()=>{observer.disconnect();window.removeEventListener('scroll',agendar);window.removeEventListener('resize',agendar);if(frame)cancelAnimationFrame(frame);central.style.removeProperty('--csg-hud-height');central.style.removeProperty('--csg-nav-height');};
 },[]);
 const [perfil,setPerfil]=useState(false);
 const [costas,setCostas]=useState(false);
 const [movimento,setMovimento]=useState(true);
 const equipe=c.clubeNome?clubeDe(clube):null;
 const podeVerCamisa=!!equipe&&poseCentralDisponivel(c.aparencia,c.idade,'central-sobre-o-ombro');
 const mostraCostas=perfil&&costas&&podeVerCamisa;
 const voltar=()=>{
  setPerfil(false);setCostas(false);
  irPara('csg-inicio');
 };
 const titulo=perfil?c.nome:treino?'Pré-temporada':acao;
 const pose=perfil?'drible':encerrando?'despedida':'determinacao';
 const eventoPose=eventoRealCentral({eventoId,eventoAberto,desafioResultado,desafioRevelado,simulando,moral:c.moral,capitaoClube:c.jornada?.capitao?.clube,clubeAtual:c.emprestimo?.destino||c.clubeNome});
 const poseCentral=mostraCostas?'central-sobre-o-ombro':poseContextualCentral({perfil,encerrando,treino,pendente,pendencias,evento:eventoPose});
 const podeAnimar=poseCentralDisponivel(c.aparencia,c.idade,poseCentral);
 return <section id="csg-inicio" tabIndex={-1} className="csg-hero" aria-label="Central da carreira" data-perfil={perfil} data-costas={mostraCostas}>
  <div className="csg-nav-slot" ref={slotRef}><nav onKeyDown={navegarAtalhos} ref={navRef} aria-label="Atalhos da carreira" className="csg-nav">
   <button type="button" className="csg-nav-atual" onClick={voltar}><i className="csg-icon csg-grid" aria-hidden="true"/>Central</button>
   <button type="button" onClick={onInbox}><i className="csg-icon csg-inbox" aria-hidden="true"/><span>Caixa de entrada</span>{pendencias>0&&<span className="csg-inbox-pendente" aria-label="Decisão pendente">{pendencias}</span>}</button>
   <button type="button" onClick={onFicha}><i className="csg-icon csg-player" aria-hidden="true"/>Meu jogador</button>
   <button type="button" onClick={onClube}><i className="csg-icon csg-club" aria-hidden="true"/>Meu clube</button>
   <button type="button" onClick={()=>irPara('csg-trajetoria')}><i className="csg-icon csg-chart" aria-hidden="true"/>Trajetória</button>
   <button type="button" onClick={onEstante}><i className="csg-icon csg-trophy" aria-hidden="true"/>Conquistas</button>
  </nav></div>
  <div className="atlas-palco">
   <span className="atlas-numero" aria-hidden="true">{numero}</span>
   <PersonagemCentral className="atlas-atleta" poseCentral={poseCentral} movimento={movimento} pose={pose} enquadramento={perfil?'inteiro':'busto'} semente={c.nome} clube={equipe} aparencia={c.aparencia} numero={numero} idade={c.idade} permitirLegado={false}/>
   <div className="atlas-texto" key={titulo} aria-live="polite">
    <div className="atlas-marca">◆ &nbsp; {perfil?'Meu jogador':pendente?'Decisão pendente':'Próxima ação'} · {c.ano}</div>
    <h2 data-longo={titulo?.length>21}>{treino&&!perfil?<>Pré-<br/><em>temporada</em></>:titulo}</h2>
    {perfil?<p>{posicao} · {c.idade} anos · {peDe(c.pe).nome}</p>:treino?<p>Escolher treino para a nova temporada.</p>:<p>{pendente?'Confira as opções antes de seguir.':'Confira a próxima etapa da carreira.'}</p>}
    {perfil&&<dl className="atlas-totais">
     {[['Jogos',c.totais?.jogos],['Gols',c.totais?.gols],['Assistências',c.totais?.assist]].map(([nome,valor])=>
      <div key={nome}><dt>{nome}</dt><dd>{valor??'—'}</dd></div>)}
    </dl>}
    <button type="button" className="csg-avancar" onClick={perfil?onFicha:()=>irPara('csg-proximo-passo')}>
     <span>{perfil?'Abrir ficha':'Ver opções'}</span><span aria-hidden="true">→</span>
    </button>
   </div>
   <div className="atlas-assinatura">
    <span>{posicao} · #{numero}</span>
    <strong>{perfil?'OVR '+ovrDe(c):c.nome}</strong>
   </div>
  </div>
  <div className="atlas-rodape">
   <div>{equipe&&<ClubDot club={equipe} size={28}/>}<span className="atlas-clube-link"><TextoComLinks c={c}>{clube}</TextoComLinks></span>
    {/* No celular o clube sai do topo: o atalho para a história dele fica aqui. */}
    {equipe&&<BotaoHistoria c={c} nome={equipe.nome} className="atlas-clube-historia">{clube}</BotaoHistoria>}</div>
   <div className="atlas-rodape-acoes">
    {podeAnimar&&<button type="button" aria-pressed={!movimento} onClick={()=>setMovimento(v=>!v)}>{movimento?"Pausar atleta":"Animar atleta"}</button>}
    {perfil&&podeVerCamisa&&<button type="button" aria-pressed={mostraCostas} onClick={()=>setCostas(v=>!v)}>{mostraCostas?'Ver frente':'Ver camisa'}</button>}
    <button type="button" aria-pressed={perfil} onClick={()=>{setPerfil(p=>!p);setCostas(false)}}>{perfil?'← Voltar à ação':'Ver atleta →'}</button>
   </div>
  </div>
 </section>;
}

