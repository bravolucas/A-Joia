import React,{useMemo,useState} from 'react';
import {cenarioLocalDiamond} from '../comum/diamond/registroCenariosDiamond.js';
import {diamondPreviewAtivo} from '../comum/diamond/visualDiamond.js';
import {rotuloRegiaoOlheiroF7} from './perfilOlheiroF7.js';
import {FUNCOES_F1} from '../simulacao/funcoesAtletaF1.js';
import {avaliarAlvoMissaoF7,custoRelatorioMissaoF7} from './criteriosMissaoF7.js';
import {LIGAS} from '../dados/data.js';
import {estadoScoutingHistoria,pesquisarScoutingHistoria,planoOlheiroHistoria,planejarMissaoScoutingF7,CREDITOS_SCOUTING_HISTORIA} from './scoutingHistoria.js';
import {CAMPO_POSICOES,NOMES_POSICOES} from './mercadoPesquisa.js';
import {CartaoAtleta} from './uiMercado.jsx';
import {Deslizante} from './MercadoJogadores.jsx';
const cenario=cenarioLocalDiamond('r08-scouting',null);
const IDADES=[18,21,23,25,28,32],RESULTADO={confirmado:'Atinge o que você pediu',possivel:'Pode atingir o que você pediu','a-verificar':'Falta avaliar melhor',abaixo:'Abaixo do que você pediu'};
const num=v=>v===''?null:Number(v),plural=(n,um,varios)=>`${n} ${n===1?um:varios}`;
function Escolha({nome,valores,valor,onMudar,texto}){return <fieldset className="mk-anos"><legend>{nome}</legend>{valores.map(v=><button type="button" key={v} aria-pressed={valor===v} onClick={()=>onMudar(v)}>{texto?texto(v):v}</button>)}</fieldset>;}
const alvoTexto=m=>`${m.criterios.posicao?NOMES_POSICOES[m.criterios.posicao]:'Qualquer posição'} até ${m.criterios.idadeMax} anos${LIGAS[m.criterios.liga]?' · '+LIGAS[m.criterios.liga].nome:''}`;

