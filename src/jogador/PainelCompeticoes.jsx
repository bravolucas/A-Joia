import React,{useMemo,useState} from 'react';
import {Escudo} from '../treinador/uiTreinador.jsx';
import {TacaCompeticao} from '../comum/trofeus.jsx';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import {abrirEntidade} from '../historia/navegacaoEntidades.js';
import {campeoesDaCompeticao,competicoesDoClube,numerosDoClube,quadroCompeticao,quadroLiga} from './quadroCompeticao.js';
import './PainelCompeticoes.css';

const NOMES={V:'Vitória',E:'Empate',D:'Derrota'};
function Time({nome,q,gols,venceu}){
 return <span className="pc-time" data-eu={nome===q.usuario||undefined} data-venceu={venceu||undefined}>
  {nome?<><Escudo nome={nome} size={22}/><b><LinkEntidade tipo={q.entidade} nome={nome}/></b></>:<><i aria-hidden="true"/><b>A definir</b></>}
  {gols!=null&&<strong>{gols}</strong>}</span>;
}
function Confronto({g,q}){
 const j=g.jogo,pernas=j?.partidas?.length>1?j.partidas:null;
 const nota=pernas?`${pernas.map(p=>`${p.etapa} ${p.casa===j.casa?`${p.golsCasa}×${p.golsFora}`:`${p.golsFora}×${p.golsCasa}`}`).join(' · ')} · agregado`:g.ida?`Ida: ${g.ida.casa} ${g.ida.golsCasa}×${g.ida.golsFora} ${g.ida.fora}`:'';
 return <li className="pc-confronto" data-eu={g.times.includes(q.usuario)||undefined}>
  {g.times.map((t,i)=>i===1&&!t&&g.times[0]?<span key={i} className="pc-nota">Avança direto</span>:<Time key={i} nome={t} q={q} gols={j?(i?j.golsFora:j.golsCasa):null} venceu={!!j&&j.vencedor===t}/>)}
  {(nota||j?.penaltis)&&<small>{nota}{j?.penaltis?`${nota?' · ':''}${j.vencedor} nos pênaltis`:''}</small>}</li>;
}
function Chave({q}){
 const atual=q.colunas.findIndex(f=>f.atual);
 const foco=atual>=0?atual:Math.max(0,q.colunas.findIndex(f=>f.futura)-1);
 // Em telas estreitas aparece uma fase por vez, começando pela que está em disputa.
 const [fase,escolher]=useState(foco);
 return <div className="pc-mata">
  <div className="pc-fases" role="group" aria-label="Fase do mata-mata">{q.colunas.map((f,i)=><button type="button" key={i} aria-pressed={i===fase} onClick={()=>escolher(i)}>{f.fase.replace(' de final','').replace(/^Playoff.*/,'Playoff')}</button>)}</div>
  <div className="pc-chave" tabIndex={0} role="group" aria-label={`Mata-mata · ${q.nome}`}>
   {q.colunas.map((f,i)=><section key={`${f.fase}${i}`} data-aberta={i===fase||undefined} data-atual={f.atual||undefined} data-ligada={f.ligada||undefined} data-recebe={q.colunas[i-1]?.ligada||undefined}>
    <h4>{f.fase}</h4><ol>{f.jogos.map((g,k)=><Confronto key={k} g={g} q={q}/>)}</ol></section>)}
   {q.campeao&&<section className="pc-campeao"><TacaCompeticao nome={q.nome} tipo={q.tipo} size={84}/><small>Campeão</small><strong><LinkEntidade tipo={q.entidade} nome={q.campeao}/></strong></section>}
  </div>
  {q.bronze&&<section className="pc-avulsa"><h4>Disputa do terceiro lugar</h4><ol><Confronto g={{times:[q.bronze.casa,q.bronze.fora],jogo:q.bronze}} q={q}/></ol></section>}
  {q.anteriores.map(f=><details key={f.fase} className="pc-avulsa"><summary>{f.fase} · {f.jogos.length} confrontos</summary><ol>{f.jogos.map((g,k)=><Confronto key={k} g={g} q={q}/>)}</ol></details>)}
 </div>;
}
function Legenda({zonas}){
 return zonas.legenda.length>0&&<><p className="pc-legenda">{zonas.legenda.map(([z,texto])=><span key={z} data-zona={z}>{texto}</span>)}</p>{zonas.nota&&<p className="pc-aviso">{zonas.nota}</p>}</>;
}
function Tabelas({q}){
 return <><div className="pc-tabelas" data-unica={q.tabelas.length===1||undefined}>{q.tabelas.map((t,i)=><table key={t.titulo} data-minha={i===0||undefined}>
   <caption>{t.titulo}</caption><thead><tr><th scope="col">#</th><th scope="col">{q.entidade==='selecao'?'Seleção':'Clube'}</th><th scope="col"><abbr title="Jogos">J</abbr></th><th scope="col"><abbr title="Saldo de gols">SG</abbr></th><th scope="col"><abbr title="Pontos">Pts</abbr></th></tr></thead>
   <tbody>{t.linhas.map(x=><tr key={x.nome} data-eu={x.nome===q.usuario||undefined} data-zona={q.zonas.de(x.posicao)||undefined}><td>{x.posicao}</td><td><span><Escudo nome={x.nome} size={22}/><LinkEntidade tipo={q.entidade} nome={x.nome}/></span></td><td>{x.jogos}</td><td>{x.saldoGols>0?'+':''}{x.saldoGols}</td><td>{x.pontos}</td></tr>)}</tbody></table>)}</div>
  <Legenda zonas={q.zonas}/></>;
}
function Jogos({q}){
 return <ol className="pc-jogos">{q.jogos.map((g,i)=><li key={i} data-resultado={g.resultado}><small>{g.fase}</small>
  <div>{g.partidas.map((p,k)=><p key={k}>{g.agregado&&<em>{p.etapa}</em>}<span data-eu={p.casa===q.usuario||undefined}>{p.casa}</span> <b>{p.golsCasa} × {p.golsFora}</b> <span data-eu={p.fora===q.usuario||undefined}>{p.fora}</span></p>)}
   {g.agregado&&<p className="pc-agregado"><em>Agregado</em>{g.agregado.casa} {g.agregado.golsCasa} × {g.agregado.golsFora} {g.agregado.fora}</p>}
   {g.penaltis&&<p className="pc-agregado">{g.resultado==='V'?'Venceu':'Perdeu'} nos pênaltis</p>}</div>
  <i>{NOMES[g.resultado]}</i></li>)}</ol>;
}
function Numeros({q,lances}){
 const n=numerosDoClube(q),bloco=(titulo,itens)=><section><h4>{titulo}</h4><dl>{itens.map(([r,v])=><div key={r}><dt>{r}</dt><dd>{v}</dd></div>)}</dl></section>;
 return <div className="pc-numeros">
  {bloco(q.usuario,[['Jogos',n.jogos],['Vitórias',n.vitorias],['Empates',n.empates],['Derrotas',n.derrotas],['Gols feitos',n.golsPro],['Gols sofridos',n.golsContra]])}
  {lances&&bloco('Você',[['Jogos',lances.jogos||0],['Gols',lances.gols||0],['Assistências',lances.assist||0]])}</div>;
}
function Campeoes({c,nome}){
 const d=useMemo(()=>campeoesDaCompeticao(c,nome),[c,nome]);
 if(!d.edicoes.length)return <p className="pc-vazio">Ainda não há campeões registrados desta competição.</p>;
 const time=x=><span className="pc-vencedor" key={x}><Escudo nome={x} size={26}/><LinkEntidade tipo={d.entidade} nome={x}/></span>;
 return <div className="pc-campeoes">
  <section><h4>Últimos campeões</h4><ol>{d.edicoes.slice(0,8).map(e=><li key={e.edicao||e.ano} data-carreira={e.carreira||undefined}><time>{e.ano}</time><div>{e.campeoes.map(time)}</div>{e.carreira&&<small>Nesta carreira</small>}</li>)}</ol></section>
  {d.maiores.length>0&&<section><h4>Maiores campeões</h4><ol>{d.maiores.map(x=><li key={x.clube}><strong>{x.total}</strong><div>{time(x.clube)}</div></li>)}</ol></section>}
  <button type="button" className="pc-historico" onClick={()=>abrirEntidade({tipo:'competicao',nome})}>Abrir histórico completo</button></div>;
}
/** Uma competição: classificação, chave e jogos do clube, conforme o que já existe no save. */
export function QuadroCompeticao({campanha,quadro,classificacao,lances,c}){
 const q=useMemo(()=>quadro||quadroCompeticao(campanha),[campanha,quadro]);
 const abas=[classificacao&&['liga','Classificação'],q.colunas.length+q.anteriores.length>0&&['mata','Mata-mata'],q.tabelas.length>0&&['tabela',q.tabelas.length>1?'Grupos':'Classificação'],q.jogos.length>0&&['jogos','Jogos do time'],q.jogos.length>0&&['numeros','Números'],c&&['campeoes','Campeões']].filter(Boolean);
 const [escolhida,escolher]=useState(null),aba=abas.some(a=>a[0]===escolhida)?escolhida:abas[0]?.[0];
 if(!aba)return <p className="pc-vazio">Os confrontos aparecem aqui depois do sorteio.</p>;
 return <div className="pc-quadro">
  {abas.length>1&&<div className="pc-abas" role="group" aria-label={`Ver ${q.nome}`}>{abas.map(([id,nome])=><button type="button" key={id} aria-pressed={aba===id} onClick={()=>escolher(id)}>{nome}</button>)}</div>}
  {aba==='liga'?<>{classificacao}<Legenda zonas={q.zonas}/></>:aba==='numeros'?<Numeros q={q} lances={lances}/>:aba==='campeoes'?<Campeoes c={c} nome={q.nome}/>:aba==='mata'?<Chave q={q}/>:aba==='tabela'?<Tabelas q={q}/>:<Jogos q={q}/>}</div>;
}
/** Todas as competições do clube na temporada; `classificacao` monta a tabela da liga com as zonas recebidas. */
export default function PainelCompeticoes({c:carreira,dados,situacaoLiga,classificacao}){
 const {copas,nomeLiga}=dados;
 const liga=useMemo(()=>quadroLiga({...dados,nome:nomeLiga}),[dados.tabela,dados.mundo,dados.ano,nomeLiga]);
 const lista=useMemo(()=>competicoesDoClube(copas).map(c=>({c,nome:c.nome,tipo:c.tipo,situacao:quadroCompeticao(c).situacao})),[copas]);
 const itens=[...(classificacao?[{nome:nomeLiga,tipo:'liga',situacao:situacaoLiga}]:[]),...lista];
 const [nome,escolher]=useState(null),atual=itens.find(x=>x.nome===nome)||itens[0];
 if(!atual)return null;
 return <section className="pc" aria-label="Competições da temporada"><h3>Competições</h3>
  <div className="pc-lista" role="group" aria-label="Escolher competição">{itens.map(x=><button type="button" key={x.nome} aria-pressed={x===atual} onClick={()=>escolher(x.nome)}>
   <TacaCompeticao nome={x.nome} tipo={x.tipo} size={38}/><span><strong>{x.nome}</strong><small>{x.situacao}</small></span></button>)}</div>
  <div className="pc-painel"><header className="pc-titulo"><h4><LinkEntidade tipo="competicao" nome={atual.nome}/></h4><small>Temporada {dados.ano}</small></header>
   {atual.c?<QuadroCompeticao key={atual.nome} campanha={atual.c} lances={dados.lances?.copas?.[atual.nome]} c={carreira}/>
    :<QuadroCompeticao key={atual.nome} quadro={liga} classificacao={classificacao(liga.zonas)} lances={dados.lances?.liga} c={carreira}/>}</div>
 </section>;
}
