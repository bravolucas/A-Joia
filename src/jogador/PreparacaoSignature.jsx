import React,{useState} from 'react';
import {grupoTreino,GRUPOS_TREINO} from './catalogoTreinos.js';
import {textoCarta,ganhosDaCarta,efeitosDaCarta,RARIDADES,ovrDe,clubeDe,numeroDe} from './rapido.js';
import {nomeAtributo,impactoCartaOvr} from './detalheOvr.js';
import PersonagemCinematico from '../comum/PersonagemCinematico.jsx';
import CenarioDiamond from '../comum/diamond/CenarioDiamond.jsx';
import CenaFotografica from '../comum/CenaFotografica.jsx';
import {cenaTreino} from '../comum/direcaoCenas.js';
import TextoComLinks from '../historia/TextoComLinks.jsx';
import {tocar} from '../comum/som.js';

const cores={tecnica:'#79b4ef',leitura:'#81d0c5',fisico:'#e6af80',recuperacao:'#a9d6b3',mental:'#c6b1ea',vitrine:'#e4c68d'};
const fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:2});
const sinal=n=>(n>0?'+':'')+fmt(n);

const poses={tecnica:'drible',leitura:'determinacao',fisico:'treino',recuperacao:'recuperacao',mental:'neutro',vitrine:'capitania'};

function ganhoPrincipal(c,impacto){
 const [melhor]=Object.entries(impacto.aplicados).filter(([,n])=>n!==0).sort((a,b)=>b[1]-a[1]);
 if(!melhor)return 'Sem ganho direto';
 const [atributo,valor]=melhor;
 return nomeAtributo(atributo,c.posicao)+' '+sinal(valor);
}

