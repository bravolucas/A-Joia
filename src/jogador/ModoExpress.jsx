import React, {useRef, useState} from 'react';
import {Gema} from '../comum/components.jsx';
import {escudoDe} from '../comum/arte.js';
import {TacaCompeticao} from '../comum/trofeus.jsx';
import {imagemLogoLiga} from '../competicoes/logosLigas.js';
import {temaLiga} from '../competicoes/temasLigas.js';
import {NACIONALIDADES, PERSONALIDADES, POSICOES} from '../dados/data.js';
import {criarIdMuseu} from '../museu/museu.js';
import {MuseuFimCarreira} from '../museu/MuseuPessoal.jsx';
import {SAVE_EXPRESS} from '../simulacao/chavesCarreira.js';
import {aposentadoriaForcada, carregarRapido, clubeDe, ligaDe, opcoesPretemporada, ovrDe, PES, podeAposentar, salvarRapidoConfirmado} from './rapido.js';
import {avancarExpress, criarExpress} from './express.js';
import './Carreiras.css';

const logosLocais = import.meta.glob('../../arte/ligas/logos/*.png', {eager:true, query:'?url', import:'default'});

function Emblema({src, nome, size=48, liga=false}) {
  const [falhou,setFalhou] = useState(null);
  const style = {'--ex-size':size+'px'};
  const classe = 'ex-emblema'+(liga?' ex-marca-liga':'');
  return src && falhou !== src
    ? <img className={classe} style={style} src={src} alt="" aria-hidden="true" loading="lazy" decoding="async" onError={()=>setFalhou(src)}/>
    : <span className="ex-emblema ex-emblema-fallback" style={style} aria-hidden="true">{String(nome||'').split(/\s+/).map(x=>x[0]).join('').slice(0,3).toUpperCase()}</span>;
}

function EscudoExpress({nome,size}) {
  return <Emblema nome={nome} size={size} src={escudoDe(nome)}/>;
}

function MarcaLiga({nome,id,size=32}) {
  const chave = temaLiga(nome,id).id;
  const local = logosLocais['../../arte/ligas/logos/'+chave+'.png'];
  return <Emblema nome={nome} size={size} src={local||imagemLogoLiga(chave)} liga/>;
}

function IdentidadeClube({nome,ligaId,ligaNome,detalhe}) {
  if(!nome)return null;
  const clube=clubeDe(nome);
  const id=ligaId||clube.liga, liga=ligaNome||ligaDe(id).nome;
  return <div className="ex-clube">
    <EscudoExpress nome={nome} size={66}/>
    <div className="ex-clube-texto">
      <strong>{nome}</strong>
      <div className="ex-liga-inline"><MarcaLiga nome={liga} id={id} size={28}/><small>{liga}</small></div>
      {detalhe&&<small>{detalhe}</small>}
    </div>
  </div>;
}

function OfertaVisual({op}) {
  const o=op.oferta;
  return <><EscudoExpress nome={o.clube} size={56}/>
    <span className="ex-clube-texto"><strong>{op.label||op.nome}</strong>
      <span className="ex-liga-inline"><MarcaLiga nome={o.ligaNome} id={o.ligaId} size={26}/><small>{o.ligaNome}</small></span>
      {(op.dica||op.desc)&&<small>{op.dica||op.desc}</small>}
    </span>
    {Number.isFinite(o.forca)&&<span className="ex-forca">{o.forca}<small>FORÇA</small></span>}
  </>;
}

function TacasExpress({titulos=[],titulo='Conquistas da temporada'}) {
  if(!titulos.length)return null;
  return <section className="ex-conquistas"><h2>{titulo}</h2>
    <ul className="ex-vitrine">{titulos.map((t,i)=><li key={t.tipo+':'+t.nome+':'+i}>
      <span className="ex-taca"><TacaCompeticao tipo={t.tipo} nome={t.nome} size={78}/></span>
      <strong>{t.nome}{t.quantidade>1?' ×'+t.quantidade:''}</strong>
    </li>)}</ul>
  </section>;
}

