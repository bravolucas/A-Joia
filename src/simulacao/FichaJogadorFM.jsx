import React,{useMemo,useState} from 'react';
import {escudoDe,bandeiraDe} from '../comum/arte.js';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import MiniaturaConquista from '../comum/MiniaturaConquista.jsx';
import {tipoTransferencia,valorTransferencia} from './historicoTransferencias.js';
import {montarFichaJogador,posicoesVisiveisFicha} from './fichaJogadorFM.js';
import {POSICOES} from '../dados/data.js';
import {nomeNacionalidadeAtleta} from '../dados/nomeNacionalidadeAtleta.js';
import {metricasPor90Atleta,comparacaoPosicaoPor90} from './metricasPor90F14.js';
import './FichaJogadorFM.css';

/* Ficha de jogador no padrão da tela de perfil do Football Manager:
   faixa de identidade, visão geral, histórico por temporada/clube/competição,
   gráficos, transferências, troféus e seleção. Só leitura. */

const n=x=>Number.isFinite(x)?x.toLocaleString('pt-BR'):'—';
const dec=(x,c=2)=>Number.isFinite(x)?x.toLocaleString('pt-BR',{minimumFractionDigits:c,maximumFractionDigits:c}):'—';
const iniciais=nome=>String(nome||'?').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const nomePosicao=pos=>POSICOES.find(x=>x.id===pos)?.label||pos||'—';
const faixaNota=x=>!Number.isFinite(x)?'':x>=7.5?'is-top':x>=7?'is-good':x>=6.4?'is-ok':'is-low';
const faixaOvr=x=>!Number.isFinite(x)?'':x>=85?'is-top':x>=78?'is-good':x>=68?'is-ok':'is-low';
const ABAS=[['geral','Visão geral'],['historico','Histórico'],['estatisticas','Estatísticas'],['transferencias','Transferências'],['trofeus','Troféus'],['selecao','Seleção'],['adversarios','Adversários']];

function Clube({nome,emprestado}){
 if(!nome)return <span className="fj-muted">Sem clube</span>;
 const img=escudoDe(nome);
 return <span className="fj-clube">{img?<img src={img} alt="" loading="lazy"/>:<i aria-hidden="true">{iniciais(nome)}</i>}<LinkEntidade tipo="clube" nome={nome}>{nome}</LinkEntidade>{emprestado&&<small className="fj-tag">emp.</small>}</span>;
}
function Bandeira({nac,size=18}){
 const img=bandeiraDe(nac);
 return img?<img className="fj-bandeira" src={img} alt="" width={size*1.4} height={size} loading="lazy"/>:null;
}
function Kpi({valor,rotulo,destaque}){
 return <div className={'fj-kpi'+(destaque?' is-destaque':'')}><strong>{valor}</strong><span>{rotulo}</span></div>;
}

