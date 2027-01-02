import React,{useEffect,useMemo,useRef,useState} from 'react';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import MiniaturaConquista from '../comum/MiniaturaConquista.jsx';
import {lerHistoricoTemporadas} from '../simulacao/historicoJogadorMundo.js';
import {resumoConquistas,combinarConquistas,conquistasDoCadastroMundo,expandirConquista} from '../simulacao/historicoConquistas.js';
import {historicoTransferenciasAtleta,valorTransferencia,tipoTransferencia} from '../simulacao/historicoTransferencias.js';
import {consultarDispensaHistoria,consultarVendaIntermediariaHistoria,SETORES_ELENCO} from './mercadoTecnico.js';
import {Escudo} from './uiTreinador.jsx';
import {nomeCurto} from './ElencoSignature.jsx';
import {NOMES_POSICOES} from './mercadoPesquisa.js';
import {Bandeira,FaixaClube,dinheiro,noCelular,prazoContrato} from './uiMercado.jsx';
const ORDENS={posicao:['Posição'],qualidade:['OVR',j=>-j.qualidade],valor:['Valor',j=>-j.valor],salario:['Salário',j=>-j.salario],idade:['Idade',j=>j.idade],contrato:['Contrato',j=>j.contrato]};
const chave=j=>String(j.mundoId??j.id);

