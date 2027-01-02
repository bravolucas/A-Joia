import React,{useMemo,useState} from 'react';
import {LIGAS,NACIONALIDADES} from '../dados/data.js';
import {CAMPO_POSICOES} from './mercadoPesquisa.js';
import {VISOES_MERCADO_F8} from './visoesMercadoF8.js';
import {CartaoAtleta,dinheiro,paisDe} from './uiMercado.jsx';

export const FILTROS_VAZIOS=Object.freeze({busca:'',clube:'',posicao:'',idade:'',idadeMin:'',valor:'',salario:'',contrato:'',liga:'',nac:'',ovr:'',potMin:'',potMax:'',secundarias:false,orcamento:false,visao:'todos',ordem:'valor|desc'});
const ORDENS=[['prioridade|','O que seu time precisa'],['valor|desc','Maior valor'],['valor|asc','Menor valor'],['ovr|desc','Maior OVR avaliado'],['potencial|desc','Maior potencial avaliado'],['idade|asc','Mais novos'],['idade|desc','Mais velhos'],['salario|asc','Menor salário'],['salario|desc','Maior salário'],['contrato|asc','Contrato mais curto'],['nome|asc','Nome'],['clube|asc','Clube'],['posicao|asc','Posição'],['liga|asc','Liga'],['nac|asc','Nacionalidade']];
const IDADES=[17,18,19,20,21,22,23,25,28,30,32,35],VALORES=[100,250,500,1000,2000,3000,5000,8000,12000,20000,30000,50000,80000],SALARIOS=[5,10,20,30,50,80,120,200,350,600],CONTRATOS=[0,1,2,3,4];
const LUGARES=[['todos','Todos'],['livres','Livres'],['emprestimos','Para empréstimo'],['vencimentos','Fim de contrato']];
const ate=n=>'até '+n;
export function Deslizante({rotulo,valores,valor,onMudar,texto}){
 const max=valores.length,achado=valor===''?max:valores.findIndex(v=>v>=Number(valor)),i=achado<0?max:achado,mostra=i===max?'qualquer':texto(valores[i]);
 return <label className="mk-deslizante"><span>{rotulo}<b>{mostra}</b></span><input type="range" min="0" max={max} step="1" value={i} aria-valuetext={mostra} style={{'--w':i/max*100+'%'}} onChange={e=>{const n=Number(e.target.value);onMudar(n===max?'':String(valores[n]));}}/></label>;
}
export function etiquetasDoFiltro(f){
 return [f.busca&&[`“${f.busca}”`,{busca:''}],f.clube&&[f.clube,{clube:''}],f.posicao&&[f.posicao+(f.secundarias?' e secundárias':''),{posicao:'',secundarias:false}],f.idade&&[`Até ${f.idade} anos`,{idade:''}],f.idadeMin&&[`A partir de ${f.idadeMin} anos`,{idadeMin:''}],f.valor&&['Até '+dinheiro(Number(f.valor)),{valor:''}],f.salario&&[`Salário até ${dinheiro(Number(f.salario))}`,{salario:''}],f.contrato!==''&&[f.contrato==='0'?'Sem contrato':`Contrato até ${f.contrato} ${f.contrato==='1'?'ano':'anos'}`,{contrato:''}],f.liga&&[LIGAS[f.liga]?.nome||f.liga,{liga:''}],f.nac&&[paisDe(f.nac),{nac:''}],f.ovr&&[`OVR ${f.ovr}+`,{ovr:''}],f.potMin&&[`Potencial ${f.potMin}+`,{potMin:''}],f.potMax&&[`Potencial até ${f.potMax}`,{potMax:''}],f.orcamento&&['Cabe no orçamento',{orcamento:false}]].filter(Boolean);
}
/** Pesquisa de jogadores: filtros, resultados e ficha ao lado. */
export default function MercadoJogadores({f,onFiltrar,onLimpar,resultados,atual,onAbrir,ficha}){
 const [limite,L]=useState(20),[filtros,F]=useState(false),[mais,M]=useState(false);
 const mudar=p=>{L(20);onFiltrar(p);},etiquetas=etiquetasDoFiltro(f),nota=useMemo(()=>VISOES_MERCADO_F8.find(v=>v.id===f.visao),[f.visao]);
 return <div className="mk-jogadores" data-filtros={filtros||undefined}>
  <div className="mk-filtros" role="group" aria-label="Filtros">
   <div className="mk-campinho" role="group" aria-label="Posição">{Object.entries(CAMPO_POSICOES).map(([p,[x,y]])=><button type="button" key={p} aria-pressed={f.posicao===p} style={{left:x+'%',top:y+'%'}} onClick={()=>mudar({posicao:f.posicao===p?'':p})}>{p}</button>)}</div>
   <Deslizante rotulo="Idade" valores={IDADES} valor={f.idade} texto={n=>ate(n+' anos')} onMudar={v=>mudar({idade:v})}/>
   <Deslizante rotulo="Valor" valores={VALORES} valor={f.valor} texto={n=>ate(dinheiro(n))} onMudar={v=>mudar({valor:v})}/>
   <Deslizante rotulo="Salário/mês" valores={SALARIOS} valor={f.salario} texto={n=>ate(dinheiro(n))} onMudar={v=>mudar({salario:v})}/>
   <Deslizante rotulo="Contrato" valores={CONTRATOS} valor={f.contrato} texto={n=>n===0?'sem contrato':ate(n+(n===1?' ano':' anos'))} onMudar={v=>mudar({contrato:v})}/>
   <label className="mk-caixa"><input type="checkbox" checked={f.orcamento} onChange={e=>mudar({orcamento:e.target.checked})}/>Cabe no orçamento</label>
   <button type="button" aria-expanded={mais} onClick={()=>M(v=>!v)}>Liga, país e mais</button>
   {mais&&<div className="mk-mais-filtros">
    <label>Liga<select value={f.liga} onChange={e=>mudar({liga:e.target.value})}><option value="">Todas</option>{Object.entries(LIGAS).map(([id,l])=><option key={id} value={id}>{l.nome}</option>)}</select></label>
    <label>Nacionalidade<select value={f.nac} onChange={e=>mudar({nac:e.target.value})}><option value="">Todas</option>{NACIONALIDADES.map(n=><option key={n.id} value={n.id}>{n.label}</option>)}</select></label>
    <label>Idade mínima<input type="number" min="15" max="45" value={f.idadeMin} onChange={e=>mudar({idadeMin:e.target.value})}/></label>
    <label>OVR mínimo avaliado<select value={f.ovr} onChange={e=>mudar({ovr:e.target.value})}><option value="">Qualquer</option>{[40,50,60,65,70,75,80,85,90].map(n=><option key={n}>{n}</option>)}</select></label>
    <label>Potencial mínimo<input type="number" min="1" max="99" value={f.potMin} onChange={e=>mudar({potMin:e.target.value})}/></label>
    <label>Potencial máximo<input type="number" min="1" max="99" value={f.potMax} onChange={e=>mudar({potMax:e.target.value})}/></label>
    <label className="mk-caixa"><input type="checkbox" checked={f.secundarias} onChange={e=>mudar({secundarias:e.target.checked})}/>Incluir quem também joga na posição</label>
    <p>OVR e potencial só valem para quem já tem relatório.</p></div>}
   <button type="button" className="mk-so-estreito mk-principal" onClick={()=>F(false)}>Ver {resultados.length.toLocaleString('pt-BR')} jogadores</button>
  </div>
  <div className="mk-resultados" role="region" aria-label="Resultados da pesquisa">
   <div className="mk-lugares" role="group" aria-label="Situação">{LUGARES.map(([id,nome])=><button type="button" key={id} aria-pressed={f.visao===id} onClick={()=>mudar({visao:id})}>{nome}</button>)}<button type="button" aria-pressed={f.idade==='21'&&f.ordem==='potencial|desc'} onClick={()=>mudar({idade:'21',ordem:'potencial|desc',visao:'todos'})}>Jovens promessas</button></div>
   <header><h2 aria-live="polite">{resultados.length.toLocaleString('pt-BR')} {resultados.length===1?'jogador':'jogadores'}</h2><button type="button" className="mk-so-estreito" aria-expanded={filtros} onClick={()=>F(v=>!v)}>Filtros{etiquetas.length>0?' · '+etiquetas.length:''}</button><label>Ordenar<select value={f.ordem} onChange={e=>mudar({ordem:e.target.value})}>{ORDENS.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label></header>
   {etiquetas.length>0&&<div className="mk-etiquetas">{etiquetas.map(([n,p])=><button type="button" key={n} aria-label={'Tirar filtro '+n} onClick={()=>mudar(p)}>{n}<span aria-hidden="true">×</span></button>)}<button type="button" className="mk-limpar" onClick={()=>{L(20);onLimpar();}}>Limpar tudo</button></div>}
   {f.visao==='emprestimos'&&<p className="mk-rodape">{nota.descricao}. O clube dono ainda precisa aceitar.</p>}
   {f.visao==='vencimentos'&&<p className="mk-rodape">Falta um ano de contrato. Ainda é preciso negociar com o clube.</p>}
   <div className="mk-lista">{resultados.slice(0,limite).map(j=><CartaoAtleta key={j.id} j={j} atual={atual===j.id} onAbrir={onAbrir}/>)}</div>
   {!resultados.length&&<p className="mk-vazio">Nenhum jogador com esses filtros. Tire um deles para ver mais opções.</p>}
   {resultados.length>limite&&<button type="button" className="mk-mostrar" onClick={()=>L(n=>n+20)}>Mostrar mais jogadores</button>}
  </div>
  {ficha}
 </div>;
}