function Cabecalho({p,bruto,ultima,totais,contrato:k}){
 const ovr=Number.isFinite(bruto?.ovr)?bruto.ovr:Number.isFinite(p.ovr)?p.ovr:ultima?.ovr;
 const posicoes=posicoesVisiveisFicha(p,bruto);
 const situacao=p.aposentado?'Aposentado':p.clube?'Em atividade':'Sem clube';
 const contrato=p.clube&&Number.isFinite(k?.anos)?(k.anos<=0?'Último ano':`${k.anos} temporada${k.anos===1?'':'s'}`):(!p.clube&&!p.aposentado?'Livre':'—');
 const pct=Number.isFinite(ovr)?Math.max(0,Math.min(1,(ovr-40)/59)):0;
 return <header className="fj-hero">
  <div className="fj-avatar" aria-hidden="true"><span>{iniciais(p.nome)}</span>{p.clube&&escudoDe(p.clube)&&<img src={escudoDe(p.clube)} alt=""/>}</div>
  <div className="fj-identidade">
   <span className="fj-eyebrow">{p.voce?'SEU JOGADOR · ':''}{bruto?.daBase||p.daBase?'REVELADO NA BASE · ':''}FICHA DE CARREIRA</span>
   <h3>{p.nome||'Jogador'}</h3>
   <div className="fj-linha-info">
    {posicoes.map((pos,i)=><span key={pos} className={'fj-pos'+(i?' is-secundaria':'')} title={nomePosicao(pos)}>{pos}</span>)}
    <span className="fj-pais"><Bandeira nac={p.nac}/>{nomeNacionalidadeAtleta(p.nac)}</span>
    {!p.aposentado&&Number.isFinite(p.idade)&&<span>{p.idade} anos</span>}
   </div>
   <div className="fj-linha-info"><Clube nome={p.clube}/><span className={'fj-status'+(p.aposentado?' is-aposentado':'')}>{situacao}</span></div>
  </div>
  <div className="fj-ovr" role="img" aria-label={Number.isFinite(ovr)?`OVR ${ovr}`:'OVR não registrado'} style={{'--pct':pct}}>
   <strong>{Number.isFinite(ovr)?ovr:'—'}</strong><span>OVR</span>
  </div>
  <dl className="fj-cartoes">
   <div><dt>Valor de mercado</dt><dd>{Number.isFinite(k?.valor)?valorTransferencia(k.valor,'EUR'):'—'}</dd></div>
   <div><dt>Salário {k?.periodo==='anual'?'anual':'mensal'}</dt><dd>{Number.isFinite(k?.salario)?valorTransferencia(k.salario,'EUR'):'—'}</dd></div>
   <div><dt>Contrato</dt><dd>{contrato}</dd></div>
   <div><dt>Carreira</dt><dd>{totais.temporadas} temp. · {totais.clubes} clube{totais.clubes===1?'':'s'}</dd></div>
  </dl>
 </header>;
}

function VisaoGeral({f,p,ir}){
 const t=f.totais,goleiro=p.posicao==='GOL';
 return <>
  <div className="fj-kpis">
   <Kpi valor={n(t.jogos)} rotulo="Jogos" destaque/>
   {goleiro?<Kpi valor={n(t.cleanSheets)} rotulo="Sem sofrer gol"/>:<Kpi valor={n(t.gols)} rotulo="Gols" destaque/>}
   <Kpi valor={goleiro?n(t.defesas):n(t.assist)} rotulo={goleiro?'Defesas':'Assistências'}/>
   <Kpi valor={dec(t.notaMedia)} rotulo="Nota média"/>
   <Kpi valor={n(t.titulos)} rotulo="Títulos"/>
   <Kpi valor={n(t.jogosSelecao)} rotulo="Jogos por seleção"/>
  </div>
  <div className="fj-grade">
   <section className="fj-painel">
    <header><h4>Última temporada</h4>{f.ultima&&<small>{f.ultima.ano??'—'}</small>}</header>
    {f.ultima?<div className="fj-ultima">
     <Clube nome={f.ultima.clube} emprestado={f.ultima.emprestado}/>
     <ul>
      <li><b>{n(f.ultima.jogos)}</b><span>jogos</span></li>
      <li><b>{goleiro?n(f.ultima.defesas):n(f.ultima.gols)}</b><span>{goleiro?'defesas':'gols'}</span></li>
      <li><b>{n(f.ultima.assist)}</b><span>assist.</span></li>
      <li><b className={faixaNota(f.ultima.nota)}>{dec(f.ultima.nota)}</b><span>nota</span></li>
     </ul>
     {f.ultima.liga&&<p className="fj-muted">{f.ultima.liga}</p>}
    </div>:<p className="fj-vazio">Ainda não há temporada concluída.</p>}
   </section>
   <section className="fj-painel">
    <header><h4>Marcos da carreira</h4></header>
    {f.marcos.length?<ul className="fj-marcos">{f.marcos.map(m=><li key={m.id}>
     <span>{m.rotulo}</span>
     <strong>{m.id==='transferencia'?valorTransferencia(m.valor.valor,m.valor.moeda):m.id==='titulo'?<LinkEntidade tipo="competicao" nome={m.valor}/>:m.valor}</strong>
     <small>{m.clube&&<LinkEntidade tipo="clube" nome={m.clube}/>}{m.detalhe?` · ${m.detalhe}`:''}</small>
    </li>)}</ul>:<p className="fj-vazio">Os marcos aparecem conforme a carreira avança.</p>}
   </section>
   <section className="fj-painel fj-painel-largo">
    <header><h4>Clubes da carreira</h4><button type="button" className="fj-link-botao" onClick={()=>ir('historico','clube')}>Ver histórico</button></header>
    {f.passagens.length?<ol className="fj-clubes">{f.passagens.map((x,i)=><li key={i}>
     <span className="fj-periodo">{x.inicio===x.fim?x.inicio:`${x.inicio}–${x.fim}`}</span>
     <Clube nome={x.clube} emprestado={x.emprestado}/>
     <span className="fj-mini-num">{n(x.jogos)} J · {n(x.gols)} G{x.titulos?` · ${x.titulos} 🏆`:''}</span>
    </li>)}</ol>:<p className="fj-vazio">Sem clubes registrados.</p>}
   </section>
   <section className="fj-painel fj-painel-largo">
    <header><h4>Vitrine</h4><button type="button" className="fj-link-botao" onClick={()=>ir('trofeus')}>Todos os troféus</button></header>
    {f.trofeus.length?<div className="fj-vitrine">{f.trofeus.slice(0,8).map(g=><div key={g.tipo+g.nome} className="fj-vitrine-item" title={`${g.nome}: ${g.anos.join(', ')}`}>
     <MiniaturaConquista nome={g.nome} categoria={g.categoria} size={44}/><b>{g.vezes}×</b><span>{g.nome}</span>
    </div>)}</div>:<p className="fj-vazio">Nenhuma conquista documentada neste save.</p>}
   </section>
  </div>
 </>;
}