function CampanhasExpress({card}) {
  const camp = [
    {nome:card.ligaNome,id:card.ligaId,tipo:'liga',res:card.posLiga+'º lugar'},
    {nome:card.estadual?.nome,tipo:'estadual',res:card.estadual?.campeao===card.clube?'Campeão':card.estadual?.vice===card.clube?'Vice-campeão':card.estadual?.fase},
    {nome:card.copaNac?.nome,tipo:'copa',res:card.copaNac?.campeao===card.clube?'Campeão':card.copaNac?.vice===card.clube?'Vice-campeão':card.copaNac?.fase},
    {nome:card.continental?.nome,tipo:'continental',res:card.titulos?.some(t=>t.tipo==='continental'&&t.nome===card.continental?.nome)?'Campeão':card.continental?.faseNome},
    {nome:card.mundialRes?'Mundial de Clubes':null,tipo:'mundial',res:card.mundialRes},
    {nome:card.selecao?.nome,tipo:card.selecao?.tipo,res:card.selecao?.resultado},
  ].filter(x=>x.nome);
  return <section className="ex-campanhas"><h2>Campanhas</h2>{camp.map((x,i)=><div className="ex-campanha" key={x.nome+':'+i}>
    {x.id?<MarcaLiga nome={x.nome} id={x.id} size={40}/>:<TacaCompeticao tipo={x.tipo} nome={x.nome} size={33}/>}
    <div><strong>{x.nome}</strong><small>{typeof x.res==='string'||typeof x.res==='number'?x.res:'Campanha registrada'}</small></div>
  </div>)}</section>;
}

function conquistasCarreira(temporadas) {
  const grupos=new Map();
  for(const ano of temporadas||[])for(const t of ano.titulos||[]){
    const chave=t.tipo+':'+t.nome;
    const anterior=grupos.get(chave);
    grupos.set(chave,{...t,quantidade:(anterior?.quantidade||0)+1});
  }
  return [...grupos.values()];
}

function PerfilExpress({onCriar, ocupado}) {
  const [nome, setNome] = useState('');
  function enviar(evento) {
    evento.preventDefault();
    const dados = Object.fromEntries(new FormData(evento.currentTarget));
    if (nome.trim().length >= 2) onCriar(dados);
  }
  return <>
    <h1>Crie seu atleta</h1>
    <p>Escolha quem entra em campo. O primeiro contrato vem a seguir.</p>
    <form onSubmit={enviar}>
      <label>Nome do atleta<input name="nome" value={nome} onChange={e => setNome(e.target.value)} required minLength={2} maxLength={24} autoComplete="nickname" /></label>
      <div className="treinador-campos">
        <label>Nacionalidade<select name="nac" defaultValue="BRA">{NACIONALIDADES.map(x => <option key={x.id} value={x.id}>{x.label}</option>)}</select></label>
        <label>Posição<select name="posicao" defaultValue="ATA">{POSICOES.map(x => <option key={x.id} value={x.id}>{x.label}</option>)}</select></label>
        <label>Pé preferido<select name="pe">{PES.map(x => <option key={x.id} value={x.id}>{x.nome}</option>)}</select></label>
        <label>Número favorito<input name="numero" type="number" min={1} max={99} defaultValue={9} required /></label>
      </div>
      <label>Perfil<select name="personalidade" defaultValue="ascensao">{PERSONALIDADES.map(x => <option key={x.id} value={x.id}>{x.label}</option>)}</select></label>
      <button className="expresso-primario" disabled={ocupado || nome.trim().length < 2}>Ver ofertas da base</button>
    </form>
  </>;
}

function Placar({dados}) {
  return <dl className="expresso-numeros">
    {[['Jogos', dados.jogos], ['Gols', dados.gols], ['Assistências', dados.assist]].map(([rotulo, valor]) =>
      <div key={rotulo}><dt>{rotulo}</dt><dd>{valor ?? 0}</dd></div>)}
  </dl>;
}

