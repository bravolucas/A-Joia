import React from 'react';
import {POSICOES} from '../dados/data.js';
import {miniDaPosicao} from './rapido.js';
import campo from '../../arte/criacao/campo-signature.webp';
import './PosicaoSignature.css';

// Coordinates are percentages of a single pitch, shared by its markings and hit targets.
const pontos={ME:[22,46],MD:[78,46],ALE:[13,58],ALD:[87,58],GOL:[50,91],ZAG:[50,76],LD:[86,70],LE:[14,70],VOL:[50,61],MC:[50,49],MEI:[50,37],PD:[86,26],PE:[14,26],SA:[50,24],ATA:[50,12]};
const setores={GOL:'Gol',ZAG:'Defesa',LD:'Defesa',LE:'Defesa',ALE:'Defesa',ALD:'Defesa',VOL:'Meio-campo',MC:'Meio-campo',MEI:'Meio-campo',ME:'Meio-campo',MD:'Meio-campo',PD:'Ataque',PE:'Ataque',SA:'Ataque',ATA:'Ataque'};
const descricoes={
 GOL:'Proteja a meta e seja a última linha de defesa.', ZAG:'Feche os espaços e comande a proteção da área.',
 LD:'Defenda o corredor direito e apoie o ataque.', LE:'Defenda o corredor esquerdo e apoie o ataque.',
 ALE:'Percorra o corredor esquerdo, entre defesa e ataque.',ALD:'Percorra o corredor direito, entre defesa e ataque.',
 VOL:'Proteja a defesa e faça a ligação com o meio.',MC:'Conecte os dois lados do campo, da defesa ao ataque.',
 MEI:'Crie espaços e encontre o passe que decide o jogo.',ME:'Construa jogadas pelo lado esquerdo do meio.',MD:'Construa jogadas pelo lado direito do meio.',
 PD:'Abra o jogo pela direita e ameace a defesa.',PE:'Abra o jogo pela esquerda e ameace a defesa.',
 SA:'Jogue entre linhas e aproxime-se da área.',ATA:'Ocupe a área e transforme oportunidades em gols.'
};
const decisoes={penalti:'No pênalti',falta:'Na falta',passe:'No último passe',defesa:'Defendendo o gol'};
export default function PosicaoSignature({pos,nome,onEscolher,onSortear}){
 const papel=POSICOES.find(p=>p.id===pos);
 return <>
  <section className="cc-tatica" aria-label="Prancheta tática">
   <div className="cc-tatica-cab"><span>CAMPO DE POSIÇÕES</span><span>↑ ATAQUE</span></div>
   <div className="cc-tatica-base">
    <div className="cc-tatica-campo" role="group" aria-label="Campo de posições">
     <div className="cc-tatica-gramado" style={{backgroundImage:`url(${campo})`}} aria-hidden="true">
      <div className="cc-tatica-linhas"><i className="cc-tatica-meio"/><i className="cc-tatica-circulo"/><i className="cc-tatica-area superior"/><i className="cc-tatica-area inferior"/><i className="cc-tatica-pequena superior"/><i className="cc-tatica-pequena inferior"/><i className="cc-tatica-ponto superior"/><i className="cc-tatica-ponto inferior"/></div>
     </div>
     {POSICOES.map(p=><button type="button" key={p.id} className="cc-tatica-marcador" style={{left:pontos[p.id][0]+'%',top:pontos[p.id][1]+'%'}} aria-label={`${p.id} — ${p.label}`} aria-pressed={pos===p.id} onClick={()=>onEscolher(p.id)}>{p.id}</button>)}
    </div>
   </div>
   <div className="cc-tatica-rodape"><span>15 posições disponíveis</span><span>◆ Seleção atual</span></div>
  </section>
  <div className="cc-controles cc-tatica-controles">
   <div className="cc-tatica-dossie" aria-live="polite" aria-atomic="true">
    <div className="cc-tatica-dossie-top"><span>SEU LUGAR EM CAMPO</span><span>{nome}</span></div>
    <div className="cc-tatica-insignia" aria-hidden="true"><div><span>{papel?.id||'?'}</span></div></div>
    <div className="cc-tatica-papel">
     <span>{papel?setores[pos]:'Posição ainda não escolhida'}</span>
     <h2>{papel?.label||'O campo espera por você'}</h2>
     <p>{papel?descricoes[pos]:'Defender, criar ou marcar: toque no lugar onde quer jogar.'}</p>
    </div>
    {papel&&<div className="cc-tatica-decisao"><span>NAS DECISÕES</span><strong>{decisoes[miniDaPosicao(pos)]}</strong></div>}
   </div>
   <button type="button" className="cc-aleatorio cc-tatica-sortear" onClick={onSortear}>↻ Sortear posição</button>
  </div>
 </>;
}