function Historico({f,p,modo,setModo}){
 const goleiro=p.posicao==='GOL',t=f.totais;
 return <>
  <div className="fj-segmentado" role="group" aria-label="Visão do histórico">
   {[['temporada','Por temporada'],['clube','Por clube'],['competicao','Por competição']].map(([v,l])=><button key={v} type="button" aria-pressed={modo===v} onClick={()=>setModo(v)}>{l}</button>)}
  </div>
  {!f.linhas.length?<p className="fj-vazio">As temporadas aparecem conforme a carreira avançar.</p>:
  modo==='temporada'?<div className="fj-tabela-rolagem"><table className="fj-tabela">
   <thead><tr><th>Ano</th><th className="fj-col-clube">Clube</th><th title="Idade">Id.</th><th title="Jogos">J</th><th title={goleiro?'Defesas':'Gols'}>{goleiro?'Def':'G'}</th><th title="Assistências">A</th>{goleiro&&<th title="Jogos sem sofrer gol">SG</th>}<th title="Nota média">Nota</th><th>OVR</th><th>Títulos</th></tr></thead>
   <tbody>{[...f.linhas].reverse().map((l,i)=><tr key={l.ano+'|'+l.clube+'|'+i}>
    <td><strong>{l.ano??'—'}</strong></td>
    <td className="fj-col-clube"><Clube nome={l.clube} emprestado={l.emprestado}/>{l.liga&&<small className="fj-sub">{l.liga}</small>}</td>
    <td>{n(l.idade)}</td><td>{n(l.jogos)}</td><td>{goleiro?n(l.defesas):n(l.gols)}</td><td>{n(l.assist)}</td>{goleiro&&<td>{n(l.cleanSheets)}</td>}
    <td><span className={'fj-nota '+faixaNota(l.nota)}>{dec(l.nota)}</span></td>
    <td><span className={'fj-ovr-mini '+faixaOvr(l.ovr)}>{n(l.ovr)}</span>{Number.isFinite(l.ovr)&&Number.isFinite(l.ovrAntes)&&l.ovr!==l.ovrAntes&&<small className={l.ovr>l.ovrAntes?'fj-sobe':'fj-desce'}>{l.ovr>l.ovrAntes?'▲':'▼'}{Math.abs(l.ovr-l.ovrAntes)}</small>}</td>
    <td className="fj-titulos-celula">{l.titulos.length?l.titulos.map((x,j)=><span key={j} title={x}><MiniaturaConquista nome={x} categoria="titulo" size={18}/></span>):'—'}</td>
   </tr>)}</tbody>
   <tfoot><tr><td>Total</td><td className="fj-col-clube">{t.temporadas} temporada(s)</td><td/><td>{n(t.jogos)}</td><td>{goleiro?n(t.defesas):n(t.gols)}</td><td>{n(t.assist)}</td>{goleiro&&<td>{n(t.cleanSheets)}</td>}<td>{dec(t.notaMedia)}</td><td/><td>{n(t.titulos)}</td></tr></tfoot>
  </table></div>:
  modo==='clube'?<div className="fj-tabela-rolagem"><table className="fj-tabela">
   <thead><tr><th>Período</th><th className="fj-col-clube">Clube</th><th>Temp.</th><th>J</th><th>G</th><th>A</th><th>Nota</th><th>Títulos</th></tr></thead>
   <tbody>{[...f.passagens].reverse().map((x,i)=><tr key={i}><td>{x.inicio===x.fim?x.inicio:`${x.inicio}–${x.fim}`}</td><td className="fj-col-clube"><Clube nome={x.clube} emprestado={x.emprestado}/></td><td>{x.temporadas}</td><td>{n(x.jogos)}</td><td>{n(x.gols)}</td><td>{n(x.assist)}</td><td><span className={'fj-nota '+faixaNota(x.notaMedia)}>{dec(x.notaMedia)}</span></td><td>{n(x.titulos)}</td></tr>)}</tbody>
   <tfoot><tr><td>Total</td><td className="fj-col-clube">{t.clubes} clube(s)</td><td>{t.temporadas}</td><td>{n(t.jogos)}</td><td>{n(t.gols)}</td><td>{n(t.assist)}</td><td>{dec(t.notaMedia)}</td><td>{n(t.titulos)}</td></tr></tfoot>
  </table></div>:
  f.competicoes.length?<div className="fj-tabela-rolagem"><table className="fj-tabela">
   <thead><tr><th className="fj-col-clube">Competição</th><th>Temp.</th><th>J</th><th>G</th><th>A</th><th>G/J</th></tr></thead>
   <tbody>{f.competicoes.map(x=><tr key={x.nome}><td className="fj-col-clube"><LinkEntidade tipo="competicao" nome={x.nome}/></td><td>{x.temporadas}</td><td>{n(x.jogos)}</td><td>{n(x.gols)}</td><td>{n(x.assist)}</td><td>{dec(x.jogos?x.gols/x.jogos:null)}</td></tr>)}</tbody>
  </table></div>:<p className="fj-vazio">Este save ainda não separa os números por competição para este atleta.</p>}
 </>;
}

