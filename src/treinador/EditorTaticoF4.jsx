import CenarioDiamond from '../comum/diamond/CenarioDiamond.jsx';
import React,{useState} from 'react';
import {planoAtualF4,validarAjusteTaticoF4,cargaTaticaF4,emCampoF4,LIMITE_AJUSTES_F4} from './planoTaticoF4.js';
import './EditorTaticoF4.css';
const posicoes=['GOL','LD','ZAG','LE','VOL','MC','MEI','PD','PE','ATA'];
const linhas=[['PE','ATA','PD'],['MEI'],['MC'],['VOL'],['LE','ZAG','LD'],['GOL']];
const estilos=[['equilibrado','Equilibrado'],['pressao','Pressão'],['bloco-baixo','Bloco baixo'],['contra-ataque','Contra-ataque'],['posse','Posse']];
const parametros=[['pressao','Pressão'],['largura','Largura'],['ritmo','Ritmo'],['linha','Linha defensiva']];
export default function EditorTaticoF4({estado,ocupado,onDecisao}){
 // F4.5: após o início o rascunho parte de quem está em campo (trocas incluídas).
 const chaveCampo=emCampoF4(estado).map(p=>p.id).join('|');
 const [fase,F]=useState('comBola'),[rascunho,R]=useState(()=>structuredClone(planoAtualF4(estado))),[base,B]=useState(chaveCampo);
 if(base!==chaveCampo){B(chaveCampo);R(structuredClone(planoAtualF4(estado)));return null;}
 if(!rascunho||!estado.pilotoPosseF3)return null;
 const emJogo=estado.ate>0,usados=estado.ajustesF4?.length??0;
 const mapa=new Map(estado.participantes.map(p=>[String(p.id),p]));
 const folha=rascunho[fase],valido=validarAjusteTaticoF4(rascunho,estado);
 const mudar=(id,posicao)=>R(a=>({...a,[fase]:a[fase].map(p=>p.id===id?{...p,posicao}:p)}));
 const nome=p=>mapa.get(p.id)?.nome||'Atleta';
 const aplicado=JSON.stringify(valido)===JSON.stringify(estado.planosTaticosF4?.pro);
 return <section className="f4-editor" aria-label="Editor tático experimental"><CenarioDiamond id="r20-reuniao-tatica"/>
 <h4>Organização com e sem bola</h4><p>{emJogo?`Ajuste durante o jogo: vale a partir do ${estado.ate+1}′, para quem está em campo. ${usados}/${LIMITE_AJUSTES_F4} ajustes usados.`:'Edite os papéis posicionais do onze escolhido. Não altera a escalação nem concede aptidão permanente.'}</p>
 <div className="f4-tabs">{[['comBola','Com bola'],['semBola','Sem bola']].map(([id,n])=><button key={id} type="button" aria-pressed={fase===id} onClick={()=>F(id)}>{n}</button>)}</div>
 <div className="f4-campo" aria-label={fase==='comBola'?'Campo com bola':'Campo sem bola'}>{linhas.map((linha,i)=><div className="f4-linha" key={i}>{linha.map(pos=><div className="f4-zona" key={pos}><small>{pos}</small>{folha.filter(p=>p.posicao===pos).map(p=><span key={p.id} title={nome(p)}>{nome(p)}</span>)}</div>)}</div>)}</div>
 <div className="f4-jogadores">{folha.map(p=><label key={p.id}>{nome(p)}<select aria-label={'Posição '+nome(p)+' '+fase} value={p.posicao} disabled={ocupado||p.posicao==='GOL'} onChange={e=>mudar(p.id,e.target.value)}>{(p.posicao==='GOL'?['GOL']:posicoes.filter(x=>x!=='GOL')).map(pos=><option key={pos}>{pos}</option>)}</select></label>)}</div>
 <label>Estilo<select value={rascunho.estilo} disabled={ocupado} onChange={e=>R(a=>({...a,estilo:e.target.value}))}>{estilos.map(([id,n])=><option key={id} value={id}>{n}</option>)}</select></label>
 <div className="f4-parametros">{parametros.map(([id,n])=><label key={id}>{n} · {rascunho.instrucoes[id]}<input type="range" min="0" max="100" step="5" disabled={ocupado} value={rascunho.instrucoes[id]} onChange={e=>R(a=>({...a,instrucoes:{...a.instrucoes,[id]:Number(e.target.value)}}))}/></label>)}</div>
 <p>Índice de carga tática: {Math.round(cargaTaticaF4(rascunho)*100)} / 100</p>
 <div className="f4-tabs"><button type="button" disabled={ocupado||!valido||aplicado} onClick={()=>onDecisao({tipo:'plano-f4',plano:valido})}>{aplicado?'Plano aplicado':'Aplicar plano'}</button><button type="button" disabled={ocupado} onClick={()=>R(structuredClone(planoAtualF4(estado)))}>Descartar alterações</button></div>
 <small>{aplicado?'Configuração confirmada nesta sessão.':emJogo?(valido?'Alterações locais: aplique para valer nos próximos minutos.':'Ajuste indisponível: limite atingido, expulsão/lesão sem reposição ou goleiro alterado.'):'Alterações locais: aplique antes de iniciar a partida.'}</small>
 {estado.ajustesF4?.length>0&&<ol className="f4-historico" aria-label="Histórico de ajustes táticos">{estado.ajustesF4.map((a,i)=><li key={i}>{a.aPartirDe}′ · {a.plano.estilo} · pressão {a.plano.instrucoes.pressao}, ritmo {a.plano.instrucoes.ritmo}</li>)}</ol>}
 </section>;
}
