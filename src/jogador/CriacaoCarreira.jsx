import React,{useState,useRef,useEffect} from 'react';
import PersonagemCinematico,{modelosCinematicos,imagemPose} from '../comum/PersonagemCinematico.jsx';
import {bandeiraDe} from '../comum/arte.js';
import {TONS_PELE,CORES_CABELO,normalizarAparencia} from '../comum/aparenciaCinematica.js';
import CamisaSignature from './CamisaSignature.jsx';
import NacionalidadeSignature from './NacionalidadeSignature.jsx';
import PosicaoSignature from './PosicaoSignature.jsx';
import PacoteSignature from './PacoteSignature.jsx';
import {POSICOES,NACIONALIDADES,PERSONALIDADES} from '../dados/data.js';
import {ORIGENS_RAPIDO,PES,NUMERO_PADRAO,dadosDoDia,codigoDoDia,normalizarCodigo} from './rapido.js';
import './CriacaoCarreira.css';
import estadio from '../../arte/diamond/r11-estadio-noite-1280.webp';
import estadioP from '../../arte/diamond/r11-estadio-noite-768.webp';
import {focosFormacaoH3} from './historia2/formacaoSelecaoFinancas.js';
const titulos=['Sua primeira camisa','De onde vem o seu futebol?','Onde você decide o jogo?','Toda joia tem uma origem','Qual é o seu jeito de jogar?'];
const ETAPAS=['Identidade','País','Posição','Origem','Perfil'];
const ABAS=[['identidade','Identidade'],['aparencia','Aparência'],['carreira','Carreira']];
const SIMULACOES=[['jogo-a-jogo','Jogo a jogo','Escolha a estratégia em todas as rodadas.'],['principais','Principais jogos','Rodadas comuns automáticas; decisões nos clássicos e jogos decisivos.']];
const sortear=(todos,anteriores=[])=>{let pool=todos.filter(x=>!anteriores.includes(x.id));if(pool.length<3)pool=todos;return [...pool].map(x=>({x,r:Math.random()})).sort((a,b)=>a.r-b.r).slice(0,3).map(v=>v.x);};
const pick=a=>a[Math.floor(Math.random()*a.length)];
export default function TelaCriacao({onCriar,ritmoInicial='normal',previewHistoria2=false}){
 const [passo,S]=useState(0),[modo,M]=useState('livre'),[nome,N]=useState(''),[numero,NU]=useState('10'),[pe,P]=useState('destro'),[nac,NA]=useState('BRA'),[pos,PO]=useState(''),[origem,O]=useState(''),[perfil,PE]=useState(''),[codigo,C]=useState(''),[anim,A]=useState(false),[gerando,G]=useState(false);
 const [pacotes,PACK]=useState({origem:false,perfil:false});
 const marcarPacote=tipo=>PACK(p=>p[tipo]?p:{...p,[tipo]:true});
 const [simulacaoLiga,SL]=useState('jogo-a-jogo');
 const [prologo,PR]=useState('');
 const nomesFoco={velocidade:'Velocidade',drible:'Drible',finalizacao:'Finalização',passe:'Passe',defesa:'Defesa',fisico:'Físico'};
 const [tom,TOM]=useState('original');
 const [cabelo,CABELO]=useState('original');
 const [modelo,MOD]=useState('a');
 const aparencia=normalizarAparencia({modelo,tom,cabelo});
 // A câmera acompanha o que está sendo editado: camisa no nome, atleta na aparência.
 const [aba,ABA]=useState('identidade'),[camera,CAM]=useState('atleta');
 const raiz=useRef(null);
 const [origens,OS]=useState(()=>sortear(ORIGENS_RAPIDO)),[perfis,PS]=useState(()=>sortear(PERSONALIDADES)),[ro,RO]=useState(0),[rp,RP]=useState(0);
 const heading=useRef(null),timer=useRef(null);useEffect(()=>()=>clearTimeout(timer.current),[]);
 useEffect(()=>{heading.current?.focus({preventScroll:true});},[passo]);
 const dia=modo==='dia'?dadosDoDia(codigoDoDia()):null;
 const pode=passo===0?nome.trim().length>=2&&+numero>=1:passo===1?!!nac:passo===2?!!pos:passo===3?!!origem:!!perfil;
 function escolherCarta(id){if(anim||gerando)return;if(passo===3){O(id);S(4);window.scrollTo({top:0,behavior:'instant'});}else{PE(id);G(true);onCriar({nome,nac,posicao:pos,origem,personalidade:id,pe,numero:+numero,numeroFavorito:+numero,codigo:normalizarCodigo(codigo),ritmo:ritmoInicial,simulacaoLiga,aparencia,...(previewHistoria2&&focosFormacaoH3(pos).includes(prologo)?{prologoH3:prologo}:{})});}}
 function avancar(){if(anim||gerando||!pode)return;A(true);const reduz=window.matchMedia('(prefers-reduced-motion: reduce)').matches;timer.current=setTimeout(()=>{A(false);if(dia||passo===4){G(true);onCriar(dia?{nome,...dia,ritmo:ritmoInicial,simulacaoLiga,aparencia}:{nome,nac,posicao:pos,origem,personalidade:perfil,pe,numero:+numero,numeroFavorito:+numero,codigo:normalizarCodigo(codigo),ritmo:ritmoInicial,simulacaoLiga,aparencia});}else{S(passo+1);window.scrollTo({top:0,behavior:'instant'});}},reduz?0:420);}
 // Paralaxe por variáveis CSS: não provoca novo desenho do React.
 function mover(e){if(e.pointerType!=='mouse')return;const r=raiz.current;r?.style.setProperty('--mx',(e.clientX/innerWidth-.5).toFixed(3));r?.style.setProperty('--my',(e.clientY/innerHeight-.5).toFixed(3));}
 const abrirAba=id=>{ABA(id);if(id==='aparencia')CAM('atleta');};
 const mudarNumero=d=>{CAM('camisa');NU(n=>String(Math.min(99,Math.max(1,(+n||0)+d))));};
 const ocupado=anim||gerando,peAtual=PES.find(p=>p.id===pe),pais=NACIONALIDADES.find(n=>n.id===nac),bandeira=bandeiraDe(nac);
 const falta=passo===0?nome.trim().length<2?'Falta o nome':'Falta o número':passo===1?'Escolha um país':'Escolha uma posição';
 return <div ref={raiz} onPointerMove={mover} className={`cc cc-signature ${anim?'cc-avancando':''}`} data-passo={passo} data-camera={passo===0?camera:undefined}>
 <div className="cc-cenario" aria-hidden="true"><img src={estadio} srcSet={`${estadioP} 768w, ${estadio} 1280w`} sizes="100vw" alt=""/></div>
 <nav className="cc-progresso" aria-label="Etapas da criação">{ETAPAS.map((t,i)=><button type="button" key={t} aria-current={passo===i?'step':undefined} className={passo>=i?'cc-feito':''} disabled={i>=passo||ocupado} onClick={()=>S(i)}>{t}</button>)}</nav>
 <header><h1 tabIndex="-1" ref={heading}>{titulos[passo]}</h1><p>{['Seu nome nas costas. O número favorito é um desejo; a camisa será escolhida no clube.','Escolha seu país ou deixe o destino decidir.','Toque em uma posição no campo.','Três caminhos possíveis. Um deles é o seu.','Talento é só o começo. Escolha como construir sua carreira.'][passo]}</p></header>
 <div className="cc-corpo" key={passo}>
 {passo===0&&<>
   <div className="cc-visual cc-identidade">
     <div className="cc-plano cc-plano-camisa" aria-hidden={camera!=='camisa'}><CamisaSignature nome={nome} numero={numero}/></div>
     <div className="cc-plano cc-plano-atleta" aria-hidden={camera!=='atleta'}><span className="cc-numeral" aria-hidden="true">{numero||10}</span><PersonagemCinematico key={modelo} pose="determinacao" aparencia={aparencia} className="cc-retrato-preview cc-atleta"/></div>
     <div className="cc-ficha" aria-hidden="true"><b>{numero||'–'}</b><div><strong>{nome.trim()||'Seu nome'}</strong><span>16 anos · {peAtual?.nome} · Categorias de base</span></div></div>
     <div className="cc-camera" role="group" aria-label="Visualização">{[['atleta','Atleta'],['camisa','Camisa']].map(([id,t])=><button type="button" key={id} aria-pressed={camera===id} onClick={()=>CAM(id)}>{t}</button>)}</div>
   </div>
   <div className="cc-controles">
     <div className="cc-abas" role="group" aria-label="Seções da identidade">{ABAS.map(([id,t])=><button type="button" key={id} aria-pressed={aba===id} onClick={()=>abrirAba(id)}>{t}</button>)}</div>
     {aba==='identidade'&&<div className="cc-secao">
       <label>Como a torcida vai te chamar?<input className="cc-nome" autoComplete="nickname" aria-label="Nome do atleta" maxLength={24} value={nome} onFocus={()=>CAM('camisa')} onKeyDown={e=>{if(e.key==='Enter')avancar();}} onChange={e=>N(e.target.value)} placeholder="Seu nome"/></label>
       {!dia&&<div className="cc-campo-numero"><label htmlFor="cc-numero">Número favorito</label><div className="cc-stepper"><button type="button" aria-label="Diminuir número" disabled={+numero<=1} onClick={()=>mudarNumero(-1)}>−</button><input id="cc-numero" aria-label="Número favorito" inputMode="numeric" value={numero} onFocus={()=>CAM('camisa')} onKeyDown={e=>{if(e.key==='Enter')avancar();}} onChange={e=>NU(e.target.value.replace(/\D/g,'').slice(0,2).replace(/^0+/,''))}/><button type="button" aria-label="Aumentar número" disabled={+numero>=99} onClick={()=>mudarNumero(1)}>+</button></div></div>}
       {!dia&&<fieldset><legend>Pé preferido</legend><div className="cc-segmento">{PES.map(p=><button type="button" key={p.id} aria-pressed={pe===p.id} onClick={()=>P(p.id)}>{p.nome}</button>)}</div><p aria-live="polite">{peAtual?.desc}</p></fieldset>}
       {dia&&<p className="cc-nota">Desafio diário: país, posição, origem e perfil são iguais para todos. Só suas escolhas durante a carreira mudam a história.</p>}
       <button type="button" className="cc-resumo" aria-label="Alterar tipo de carreira e simulação" onClick={()=>ABA('carreira')}><span>{dia?'Carreira do Dia':'Carreira livre'} · {SIMULACOES.find(([id])=>id===simulacaoLiga)[1]}</span><b>Alterar</b></button>
     </div>}
     {aba==='aparencia'&&<div className="cc-secao">
       <fieldset><legend>Rosto</legend><div className="cc-rostos" role="group" aria-label="Galeria de identidades">{modelosCinematicos().map(m=><button type="button" key={m.id} data-modelo-rosto={m.id} aria-label={'Escolher '+m.nome} aria-pressed={modelo===m.id} onClick={()=>{MOD(m.id);CAM('atleta');}}><img src={imagemPose('neutro','seletor',m.id)} alt="" loading="lazy" decoding="async"/></button>)}</div></fieldset>
       <fieldset><legend>Tom de pele</legend><div className="cc-tons">{TONS_PELE.map(t=><button type="button" key={t.id} aria-pressed={tom===t.id} onClick={()=>TOM(t.id)}><i aria-hidden="true" style={{background:t.cor}}/>{t.nome}</button>)}</div></fieldset>
       <fieldset><legend>Cor do cabelo</legend><div className="cc-cabelos">{CORES_CABELO.map(t=><button type="button" key={t.id} aria-label={'Cabelo: '+t.nome} title={t.nome} aria-pressed={cabelo===t.id} onClick={()=>CABELO(t.id)}><i aria-hidden="true" style={{background:t.cor}}/></button>)}<span aria-live="polite">{CORES_CABELO.find(t=>t.id===cabelo)?.nome}</span></div></fieldset>
       <p className="cc-nota">O mesmo rosto acompanha toda a carreira, sem efeito no desempenho.</p>
     </div>}
     {aba==='carreira'&&<div className="cc-secao">
       <fieldset><legend>Tipo de carreira</legend><div className="cc-segmento">{['livre','dia'].map(v=><button type="button" key={v} aria-pressed={modo===v} onClick={()=>M(v)}>{v==='livre'?'Carreira livre':'Carreira do Dia'}</button>)}</div>{dia&&<p>Desafio diário: país, posição, origem e perfil são iguais para todos. Só suas escolhas durante a carreira mudam a história.</p>}</fieldset>
       <fieldset><legend>Simulação das ligas</legend><div className="cc-opcoes" role="group" aria-label="Simulação das ligas">{SIMULACOES.map(([id,t,d])=><button type="button" key={id} aria-pressed={simulacaoLiga===id} onClick={()=>SL(id)}>{t}<small>{d}</small></button>)}</div><p>As copas mantêm suas decisões e animações.</p></fieldset>
       {!dia&&<label>Código de carreira (opcional)<input aria-label="Código da carreira" placeholder="Cole um código para repetir uma carreira" value={codigo} onChange={e=>C(normalizarCodigo(e.target.value))}/></label>}
     </div>}
   </div>
 </>}
 {passo===1&&<NacionalidadeSignature nac={nac} nome={nome} numero={numero} aparencia={aparencia} onEscolher={NA} onSortear={()=>NA(pick(NACIONALIDADES.filter(n=>n.id!==nac)).id)}/>}
 {passo===2&&<PosicaoSignature pos={pos} nome={nome} onEscolher={PO} onSortear={()=>PO(pick(POSICOES.filter(p=>p.id!==pos)).id)}/>}
 {passo===4&&previewHistoria2&&modo==='livre'&&<fieldset className="cc-pack-prologo"><legend>Começar pela base (opcional)</legend><p>Três avaliações e três amistosos antes do primeiro contrato. Seu desempenho define quais clubes fazem proposta. Escolha o seu ponto forte ou siga direto.</p><div className="cc-segmento"><button type="button" aria-pressed={!prologo} onClick={()=>PR('')}>Início direto</button>{focosFormacaoH3(pos).map(a=><button type="button" key={a} aria-pressed={prologo===a} onClick={()=>PR(a)}>{nomesFoco[a]}</button>)}</div></fieldset>}
 {passo===3&&<PacoteSignature tipo="origem" opcoes={origens} escolhido={origem} restantes={3-ro} bloqueado={gerando||anim} revelado={pacotes.origem} onRevelar={()=>marcarPacote('origem')} onEscolher={escolherCarta} onSortear={()=>{if(ro>=3)return;OS(sortear(ORIGENS_RAPIDO,origens.map(x=>x.id)));RO(v=>v+1);O('');}}/>}
 {passo===4&&<PacoteSignature tipo="perfil" opcoes={perfis} escolhido={perfil} restantes={3-rp} bloqueado={gerando||anim} revelado={pacotes.perfil} onRevelar={()=>marcarPacote('perfil')} onEscolher={escolherCarta} onSortear={()=>{if(rp>=3)return;PS(sortear(PERSONALIDADES,perfis.map(x=>x.id)));RP(v=>v+1);PE('');}}/>}
 </div><footer><button type="button" className="cc-voltar" disabled={passo===0||ocupado} onClick={()=>S(passo-1)}>← Voltar</button>
 {passo>0&&<div className="cc-trilha" aria-hidden="true">{bandeira&&<img src={bandeira} alt=""/>}<span><strong>{nome.trim()}</strong>{[`#${numero}`,pais?.label,passo>2&&pos].filter(Boolean).join(' · ')}</span></div>}
 <span className="cc-status">{passo<3?!pode&&<small className="cc-falta" role="status">{falta}</small>:gerando?'Montando sua carreira…':pacotes[passo===3?'origem':'perfil']?'Toque em uma carta para seguir':'Abra seu pacote'}</span>
 {passo<3&&<button type="button" className="cc-avancar" disabled={!pode||ocupado} onClick={avancar}>{gerando?'Montando sua carreira…':dia?'Começar carreira':'Avançar →'}</button>}</footer>
 </div>;
}