function Historico({c,j}){
 const temporadas=lerHistoricoTemporadas(j),movimentos=historicoTransferenciasAtleta(j,temporadas),conquistas=combinarConquistas(resumoConquistas(c,j.mundoId??j.id).todas,conquistasDoCadastroMundo(j)).map(expandirConquista);
 return <section className="mg-historico" aria-label={`Histórico de ${j.nome}`}>
  {temporadas.length?<ol>{[...temporadas].reverse().map(r=><li key={r.temporada}><Escudo nome={r.clube} size={34}/><span>{r.ano??'T'+r.temporada}<small>{r.clubes?.length>1?r.clubes.map(x=>x.clube).join(' e '):r.clube} · OVR {r.ovrInicial===r.ovrFinal?r.ovrFinal:`${r.ovrInicial} → ${r.ovrFinal}`}</small></span>{[[r.jogos,'jogos'],[r.gols,'gols'],[r.assistencias,'assist.'],[r.nota.toFixed(1).replace('.',','),'nota']].map(([v,n])=><b key={n}>{v}<small>{n}</small></b>)}</li>)}</ol>:<p className="mk-titular">O histórico começa depois da primeira temporada.</p>}
  {conquistas.length>0&&<ul aria-label="Conquistas">{conquistas.map((t,i)=><li key={`${t.temporada}:${t.nome}:${i}`}><MiniaturaConquista nome={t.nome} {...(t.categoria==='premio'?{categoria:'premio'}:{})} size={32}/><span>{t.nome}<small>{[t.ano,t.clube].filter(Boolean).join(' · ')}</small></span></li>)}</ul>}
  {movimentos.length>0&&<ul aria-label="Transferências">{movimentos.map((m,i)=><li key={i}><Escudo nome={m.para||m.de||''} size={34}/><span>{m.de||'Sem clube'} → {m.para||'Sem clube'}<small>{[m.ano,tipoTransferencia(m.tipo)].filter(Boolean).join(' · ')}</small></span>{m.valor!==null&&<em>{valorTransferencia(m.valor,m.moeda)}</em>}</li>)}</ul>}
 </section>;
}
function Rescisao({c,j,ocupado,agir}){
 // A cotação vista ao abrir é a que vale; se algo mudar, o jogo pede nova consulta.
 const [q]=useState(()=>consultarDispensaHistoria(c,chave(j)));
 return <section className="mg-rescisao" aria-label="Rescindir contrato"><h4>Rescindir contrato</h4>{Number.isFinite(q.custo)?<><p>Você paga todos os salários que faltam e ele sai de graça. Não dá para desfazer.</p><dl className="mk-precos"><div><dt>Você paga agora</dt><dd>{dinheiro(q.custo)}</dd></div><div><dt>Alívio na folha</dt><dd>{dinheiro(q.salario)} por mês</dd></div></dl></>:null}
  {q.status==='negociavel'?<button type="button" className="mk-perigo" disabled={ocupado} onClick={()=>agir('dispensa-historia',chave(j),{cotacao:q})}>{ocupado?'Salvando…':`Pagar e liberar ${nomeCurto(j.nome)}`}</button>:<p className="mk-falta">{q.motivo}</p>}</section>;
}
function Ficha({c,g,j,aberta,janela,ocupado,listado,agir,onRenovar,onFechar}){
 const [parte,P]=useState(null),ref=useRef(null),livre=janela.aberta||!!janela.janelaIntermediariaHabilitada,venda=parte==='venda'?consultarVendaIntermediariaHistoria(c,chave(j)):null;
 const movido=tipos=>g.movimentos.some(m=>m.ano===g.ano&&tipos.includes(m.tipo)&&String(m.mundoId??m.jogador)===chave(j)),renovado=g.movimentos.some(m=>m.tipo==='renovacao'&&m.jogador===j.id&&m.ano===g.ano);
 useEffect(()=>{if(aberta&&noCelular())ref.current?.focus({preventScroll:true});},[aberta]);
 const alternar=id=>P(v=>v===id?null:id);
 return <article className="mk-lado mk-carta mg-ficha" aria-label={j.nome} data-aberta={aberta||undefined} tabIndex={-1} ref={ref} onKeyDown={e=>{if(e.key==='Escape')onFechar();}}>
  <FaixaClube clube={g.clube}><span className="mk-ovr">{j.qualidade}</span><div><p>{NOMES_POSICOES[j.posicao]||j.posicao||j.setor}</p><h3><LinkEntidade tipo="jogador" id={j.mundoId??j.id} nome={j.nome}/></h3><p><Bandeira nac={j.nac}/>{j.idade} anos{listado&&<strong className="mg-selo">À venda</strong>}</p></div><button type="button" className="mk-fechar mk-so-celular" aria-label="Fechar jogador" onClick={onFechar}>×</button></FaixaClube>
  <div className="mk-corpo"><dl className="mk-destaques"><div><dt>Valor</dt><dd>{dinheiro(j.valor)}</dd></div><div><dt>Salário/mês</dt><dd className="mk-branco">{dinheiro(j.salario)}</dd></div><div><dt>Contrato</dt><dd className="mk-branco">{prazoContrato(j.contrato)}</dd></div></dl>
   {j.emprestimo?<p className="mk-titular">Emprestado{j.emprestimo.dono?` pelo ${j.emprestimo.dono}`:''}. Você não pode vender nem renovar.</p>:<>
    {listado&&<p className="mk-bom">Outros clubes já sabem que ele está à venda. As propostas aparecem em Ofertas.</p>}
    {j.contrato<=1&&!renovado&&<p className="mk-falta">O contrato acaba este ano. Sem renovar, ele sai de graça.</p>}
    <div className="mk-acoes"><button type="button" className={listado?undefined:'mk-principal'} disabled={!janela.aberta||ocupado} onClick={()=>agir('lista',j.mundoId??j.id)}>{listado?'Tirar da venda':'Pôr à venda'}</button>
     {j.contrato<=2&&<button type="button" disabled={!livre||ocupado||renovado} onClick={()=>onRenovar(chave(j))}>{renovado?'Já renovou':'Renovar'}</button>}
     {janela.janelaIntermediariaHabilitada&&!movido(['compra','venda','emprestimo-entrada','dispensa'])&&<button type="button" aria-expanded={parte==='venda'} disabled={ocupado} onClick={()=>alternar('venda')}>Consultar venda</button>}
     <button type="button" aria-expanded={parte==='rescisao'} disabled={ocupado} onClick={()=>alternar('rescisao')}>Rescindir</button></div></>}
   {venda&&<section className="mg-rescisao" aria-label="Venda agora"><p>{venda.motivo}</p>{venda.status==='negociavel'&&<><dl className="mk-precos"><div><dt>Comprador</dt><dd>{venda.destino}</dd></div><div><dt>Valor</dt><dd>{dinheiro(venda.valor)}</dd></div></dl><button type="button" className="mk-principal" disabled={ocupado} onClick={()=>agir('venda-intermediaria',chave(j),{cotacao:venda})}>Vender por {dinheiro(venda.valor)}</button></>}</section>}
   {parte==='rescisao'&&<Rescisao c={c} j={j} ocupado={ocupado} agir={agir}/>}
   <button type="button" className="mg-abrir" aria-expanded={parte==='historico'} onClick={()=>alternar('historico')}>Histórico na carreira</button>
   {parte==='historico'&&<Historico c={c} j={j}/>}
  </div></article>;
}
/** Meu elenco: todos os jogadores à vista; vender, renovar ou rescindir na ficha de cada um. */
export default function ElencoVendaHistoria({c,janela,ocupado,agir,onRenovar}){
 const g=c.tecnico.gestao,[filtro,F]=useState('todos'),[ordem,O]=useState('posicao'),[id,S]=useState(null);
 const listados=useMemo(()=>new Set((g.listaTransferencia||[]).map(String)),[g]),elenco=useMemo(()=>[...g.elenco].sort((a,b)=>b.qualidade-a.qualidade||a.nome.localeCompare(b.nome,'pt-BR')),[g]);
 const filtros=[['todos','Todos',()=>true],['venda','À venda',j=>listados.has(chave(j))],['fim','Contrato acabando',j=>!j.emprestimo&&j.contrato<=1],['emprestados','Emprestados',j=>!!j.emprestimo]],passa=filtros.find(x=>x[0]===filtro)[2],lista=elenco.filter(passa),nota=ORDENS[ordem][1];
 const grupos=nota?[{id:'todos',nome:null,atletas:[...lista].sort((a,b)=>nota(a)-nota(b))}]:SETORES_ELENCO.map(s=>({...s,atletas:lista.filter(j=>j.setor===s.id)})).filter(s=>s.atletas.length);
 const j=elenco.find(x=>chave(x)===id)||grupos[0]?.atletas[0]||null,aberta=!!j&&id===chave(j),destaque=x=>ordem==='salario'?dinheiro(x.salario):ordem==='idade'?x.idade+' anos':ordem==='contrato'?prazoContrato(x.contrato):dinheiro(x.valor);
 return <div className="mg-elenco" role="region" aria-label="Meu elenco">
  <div className="mg-plantel"><header><div className="mk-lugares" role="group" aria-label="Mostrar">{filtros.map(([k,nome,f])=>{const n=elenco.filter(f).length;return (n>0||k===filtro)&&<button type="button" key={k} aria-pressed={filtro===k} onClick={()=>{F(k);S(null);}}>{nome} {n}</button>;})}</div>
    <label>Ordenar<select value={ordem} onChange={e=>O(e.target.value)}>{Object.entries(ORDENS).map(([k,[n]])=><option key={k} value={k}>{n}</option>)}</select></label></header>
   {grupos.map(s=><section key={s.id} aria-label={s.nome||'Jogadores'}>{s.nome&&<h2>{s.nome}</h2>}<ul>{s.atletas.map(x=><li key={chave(x)}><button type="button" data-atleta={chave(x)} aria-pressed={j===x} aria-label={`${x.nome}, ${x.posicao||x.setor}, OVR ${x.qualidade}, ${destaque(x)}`} onClick={()=>S(chave(x))}>
     <span><b>{x.qualidade}</b><i>{x.posicao||x.setor}</i></span><strong>{nomeCurto(x.nome)}</strong><small>{destaque(x)}</small>{listados.has(chave(x))?<em data-tom="venda">À venda</em>:x.emprestimo?<em>Emprestado</em>:x.contrato<=1?<em data-tom="fim">Acaba este ano</em>:null}</button></li>)}</ul></section>)}
   {!lista.length&&<p className="mk-vazio">Nenhum jogador aqui.</p>}</div>
  {aberta&&<div className="mk-fundo" aria-hidden="true" onClick={()=>S(null)}/>}
  {j&&<Ficha key={chave(j)} c={c} g={g} j={j} aberta={aberta} janela={janela} ocupado={ocupado} listado={listados.has(chave(j))} agir={agir} onRenovar={onRenovar} onFechar={()=>S(null)}/>}
 </div>;
}
