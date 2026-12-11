import React,{useEffect,useMemo,useState} from 'react';
import {historicoAtleta} from './mundoVivo.js';
import {resumoConquistas} from './historicoConquistas.js';
import {resumoConfrontosAtleta,partidasDoAtleta} from './historicoConfrontos.js';
import {escudoDe} from '../comum/arte.js';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import {setorJogador} from './forcaEquipe.js';
import {NACIONALIDADES} from '../dados/data.js';
import FichaJogadorFM from './FichaJogadorFM.jsx';
import {acoesFichaJogadorF10,solicitarNegociacaoF10,observacaoFichaF10,alternarObservacaoF10} from '../treinador/negociacaoFichaF10.js';
import './PesquisaJogadores.css';

const n=x=>Number.isFinite(x)?x.toLocaleString('pt-BR'):'—';
const texto=x=>String(x||'').toLocaleLowerCase('pt-BR');
const total=(linhas,campo)=>linhas.reduce((s,t)=>s+(Number(t[campo])||0),0);
const seTemNumero=(linhas,campo)=>linhas.some(t=>Number.isFinite(t[campo]));
const tituloAno=(ano,clube)=>[ano??'Ano não registrado',clube||'Sem clube'].filter(Boolean).join(' · ');
function RetrospectoJogador({c,p,onConfrontos}){
 const dados=resumoConfrontosAtleta(c,{jogadorId:p.id});
 const adversarios=useMemo(()=>{
  const mapa=new Map();
  for(const j of partidasDoAtleta(c,p.id)){
   if(j.participou===false)continue;
   const a=mapa.get(j.adversario)||{nome:j.adversario,jogos:0,gols:0,assistencias:0};
   a.jogos++;a.gols+=Number(j.gols)||0;a.assistencias+=Number(j.assistencias)||0;
   mapa.set(j.adversario,a);
  }
  return [...mapa.values()].sort((a,b)=>b.jogos-a.jogos).slice(0,12);
 },[c,p.id]);
 return <>
  <div className="fm27-panel-heading"><div><h3>Retrospecto por adversário</h3><p>Somente jogos com resultados registrados no arquivo da carreira.</p></div>
   {onConfrontos&&<button className="fm27-action" onClick={()=>onConfrontos(p.id)}>Abrir análise completa</button>}
  </div>
  <div className="fm27-kpis fm27-kpis-narrow">
   {[[dados.jogos,'Partidas'],[dados.vitorias,'Vitórias'],[dados.empates,'Empates'],[dados.derrotas,'Derrotas'],[dados.gols,'Gols'],[dados.assistencias,'Assist.']].map(([v,label])=>
    <div className="fm27-kpi" key={label}><strong>{n(v)}</strong><span>{label}</span></div>)}
  </div>
  {adversarios.length?<div className="fm27-data-scroll"><table className="fm27-data">
   <thead><tr><th>Adversário</th><th>Jogos</th><th>Gols</th><th>Assistências</th></tr></thead>
   <tbody>{adversarios.map(x=><tr key={x.nome}><td><LinkEntidade tipo="clube" nome={x.nome}/></td><td>{x.jogos}</td><td>{x.gols}</td><td>{x.assistencias}</td></tr>)}</tbody>
  </table></div>:<p className="fm27-empty">Os confrontos detalhados aparecerão quando existirem partidas registradas.</p>}
 </>;
}