/** Olheiros: você diz quem procura, vê quem eles vão observar e recebe os relatórios depois dos jogos. */
export default function OlheirosHistoria({c,necessidade='',onAcao,onAbrir}){
 const s=estadoScoutingHistoria(c),olheiro=useMemo(()=>planoOlheiroHistoria(c),[c]);
 const [f,F]=useState({posicao:necessidade,idade:'23',liga:'',limite:3,prazo:3,funcao:'',nivel:'inicial',valorMax:'',salarioMax:'',potencialMin:'',notaMin:'',livres:false,orcamento:false,delegada:false}),[mais,M]=useState(false),mudar=p=>F(v=>({...v,...p}));
 const plano=useMemo(()=>planejarMissaoScoutingF7(c,{posicao:f.posicao,idadeMax:num(f.idade)??40,liga:f.liga,limite:f.limite,delegada:f.delegada&&!!olheiro,prazoJogos:f.prazo,funcao:f.funcao,nivel:f.nivel,valorMax:num(f.valorMax),salarioMax:num(f.salarioMax),potencialMin:num(f.potencialMin),notaFuncaoMin:f.funcao?num(f.notaMin):null,somenteLivres:f.livres,dentroOrcamento:f.orcamento}),[c,f,olheiro]);
 const concluidas=s?.missoesF7||[],fila=s?.filaF7||[],conhecidos=useMemo(()=>concluidas.length||fila.length||olheiro?.sugestoes.length?new Map(pesquisarScoutingHistoria(c).map(j=>[j.id,j])):new Map(),[c,concluidas.length,fila.length,olheiro]);
 if(!s||!onAcao)return <section className="ctm-panel mk-bloco"><p>Os olheiros ficam disponíveis depois da preparação do clube.</p></section>;
 const creditos=CREDITOS_SCOUTING_HISTORIA-s.gastos,base={clube:s.clube,ano:s.ano},espera=plano?.prazo?.prazo??f.prazo;
 return <div className="mg-olheiros" role="region" aria-label="Olheiros">
  <section className="mg-missao" aria-label="Nova missão">
   <div className="mg-pedido"><header>{diamondPreviewAtivo()&&cenario&&<picture className="dx-scouting-cenario"><source media="(max-width:650px)" srcSet={cenario.mobile}/><img src={cenario.desktop} alt="" loading="lazy" decoding="async"/></picture>}<h2>Quem eles devem procurar?</h2></header>
    <div className="mk-campinho" role="group" aria-label="Posição">{Object.entries(CAMPO_POSICOES).map(([p,[x,y]])=><button type="button" key={p} aria-pressed={f.posicao===p} aria-label={NOMES_POSICOES[p]} style={{left:x+'%',top:y+'%'}} onClick={()=>mudar({posicao:f.posicao===p?'':p})}>{p}</button>)}</div>
    <div className="mg-ajustes"><Deslizante rotulo="Idade" valores={IDADES} valor={f.idade} texto={n=>`até ${n} anos`} onMudar={v=>mudar({idade:v})}/>
     <label>Liga<select value={f.liga} onChange={e=>mudar({liga:e.target.value})}><option value="">Todas</option>{Object.entries(LIGAS).map(([id,l])=><option key={id} value={id}>{l.nome}</option>)}</select></label>
     <Escolha nome="Quantos jogadores" valores={[1,2,3,4,5]} valor={f.limite} onMudar={limite=>mudar({limite})}/>
     <Escolha nome="Relatório" valores={['inicial','aprofundado']} valor={f.nivel} texto={v=>v==='inicial'?'Inicial · 1 crédito':'Completo · 2 créditos'} onMudar={nivel=>mudar({nivel})}/>
     <Escolha nome="Esperar quantos jogos" valores={[1,3,5]} valor={f.prazo} onMudar={prazo=>mudar({prazo})}/>
     <button type="button" aria-expanded={mais} onClick={()=>M(v=>!v)}>Função, preço e mais</button></div>
    {mais&&<div className="mg-mais"><label>Função<select value={f.funcao} onChange={e=>mudar({funcao:e.target.value})}><option value="">Qualquer</option>{FUNCOES_F1.map(x=><option key={x.id} value={x.id}>{x.nome}</option>)}</select></label>{[['valorMax','Valor máximo (€ mil)',0],['salarioMax','Salário máximo (€ mil)',0],['potencialMin','Potencial desejado',1,99],f.funcao&&['notaMin','Nota na função',1,20]].filter(Boolean).map(([k,n,min,max])=><label key={k}>{n}<input type="number" min={min} max={max} value={f[k]} onChange={e=>mudar({[k]:e.target.value})}/></label>)}
     {[['livres','Só jogadores livres'],['orcamento','Cabe no orçamento'],olheiro&&['delegada','Usar os créditos do olheiro']].filter(Boolean).map(([k,n])=><label className="mk-caixa" key={k}><input type="checkbox" checked={f[k]} onChange={e=>mudar({[k]:e.target.checked})}/>{n}</label>)}</div>}
   </div>
   <div className="mg-alvos"><header><div><h3>{plano?.alvos.length?`Vão observar ${plano.alvos.length===1?'este jogador':`estes ${plano.alvos.length}`}`:'Ninguém para observar'}</h3><p>{plano?.alvos.length?`O relatório chega depois de ${plural(espera,'jogo','jogos')}${plano.prazo?.reducao>0?`, um a menos porque o olheiro conhece ${rotuloRegiaoOlheiroF7(plano.prazo.perfil.regiao)}`:''}.`:'O resultado aparece aqui conforme você muda a procura.'}</p></div>
     <p className="mg-creditos" aria-label={`${creditos} de ${CREDITOS_SCOUTING_HISTORIA} créditos`}><span aria-hidden="true">{Array.from({length:CREDITOS_SCOUTING_HISTORIA},(_,i)=><i key={i} data-uso={i>=creditos?'gasto':i>=creditos-(plano?.custoTotal||0)?'agora':undefined}/>)}</span>{creditos} de {CREDITOS_SCOUTING_HISTORIA} créditos</p></header>
    {plano?.alvos.length?<div className="mk-lista">{plano.alvos.map(j=><CartaoAtleta key={j.id} j={j} onAbrir={onAbrir}/>)}</div>:<p className="mk-vazio">{!plano?'Confira os valores digitados em “Função, preço e mais”.':plano.restantes<custoRelatorioMissaoF7({nivel:f.nivel})?'Seus créditos acabaram. Eles voltam na próxima temporada.':f.nivel==='aprofundado'?'O relatório completo precisa de um inicial antes. Comece pelo inicial.':'Nenhum jogador com esses critérios. Aumente a idade ou troque a liga.'}</p>}
    <button type="button" className="mk-principal mk-enviar" disabled={!plano?.alvos.length} onClick={()=>onAcao({tipo:'missao-f7',...base,filtros:plano.criterios,chaveMissao:plano.chave})}>Enviar olheiros{plano?.alvos.length?` · ${plural(plano.custoTotal,'crédito','créditos')}`:''}</button></div>
  </section>
  {olheiro?.sugestoes.length>0&&<section className="mg-bloco" aria-label="Recomendações do olheiro"><header><div><h2>Seu olheiro recomenda</h2><p>Ele pode usar {plural(olheiro.restantes,'crédito','créditos')} nas posições que faltam.</p></div><button type="button" className="mk-principal" onClick={()=>onAcao({tipo:'rodada-olheiro',...base,chaveRodada:olheiro.chaveRodada})}>Pedir {plural(olheiro.sugestoes.length,'relatório','relatórios')}</button></header><div className="mg-cartoes">{olheiro.sugestoes.map(j=><CartaoAtleta key={j.id} j={j} onAbrir={onAbrir}/>)}</div></section>}
  {fila.map(m=>{const total=m.criterios.prazoJogos-(m.reducaoPrazoF7||0);return <section className="mg-bloco" key={m.chave} aria-label="Missão em andamento"><header><div><h2>{m.restam===1?'Falta 1 jogo':`Faltam ${m.restam} jogos`}</h2><p>{alvoTexto(m)}</p></div><button type="button" onClick={()=>onAcao({tipo:'cancelar-missao-f7',...base,chaveMissao:m.chave})}>Cancelar e recuperar {plural(m.alvos.length*custoRelatorioMissaoF7(m.criterios),'crédito','créditos')}</button></header><i className="mg-progresso" style={{'--w':Math.max(0,Math.min(100,(1-m.restam/total)*100))+'%'}} aria-hidden="true"/><div className="mg-cartoes">{m.alvos.map(a=>conhecidos.get(a.id)).filter(Boolean).map(j=><CartaoAtleta key={j.id} j={j} onAbrir={onAbrir}/>)}</div></section>;})}
  {concluidas.map(m=><section className="mg-bloco" key={m.chave} aria-label="Missão concluída"><header><div><h2>{m.ids.length===1?'Relatório pronto':'Relatórios prontos'}</h2><p>{alvoTexto(m)}{m.devolvidos>0?` · ${plural(m.devolvidos,'crédito devolvido','créditos devolvidos')}`:''}</p></div></header><div className="mg-cartoes">{m.ids.map(id=>{const j=conhecidos.get(id),a=avaliarAlvoMissaoF7(j,m.criterios);return j?<div key={id}><CartaoAtleta j={j} onAbrir={onAbrir}/>{RESULTADO[a.classificacao]&&<p>{RESULTADO[a.classificacao]}{a.faixaFuncao?` · nota ${a.faixaFuncao.join('–')} na função`:''}</p>}</div>:<p key={id}>{c.mundo?.jogadores?.find(p=>String(p.mundoId??p.id)===id)?.nome||'Jogador'} saiu do mercado.</p>;})}</div></section>)}
 </div>;
}
