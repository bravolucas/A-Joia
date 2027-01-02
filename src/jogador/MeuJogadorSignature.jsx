import React,{useEffect,useRef,useState} from 'react';
import PersonagemCentral,{poseCentralDisponivel} from '../comum/PersonagemCentral.jsx';
import {ESTUDIO_LIVING} from '../comum/livingPlayer.js';
import Icone from '../comum/Icone.jsx';
import {ClubDot} from '../comum/components.jsx';
import {bandeiraDe} from '../comum/arte.js';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import TextoComLinks from '../historia/TextoComLinks.jsx';
import {detalharOvr} from './detalheOvr.js';
import {clubeDe,ligaDe,numeroDe,nacDe,peDe,posicaoDe,statusNoClube,estadoMental,formatarValor,valorAtual,tracoDe} from './rapido.js';
import './MeuJogadorSignature.css';

const valor=n=>Number.isFinite(n)?n.toLocaleString('pt-BR'):'—';
function irPara(id){
 const alvo=document.getElementById('mjs-'+id);if(!alvo)return;
 alvo.focus({preventScroll:true});
 alvo.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function Dados({dados}){return <dl className="mjs-dados">{dados.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
function Medidor({nome,valor:v,extra}){
 return <div className="mjs-medidor"><div><span>{nome}</span><strong>{valor(v)}<small>/100</small></strong></div><div className="mjs-barra" role="progressbar" aria-label={nome} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.max(0,Math.min(100,v??0))}><span style={{width:`${Math.max(0,Math.min(100,v??0))}%`}}/></div>{extra&&<small>{extra}</small>}</div>
}
function AtributosAtlas({atributos,posicao}){
 const [id,selecionar]=useState(null);
 const ativo=atributos.find(a=>a.id===id)??atributos.reduce((a,b)=>b.peso>a.peso?b:a);
 const percentual=(ativo.porPonto*100).toLocaleString('pt-BR',{maximumFractionDigits:1});
 return <section className="mjs-atributos" aria-label="Atributos atuais">
  <div className="mjs-sec-cab"><h3>Atributos</h3><span>0–99</span></div>
  <div className="mjs-at-grade">{atributos.map(a=>{
   const nivel=Math.min(99,Math.max(0,a.valor));
   return <div className="mjs-at" key={a.id} data-relevancia={a.relevancia}>
    <button type="button" className="mjs-at-linha" aria-pressed={ativo.id===a.id}
      onClick={()=>selecionar(a.id)}><span>{a.nome}</span><strong>{valor(a.valor)}</strong></button>
    <div className="mjs-barra" role="progressbar" aria-label={a.nome} aria-valuemin={0} aria-valuemax={99} aria-valuenow={nivel}>
     <span style={{width:nivel/99*100+'%'}}/>
    </div>
    <small>{a.relevancia}</small>
   </div>;
  })}</div>
  <div className="mjs-impacto" aria-live="polite" aria-atomic="true">
   <strong>{percentual}%</strong>
   <div><b>{ativo.nome}</b><p>Peso no cálculo do OVR · {posicao}</p></div>
  </div>
 </section>;
}

export default function MeuJogadorSignature({c,onOvr,evolucao,carreira,configuracoes}){
 const raiz=useRef(null),[secao,S]=useState("perfil");
 const [poseEstudio,setPoseEstudio]=useState(""),[movimento,setMovimento]=useState(true);
 const poses=ESTUDIO_LIVING.filter(([id])=>!id||poseCentralDisponivel(c.aparencia,c.idade,id));
 const poseAtual=poses.some(([id])=>id===poseEstudio)?poseEstudio:"";
 useEffect(()=>{const el=raiz.current?.closest(".jr-gaveta-corpo");if(!el)return;const atualizar=()=>{if(!el.clientHeight||!el.getClientRects().length)return;if(el.scrollTop<=2){S("perfil");return;}const limite=el.getBoundingClientRect().top+110;let atual="perfil";for(const id of ["evolucao","carreira","configuracoes"]){const alvo=raiz.current?.querySelector("#mjs-"+id);if(alvo&&alvo.getBoundingClientRect().top<=limite)atual=id;}if(el.scrollTop>0&&el.scrollTop+el.clientHeight>=el.scrollHeight-3)atual="configuracoes";S(atual);};el.addEventListener("scroll",atualizar,{passive:true});const frame=requestAnimationFrame(atualizar);return()=>{cancelAnimationFrame(frame);el.removeEventListener("scroll",atualizar);};},[]);
 const clube=clubeDe(c.emprestimo?.destino||c.clubeNome),nac=nacDe(c.nac),numero=numeroDe(c),posicao=posicaoDe(c.posicao),d=detalharOvr(c),mental=estadoMental(c.moral),torcida=c.torcida?.[clube.nome]??30,flag=bandeiraDe(c.nac),tracos=(c.tracos||[]).map(tracoDe).filter(Boolean);
 const contrato=c.contrato,st=statusNoClube(c,clube.nome);
 const temporadas=c.temporadas||[],ultima=temporadas.at(-1),ovrAnterior=ultima?.ovrDepois??ultima?.ovr;
 const delta=Number.isFinite(ovrAnterior)?d.ovr-ovrAnterior:null;
 const sinal=n=>n>0?'+'+n:String(n);
 const destaques=[['Última temporada',ultima?.ano??'—'],['Nota média',Number.isFinite(ultima?.nota)?ultima.nota.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:2}):'—'],['OVR desde a última temporada',delta===null?'—':sinal(delta)]];
 const icones={perfil:'💎',evolucao:'📈',carreira:'💼',configuracoes:'⚙︎'};
 return <div className="mjs-app" ref={raiz}>
  <nav className="mjs-nav" aria-label="Áreas de Meu Jogador">{[['perfil','Perfil'],['evolucao','Evolução'],['carreira','Carreira'],['configuracoes','Configurações']].map(([id,n])=><button type="button" aria-current={secao===id?"location":undefined} onClick={()=>{S(id);irPara(id);}} key={id}><i aria-hidden="true"><Icone e={icones[id]} size={19}/></i><span>{n}</span></button>)}</nav>
  <section id="mjs-perfil" className="mjs-topo" tabIndex={-1} aria-label="Perfil do atleta">
   <div className="mjs-estudio">
    <div className="mjs-placa"><span>◆ &nbsp; A JOIA</span><strong>{c.posicao}</strong><small>{posicao.label}</small></div>
    <div className="mjs-camisa-numero" aria-hidden="true">{numero}</div>
    <PersonagemCentral className="mjs-personagem" poseCentral={poseAtual} movimento={movimento} pose="neutro" enquadramento="busto" clube={clube} aparencia={c.aparencia} numero={numero} idade={c.idade} semente={c.nome} permitirLegado={false}/>
    <button type="button" className="mjs-ovr" onClick={onOvr} aria-label="Detalhar OVR"><span>OVERALL</span><strong>{d.ovr}</strong><small>Detalhar OVR ↗</small></button>
    {poses.length>1&&<div className="mjs-living-controles"><label><span>Pose</span><select aria-label="Pose do atleta" value={poseAtual} onChange={e=>setPoseEstudio(e.target.value)}>{poses.map(([id,nome])=><option key={id} value={id}>{nome}</option>)}</select></label>{poseAtual&&<button type="button" aria-pressed={!movimento} onClick={()=>setMovimento(v=>!v)}>{movimento?"Pausar movimento":"Retomar movimento"}</button>}</div>}
    <div className="mjs-estudio-rodape"><span>{c.ano}</span><span>◆</span><span>#{numero}</span></div>
   </div>
   <div className="mjs-perfil">
    <div className="mjs-identidade">
     <div className="mjs-nacao">{flag&&<img src={flag} alt=""/>}<span>{nac.label}</span><span className="mjs-divisor">◆</span><span>{c.idade} anos</span></div>
     <h2><LinkEntidade tipo="jogador" id="voce" nome={c.nome}/></h2>
     <div className="mjs-clube"><ClubDot club={clube} size={30}/><span><LinkEntidade tipo="clube" nome={clube.nome}/>{c.emprestimo?' (empréstimo)':''}</span><small><TextoComLinks>{ligaDe(clube.liga).nome}</TextoComLinks></small></div>
     <Dados dados={ [['Posição',posicao.label],['Pé dominante',peDe(c.pe).nome],['Camisa',numero],['Situação',st.label]] }/>
    </div>
    <AtributosAtlas atributos={d.atributos} posicao={c.posicao}/>
   </div>
  </section>
  <div className="mjs-resumo" aria-label="Números da carreira">
   { [['Temporadas',valor(c.temporadas?.length)],['Jogos',valor(c.totais?.jogos)],['Gols',valor(c.totais?.gols)],['Assistências',valor(c.totais?.assist)],['Valor de mercado',formatarValor(valorAtual(c))]].map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}
  </div>
  <section className="mjs-caracteristicas" aria-label="Características de carreira">
   <div className="mjs-sec-cab"><h3>Características de carreira</h3><span>{tracos.length} adquirida{tracos.length!==1?'s':''}</span></div>
   {tracos.length?<div className="mjs-tracos">{tracos.map(t=><article key={t.id||t.nome} className="mjs-traco"><span className="mjs-insignia" aria-hidden="true"><Icone e={t.icone||'◆'} size={26}/></span><div><strong>{t.nome}</strong><small>{t.desc}</small></div></article>)}</div>:<div className="mjs-sem-traco"><span aria-hidden="true" className="mjs-insignia mjs-insignia-vazia">◆</span><div><strong>Nenhuma característica conquistada</strong><small>As características adquiridas nos marcos da carreira aparecem aqui.</small></div></div>}
  </section>
  <section id="mjs-evolucao" className="mjs-secao" tabIndex={-1} aria-label="Evolução do atleta">
   <div className="mjs-sec-cab"><h3>Evolução</h3><span>{c.ano}</span></div>
   <div className="mjs-evolucao-destaques" aria-label="Última temporada">{destaques.map(([k,v],i)=><div key={k}><span>{k}</span><strong data-tendencia={i===2&&delta!==null?(delta>0?'alta':delta<0?'baixa':'igual'):undefined}>{v}</strong></div>)}</div>
   <div className="mjs-medidores"><Medidor nome="Moral" valor={c.moral} extra={mental.nome}/><Medidor nome="Torcida" valor={torcida}/><Medidor nome="Fama" valor={c.fama}/></div>
   <div className="mjs-controles">{evolucao}</div>
  </section>
  <section id="mjs-carreira" className="mjs-secao" tabIndex={-1} aria-label="Situação profissional">
   <div className="mjs-sec-cab"><h3>Carreira</h3><span>VÍNCULO PROFISSIONAL</span></div>
   {contrato&&<div className="mjs-contrato"><Dados dados={ [['Salário anual',formatarValor(contrato.salario)],['Cláusula',formatarValor(contrato.multa)],['Contrato',contrato.restantes<=0?'Encerrado':`${contrato.restantes} ano${contrato.restantes>1?'s':''}`]] }/></div>}
   <div className="mjs-controles">{carreira}</div>
  </section>
  <section id="mjs-configuracoes" className="mjs-secao" tabIndex={-1} aria-label="Configurações da carreira">
   <div className="mjs-sec-cab"><h3>Configurações</h3></div><div className="mjs-controles">{configuracoes}</div>
  </section>
 </div>;
}
