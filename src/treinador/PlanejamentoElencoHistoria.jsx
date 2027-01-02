import React,{useEffect,useMemo,useRef,useState} from 'react';
import {shortlistContratacoesF8} from './planejamentoContratacoesF8.js';
import {diagnosticoDiretoriaF9} from './diagnosticoDiretoriaF9.js';
import {confiancaAreasF9} from './confiancaAreasF9.js';
import {tabelaCalendarioTecnico} from './tecnico.js';
import {elencoPainelTecnico} from './painelTecnico.js';
import {planejarElencoHistoria,elegivelPlanejamentoHistoria,elencoUnicoPlanejamentoHistoria} from './planejamentoElencoHistoria.js';
import {normalizarPosicao} from '../simulacao/profundidadeElenco.js';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import {nomeCurto} from './ElencoSignature.jsx';
import {NOMES_POSICOES} from './mercadoPesquisa.js';
import {dinheiro,noCelular} from './uiMercado.jsx';
import './PlanejamentoElencoHistoria.css';
const QUADRO=['PE','ATA','PD','MC','MEI','VOL','LE','ZAG','LD','GOL'],SEGURANCA={estavel:'Estável',observacao:'Em observação',pressao:'Sob pressão'},AREAS={esportiva:'Esportiva',financeira:'Financeira',desenvolvimento:'Formação'},DESFALQUE={lesao:'Machucado',suspensao:'Suspenso',indisponibilidade:'Indisponível'};
const numero=j=>j.ovr>0?j.ovr:j.qualidade>0?j.qualidade:null,prazo=j=>Number.isInteger(j.contrato)&&j.contrato>=0?j.contrato:null;
const plural=(n,um,varios)=>`${n} ${n===1?um:varios}`;
/** Mesmas contas do planejamento: no ano h ficam os contratos maiores que h e os sem prazo conhecido. */
const fica=(j,h)=>h===0||!j.emprestimo&&(prazo(j)===null||prazo(j)>h);
const falta=(n,h)=>h===0?Math.max(n.faltantes,n.xiAbertas):h===1?Math.max(n.proximaFalta,n.proximaXI):Math.max(n.seguinteFalta,n.seguinteXI);

