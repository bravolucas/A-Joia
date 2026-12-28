import React,{useState,useRef,useEffect} from 'react';
import PersonagemCinematico from '../comum/PersonagemCinematico.jsx';
import {TONS_PELE,CORES_CABELO,normalizarAparencia} from '../comum/aparenciaCinematica.js';
import {CamisaPremium} from '../comum/VisualFutebol.jsx';
import {ARTE,bandeiraDe} from '../comum/arte.js';
import {POSICOES,NACIONALIDADES,PERSONALIDADES} from '../dados/data.js';
import {ORIGENS_RAPIDO,PES,NUMERO_PADRAO,dadosDoDia,codigoDoDia,normalizarCodigo,miniDaPosicao} from './rapido.js';
import inicio from '../../arte/criacao/inicio.webp';
import CenaFotografica from '../comum/CenaFotografica.jsx';
import {cenaOrigem} from '../comum/direcaoCenas.js';
import './CriacaoCarreira.css';
import './CriacaoSignature.css';
import {focosFormacaoH3} from './historia2/formacaoSelecaoFinancas.js';
const titulos=['Sua primeira camisa','De onde vem o seu futebol?','Onde você decide o jogo?','Toda joia tem uma origem','Qual é o seu jeito de jogar?'];
const pontos={ME:[22,46],MD:[78,46],ALE:[13,58],ALD:[87,58],GOL:[50,91],ZAG:[50,76],LD:[86,70],LE:[14,70],VOL:[50,61],MC:[50,49],MEI:[50,37],PD:[86,26],PE:[14,26],SA:[50,24],ATA:[50,12]};
const sortear=(todos,anteriores=[])=>{let pool=todos.filter(x=>!anteriores.includes(x.id));if(pool.length<3)pool=todos;return [...pool].map(x=>({x,r:Math.random()})).sort((a,b)=>a.r-b.r).slice(0,3).map(v=>v.x);};
const pick=a=>a[Math.floor(Math.random()*a.length)];
function fotoPerfil(id){return ['midiatico','carismatico','festeiro'].includes(id)?ARTE.coletiva:['estudioso','maturado','resiliente'].includes(id)?ARTE.mental:ARTE.treino;}
export default function TelaCriacao({onCriar,ritmoInicial='normal',previewHistoria2=false}){
 const [passo,S]=useState(0),[modo,M]=useState('livre'),[nome,N]=useState(''),[numero,NU]=useState('10'),[pe,P]=useState('destro'),[nac,NA]=useState('BRA'),[pos,PO]=useState(''),[origem,O]=useState(''),[perfil,PE]=useState(''),[codigo,C]=useState(''),[anim,A]=useState(false),[gerando,G]=useState(false);
 const [simulacaoLiga,SL]=useState('jogo-a-jogo');
 const [prologo,PR]=useState('');
 const nomesFoco={velocidade:'Velocidade',drible:'Drible',finalizacao:'Finalização',passe:'Passe',defesa:'Defesa',fisico:'Físico'};
 const [tom,TOM]=useState('original');
 const [cabelo,CABELO]=useState('original');
 const aparencia=normalizarAparencia({tom,cabelo});
 const [origens,OS]=useState(()=>sortear(ORIGENS_RAPIDO)),[perfis,PS]=useState(()=>sortear(PERSONALIDADES)),[ro,RO]=useState(0),[rp,RP]=useState(0);
 const heading=useRef(null),timer=useRef(null);useEffect(()=>()=>clearTimeout(timer.current),[]);
 useEffect(()=>{heading.current?.focus({preventScroll:true});},[passo]);
 const dia=modo==='dia'?dadosDoDia(codigoDoDia()):null;
 const pode=passo===0?nome.trim().length>=2&&+numero>=1:passo===1?!!nac:passo===2?!!pos:passo===3?!!origem:!!perfil;
 function escolherCarta(id){if(anim||gerando)return;if(passo===3){O(id);S(4);window.scrollTo({top:0,behavior:'instant'});}else{PE(id);G(true);onCriar({nome,nac,posicao:pos,origem,personalidade:id,pe,numero:+numero,numeroFavorito:+numero,codigo:normalizarCodigo(codigo),ritmo:ritmoInicial,simulacaoLiga,aparencia,...(previewHistoria2&&focosFormacaoH3(pos).includes(prologo)?{prologoH3:prologo}:{})});}}
 function avancar(){if(anim||gerando||!pode)return;A(true);const reduz=window.matchMedia('(prefers-reduced-motion: reduce)').matches;timer.current=setTimeout(()=>{A(false);if(dia||passo===4){G(true);onCriar(dia?{nome,...dia,ritmo:ritmoInicial,simulacaoLiga,aparencia}:{nome,nac,posicao:pos,origem,personalidade:perfil,pe,numero:+numero,numeroFavorito:+numero,codigo:normalizarCodigo(codigo),ritmo:ritmoInicial,simulacaoLiga,aparencia});}else{S(passo+1);window.scrollTo({top:0,behavior:'instant'});}},reduz?0:passo===0?1100:650);}
 return <div className={`cc ${passo===0?'cc-signature':''} ${anim?'cc-avancando':''}`} data-passo={passo}>
 <nav className="cc-progresso" aria-label="Etapas da criação">{['Identidade','País','Posição','Origem','Perfil'].map((t,i)=><span key={t} aria-current={passo===i?'step':undefined} className={passo>=i?'cc-feito':''}><b>{i+1}</b>{t}</span>)}</nav>
 <header><span className="cc-kicker">A JOIA · PRIMEIRO CAPÍTULO</span><h1 tabIndex="-1" ref={heading}>{titulos[passo]}</h1><p>{['Seu nome nas costas. O número favorito é um desejo; a camisa será escolhida no clube.','Escolha seu país ou deixe o destino decidir.','Toque em uma posição no campo.','Três caminhos possíveis. Um deles é o seu.','Talento é só o começo. Escolha como construir sua carreira.'][passo]}</p></header>
 <div className="cc-corpo" key={passo}>
 {passo===0&&<>
   <div className="cc-visual cc-identidade" style={{'--sig-photo':`url(${inicio})`}}>
     <span className="cc-tag">16 ANOS · O PRIMEIRO SONHO</span>
     <div className="cc-uniforme"><CamisaPremium soletrar cor="#245084" numero={numero||10} sobrenome={nome.toUpperCase()||'SEU NOME'}/></div>
     <div className="cc-editorial" aria-hidden="true">
       <div><small>CAMISA DE FORMAÇÃO</small><strong>{nome.trim()||'Seu nome'}</strong></div>
       <span className="cc-editorial-number">{numero||10}</span>
     </div>
     <div className="cc-presente" aria-hidden="true"><i/><span>O começo de uma história</span></div>
   </div>
   <div className="cc-controles">
     <div className="cc-id-fields">
       <label>Como a torcida vai te chamar?<input autoComplete="nickname" aria-label="Nome do atleta" maxLength={24} value={nome} onChange={e=>N(e.target.value)} placeholder="Seu nome"/></label>
       {!dia&&<label>Número favorito<input aria-label="Número favorito" inputMode="numeric" value={numero} onChange={e=>NU(e.target.value.replace(/\D/g,'').slice(0,2).replace(/^0+/,''))}/></label>}
     </div>
     {!dia&&<fieldset className="cc-foot-options"><legend>Pé preferido</legend><div className="cc-pes">{PES.map(p=><button key={p.id} aria-pressed={pe===p.id} onClick={()=>P(p.id)}>{p.nome}<small>{p.desc}</small></button>)}</div></fieldset>}
     <fieldset><legend>Tipo de carreira</legend><div className="cc-modos">{['livre','dia'].map(v=><button key={v} aria-pressed={modo===v} onClick={()=>M(v)}>{v==='livre'?'Carreira livre':'Carreira do Dia'}</button>)}</div></fieldset>
     <fieldset><legend>Simulação das ligas</legend><div className="cc-pes" role="group" aria-label="Simulação das ligas">{[["jogo-a-jogo","Jogo a jogo","Escolha a estratégia em todas as rodadas."],["principais","Principais jogos","Rodadas comuns automáticas; decisões nos clássicos e jogos decisivos."]].map(([id,t,d])=><button type="button" key={id} aria-pressed={simulacaoLiga===id} onClick={()=>SL(id)}>{t}<small>{d}</small></button>)}</div><p>As copas mantêm suas decisões e animações.</p></fieldset>
     <details className="cc-aparencia"><summary>Personalizar aparência</summary><div className="cc-aparencia-corpo"><PersonagemCinematico pose="neutro" aparencia={aparencia} className="cc-retrato-preview"/><fieldset><legend>Tom de pele</legend><div className="cc-tons">{TONS_PELE.map(t=><button type="button" key={t.id} aria-pressed={tom===t.id} onClick={()=>TOM(t.id)}><i aria-hidden="true" style={{background:t.cor}}/>{t.nome}</button>)}</div><label>Cor do cabelo<select aria-label="Cor do cabelo" value={cabelo} onChange={e=>CABELO(e.target.value)}>{CORES_CABELO.map(t=><option key={t.id} value={t.id}>{t.nome}</option>)}</select></label><p>Variação visual do modelo atual, sem efeito no desempenho.</p></fieldset></div></details>
     {!dia&&<details><summary>Jogar com um código de carreira</summary><input aria-label="Código da carreira" value={codigo} onChange={e=>C(normalizarCodigo(e.target.value))}/></details>}
     {dia&&<p className="cc-nota">Desafio diário: país, posição, origem e perfil são iguais para todos. Só suas escolhas durante a carreira mudam a história.</p>}
   </div>
 </>}
 {passo===1&&<><div className="cc-visual cc-pais"><div className="cc-mastro"/><img key={nac} className="cc-bandeira" src={bandeiraDe(nac)} alt={`Bandeira: ${NACIONALIDADES.find(n=>n.id===nac)?.label}`}/><strong>{NACIONALIDADES.find(n=>n.id===nac)?.label}</strong></div><div className="cc-controles"><label>Nacionalidade<select aria-label="Nacionalidade" value={nac} onChange={e=>NA(e.target.value)}>{NACIONALIDADES.map(n=><option key={n.id} value={n.id}>{n.label}</option>)}</select></label><button className="cc-aleatorio" onClick={()=>NA(pick(NACIONALIDADES.filter(n=>n.id!==nac)).id)}>↻ Sortear país</button><p>Uma bandeira para carregar. Uma seleção para sonhar.</p></div></>}
 {passo===2&&<><div className="cc-campo" aria-label="Campo de posições"><div className="cc-linhas"><i/><i/><i/></div>{POSICOES.map(p=><button key={p.id} style={{left:pontos[p.id][0]+'%',top:pontos[p.id][1]+'%'}} aria-label={`${p.id} — ${p.label}`} aria-pressed={pos===p.id} onClick={()=>PO(p.id)}>{p.id}</button>)}</div><div className="cc-controles"><h2>{POSICOES.find(p=>p.id===pos)?.label||'O campo espera por você'}</h2><p>{pos?`Nas decisões, você entra em ação ${({penalti:'no pênalti',falta:'na falta',passe:'no último passe',defesa:'defendendo o gol'})[miniDaPosicao(pos)]}.`:'Defender, criar ou marcar: toque no lugar onde quer jogar.'}</p><button className="cc-aleatorio" onClick={()=>{const p=pick(POSICOES.filter(p=>p.id!==pos));PO(p.id);}}>↻ Sortear posição</button></div></>}
 {passo===4&&previewHistoria2&&modo==='livre'&&<fieldset className="cc-controles"><legend>Prólogo opcional · seu primeiro treino</legend><p>Escolha o foco da sua avaliação inicial. O registro não aumenta atributos nem muda o sorteio dos clubes.</p><div className="cc-pes"><button type="button" aria-pressed={!prologo} onClick={()=>PR('')}>Início direto</button>{focosFormacaoH3(pos).map(a=><button type="button" key={a} aria-pressed={prologo===a} onClick={()=>PR(a)}>{nomesFoco[a]}</button>)}</div></fieldset>}
 {passo>=3&&<div className="cc-sorteio"><div className="cc-baralho" role="group" aria-label={passo===3?'Origens disponíveis':'Personalidades disponíveis'}>{(passo===3?origens:perfis).map(i=><button key={i.id} className="cc-carta" aria-pressed={(passo===3?origem:perfil)===i.id} disabled={gerando||anim} onClick={()=>escolherCarta(i.id)}><>{passo===3?<CenaFotografica cena={cenaOrigem(i.id)} className="cc-carta-foto"/>:<img src={fotoPerfil(i.id)} alt=""/>}</><span><small>{passo===3?'SEU COMEÇO':'SEU PERFIL'}</small><h2>{i.nome||i.label}</h2><p>{i.desc}</p>{i.perk&&<b>{i.perk}</b>}<em>{(passo===3?origem:perfil)===i.id?'✓ Escolhido':'Escolher este caminho'}</em></span></button>)}</div><button className="cc-aleatorio" disabled={(passo===3?ro:rp)>=3} onClick={()=>{if(passo===3){if(ro>=3)return;OS(sortear(ORIGENS_RAPIDO,origens.map(x=>x.id)));RO(v=>v+1);O('');}else{if(rp>=3)return;PS(sortear(PERSONALIDADES,perfis.map(x=>x.id)));RP(v=>v+1);PE('');}}}>↻ Novas opções · {3-(passo===3?ro:rp)} restantes</button><p role="status">{passo===3?origens.map(i=>i.nome).join(' · '):perfis.map(i=>i.label).join(' · ')}</p></div>}
 </div><footer><button className="cc-voltar" disabled={passo===0||anim||gerando} onClick={()=>S(passo-1)}>← Voltar</button><span>{passo+1} / 5</span>{passo<3&&<button className="cc-avancar" disabled={!pode||anim||gerando} onClick={avancar}>{gerando?'Montando sua carreira…':anim?passo===0?'Preparando sua camisa…':'Vamos nessa…':dia||passo===4?'Começar carreira':'Avançar →'}</button>}{passo>=3&&<span>{gerando?'Montando sua carreira…':'Toque em uma carta para seguir'}</span>}</footer>
 </div>;
}
