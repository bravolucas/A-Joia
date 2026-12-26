import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Gema} from '../comum/components.jsx';
import {NACIONALIDADES, POSICOES, CLUBES, LIGAS, ANO_INICIO, CONFEDERACAO_POR_NACAO} from '../dados/data.js';
import {SAVE_EXPRESS_ANUAL} from '../simulacao/chavesCarreira.js';
import {lerPersistente,gravarPersistente} from '../simulacao/armazenamentoMundo.js';
import {criarCarreiraExpress,criarTreinadorExpress,avancarCarreiraExpress} from './express/carreira.js';
import ColecaoExpress,{ColecaoTreinadorExpress} from './express/CartaExpress.jsx';
import {personalizarCarta} from './express/cartas.js';
import {registrarAcervoExpress} from './express/acervo.js';
import PainelAnual from './express/PainelAnual.jsx';
import PainelTecnico from './express/PainelTecnico.jsx';
import SeletorAparencia from '../comum/SeletorAparencia.jsx';
import './Carreiras.css';
import './express/ExpressTemporada.css';

const CAT={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:ANO_INICIO,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
function Criacao({criar,ocupado}){
 const [nome,setNome]=useState(''),[posicao,setPosicao]=useState('ATA');
 const [aparencia,setAparencia]=useState({tom:'original',cabelo:'original'});
 const [numero,setNumero]=useState('10'),[papel,setPapel]=useState('jogador'),tecnico=papel==='treinador';
 return <section className="pa-criacao"><h1>{tecnico?'Crie seu treinador':'Crie seu atleta'}</h1><p>{tecnico?'Dos 35 aos 85 anos no banco, uma decisão por temporada.':'Dos 16 aos 39 anos, uma decisão por temporada.'}</p>
 <div className="pa-estilo pa-papel-inicial" role="group" aria-label="Começar como">{[['jogador','Jogador'],['treinador','Treinador']].map(([id,n])=><button key={id} type="button" aria-pressed={papel===id} onClick={()=>setPapel(id)}>{n}</button>)}</div><form onSubmit={e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));if(nome.trim().length>=2)criar({...d,papel,nome:nome.trim(),aparencia:{...aparencia,tom:'original'},codigo:globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random()});}}>
 <div className="pa-criacao-dados"><svg className="pa-camisa" viewBox="0 0 240 216" aria-hidden="true"><path d="M82 12 34 34 8 88l36 18 8-16v112q68 16 136 0V90l8 16 36-18-26-54-48-22q-38 26-76 0Z" fill="#12a876"/><path d="M82 12q38 26 76 0l-9-4q-29 17-58 0Z" fill="#d8b44a"/><path d="m8 88 36 18 5-10L13 78Zm224 0-36 18-5-10 36-18Z" fill="#d8b44a"/><text x="120" y="72" fontSize={nome.trim().length>11?14:19} fill="#fff">{(nome.trim()||'SEU NOME').toUpperCase().slice(0,16)}</text><text x="120" y="148" fontSize={tecnico?44:68} fill="#fff">{tecnico?'TEC':numero||'10'}</text></svg>
 <label>{tecnico?'Nome do treinador':'Nome do atleta'}<input name="nome" value={nome} onChange={e=>setNome(e.target.value)} minLength={2} maxLength={24} required autoComplete="nickname"/></label>
 <div className="pa-criacao-dupla" data-solo={tecnico}><label>Nacionalidade<select name="nac" defaultValue="BRA">{NACIONALIDADES.map(n=><option key={n.id} value={n.id}>{n.label}</option>)}</select></label>
 {!tecnico&&<label>Número da camisa<input name="numero" type="number" min="1" max="99" value={numero} onChange={e=>setNumero(e.target.value)} required/></label>}</div>
 <SeletorAparencia valor={aparencia} onChange={setAparencia} somenteTomOriginal/></div>
 {tecnico?<div className="pa-criacao-tecnico"><h2>Do zero, no banco</h2><ul><li>Reputação baixa: as primeiras vagas são em times pequenos.</li><li>Escolha o estilo e o time; cada toque joga uma temporada.</li><li>A diretoria demite. Títulos e campanhas acima do esperado abrem portas.</li></ul></div>:<fieldset className="ex-posicoes"><legend>Posição</legend><input type="hidden" name="posicao" value={posicao}/>
 <div className="ex-mini-campo">{[['PE','ATA','PD'],['ME','SA','MD'],[null,'MEI',null],[null,'MC',null],[null,'VOL',null],['LE','ZAG','LD'],[null,'GOL',null]].flatMap((linha,l)=>linha.map((id,c)=>id&&<button type="button" key={id} style={{gridRow:l+1,gridColumn:c+1}} aria-label={POSICOES.find(p=>p.id===id).label} aria-pressed={posicao===id} onClick={()=>setPosicao(id)}>{id}</button>))}</div></fieldset>}
 <button className="pa-botao pa-botao-claro" disabled={ocupado||nome.trim().length<2}>{tecnico?'Ver propostas de clubes':'Ver ofertas da base'}</button></form></section>;
}
export default function ModoExpressAnual({onSair,nova}){
 const [estado,setEstado]=useState(()=>{if(nova)return null;const s=lerPersistente(SAVE_EXPRESS_ANUAL);return s?.versao===1?{...s,fluxoDireto:true,...(s.etapa==='tecnico'?{}:{experiencia:3})}:null;});
 const [ocupado,setOcupado]=useState(false),[erro,setErro]=useState(''),[aba,setAba]=useState('carreira');
 const lock=useRef(false);
 async function enviar(fn,{focar=true}={}){
 let gravado=null;
 if(lock.current)return null;lock.current=true;setOcupado(true);setErro('');
 try{await new Promise(r=>setTimeout(r,0));const prox=fn();if(prox!==estado){
 // Antes de substituir o slot, preservar a carreira anterior; se falhar, não sobrescrever.
 if(!estado){const anterior=lerPersistente(SAVE_EXPRESS_ANUAL);if(anterior)registrarAcervoExpress(anterior);}
 const salvo=gravarPersistente(SAVE_EXPRESS_ANUAL,prox);if(!salvo.ok)throw Error('Não foi possível salvar.');if(salvo.pendente)await salvo.pendente;setEstado(prox);gravado=prox;
 if(focar){setAba('carreira');window.scrollTo(0,0);}
 try{registrarAcervoExpress(prox);}catch(e){setErro('Carreira salva. Não foi possível atualizar o acervo: '+e.message);}}}
 catch(e){setErro(e.message||'Não foi possível avançar.');}finally{lock.current=false;setOcupado(false);}
 return gravado;
 }
 const acao=a=>enviar(()=>avancarCarreiraExpress(estado,a,CAT));
 const jogar=a=>enviar(()=>[a].flat().reduce((s,x)=>avancarCarreiraExpress(s,x,CAT),estado),{focar:false});
 const personalizar=(id,visual)=>enviar(()=>personalizarCarta(estado,id,visual),{focar:false});
 const janela=useMemo(()=>estado?.etapa==='resumo'&&estado.perfil.idade<40?avancarCarreiraExpress(estado,{tipo:'continuar'},CAT):null,[estado]);
 const p=estado?.perfil;
 // Jogador e treinador usam o mesmo painel único.
 if(!estado)return <div className="ex-painel-anual"><header className="expresso-barra"><button onClick={onSair} disabled={ocupado}><Gema size={24}/> Voltar ao menu</button><span>Modo Express</span></header><main className="pa-pagina"><Criacao criar={({papel,...d})=>enviar(()=>papel==='treinador'?criarTreinadorExpress(d,CAT):criarCarreiraExpress({...d,fluxoDireto:true,experiencia:3},CAT))} ocupado={ocupado}/>{erro&&<p role="alert" className="pa-erro">{erro}</p>}</main></div>;
 const recomecar=()=>{setAba('carreira');setEstado(null);};
 return <div className="ex-painel-anual"><header className="expresso-barra"><button onClick={onSair} disabled={ocupado}><Gema size={24}/> Voltar ao menu</button><span>Modo Express</span></header><main className="pa-pagina">
 <nav className="pa-abas" aria-label="Navegação da carreira">{[['carreira','Carreira'],['cartas','Cartas']].map(([id,nome])=><button key={id} type="button" aria-pressed={aba===id} onClick={()=>setAba(id)}>{nome}</button>)}</nav>
 <div hidden={aba!=='carreira'}>{estado.etapa==='tecnico'?<PainelTecnico key={p.codigo+'-tecnico'} estado={estado} onAcao={jogar} onNova={recomecar} ocupado={ocupado} erro={erro}/>:<PainelAnual key={p.codigo} estado={estado} janela={janela} onAcao={jogar} onTecnico={()=>acao({tipo:'iniciar-tecnico'})} onNova={recomecar} ocupado={ocupado} erro={erro}/>}</div>
 {aba==='cartas'&&<div className="ex-anual pa-colecao">{estado.tecnicoExpress&&<ColecaoTreinadorExpress estado={estado} onPersonalizar={personalizar} ocupado={ocupado}/>}{p.soloTecnico?null:estado.temporadas.length?<ColecaoExpress estado={estado} onPersonalizar={personalizar} ocupado={ocupado}/>:<p>As cartas aparecem depois da primeira temporada.</p>}</div>}
 </main></div>;
}