/* Apenas a prévia local é nova. Confirmação usa o mesmo callback da preparação existente. */
export default function PreparacaoSignature({c,cartas,escolhida,visiveis,trocou,onConfirmar,onTrocar,dica,podeJogar}){
 const [foco,setFoco]=useState(()=>escolhida||cartas[0]?.id);
 const atual=cartas.find(o=>o.id===(escolhida||foco))||cartas[0];
 const grupo=atual&&grupoTreino(atual);
 const k=atual&&textoCarta(atual,c.posicao);
 const impacto=atual&&impactoCartaOvr(c,atual);
 const ganhos=atual?ganhosDaCarta(atual,c.posicao):{};
 const efeitos=atual?efeitosDaCarta(atual,c.posicao):[];
 const ovr=ovrDe(c);
 const disponivel=!!atual&&cartas.findIndex(o=>o.id===atual.id)<visiveis&&(!escolhida||podeJogar);
 return <section className="tp tp-signature" aria-label="Treinos da pré-temporada">
  <header className="tps-hero rp-proximo-passo" id="csg-proximo-passo" tabIndex={-1}>
   <CenarioDiamond id="r03-centro-treinamento" classe="tps-cenario dx-cenario-inline"/>
   {atual&&<PersonagemCinematico className="tps-atleta" pose={poses[grupo]||'treino'} semente={c.nome}
     aparencia={c.aparencia} idade={c.idade} numero={numeroDe(c)} permitirLegado={false}
     clube={c.clubeNome?clubeDe(c.emprestimo?.destino||c.clubeNome):null}/>}
   <div className="tps-hero-copy">
    <span className="tps-contexto">Desenvolvimento do atleta · {c.ano}</span>
    <h1>Prepare sua temporada</h1>
    <p>Compare os ganhos antes de confirmar o treino.</p>
   </div>
  </header>
  <div className="tps-area">
   <div className="tps-top"><h3 id="tps-planos">Planos disponíveis</h3>
    {onTrocar&&<button type="button" className="tp-trocar" disabled={!!escolhida||trocou||visiveis<3} onClick={()=>{if(trocou||escolhida)return;tocar('carta',.35);onTrocar();}}>{trocou?'Troca utilizada':'↻ Trocar opções (1 grátis)'}</button>}
   </div>
   <div className="tp-grade tps-planos" role="group" aria-labelledby="tps-planos">
    {cartas.map((original,i)=>{
     const plano=textoCarta(original,c.posicao),g=grupoTreino(original),rar=RARIDADES[original.raridade]||RARIDADES.comum,rotulo=original.planoReal?'PLANO DE TREINO':rar.nome;
     const selecionado=original.id===atual?.id;
     const resumo=ganhoPrincipal(c,selecionado?impacto:impactoCartaOvr(c,original));
     return <button type="button" key={plano.id} aria-label={`${plano.nome}, ${rotulo.toLowerCase()}`} aria-describedby={`tps-ganho-${i}`} aria-pressed={selecionado} onClick={()=>{if(!selecionado){setFoco(plano.id);tocar('carta',.28);}}} disabled={i>=visiveis||!!escolhida&&escolhida!==plano.id} className={`tp-carta tps-plano ${i<visiveis?'tp-revelada':''}`} style={{'--tp-cor':cores[g]||rar.cor}}>
      <div className="tp-imagem"><CenaFotografica cena={cenaTreino({...original,grupo:g},c.posicao)}/></div>
      <div className="tps-plano-copy"><span>{GRUPOS_TREINO[g]}</span><h3>{plano.nome}</h3>
       <small id={`tps-ganho-${i}`} className="tps-ganho">{resumo}</small>
      </div>
      <span className="tps-seletor" aria-hidden="true">{selecionado?'✓':'›'}</span>
     </button>
    })}
   </div>
   {atual&&<article className="tps-preview" aria-label="Prévia do plano selecionado" aria-live="polite" style={{'--tp-cor':cores[grupo]||'#e4c68d'}}>
    <div className="tps-preview-top" key={atual.id}>
     <div>
      <span className="tps-grupo">{GRUPOS_TREINO[grupo]} · {escolhida?'Plano escolhido':'Prévia do plano'}</span>
      <h3>{k.nome}</h3>
      <p>{k.desc}</p>
     </div>
     <div className="tps-ovr" aria-label="OVR previsto após o treino">
      <span>OVR após treino</span>
      <div><strong>{ovr}</strong><i>→</i><b>{ovr+impacto.ovr}</b></div>
      <small className={impacto.exato<0?'tps-negativo':impacto.exato>0?'tps-positivo':''}>{impacto.exato===0?'Sem mudança no OVR':`${sinal(impacto.exato)} OVR exato`}</small>
     </div>
    </div>
    <div className="tps-dados">
     <section className="tps-atributos" aria-label="Prévia de atributos">
      <h4>Desenvolvimento individual</h4>
      {Object.keys(ganhos).length>0?<div className="tp-ganhos">
       {Object.entries(ganhos).map(([attr,nominal])=>{
        const n=impacto.aplicados[attr]||0, antes=c.attrs[attr],depois=antes+n;
        return <div className="tps-atributo" key={attr}>
         <span>{nomeAtributo(attr,c.posicao)}</span>
         <div><small>{antes} → {depois}</small><strong className={n<0?'tps-negativo':n>0?'tps-positivo':''}>{sinal(n)}</strong></div>
         <div className="tps-trilho" aria-hidden="true"><i style={{width:Math.max(0,Math.min(100,antes))+'%'}}/><b className={n<0?'tps-perda':''} style={{left:Math.min(antes,depois)+'%',width:Math.abs(n)+'%'}}/></div>
         {nominal!==n&&<small className="tps-ajuste">Plano {sinal(nominal)} · ajustado por idade/teto</small>}
        </div>
       })}
      </div>:<p className="tps-vazio">Sem alteração direta nos atributos.</p>}
     </section>
     <section className="tps-temporada" aria-label="Efeitos na temporada">
      <h4>Impacto na temporada</h4>
      {efeitos.length?<ul className="tp-efeitos">{efeitos.map(e=><li key={e}><span aria-hidden="true">◆</span>{e}</li>)}</ul>:<p className="tps-vazio">Sem efeitos temporários adicionais.</p>}
     </section>
    </div>
    <div className="tps-confirma">
     <small>{escolhida?'O plano já está escolhido.':'Você pode comparar os planos antes de confirmar.'}</small>
     <button type="button" className="tps-jogar" disabled={!disponivel} onClick={()=>{if(disponivel)onConfirmar(atual.id);}}>{podeJogar?'Confirmar treino e jogar':'Confirmar treino'} <span aria-hidden="true">→</span></button>
    </div>
   </article>}
  </div>
  <footer>{dica&&<small><TextoComLinks c={c}>{dica}</TextoComLinks></small>}<small>Os ganhos consideram a idade e o potencial do atleta. Os efeitos adicionais valem somente nesta temporada.</small></footer>
 </section>;
}
