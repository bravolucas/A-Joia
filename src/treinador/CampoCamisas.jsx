import React,{useMemo} from 'react';
import {CamisaPremium} from '../comum/VisualFutebol.jsx';
import camisaVazia from '../../arte/personagens/camisa-realista-base.webp';
import {CLUBES} from '../dados/data.js';
import {uniformeDe,tintaUniforme} from '../dados/uniformes.js';
import {nomeCurto} from './ElencoSignature.jsx';
import {FORMACOES_POSICIONAIS_TECNICO} from './escalacaoPosicionalTecnico.js';
import {NOMES_POSICOES} from './mercadoPesquisa.js';
import './CampoCamisas.css';

// Gramado visto de trás do gol: as linhas afunilam para o ataque, no alto.
const TOPO=.78,funil=(x,y)=>50+(x-50)*(TOPO+(1-TOPO)*y/100);
const traco=(...p)=>p.map(([x,y],i)=>`${i?'L':'M'}${funil(x,y).toFixed(2)} ${y}`).join('');
const arco=(cx,cy,rx,ry,a=0,b=360)=>traco(...Array.from({length:33},(_,i)=>{const t=(a+(b-a)*i/32)*Math.PI/180;return [cx+rx*Math.cos(t),+(cy+ry*Math.sin(t)).toFixed(2)];}));
const FAIXAS=Array.from({length:10},(_,i)=>traco([0,i*10],[100,i*10],[100,i*10+10],[0,i*10+10])+'Z');
const LINHAS=traco([3,3],[97,3],[97,97],[3,97],[3,3])+traco([3,50],[97,50])+arco(50,50,11,10)+traco([25,3],[25,17],[75,17],[75,3])+traco([38,3],[38,8],[62,8],[62,3])+arco(50,17,9,5,0,180)+traco([25,97],[25,83],[75,83],[75,97])+traco([38,97],[38,92],[62,92],[62,97])+arco(50,83,9,5,180,360);
// Posição de cada vaga, [x,y] em %, com folga para a camisa e o nome não encostarem em ninguém.
const LUGARES={
 '4-3-3':{GOL:[[50,90]],LE:[[10,60]],ZAG:[[33,75],[67,75]],LD:[[90,60]],VOL:[[50,54]],MC:[[19,42]],MEI:[[81,42]],PE:[[10,24]],PD:[[90,24]],ATA:[[50,10]]},
 '4-4-2':{GOL:[[50,90]],LE:[[10,60]],ZAG:[[33,75],[67,75]],LD:[[90,60]],VOL:[[50,52]],MC:[[13,40],[87,40]],MEI:[[50,29]],ATA:[[34,10],[66,10]]},
 '3-5-2':{GOL:[[50,90]],ZAG:[[20,71],[50,71],[80,71]],VOL:[[36,53],[64,53]],MC:[[10,37],[90,37]],MEI:[[50,31]],ATA:[[34,11],[66,11]]},
};
/** Time em campo com a camisa do clube. `onze` segue a ordem das vagas da formação; posição sem ninguém vira vaga aberta. */
export default function CampoCamisas({clube,formacao,onze,rotulo,atual,onAtleta,onVaga,medida='OVR',sufixo=''}){
 const vagas=FORMACOES_POSICIONAIS_TECNICO[formacao],u=useMemo(()=>uniformeDe(clube,CLUBES.find(x=>x.nome===clube)?.cor),[clube]),goleiro=useMemo(()=>{const base=tintaUniforme({...u,padrao:'lisa'})==='#19232b'?'#3b4859':'#c4d0da';return {base,secundaria:base,detalhe:base,padrao:'lisa'};},[u]);
 return <div className="cca"><svg className="cca-gramado" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{FAIXAS.map((d,i)=><path key={i} d={d} fill={i%2?'#2a7048':'#236340'}/>)}<path d={LINHAS} fill="none" stroke="#ffffff80" strokeWidth="1.6" vectorEffect="non-scaling-stroke"/></svg>
  <ol aria-label={rotulo}>{vagas.map((p,i)=>{const j=onze[i],[x,y]=LUGARES[formacao][p][vagas.slice(0,i).filter(v=>v===p).length];return <li key={i} style={{left:funil(x,y)+'%',top:y+'%'}} data-vaga={!j||undefined} data-pede={!!j?.pede||undefined}>
   <button type="button" aria-pressed={atual===(j?j.chave:'vaga:'+p)} aria-label={j?.rotulo||(j?`${j.nome}, ${NOMES_POSICOES[p]}, ${medida} ${j.nota??'desconhecido'}${j.nota==null?'':sufixo}${j.alerta?', '+j.alerta:''}${j.marca?', '+j.marca:''}`:`Vaga aberta: ${NOMES_POSICOES[p]}`)} onClick={()=>j?onAtleta?.(j.chave):onVaga?.(p)}>
    {j?<CamisaPremium nome={clube} numero={null} uniforme={p==='GOL'?goleiro:u}/>:<span className="cca-vazia" style={{'--camisa':`url(${camisaVazia})`}}/>}
    <span className="cca-placa">{j&&<b data-baixa={!!j.baixa||undefined}>{j.nota??'—'}{j.nota==null?'':sufixo}</b>}<span>{j?.nome?nomeCurto(j.nome):j?'Em aberto':'Vaga aberta'}</span></span><small data-alerta={!!j?.alerta||undefined}>{j?.alerta||p}{j?.marca?' *':''}</small></button></li>;})}</ol></div>;
}