function Posicao({n,h,ano,foto,atletas,desfalques,aberta,onFechar,onRenovar,onProcurar}){
 const ref=useRef(null),buraco=falta(n,h),ficam=atletas.filter(j=>fica(j,h)).length,apoio=Math.max(0,foto.contagem[n.posicao]-ficam),sucessao=new Map(n.paresSucessao.map(p=>[p.veterano.id,p]));
 useEffect(()=>{if(aberta&&noCelular())ref.current?.focus({preventScroll:true});},[n.posicao,aberta]);
 const nota=j=>{const s=sucessao.get(j.chave);if(!s)return null;return s.estado==='sem-sucessor'?'Ainda sem sucessor':s.estado==='pronto'?`Sucessor pronto: ${s.sucessor.nome}`:`${s.sucessor.nome} é o sucessor${s.diferenca?`, a ${s.diferenca} de OVR`:''}`;};
 const situacao=j=>j.emprestimo?`Emprestado, volta ao ${j.emprestimo.dono||'clube dono'}`:prazo(j)===null?'Prazo de contrato desconhecido':prazo(j)<=1?'Contrato acaba este ano':`Contrato até ${ano+prazo(j)-1}`;
 return <aside className="mk-lado pla-posicao" role="region" aria-label={NOMES_POSICOES[n.posicao]||n.posicao} data-aberta={aberta||undefined} tabIndex={-1} ref={ref} onKeyDown={e=>{if(e.key==='Escape')onFechar();}}>
  <header><div><h2>{NOMES_POSICOES[n.posicao]||n.posicao}</h2><p data-falta={buraco>0||undefined}>{buraco>0?`${h===0?'Hoje':'Em '+(ano+h)} ${buraco===1?'falta':'faltam'} ${plural(buraco,'jogador','jogadores')}`:h===0?'Completa hoje':`Completa em ${ano+h}`}</p></div><button type="button" className="mk-fechar mk-so-celular" aria-label="Fechar posição" onClick={onFechar}>×</button></header>
  <ul>{atletas.map(j=>{const sai=!fica(j,h),podeRenovar=!j.emprestimo&&prazo(j)!==null&&prazo(j)<=Math.max(1,h);return <li key={j.chave} data-sai={sai||undefined}><b>{numero(j)??'—'}</b><div><strong><LinkEntidade tipo="jogador" id={j.chave} nome={j.nome}/></strong><small>{j.idade??'—'} anos · {situacao(j)}</small>{desfalques.has(j.chave)&&<small className="pla-nota">{DESFALQUE[desfalques.get(j.chave)]}</small>}{nota(j)&&<small className="pla-nota">{nota(j)}</small>}</div>{podeRenovar&&<button type="button" aria-label={`Renovar com ${j.nome}`} onClick={()=>onRenovar(j.chave)}>Renovar</button>}</li>;})}</ul>
  {!atletas.length&&<p className="pla-rodape">Ninguém do elenco joga aqui como posição principal.</p>}
  {apoio>0&&<p className="pla-rodape">{plural(apoio,'jogador de outra posição também cobre','jogadores de outras posições também cobrem')} esta vaga.</p>}
  {h===0&&n.xiDesfalques>0&&<p className="pla-rodape">Os desfalques abrem {plural(n.xiDesfalques,'vaga','vagas')} no time titular.</p>}
  <button type="button" className="mk-principal" onClick={()=>onProcurar(n.posicao)}>Procurar {(NOMES_POSICOES[n.posicao]||n.posicao).toLowerCase()}</button>
 </aside>;
}
function Diretoria({c}){
 const d=useMemo(()=>diagnosticoDiretoriaF9(c),[c]),a=useMemo(()=>confiancaAreasF9(d,tabelaCalendarioTecnico(c.tecnico)),[d,c.tecnico]),p=d?.projecao12m,euro=n=>Number.isFinite(n)?dinheiro(n):'—';
 if(!d)return <p>Dados não disponíveis.</p>;
 return <><dl>{[['Confiança da diretoria',`${d.confianca.diretoria??'—'}/100`],['Torcida',`${d.confianca.torcida??'—'}/100`],a&&['Seu cargo',SEGURANCA[a.seguranca]??'—'],['Caixa',euro(d.financas.saldo)],['Folga por mês',euro(d.financas.margem)],['Dívida',euro(d.financas.divida)],p&&['Caixa em 12 meses',euro(p.saldoFinal)]].filter(Boolean).map(([n,v])=><div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}</dl>
  {d.alertas.includes('folha-acima-teto')&&<p className="mk-falta">A folha está acima do limite de salários.</p>}
  {p?.primeiroMesNegativo&&<p className="mk-falta">O caixa fica negativo no mês {p.primeiroMesNegativo}.</p>}
  {a&&<ul>{a.areas.map(x=><li key={x.area}><b>{AREAS[x.area]??x.area}</b> {x.motivo}</li>)}</ul>}
  <p>{p?`Conta de 12 meses: ${euro(p.mensal.fluxo)} por mês, sem prêmios nem transferências.`:'A conta de 12 meses aparece depois do primeiro balanço.'}</p></>;
}
function Sugestoes({c}){
 const s=useMemo(()=>shortlistContratacoesF8(c),[c]);
 if(!s)return <p>Orçamento ou folha não confirmados.</p>;
 return <>{s.escolhidos.length?<ul className="mk-emprestimos">{s.escolhidos.map(j=><li key={j.id}><b>{j.necessidade}</b><span><LinkEntidade tipo="jogador" id={j.id} nome={j.nome}/><small>{j.faixaObservada?`OVR ${j.faixaObservada.join('–')}`:'Ainda sem relatório'}</small></span><span>{dinheiro(j.valorEstimado)}<small>{dinheiro(j.salarioEstimado)} por mês</small></span></li>)}</ul>:<p>Nenhum jogador conhecido cobre suas carências dentro do orçamento.</p>}<p>Contratando todos, sobram {dinheiro(s.caixaProjetado)} no caixa e {dinheiro(s.margemSalarialProjetada)} por mês para salários. São estimativas, não propostas.</p></>;
}
/** Quadro do elenco por posição, hoje e nos dois próximos anos, sem novas contratações nem renovações. */
export default function PlanejamentoElencoHistoria({c,data,aviso,onRenovar,onProcurar}){
 const elenco=useMemo(()=>elencoUnicoPlanejamentoHistoria(elencoPainelTecnico(c)).map(j=>({...j,chave:String(j.mundoId??j.id)})).sort((a,b)=>(numero(b)??0)-(numero(a)??0)),[c]);
 const plano=useMemo(()=>elegivelPlanejamentoHistoria(c.tecnico)?planejarElencoHistoria(c.tecnico,elenco,{data}):null,[c,data,elenco]);
 const [h,H]=useState(()=>plano?.necessidades.some(n=>falta(n,0)>0)?0:1),[escolhida,E]=useState(null),[aberta,A]=useState(false),[extra,X]=useState(null);
 if(!plano)return null;
 const fotos=[plano.atual,plano.prox,plano.seguinte],porPos=new Map(plano.necessidades.map(n=>[n.posicao,n])),posicao=escolhida||plano.necessidades.find(n=>falta(n,h)>0)?.posicao||'GOL',n=porPos.get(posicao);
 const daPosicao=p=>elenco.filter(j=>normalizarPosicao(j.posicao)===p),desfalques=new Map(plano.desfalques.map(j=>[j.id,j.motivo]));
 const buracos=i=>plano.necessidades.reduce((t,x)=>t+falta(x,i),0);
 return <section className="pla" aria-label="Planejamento de elenco">
  <div className="pla-anos" role="group" aria-label="Ano">{fotos.map((f,i)=>{const b=buracos(i);return <button type="button" key={i} aria-pressed={h===i} onClick={()=>H(i)}><strong>{i===0?'Hoje':plano.ano+i}</strong><span>{i===0?plural(f.total,'jogador','jogadores'):plural(f.total,'fica','ficam')}</span><em data-falta={b>0||undefined}>{b>0?(b===1?'Falta 1':`Faltam ${b}`):'Completo'}</em></button>;})}</div>
  {aviso}
  <div className="pla-mesa">
   <div><ol className="pla-campo" aria-label={`Elenco por posição · ${h===0?'hoje':plano.ano+h}`}>{QUADRO.map(p=>{const x=porPos.get(p),b=falta(x,h),l=daPosicao(p);return <li key={p} style={{gridArea:p}}><button type="button" data-falta={b>0||undefined} aria-pressed={p===posicao} aria-label={`${NOMES_POSICOES[p]||p}: ${plural(l.filter(j=>fica(j,h)).length,'jogador','jogadores')}${b>0?`, ${b===1?'falta':'faltam'} ${b}`:''}`} onClick={()=>{E(p);A(true);}}>
     <header><b>{p}</b>{b>0&&<em>{b===1?'falta 1':`faltam ${b}`}</em>}</header>{l.map(j=><span key={j.chave} data-sai={!fica(j,h)||undefined}><i>{numero(j)??'—'}</i>{nomeCurto(j.nome)}</span>)}{!l.length&&<span>Ninguém</span>}</button></li>;})}</ol>
    <p className="pla-rodape">{h===0?`Seu elenco hoje, no ${plano.formacao}.`:`Riscado: já terá saído em ${plano.ano+h} se você não renovar.`}</p>
    {plano.contratosDesconhecidos.length>0&&<p className="pla-rodape">{plural(plano.contratosDesconhecidos.length,'contrato sem prazo conhecido conta','contratos sem prazo conhecido contam')} como permanência.</p>}
    {plano.semPosicao.length>0&&<p className="pla-rodape">Sem posição reconhecida: {plano.semPosicao.map(j=>j.nome).join(', ')}.</p>}</div>
   {aberta&&<div className="mk-fundo" aria-hidden="true" onClick={()=>A(false)}/>}
   <Posicao n={n} h={h} ano={plano.ano} foto={fotos[h]} atletas={daPosicao(posicao)} desfalques={desfalques} aberta={aberta} onFechar={()=>A(false)} onRenovar={onRenovar} onProcurar={onProcurar}/>
  </div>
  <div className="pla-extras"><div>{[['sugestoes','Reforços que cabem no orçamento'],['diretoria','Diretoria e finanças']].map(([id,nome])=><button type="button" key={id} aria-expanded={extra===id} onClick={()=>X(v=>v===id?null:id)}>{nome}</button>)}</div>
   {extra&&<section aria-label={extra==='sugestoes'?'Reforços que cabem no orçamento':'Diretoria e finanças'}>{extra==='sugestoes'?<Sugestoes c={c}/>:<Diretoria c={c}/>}</section>}</div>
 </section>;
}
