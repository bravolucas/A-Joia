import React,{useState} from 'react';
import {posicaoDe} from './rapido.js';
import {posicaoNova} from '../dados/data.js';
import {opcoesDaPosicao} from './meuClubeSignature.js';
import './CampoAtlas.css';

// Coordenadas didáticas em porcentagem. Os dois zagueiros consultam o mesmo grupo.
const zonas=[
 ['GOL',[9,50],[8,50],'Dê uma opção de passe curto aos zagueiros.','Ajuste a distância da linha defensiva e proteja o gol.'],
 ['LE',[46,12],[25,12],'Ultrapasse o ponta pelo corredor esquerdo.','Feche a lateral esquerda e acompanhe o ponta.'],
 ['ZAG',[25,35],[22,37],'Abra à esquerda para iniciar a saída.','Cubra as costas do lateral esquerdo.'],
 ['ZAG',[25,65],[22,63],'Abra à direita e procure o volante.','Proteja o centro da área pelo lado direito.'],
 ['LD',[46,88],[25,88],'Dê amplitude ao ataque pela direita.','Feche a lateral direita e bloqueie o cruzamento.'],
 ['VOL',[43,50],[42,50],'Receba dos zagueiros e inverta o lado da jogada.','Proteja a entrada da área e bloqueie o passe por dentro.'],
 ['MC',[61,31],[56,30],'Aproxime-se do ponta para tabelar.','Encurte o espaço no meio e ajude o lateral esquerdo.'],
 ['MEI',[66,68],[56,70],'Receba entre as linhas e procure o passe em profundidade.','Feche o passe para o meio e pressione o portador da bola.'],
 ['PE',[81,13],[63,12],'Estique a defesa pela esquerda e ataque o fundo.','Recue pela esquerda para acompanhar o lateral.'],
 ['ATA',[90,50],[78,50],'Fixe os zagueiros e ataque o espaço na área.','Oriente a saída adversária para a lateral.'],
 ['PD',[81,87],[63,88],'Ataque o espaço nas costas do lateral esquerdo.','Recomponha pela direita e ajude a fechar o corredor.']
];
const setor={ALE:'LE',ALD:'LD',ME:'PE',MD:'PD'};
const alternativas={LE:'ALE',LD:'ALD',PE:'ME',PD:'MD'};

function Gramado(){
 return <svg className="campo-linhas" viewBox="0 0 600 390" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
  <path d="M300 0V390 M0 80H95V310H0 M600 80H505V310H600 M0 142H32V248H0 M600 142H568V248H600 M95 151Q148 195 95 239 M505 151Q452 195 505 239"/>
  <circle cx="300" cy="195" r="53"/>
  {[63,300,537].map(x=><circle key={x} cx={x} cy="195" r="3" fill="currentColor"/>)}
 </svg>;
}

export default function CampoAtlas({atletas,inicial,destaque}){
 const [fase,mudarFase]=useState(0);
 const [pos,escolher]=useState(posicaoNova(inicial));
 const [indice,marcar]=useState(()=>Math.max(0,zonas.findIndex(([id])=>id===(setor[pos]||pos))));
 const zona=zonas[indice];
 const opcoes=opcoesDaPosicao(atletas,pos).sort((a,b)=>Number(b.id===destaque)-Number(a.id===destaque));
 const variante=alternativas[zona[0]];
 return <section className="campo-atlas" aria-label="Mapa tático">
  <header>
   <div><small>4-3-3 · Exemplo tático</small><h3>Plano de jogo</h3></div>
   <div className="campo-fases">{['Com bola','Sem bola'].map((nome,i)=>
    <button type="button" key={nome} aria-pressed={fase===i} onClick={()=>mudarFase(i)}>{nome}</button>)}</div>
  </header>
  <div className="campo-layout">
   <div className="campo-tabuleiro">
    <Gramado/>
    {zonas.map(([id,...dados],i)=>{
     const [x,y]=dados[fase];
     const sigla=i===indice?pos:id;
     const lado=id==='ZAG'?(i===2?' pela esquerda':' pela direita'):'';
     return <button key={i} type="button" className="campo-boneco" data-pos={id}
      aria-label={posicaoDe(sigla).label+lado} aria-pressed={indice===i}
      style={{left:x+'%',top:y+'%'}} onClick={()=>{marcar(i);escolher(id);}}>
       <span>{sigla}</span>
     </button>;
    })}
   </div>
   <div className="campo-info">
    {variante&&<div className="campo-fases">{[zona[0],variante].map(id=>
     <button type="button" key={id} aria-pressed={pos===id} onClick={()=>escolher(id)}>{id}</button>)}</div>}
    <div aria-live="polite" aria-atomic="true">
     <h4>{posicaoDe(pos).label}</h4>
     <p>{zona[3+fase]}</p>
    </div>
    <small>Atletas da posição · {opcoes.length}</small>
    <ul>{opcoes.map(p=><li key={p.id} data-destaque={p.id===destaque}>
     <div><strong>{p.nome}</strong><span>{p.voce?'Você · ':''}{posicaoNova(p.posicao)===pos?'Natural':'Secundária'}{p.suspenso||p.indisponivel||p.lesao?.jogosRestantes>0?' · Indisponível':''}</span></div>
     <b>{p.ovr??p.qualidade??'—'} <small>OVR</small></b>
    </li>)}</ul>
    {!opcoes.length&&<p>Não há registro para esta posição no elenco salvo.</p>}
   </div>
  </div>
  <footer>Selecione uma camisa para explorar a função. As posições ilustram o movimento da equipe. A escalação fica com o treinador.</footer>
 </section>;
}