/** Comparação lado a lado de dois atletas: números de carreira, médias, títulos e prêmios. */
function Comparacao({c,a,b,onTrocar,onFechar}){
 const dados=[a,b].map(p=>{const h=historicoAtleta(p),q=resumoConquistas(c,p.id);return {p,jogos:total(h,'jogos'),gols:total(h,'gols'),assist:total(h,'assist'),titulos:q.titulos.length,premios:q.premios.length,temporadas:h.length,clubes:new Set(h.map(x=>x.clube).filter(Boolean)).size};});
 const linhas=[['Jogos','jogos'],['Gols','gols'],['Assistências','assist'],['Gols por jogo','media'],['Participações em gol','participacoes'],['Títulos','titulos'],['Prêmios','premios'],['Temporadas','temporadas'],['Clubes defendidos','clubes']];
 for(const d of dados){d.media=d.jogos?Math.round(d.gols/d.jogos*100)/100:0;d.participacoes=d.gols+d.assist;}
 return <section className="pj-comparacao" aria-label={`Comparação: ${a.nome} × ${b.nome}`}>
  <header>{dados.map(({p},i)=><div key={p.id} className={i?'pj-comp-b':'pj-comp-a'}><strong>{p.nome}{p.voce?' · Você':''}</strong><small>{p.posicao||'—'} · {p.clube||'Sem clube'}{!p.aposentado&&Number.isFinite(p.idade)?` · ${p.idade} anos`:''}{!p.aposentado&&Number.isFinite(p.ovr)?` · OVR ${p.ovr}`:''}</small></div>)}<b>×</b></header>
  <ul>{linhas.map(([rotulo,campo])=>{const [x,y]=dados.map(d=>d[campo]||0),t=Math.max(x+y,0.0001);return <li key={campo}>
   <span className={x>y?'pj-ganha':''}>{n(x)}</span><div><small>{rotulo}</small><i className="pj-barra"><b style={{flexGrow:x/t}}/><em style={{flexGrow:y/t}}/></i></div><span className={y>x?'pj-ganha':''}>{n(y)}</span>
  </li>;})}</ul>
  <footer><button type="button" className="fm27-text-button" onClick={onTrocar}>Trocar a base da comparação</button><button type="button" className="fm27-text-button" onClick={onFechar}>Encerrar comparação</button></footer>
 </section>;
}
const SETORES=[['','Todas'],['GOL','Goleiros'],['DEF','Defensores'],['MEI','Meio-campo'],['ATA','Atacantes']];
const ORDENS=[['relevancia','Relevância'],['gols','Gols na carreira'],['jogos','Jogos'],['titulos','Títulos'],['jovens','Mais jovens'],['nome','Nome']];
const POR_PAGINA=40;
const iniciais=nome=>String(nome||'?').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();

