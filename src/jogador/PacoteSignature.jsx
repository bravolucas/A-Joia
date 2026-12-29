import React,{useEffect,useRef,useState} from 'react';
import CenaFotografica from '../comum/CenaFotografica.jsx';
import {cenaOrigem} from '../comum/direcaoCenas.js';
import origens from '../../arte/criacao/origens-signature.webp';
import perfis from '../../arte/criacao/perfis-signature.webp';
import foil from '../../arte/criacao/pacote-signature.webp';
import './PacoteSignature.css';

const extras={rua:0,interior:1,prodigio:2,projeto:3,tardio:4,goleiros:5};
const perfilFotos={precoce:0,maturado:1,midiatico:2,ascensao:3,guerreiro:4,festeiro:5,estudioso:6,destemido:7,disciplinado:8,carismatico:9,resiliente:10,intenso:11};
function FotoCarta({tipo,id}){
 if(tipo==='origem'&&!Object.hasOwn(extras,id))return <CenaFotografica cena={cenaOrigem(id)} className="cc-carta-foto"/>;
 const perfil=tipo==='perfil', indice=(perfil?perfilFotos:extras)[id]??0, colunas=perfil?3:2;
 const w=perfil?4:3,h=perfil?3:2,x=indice%colunas*w,y=Math.floor(indice/colunas)*h,tamanho=perfil?12:6;
 return <svg className="cena-fotografica cc-carta-foto" data-cena={`signature-${tipo}-${id}`} aria-hidden="true" focusable="false" viewBox={`${x+.02} ${y+.02} ${w-.04} ${h-.04}`} preserveAspectRatio="xMidYMid slice"><image href={perfil?perfis:origens} width={tamanho} height={tamanho} preserveAspectRatio="none"/></svg>;
}

function FacePacote({label,parte=''}) {
 return <div className={`cc-pack-foil ${parte}`} aria-hidden="true"><img src={foil} alt="" draggable="false"/><span className="cc-pack-foil-tipo">{label}</span><span className="cc-pack-foil-conteudo">3 CARTAS</span></div>;
}

export default function PacoteSignature({tipo,opcoes,escolhido,restantes,bloqueado,revelado,onRevelar,onEscolher,onSortear}){
 const origem=tipo==='origem',label=origem?'ORIGEM':'PERFIL';
 const [fase,FASE]=useState(revelado?'aberto':'selado');
 const timers=useRef([]),trava=useRef(false);
 const limpar=()=>{timers.current.forEach(clearTimeout);timers.current=[];};
 useEffect(()=>limpar,[]);
 const concluir=()=>{limpar();trava.current=false;FASE('aberto');onRevelar();};
 const abrir=()=>{if(trava.current||bloqueado)return;trava.current=true;onRevelar();
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){concluir();return;}
  FASE('rasgando');timers.current.push(setTimeout(()=>FASE('revelando'),1000),setTimeout(concluir,1800));
 };
 const reabrir=()=>{if(restantes<=0||fase!=='aberto'||bloqueado||trava.current)return;onSortear();abrir();};
 const visivel=fase==='revelando'||fase==='aberto',pronto=fase==='aberto';
 return <section className="cc-sorteio cc-pack" data-tipo={tipo} data-fase={fase} aria-label={origem?'Pacote de origem':'Pacote de perfil'}>
  {!visivel&&<div className="cc-pack-palco">
   <div className="cc-pack-refletor" aria-hidden="true"/>
   <div className="cc-pack-pacote" aria-hidden="true">
    <div className="cc-pack-cardback"><span>◆</span><b>A JOIA</b><small>SIGNATURE</small></div>
    <FacePacote label={label} parte="cc-pack-foil-base"/><FacePacote label={label} parte="cc-pack-foil-topo"/>
   </div>
   {fase==='selado'?<><h2>Seu pacote de {origem?'origem':'perfil'}</h2><p>Abra o pacote e escolha uma das três cartas.</p><button type="button" className="cc-pack-abrir" onClick={abrir} disabled={bloqueado} aria-label={`Abrir pacote de ${tipo}`}>Abrir pacote <span aria-hidden="true">→</span></button></>:<><p className="cc-pack-abrindo" role="status">Rasgando o pacote…</p><button type="button" className="cc-pack-pular" onClick={concluir}>Pular animação</button></>}
  </div>}
  {visivel&&<>
   <div className="cc-pack-baralho cc-baralho" role="group" aria-label={origem?'Origens disponíveis':'Personalidades disponíveis'}>
    {opcoes.map((i,n)=><button key={i.id} type="button" className="cc-carta cc-pack-carta cc-origem-carta" style={{'--ordem':n}} aria-pressed={escolhido===i.id} disabled={!pronto||bloqueado} onClick={()=>onEscolher(i.id)}>
      <div className="cc-pack-moldura">
       <div className="cc-pack-cab"><span className="cc-pack-marca">◆ A JOIA</span><span>{label}</span></div>
       <div className="cc-pack-foto cc-origem-foto"><FotoCarta tipo={tipo} id={i.id}/><span className="cc-pack-foto-quina" aria-hidden="true"/></div>
       <div className="cc-pack-nome"><h2>{i.nome||i.label}</h2></div>
       <div className="cc-pack-miolo">
        <p className="cc-origem-desc">{i.desc}</p>
        {origem&&i.perk&&<div className="cc-origem-perk"><span>VANTAGEM INICIAL</span><b>{i.perk}</b></div>}
        {!origem&&<div className="cc-pack-atributos"><div><span>AUGE ATÉ</span><strong>{i.picoFim}<small> anos</small></strong></div><div><span>DECLÍNIO A PARTIR DE</span><strong>{i.declinioApartir}<small> anos</small></strong></div></div>}
        <span className="cc-origem-escolher">{escolhido===i.id?'✓ Escolhido':'Escolher carta'} <i aria-hidden="true">→</i></span>
       </div>
      </div>
    </button>)}
   </div>
   <div className="cc-pack-sorteio">
     <div className="cc-pack-tentativas"><span>Novas opções disponíveis</span><div className="cc-origem-fichas" aria-hidden="true">{[0,1,2].map(n=><i key={n} data-disponivel={n<restantes?'true':'false'}/>)}</div></div>
     <button type="button" className="cc-aleatorio" disabled={restantes===0||bloqueado||!pronto} onClick={reabrir}>↻ Novas opções · {restantes} restantes</button>
   </div>
   <p className="cc-pack-status" role="status">{opcoes.map(i=>i.nome||i.label).join(' · ')}</p>
  </>}
 </section>;
}
