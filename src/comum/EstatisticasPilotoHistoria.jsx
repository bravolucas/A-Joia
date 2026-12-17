import React, { useState } from 'react';
import { autoriaPosseF3 } from '../simulacao/autoriaPosseF3.js';
import { estatisticasPilotoDaPartidaF3 } from '../simulacao/posseDuelosF3.js';
import './ResumoPartida.css';

export default function EstatisticasPilotoHistoria({ jogo }) {
  const [aberta, setAberta] = useState(false);
  const resumo = estatisticasPilotoDaPartidaF3(jogo);
  if (!resumo) return null;
  const autoria = aberta ? autoriaPosseF3(jogo.dinamicaHistoria) : null;
  const posseCasa = Math.round(resumo.equipes[0].posse * 100);
  return <section className="resumo-chances" aria-label="Estatísticas do piloto">
    <header>
      <strong>Posse, passes e duelos</strong>
      <small>Piloto F3 · {resumo.minutos} min com dados · {Math.round(resumo.cobertura * 100)}% de cobertura</small>
    </header>
    <div className="resumo-chances-times">
      {resumo.equipes.map((equipe, i) => <div key={equipe.nome} data-lado={i ? 'fora' : 'casa'}>
        <strong>{equipe.nome}</strong>
        <dl>
          <div><dt>Posse</dt><dd>{i ? 100 - posseCasa : posseCasa}%</dd></div>
          <div><dt>Passes certos/tentados</dt><dd>{equipe.certos}/{equipe.passes}</dd></div>
          <div><dt>Duelos ganhos</dt><dd>{equipe.duelos}</dd></div>
        </dl>
      </div>)}
    </div>
    <details onToggle={evento => setAberta(evento.currentTarget.open)}>
      <summary>Participação individual no piloto</summary>
      {aberta && (autoria ? <>
        <small>Atribuição simulada dos totais aos atletas que estavam em campo.</small>
        {resumo.equipes.map(({ nome, lado }) => <div className="resumo-ficha-equipe resumo-tabela-scroll" key={lado}>
          <table>
            <caption>{nome}</caption>
            <thead><tr><th scope="col">Atleta</th><th scope="col">Passes certos/tentados</th><th scope="col">Duelos ganhos/disputados</th></tr></thead>
            <tbody>{autoria[lado].map(p => <tr key={p.id}>
              <th scope="row">{p.nome}</th><td>{p.certos}/{p.passes}</td><td>{p.duelosGanhos}/{p.duelos}</td>
            </tr>)}</tbody>
          </table>
        </div>)}
      </> : <p>Participação individual indisponível para esta súmula.</p>)}
    </details>
  </section>;
}