/* Gráficos SVG simples, sem biblioteca: barras de jogos com gols sobrepostos e linha de OVR. */
function GraficoTemporadas({linhas,goleiro}){
 const dados=linhas.filter(l=>Number.isFinite(l.ano)).slice(-20);
 if(!dados.length)return <p className="fj-vazio">Sem temporadas para o gráfico.</p>;
 const max=Math.max(1,...dados.map(l=>l.jogos||0)),W=Math.max(320,dados.length*34),H=170,base=H-24,larg=Math.min(22,(W-20)/dados.length-8);
 return <div className="fj-grafico-rolagem"><svg className="fj-grafico" viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label="Jogos e gols por temporada">
  {[0,.5,1].map(f=><line key={f} x1="0" x2={W} y1={base-f*(base-12)} y2={base-f*(base-12)} className="fj-grade-linha"/>)}
  {dados.map((l,i)=>{const x=14+i*(W-20)/dados.length,hj=((l.jogos||0)/max)*(base-12),hg=(((goleiro?l.cleanSheets:l.gols)||0)/max)*(base-12);
   return <g key={l.ano+'|'+i}><title>{`${l.ano} · ${l.clube||''}: ${l.jogos??0} jogos, ${goleiro?`${l.cleanSheets??0} sem sofrer gol`:`${l.gols??0} gols`}`}</title>
    <rect x={x} y={base-hj} width={larg} height={hj} rx="3" className="fj-barra-jogos"/>
    <rect x={x+larg*.2} y={base-hg} width={larg*.6} height={hg} rx="2" className="fj-barra-gols"/>
    <text x={x+larg/2} y={H-8} className="fj-eixo">{String(l.ano).slice(-2)}</text></g>;})}
 </svg></div>;
}
function GraficoOvr({linhas}){
 const dados=linhas.filter(l=>Number.isFinite(l.ovr)&&Number.isFinite(l.ano)).slice(-20);
 if(dados.length<2)return <p className="fj-vazio">É preciso ao menos duas temporadas com OVR registrado.</p>;
 const min=Math.min(...dados.map(l=>l.ovr))-3,max=Math.max(...dados.map(l=>l.ovr))+3,W=Math.max(320,dados.length*34),H=160;
 const px=i=>16+i*(W-32)/(dados.length-1),py=v=>12+(1-(v-min)/(max-min))*(H-40);
 const caminho=dados.map((l,i)=>`${i?'L':'M'}${px(i).toFixed(1)},${py(l.ovr).toFixed(1)}`).join(' ');
 return <div className="fj-grafico-rolagem"><svg className="fj-grafico" viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label="Evolução do OVR">
  <path d={`${caminho} L${px(dados.length-1)},${H-28} L${px(0)},${H-28} Z`} className="fj-area-ovr"/>
  <path d={caminho} className="fj-linha-ovr"/>
  {dados.map((l,i)=><g key={i}><title>{`${l.ano}${Number.isFinite(l.idade)?` (${l.idade} anos)`:''}: OVR ${l.ovr}`}</title><circle cx={px(i)} cy={py(l.ovr)} r="4" className="fj-ponto-ovr"/>
   <text x={px(i)} y={py(l.ovr)-8} className="fj-rotulo-ovr">{l.ovr}</text><text x={px(i)} y={H-10} className="fj-eixo">{Number.isFinite(l.idade)?l.idade:String(l.ano).slice(-2)}</text></g>)}
 </svg></div>;
}
function Por90({c,p,goleiro}){
 const m=useMemo(()=>p.voce||p.id==null?null:metricasPor90Atleta(c,p.id),[c,p.id,p.voce]);
 if(!m||!m.jogos)return null;
 return <section className="fj-painel" aria-label="Métricas por 90 minutos"><header><h4>Por 90 minutos</h4><small>{m.minutos.toLocaleString('pt-BR')} min registrados · {m.jogosComMinutos} de {m.jogos} jogos com minutos ({Math.round(m.cobertura*100)}%)</small></header>
  {m.minutos>0?<div className="fj-kpis">{goleiro?<>
   <Kpi valor={dec(m.defesasPor90)} rotulo="Defesas / 90"/><Kpi valor={dec(m.sofridosPor90)} rotulo="Gols sofridos / 90"/></>:<>
   <Kpi valor={dec(m.golsPor90)} rotulo="Gols / 90"/><Kpi valor={dec(m.assistenciasPor90)} rotulo="Assistências / 90"/>
   <Kpi valor={dec(m.participacoesPor90)} rotulo="Participações / 90"/><Kpi valor={m.minutosPorGol?m.minutosPorGol.toLocaleString('pt-BR'):'—'} rotulo="Minutos por gol"/></>}
   <Kpi valor={dec(m.cartoesPor90)} rotulo="Cartões / 90"/></div>:<p className="fj-vazio">Os jogos arquivados não têm minutos registrados para este atleta.</p>}
  {m.minutos>0&&!m.amostraSuficiente&&<p className="fj-vazio">Amostra curta (menos de 270 minutos): use com cautela.</p>}
  <ComparacaoPosicao c={c} p={p} ativo={m.minutos>0}/>
  {m.temporadas.length>1&&<div className="fj-tabela-rolagem"><table className="fj-tabela"><thead><tr><th>Ano</th><th>Min</th>{goleiro?<><th>Def/90</th><th>Sof/90</th></>:<><th>G/90</th><th>A/90</th></>}<th>Cobertura</th></tr></thead>
   <tbody>{[...m.temporadas].reverse().map(x=><tr key={x.ano}><td>{x.ano}</td><td>{x.minutos.toLocaleString('pt-BR')}</td>{goleiro?<><td>{dec(x.defesasPor90)}</td><td>{dec(x.sofridosPor90)}</td></>:<><td>{dec(x.golsPor90)}</td><td>{dec(x.assistenciasPor90)}</td></>}<td>{Math.round(x.cobertura*100)}%</td></tr>)}</tbody></table></div>}
 </section>;
}
function ComparacaoPosicao({c,p,ativo}){
 const r=useMemo(()=>ativo?comparacaoPosicaoPor90(c,p.id,{posicao:p.posicao}):null,[c,p.id,p.posicao,ativo]);
 if(!r)return null;
 if(!r.metricas.length)return <p className="fj-vazio">Sem {r.rotulo} com {r.minimoMinutos}+ minutos registrados nas mesmas competições para comparar.</p>;
 return <p className="fj-sub" data-testid="comparacao-posicao">Entre {r.pares} {r.rotulo} com {r.minimoMinutos}+ min nas mesmas competições: {r.metricas.map(x=>`${x.rotulo} ${dec(x.valor)} (mediana ${dec(x.mediana)}; ${x.menorMelhor?'melhor que':'acima de'} ${x.percentil}%)`).join(' · ')}.{r.amostraSuficiente?'':' Amostra própria curta.'}{r.semPosicao?` ${r.semPosicao} atleta(s) sem posição no cadastro ficaram fora.`:''}</p>;
}
function Estatisticas({f,p,c}){
 const t=f.totais,goleiro=p.posicao==='GOL';
 return <>
  <div className="fj-kpis">
   <Kpi valor={dec(t.golsPorJogo)} rotulo="Gols por jogo"/>
   <Kpi valor={dec(t.participacoesPorJogo)} rotulo="Participações em gol / jogo"/>
   <Kpi valor={dec(t.jogos&&t.temporadas?t.jogos/t.temporadas:null,1)} rotulo="Jogos por temporada"/>
   <Kpi valor={dec(t.notaMedia)} rotulo="Nota média"/>
   {goleiro&&<Kpi valor={dec(t.jogos&&Number.isFinite(t.cleanSheets)?t.cleanSheets/t.jogos*100:null,0)+'%'} rotulo="Jogos sem sofrer gol"/>}
  </div>
  <section className="fj-painel"><header><h4>{goleiro?'Jogos e jogos sem sofrer gol':'Jogos e gols'} por temporada</h4><small className="fj-legenda"><i className="fj-leg-jogos"/>Jogos <i className="fj-leg-gols"/>{goleiro?'Sem sofrer gol':'Gols'}</small></header><GraficoTemporadas linhas={f.linhas} goleiro={goleiro}/></section>
  <Por90 c={c} p={p} goleiro={goleiro}/>
  <section className="fj-painel"><header><h4>Evolução do OVR</h4><small>eixo: idade (ou ano)</small></header><GraficoOvr linhas={f.linhas}/></section>
 </>;
}