export default function ModoExpress({onSair, nova}) {
  const [estado, setEstado] = useState(() => nova ? null : carregarRapido(SAVE_EXPRESS));
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const emCurso = useRef(false);
  const painel = useRef(null);

  async function enviar(transicao) {
    if (emCurso.current) return;
    emCurso.current = true;
    setOcupado(true);
    setErro('');
    try {
      // Mostra o estado de carregamento antes do trabalho síncrono do simulador.
      await new Promise(resolve => setTimeout(resolve, 0));
      const proximo = transicao();
      if (proximo !== estado) {
        await salvarRapidoConfirmado(proximo, SAVE_EXPRESS);
        setEstado(proximo);
        painel.current?.focus();
      }
    } catch (falha) {
      setErro(falha.message || 'Não foi possível avançar. Tente novamente.');
    } finally {
      setOcupado(false);
      emCurso.current = false;
    }
  }

  const {etapa, c, evento, resultado} = estado || {};
  const card = c?.temporadas.at(-1);
  const opcoes = etapa === 'decisao' ? evento?.opcoes ?? opcoesPretemporada(c) : [];
  const acao = (tipo, id) => enviar(() => avancarExpress(estado, tipo, id));

  return <div className="expresso">
    <header className="expresso-barra">
      <button onClick={onSair} disabled={ocupado} aria-label="Voltar ao menu"><Gema size={24} /> Voltar ao menu</button>
      <span>Modo Express</span>
    </header>
    <main className="expresso-layout">
      <section className="expresso-painel" ref={painel} tabIndex={-1} aria-busy={ocupado}>
        <span className="expresso-kicker">{etapa === 'resumo' ? `Temporada ${card.ano}` : c ? `Temporada ${c.ano}` : 'Modo Express'}</span>
        {!estado && <PerfilExpress onCriar={dados => enviar(() => criarExpress(dados, criarIdMuseu()))} ocupado={ocupado} />}
        {etapa === 'decisao' && <>
          <h1>{evento?.titulo || 'Como você vai se preparar?'}</h1>
          <p>{evento?.texto || 'Escolha o foco do seu treino para a próxima temporada.'}</p>
          <div className="expresso-escolhas">{opcoes.filter(x => !x.escolherLiga).map(x =>
            <button key={x.id} disabled={ocupado} className={x.oferta?.clube?'ex-oferta':undefined} style={x.oferta?.cor?{'--ex-cor':x.oferta.cor}:undefined} onClick={() => acao('escolher', x.id)}>
              {x.oferta?.clube?<OfertaVisual op={x}/>:<><strong>{x.label || x.nome}</strong>{(x.dica || x.desc) && <small>{x.dica || x.desc}</small>}</>}
            </button>)}</div>
        </>}
        {etapa === 'consequencia' && <>
          <h1>Consequência da escolha</h1><div className="ex-identidade"><IdentidadeClube nome={c.emprestimo?.destino||c.clubeNome}/></div><p>{resultado}</p>
          <button className="expresso-primario" disabled={ocupado} onClick={() => acao('simular')}>{ocupado ? 'Simulando…' : 'Simular temporada'}</button>
        </>}
        {etapa === 'resumo' && <>
          <h1>Resumo da temporada</h1>
          <div className="ex-identidade"><IdentidadeClube nome={card.clube} ligaId={card.ligaId} ligaNome={card.ligaNome} detalhe={card.posLiga+'º lugar · Nível '+card.ovrAntes+' → '+card.ovrDepois}/></div>
          <Placar dados={card} />
          <TacasExpress titulos={card.titulos}/>
          <CampanhasExpress card={card}/>
          {aposentadoriaForcada(c) && <p>{aposentadoriaForcada(c)}</p>}
          <div className="expresso-acoes">
            <button className="expresso-primario" disabled={ocupado} onClick={() => acao('continuar')}>{aposentadoriaForcada(c) ? 'Ver o legado' : 'Próxima temporada'}</button>
            {podeAposentar(c) && !aposentadoriaForcada(c) && <button disabled={ocupado} onClick={() => acao('aposentar')}>Aposentar</button>}
          </div>
        </>}
        {etapa === 'fim' && <><h1>{c.legado.nivel.nome}</h1><p>{resultado || c.legado.nivel.desc}</p><Placar dados={c.totais} /><TacasExpress titulo="Galeria de conquistas" titulos={conquistasCarreira(c.temporadas)}/><MuseuFimCarreira c={c} chaveSave={SAVE_EXPRESS} /></>}
        {erro && <p role="alert">{erro}</p>}
      </section>
      {c && <aside className="expresso-painel expresso-trajetoria" aria-label="Trajetória">
        <span className="expresso-kicker">Trajetória</span>
        <h2>{c.nome}</h2>{evento?.id==='base'?<p>{c.idade} anos · Nível {ovrDe(c)} · Sem contrato escolhido</p>:<div className="ex-trajetoria-clube"><IdentidadeClube nome={c.emprestimo?.destino||c.clubeNome} detalhe={c.idade+' anos · Nível '+ovrDe(c)}/></div>}
        {!!c.temporadas.length && <ol>{[...c.temporadas].reverse().map(ano => <li key={ano.ano}><div className="ex-ano"><EscudoExpress nome={ano.clube} size={32}/><div><strong>{ano.ano} · {ano.clube}</strong><div className="ex-liga-inline"><MarcaLiga nome={ano.ligaNome} id={ano.ligaId} size={22}/><span>{ano.ligaNome}</span></div><span>{ano.jogos} J · {ano.gols} G · {ano.assist} A</span></div></div>{!!ano.titulos?.length&&<div className="ex-mini-tacas">{ano.titulos.map((t,i)=><span key={i} title={t.nome} aria-label={t.nome}><TacaCompeticao tipo={t.tipo} nome={t.nome} size={24}/></span>)}</div>}</li>)}</ol>}
      </aside>}
    </main>
  </div>;
}
