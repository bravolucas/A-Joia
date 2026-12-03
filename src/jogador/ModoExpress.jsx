import React, {useRef, useState} from 'react';
import {Gema} from '../comum/components.jsx';
import {NACIONALIDADES, PERSONALIDADES, POSICOES} from '../dados/data.js';
import {criarIdMuseu} from '../museu/museu.js';
import {SAVE_EXPRESS} from '../simulacao/chavesCarreira.js';
import {aposentadoriaForcada, carregarRapido, opcoesPretemporada, ovrDe, PES, podeAposentar, salvarRapidoConfirmado} from './rapido.js';
import {avancarExpress, criarExpress} from './express.js';
import './Carreiras.css';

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
      <button onClick={onSair} disabled={ocupado}><Gema size={24} /> Voltar ao menu</button>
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
            <button key={x.id} disabled={ocupado} onClick={() => acao('escolher', x.id)}>
              <strong>{x.label || x.nome}</strong>{(x.dica || x.desc) && <small>{x.dica || x.desc}</small>}
            </button>)}</div>
        </>}
        {etapa === 'consequencia' && <>
          <h1>Consequência da escolha</h1><p>{resultado}</p>
          <button className="expresso-primario" disabled={ocupado} onClick={() => acao('simular')}>{ocupado ? 'Simulando…' : 'Simular temporada'}</button>
        </>}
        {etapa === 'resumo' && <>
          <h1>Resumo da temporada</h1>
          <p>{card.clube} · {card.posLiga}º em {card.ligaNome} · Nível {card.ovrAntes} → {card.ovrDepois}</p>
          <Placar dados={card} />
          {!!card.titulos?.length && <ul className="expresso-titulos">{card.titulos.map((t, i) => <li key={i}>{t.nome}</li>)}</ul>}
          {aposentadoriaForcada(c) && <p>{aposentadoriaForcada(c)}</p>}
          <div className="expresso-acoes">
            <button className="expresso-primario" disabled={ocupado} onClick={() => acao('continuar')}>{aposentadoriaForcada(c) ? 'Ver o legado' : 'Próxima temporada'}</button>
            {podeAposentar(c) && !aposentadoriaForcada(c) && <button disabled={ocupado} onClick={() => acao('aposentar')}>Aposentar</button>}
          </div>
        </>}
        {etapa === 'fim' && <><h1>{c.legado.nivel.nome}</h1><p>{resultado || c.legado.nivel.desc}</p><Placar dados={c.totais} /><button className="expresso-primario" onClick={onSair}>Voltar ao menu</button></>}
        {erro && <p role="alert">{erro}</p>}
      </section>
      {c && <aside className="expresso-painel expresso-trajetoria" aria-label="Trajetória">
        <span className="expresso-kicker">Trajetória</span>
        <h2>{c.nome}</h2><p>{c.emprestimo?.destino || c.clubeNome} · {c.idade} anos · Nível {ovrDe(c)}</p>
        {!!c.temporadas.length && <ol>{[...c.temporadas].reverse().map(ano => <li key={ano.ano}><strong>{ano.ano} · {ano.clube}</strong><span>{ano.jogos} J · {ano.gols} G · {ano.assist} A</span></li>)}</ol>}
      </aside>}
    </main>
  </div>;
}