function Transferencias({f}){
 const lista=[...f.transferencias].reverse(),pagas=f.transferencias.filter(t=>Number.isFinite(t.valor)&&t.valor>0);
 const moeda=pagas[0]?.moeda||'EUR',total=pagas.filter(t=>t.moeda===moeda).reduce((s,t)=>s+t.valor,0),maior=[...pagas].sort((a,b)=>b.valor-a.valor)[0];
 if(!lista.length)return <p className="fj-vazio">Não há transferências registradas. Mudanças de clube só aparecem quando comprovadas pelo histórico.</p>;
 return <>
  <div className="fj-kpis">
   <Kpi valor={lista.length} rotulo="Movimentações"/>
   <Kpi valor={pagas.length?valorTransferencia(total,moeda):'—'} rotulo="Soma das taxas"/>
   <Kpi valor={maior?valorTransferencia(maior.valor,maior.moeda):'—'} rotulo="Maior transferência"/>
  </div>
  <ol className="fj-transferencias">{lista.map((m,i)=><li key={[m.ano,m.tipo,m.de,m.para,i].join('|')}>
   <time>{m.ano??'—'}</time>
   <div className="fj-rota"><Clube nome={m.de}/><span className="fj-seta" aria-label="para">→</span><Clube nome={m.para}/></div>
   <span className="fj-tipo">{tipoTransferencia(m.tipo)}</span>
   <strong className="fj-taxa">{m.fonte==='temporadas'?'Não informado':valorTransferencia(m.valor,m.moeda)}</strong>
  </li>)}</ol>
 </>;
}