/** Pesquisa de jogadores do save, no estilo da busca do FM: filtros, ordenação e ficha ao lado. */
function AcoesMercadoF10({c,id}){
 const q=useMemo(()=>acoesFichaJogadorF10(c,id),[c,id]);
 const obs=useMemo(()=>observacaoFichaF10(c,id),[c,id]);
 // O save pode chegar aqui como cópia anterior; o estado local reflete o clique.
 const [observado,OB]=useState(null);
 useEffect(()=>OB(null),[c,id]);
 if(!q||q.proprio||!q.acoes.length)return null;
 const marcado=observado??obs?.observado;
 const alternar=()=>{const a=alternarObservacaoF10(c,id);if(a)OB(a.tipo==='observar');};
 return <div className="pj-acoes-ficha pj-acoes-mercado" role="group" aria-label="Ações de mercado">{q.acoes.map(a=><span key={a.tipo} className="pj-acao-mercado">
  <button type="button" className="pj-comparar" disabled={!a.disponivel} aria-describedby={'pj-motivo-'+a.tipo} onClick={()=>solicitarNegociacaoF10(c,id,a.tipo)}>{a.rotulo}</button>
  {!a.disponivel&&<small id={'pj-motivo-'+a.tipo}>{a.motivo}</small>}</span>)}
  {obs&&<span className="pj-acao-mercado"><button type="button" className="pj-comparar" aria-pressed={!!marcado} disabled={!marcado&&!obs.disponivel} aria-describedby="pj-motivo-observar" onClick={alternar}>{marcado?'Na lista de observação ✓':'Observar'}</button>
  {!marcado&&!obs.disponivel?<small id="pj-motivo-observar">{obs.motivo}</small>:marcado?<small id="pj-motivo-observar">Clique para remover. Sem custo de crédito.</small>:null}</span>}</div>;
}
export default function ArquivoAtletasFM({c,onConfrontos,jogadorInicial=null}){
 const u=c.tecnico?.universo||c.universo||{};
 const [busca,B]=useState(''),[clube,C]=useState(''),[id,I]=useState(jogadorInicial),[aba,A]=useState(jogadorInicial?'carreira':'resumo');
 const [categoria,Q]=useState('todas'),[setor,S]=useState(''),[situacao,SI]=useState(''),[nac,N]=useState(''),[ordem,O]=useState('relevancia'),[limite,LI]=useState(POR_PAGINA);
 const [fichaAberta,F]=useState(!!jogadorInicial),[comparar,CP]=useState(null);
 const todos=useMemo(()=>{
  const mapa=new Map(Object.entries(u.atletas||{}).filter(([,p])=>p&&typeof p==='object').map(([chave,p])=>[String(p.id??chave),{...p,id:String(p.id??chave)}]));
  for(const p of c.mundo?.jogadores||[]){
   const atual=mapa.get(String(p.id));
   if(p.aposentado&&!atual)continue;
   mapa.set(String(p.id),{...atual,id:String(p.id),nome:p.nome,posicao:p.posicao,nac:p.nac,idade:p.idade,ovr:p.ovr,
    clube:p.clubeNome,aposentado:!!p.aposentado,contrato:p.contrato,movimentos:p.movimentos?.length?p.movimentos:atual?.movimentos||[],
    historicoTemporadas:p.historicoTemporadas?.length?p.historicoTemporadas:atual?.historicoTemporadas||[],
    historico:atual?.historico||[]});
  }
  if(c.nome){
   const existente=mapa.get('voce')||{};
   mapa.set('voce',{
    ...existente,id:'voce',voce:true,nome:c.nome||existente.nome||'Seu jogador',
    posicao:c.posicao||existente.posicao,nac:c.nac||existente.nac,idade:c.idade,
    clube:c.clubeNome||c.clube?.nome||existente.clube,aposentado:!!c.aposentado,
    movimentos:c.transferencias?.length?c.transferencias:existente.movimentos?.length?existente.movimentos:c.movimentos||c.jogador?.movimentos||[],
    historico:existente.historico?.length?existente.historico:(c.temporadas||[]).map(t=>({ano:t.ano,clube:t.clube,jogos:t.jogos,gols:t.gols,assist:t.assist,defesas:t.defesas,cleanSheets:t.cleanSheets,titulos:(t.titulos||[]).map(x=>x.nome),porCompeticao:t.porCompeticao||[]}))
   });
  }
  // Totais de carreira calculados uma vez para filtrar e ordenar.
  return [...mapa.values()].map(p=>{const h=historicoAtleta(p);return {...p,setor:setorJogador(p),totJogos:total(h,'jogos'),totGols:total(h,'gols'),totTitulos:h.reduce((s,l)=>s+(l.titulos?.length||0),0)};});
 },[u,c.mundo,c.temporadas,c.nome,c.posicao,c.nac,c.clubeNome,c.aposentado,c.idade]);
 const clubes=useMemo(()=>[...new Set(todos.flatMap(p=>[p.clube,...historicoAtleta(p).map(x=>x.clube)]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR')),[todos]);
 const nacs=useMemo(()=>[...new Set(todos.map(p=>p.nac).filter(Boolean))].map(id=>({id,label:NACIONALIDADES.find(x=>x.id===id)?.label||id})).sort((a,b)=>a.label.localeCompare(b.label,'pt-BR')),[todos]);
 const filtrados=useMemo(()=>{
  const q=texto(busca).trim(),porClube=clube&&clubes.includes(clube)?clube:'';
  const lista=todos.filter(p=>(!q||texto(p.nome).includes(q))&&(!setor||p.setor===setor)&&(!nac||p.nac===nac)
   &&(!situacao||(situacao==='ativos'?!p.aposentado:p.aposentado))
   &&(!porClube||p.clube===porClube||historicoAtleta(p).some(x=>x.clube===porClube)));
  const cmp={
   relevancia:(a,b)=>Number(!!b.voce)-Number(!!a.voce)||Number(!!a.aposentado)-Number(!!b.aposentado)||(b.ovr||0)-(a.ovr||0)||b.totGols-a.totGols,
   gols:(a,b)=>b.totGols-a.totGols,jogos:(a,b)=>b.totJogos-a.totJogos,titulos:(a,b)=>b.totTitulos-a.totTitulos||b.totJogos-a.totJogos,
   jovens:(a,b)=>(a.idade??99)-(b.idade??99)||(b.ovr||0)-(a.ovr||0),nome:()=>0,
  }[ordem];
  return lista.sort((a,b)=>cmp(a,b)||a.nome.localeCompare(b.nome,'pt-BR'));
 },[todos,busca,clube,clubes,setor,nac,situacao,ordem]);
 const selecionado=id?todos.find(p=>p.id===id)||null:filtrados[0]||null;
 const conquistas=useMemo(()=>selecionado?resumoConquistas(c,selecionado.id):{todas:[],titulos:[],premios:[]},[c,selecionado?.id]);
 const brutos=useMemo(()=>new Map((c.mundo?.jogadores||[]).map(p=>[String(p.id),p])),[c.mundo]);
 const selecionar=novo=>{I(novo);A('resumo');Q('todas');F(true);};
 const filtrosAtivos=[busca,clube,setor,situacao,nac].filter(Boolean).length;
 const limpar=()=>{B('');C('');S('');SI('');N('');LI(POR_PAGINA);};
 return <section className={'fm27-archive pj-pesquisa'+(fichaAberta?' pj-com-ficha':'')} aria-label="Arquivo de jogadores">
  <header className="pj-cabecalho">
   <div><span className="fm27-eyebrow">A JOIA / CENTRO DE DADOS / JOGADORES</span><h2>Pesquisa de jogadores</h2></div>
   <span className="fm27-counter">{filtrados.length.toLocaleString('pt-BR')} de {todos.length.toLocaleString('pt-BR')} atletas</span>
  </header>
  <div className="pj-filtros" aria-label="Filtros da pesquisa">
   <label className="pj-busca"><span>Buscar</span><input aria-label="Buscar jogador" type="search" value={busca} onChange={e=>{B(e.target.value);LI(POR_PAGINA);}} placeholder="Nome do jogador…"/></label>
   <div className="pj-chips" role="group" aria-label="Posição">{SETORES.map(([v,l])=><button key={v||'todas'} type="button" aria-pressed={setor===v} onClick={()=>{S(v);LI(POR_PAGINA);}}>{l}</button>)}</div>
   <div className="pj-selects">
    <label><span>Situação</span><select aria-label="Situação do jogador" value={situacao} onChange={e=>SI(e.target.value)}><option value="">Todos</option><option value="ativos">Em atividade</option><option value="aposentados">Aposentados</option></select></label>
    <label><span>Nacionalidade</span><select aria-label="Nacionalidade" value={nac} onChange={e=>N(e.target.value)}><option value="">Todas</option>{nacs.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}</select></label>
    <label><span>Clube</span><input aria-label="Filtrar pelo clube" list="pj-clubes" value={clube} onChange={e=>C(e.target.value)} placeholder="Qualquer clube"/><datalist id="pj-clubes">{clubes.map(nome=><option key={nome} value={nome}/>)}</datalist></label>
    <label><span>Ordenar por</span><select aria-label="Ordenar jogadores" value={ordem} onChange={e=>O(e.target.value)}>{ORDENS.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
   </div>
   {filtrosAtivos>0&&<button type="button" className="pj-limpar" onClick={limpar}>Limpar filtros ({filtrosAtivos})</button>}
  </div>
  <div className="pj-corpo">
   <div className="pj-resultados" aria-label="Resultados da pesquisa">
    <div className="pj-linha pj-titulos" aria-hidden="true"><span>Jogador</span><span>Clube</span><span>Idade</span><span>J</span><span>G</span><span>Tít.</span></div>
    <div className="mv-atletas">{filtrados.slice(0,limite).map(p=><button key={p.id} type="button" data-atleta={String(p.id)} className={'pj-linha'+(selecionado?.id===p.id?' is-selected':'')+(p.voce?' pj-voce':'')} onClick={()=>selecionar(p.id)}>
     <span className="pj-jogador"><i aria-hidden="true">{iniciais(p.nome)}</i><span><strong>{p.nome||'Sem nome'}{p.voce?' · Você':''}</strong><small>{p.posicao||'—'} · {NACIONALIDADES.find(x=>x.id===p.nac)?.label||p.nac||'—'}{p.aposentado?' · Aposentado':Number.isFinite(p.ovr)?` · OVR ${p.ovr}`:''}</small></span></span>
     <span className="pj-clube">{p.clube?<><img src={escudoDe(p.clube)} alt=""/>{p.clube}</>:'Livre'}</span>
     <span data-rotulo="Idade">{p.aposentado?'—':p.idade??'—'}</span><span data-rotulo="Jogos">{n(p.totJogos)}</span><span data-rotulo="Gols">{n(p.totGols)}</span><span data-rotulo="Títulos">{n(p.totTitulos)}</span>
    </button>)}</div>
    {filtrados.length>limite&&<button type="button" className="pj-mais" onClick={()=>LI(x=>x+POR_PAGINA)}>Mostrar mais {Math.min(POR_PAGINA,filtrados.length-limite)} de {(filtrados.length-limite).toLocaleString('pt-BR')}</button>}
    {!filtrados.length&&<p className="fm27-list-hint">Nenhum jogador encontrado com esses filtros.</p>}
   </div>
   <main className="fm27-player-main pj-ficha">
    {fichaAberta&&<button type="button" className="pj-voltar" onClick={()=>F(false)}>← Voltar aos resultados</button>}
    {!selecionado?<div className="fm27-empty">Selecione um jogador para abrir a ficha.</div>:<FichaJogadorFM key={selecionado.id} c={c} p={selecionado} bruto={brutos.get(String(selecionado.id))||null} conquistas={conquistas} abaInicial={aba==='carreira'?'historico':'geral'}
     acoes={<>
      <AcoesMercadoF10 c={c} id={selecionado.id}/><div className="pj-acoes-ficha"><button type="button" className="pj-comparar" onClick={()=>CP(selecionado.id)} aria-pressed={comparar===selecionado.id}>{comparar===selecionado.id?'Base da comparação':'Comparar com outro jogador'}</button></div>
      {comparar&&comparar===selecionado.id&&<p className="pj-dica">Escolha outro jogador na lista para comparar com {selecionado.nome}.</p>}
      {comparar&&comparar!==selecionado.id&&todos.find(p=>p.id===comparar)&&<Comparacao c={c} a={todos.find(p=>p.id===comparar)} b={selecionado} onTrocar={()=>CP(selecionado.id)} onFechar={()=>CP(null)}/>}
     </>}
     adversarios={<RetrospectoJogador c={c} p={selecionado} onConfrontos={onConfrontos}/>}/>}
   </main>
  </div>
  <p className="fm27-archive-footnote">O arquivo mantém apenas conquistas documentadas. Registros antigos com participação comprovada podem ser recuperados, mas resultados ausentes não são inventados.</p>
 </section>;
}
