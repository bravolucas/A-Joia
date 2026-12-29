import React,{useState} from 'react';
import {POSICOES} from '../dados/data.js';
import {miniDaPosicao} from './rapido.js';
import campo from '../../arte/criacao/campo-signature.webp';
import jogador from '../../arte/criacao/jogador-tatico.webp';
import goleiro from '../../arte/criacao/goleiro-tatico.webp';
import './PosicaoSignature.css';

// Coordinates are percentages of a single pitch, shared by its markings and hit targets.
const pontos={ME:[22,46],MD:[78,46],ALE:[20,58],ALD:[80,58],GOL:[50,94],ZAG:[55,79],LD:[91,71],LE:[9,71],VOL:[41,64],MC:[59,51],MEI:[41,38],PD:[86,26],PE:[14,26],ATA:[50,17]};
// Project the positions onto the exact perspective plane; interactive avatars
// live on a separate flat layer so their silhouettes and hitboxes cannot be clipped.
const projetar=([x,y],altura,angulo,perspectiva,borda)=>{
 const rad=angulo*Math.PI/180;
 const py=(y/100-.5)*(altura-2*borda);
 const fator=perspectiva/(perspectiva-py*Math.sin(rad));
 return [(x/100-.5)*fator,(py*Math.cos(rad)*fator)/altura];
};
const coordenadas=p=>{
 const desktop=projetar(p,595,32,950,6),mobile=projetar(p,505,27,1000,4),pequeno=projetar(p,470,27,1000,4);
 return {'--dx-d':desktop[0],'--dy-d':desktop[1],'--dx-m':mobile[0],'--dy-m':mobile[1],'--dx-p':pequeno[0],'--dy-p':pequeno[1]};
};
const setores={GOL:'Gol',ZAG:'Defesa',LD:'Defesa',LE:'Defesa',ALE:'Defesa',ALD:'Defesa',VOL:'Meio-campo',MC:'Meio-campo',MEI:'Meio-campo',ME:'Meio-campo',MD:'Meio-campo',PD:'Ataque',PE:'Ataque',ATA:'Ataque'};
const descricoes={
 GOL:'Proteja a meta e seja a última linha de defesa.', ZAG:'Feche os espaços e comande a proteção da área.',
 LD:'Defenda o corredor direito e apoie o ataque.', LE:'Defenda o corredor esquerdo e apoie o ataque.',
 ALE:'Percorra o corredor esquerdo, entre defesa e ataque.',ALD:'Percorra o corredor direito, entre defesa e ataque.',
 VOL:'Proteja a defesa e faça a ligação com o meio.',MC:'Conecte os dois lados do campo, da defesa ao ataque.',
 MEI:'Crie espaços e encontre o passe que decide o jogo.',ME:'Construa jogadas pelo lado esquerdo do meio.',MD:'Construa jogadas pelo lado direito do meio.',
 PD:'Abra o jogo pela direita e ameace a defesa.',PE:'Abra o jogo pela esquerda e ameace a defesa.',
 ATA:'Ocupe a área e transforme oportunidades em gols.'
};
const decisoes={penalti:'No pênalti',falta:'Na falta',passe:'No último passe',defesa:'Defendendo o gol'};
export default function PosicaoSignature({pos,nome,onEscolher,onSortear}){
 const [hover,H]=useState(null),[foco,F]=useState(null);
 const destaque=hover||foco||pos;
 const papel=POSICOES.find(p=>p.id===destaque);
 const escolher=id=>{H(null);onEscolher(id);};
 return <>
  <section className="cc-tatica" aria-label="Prancheta tática">
   <div className="cc-tatica-cab"><span>CAMPO DE POSIÇÕES</span><span>↑ ATAQUE</span></div>
   <div className="cc-tatica-palco">
    <div className="cc-tatica-base">
     <div className="cc-tatica-campo" aria-hidden="true">
      <div className="cc-tatica-gramado" style={{backgroundImage:`url(${campo})`}} aria-hidden="true">
       <div className="cc-tatica-linhas"><i className="cc-tatica-meio"/><i className="cc-tatica-circulo"/><i className="cc-tatica-area superior"/><i className="cc-tatica-area inferior"/><i className="cc-tatica-pequena superior"/><i className="cc-tatica-pequena inferior"/><i className="cc-tatica-ponto superior"/><i className="cc-tatica-ponto inferior"/></div>
      </div>
      </div>
    </div>
    <div className="cc-tatica-jogadores" role="group" aria-label="Campo de posições">
      {POSICOES.map(p=><button type="button" key={p.id} className="cc-tatica-marcador" style={coordenadas(pontos[p.id])} aria-label={`${p.id} — ${p.label}`} aria-pressed={pos===p.id} data-preview={destaque===p.id&&pos!==p.id?'true':undefined}
       onPointerEnter={e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')H(p.id);}} onPointerLeave={()=>H(null)}
       onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))F(p.id);}} onBlur={()=>F(null)} onClick={()=>escolher(p.id)}>
       <span className="cc-tatica-apoio" aria-hidden="true"/><span className="cc-tatica-avatar" aria-hidden="true"><img src={p.id==='GOL'?goleiro:jogador} alt="" draggable="false"/><b>{p.id}</b></span><span className="cc-tatica-nome">{p.id}</span>
      </button>)}
    </div>
   </div>
   <div className="cc-tatica-rodape"><span>{POSICOES.length} posições disponíveis</span><span>◆ Posição selecionada</span></div>
  </section>
  <div className="cc-controles cc-tatica-controles">
   <div className="cc-tatica-dossie" aria-live="polite" aria-atomic="true">
    <div className="cc-tatica-dossie-top"><span>{papel?(destaque===pos?'POSIÇÃO SELECIONADA':'EXPLORANDO POSIÇÃO'):'SEU LUGAR EM CAMPO'}</span><span>{nome}</span></div>
    <div className="cc-tatica-retrato" aria-hidden="true">
     <span className="cc-tatica-retrato-letra">{papel?.id||'?'}</span>
     <span className="cc-tatica-retrato-aro"/>
     <img src={papel?.id==='GOL'?goleiro:jogador} alt="" draggable="false"/>
     {papel&&<b className="cc-tatica-retrato-camisa">{papel.id}</b>}
    </div>
    <div className="cc-tatica-papel">
     <span>{papel?setores[destaque]:'Posição ainda não escolhida'}</span>
     <h2>{papel?.label||'O campo espera por você'}</h2>
     <p>{papel?descricoes[destaque]:'Passe sobre um jogador ou toque para escolher sua posição.'}</p>
    </div>
    {papel&&<div className="cc-tatica-decisao"><span>NAS DECISÕES</span><strong>{decisoes[miniDaPosicao(destaque)]}</strong></div>}
   </div>
   <button type="button" className="cc-aleatorio cc-tatica-sortear" onClick={()=>{H(null);F(null);onSortear();}}>↻ Sortear posição</button>
  </div>
 </>;
}