function Trofeus({f}){
 const grupos=[['clube','Títulos por clubes'],['selecao','Títulos por seleção'],['premio','Prêmios individuais']];
 if(!f.trofeus.length)return <p className="fj-vazio">Ainda não há conquistas documentadas neste save.</p>;
 return grupos.map(([tipo,titulo])=>{const lista=f.trofeus.filter(g=>g.tipo===tipo);if(!lista.length)return null;
  return <section key={tipo} className="fj-painel"><header><h4>{titulo}</h4><small>{lista.reduce((s,g)=>s+g.vezes,0)} no total</small></header>
   <ul className="fj-trofeus">{lista.map(g=><li key={g.nome}>
    <span className="fj-trofeu-arte"><MiniaturaConquista nome={g.nome} categoria={g.categoria} size={48}/></span>
    <div><strong><LinkEntidade tipo={tipo==='premio'?'premio':'competicao'} nome={g.nome}/></strong><span className="fj-anos">{g.anos.join(' · ')||'Ano não registrado'}</span>
     {g.clubes.length>0&&<span className="fj-sub">{g.clubes.map((cl,i)=><React.Fragment key={cl}>{i?', ':''}<LinkEntidade tipo={tipo==='selecao'?'selecao':'clube'} nome={cl}/></React.Fragment>)}</span>}</div>
    <b className="fj-vezes">{g.vezes}×</b>
   </li>)}</ul></section>;});
}

