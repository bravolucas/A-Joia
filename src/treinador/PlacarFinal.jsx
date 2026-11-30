import React from 'react';
import {Escudo} from './uiTreinador.jsx';

export default function PlacarFinal({jogo, estado, rotulo}) {
  return <div className="cce-placar cce-placar-final placar-pos-jogo" aria-label="Placar final">
    <small>{rotulo}</small>
    <div><Escudo estado={estado} nome={jogo.casa} size={48}/><span>{jogo.casa}</span></div>
    <strong>{jogo.golsCasa}<i>:</i>{jogo.golsFora}</strong>
    <div><Escudo estado={estado} nome={jogo.fora} size={48}/><span>{jogo.fora}</span></div>
  </div>;
}