function Selecao({f}){
 if(!f.selecoes.length)return <p className="fj-vazio">Sem jogos por seleção registrados no arquivo deste save.</p>;
 return <div className="fj-tabela-rolagem"><table className="fj-tabela">
  <thead><tr><th className="fj-col-clube">Seleção</th><th>Período</th><th>J</th><th>G</th><th>A</th><th>Títulos</th></tr></thead>
  <tbody>{f.selecoes.map(s=><tr key={s.pais}><td className="fj-col-clube"><LinkEntidade tipo="selecao" nome={s.pais}/></td><td>{s.inicio===s.fim?s.inicio??'—':`${s.inicio}–${s.fim}`}</td><td>{n(s.jogos)}</td><td>{n(s.gols)}</td><td>{n(s.assist)}</td><td>{s.titulos.length?s.titulos.map(t=>`${t.nome} ${t.ano}`).join(', '):'—'}</td></tr>)}</tbody>
 </table></div>;
}

export default function FichaJogadorFM({c,p,bruto=null,conquistas,adversarios=null,acoes=null,abaInicial='geral'}){
 const [aba,setAba]=useState(ABAS.some(([id])=>id===abaInicial)?abaInicial:'geral'),[modo,setModo]=useState('temporada');
 const f=useMemo(()=>montarFichaJogador(c,p,{bruto,conquistas}),[c,p,bruto,conquistas]);
 const ir=(destino,m)=>{setAba(destino);if(m)setModo(m);};
 return <article className="fj-ficha fm27-player-sheet" aria-label={`Ficha de ${p.nome}`}>
  <Cabecalho p={p} bruto={bruto} ultima={f.ultima} totais={f.totais} contrato={f.contrato}/>
  {acoes}
  <nav className="fj-abas" aria-label="Seções do jogador">{ABAS.map(([id,rotulo])=><button key={id} type="button" aria-current={aba===id?'page':undefined} onClick={()=>setAba(id)}>{rotulo}</button>)}</nav>
  <div className="fj-corpo">
   {aba==='geral'&&<VisaoGeral f={f} p={p} ir={ir}/>}
   {aba==='historico'&&<Historico f={f} p={p} modo={modo} setModo={setModo}/>}
   {aba==='estatisticas'&&<Estatisticas f={f} p={p} c={c}/>}
   {aba==='transferencias'&&<Transferencias f={f}/>}
   {aba==='trofeus'&&<Trofeus f={f}/>}
   {aba==='selecao'&&<Selecao f={f}/>}
   {aba==='adversarios'&&(adversarios||<p className="fj-vazio">Sem confrontos registrados.</p>)}
  </div>
 </article>;
}
