import React from 'react';
import {createRoot} from 'react-dom/client';
import ResumoPartida from '../../src/comum/ResumoPartida.jsx';
import PartidaLiga from '../../src/treinador/PartidaLiga.jsx';
import CopaEscolha from '../../src/treinador/CopaEscolha.jsx';
import '../../src/treinador/CarreiraTecnico.css';
import '../../src/index.css';
import '../../src/comum/efeitos/Diamante.css';

const jogo = {casa: 'Athletico Paranaense', fora: 'Corinthians', golsCasa: 1, golsFora: 1};
const cronologia = [
  {tipo: 'gol', lado: 'casa', minuto: 24, time: jogo.casa, golsCasa: 1, golsFora: 0},
  {tipo: 'gol', lado: 'fora', minuto: 78, time: jogo.fora, golsCasa: 1, golsFora: 1},
];
const fichas = {
  titular: {jogou: true, titular: true, minutos: 73, gols: 1, assist: 0, cronologia},
  reserva: {jogou: true, titular: false, minutos: 24, gols: 0, assist: 1, cronologia},
  ausente: {jogou: false, cronologia},
};
const params = new URLSearchParams(location.search);
const lances = fichas[params.get('estado')];
const tabela = [jogo.fora, jogo.casa, 'Palmeiras'].map((nome, i) => ({
  nome, posicao:i+1, pontos:5-i, jogos:3,
}));
const dados = {
  clube:jogo.casa, nomeLiga:'Brasileirão', ligaId:'brasileirao', ano:2026, totalJogos:38,
  simulacaoLiga:'todas', tabela,
};
const campanha = {
  nome:'Copa do Brasil', tipo:'copa', ano:2026, fase:'mata', faseUsuario:'Quartas de final',
  usuario:jogo.casa, resultado:{jogo, empate:true, fase:'Quartas de final', lancesJogador:lances},
};

function Tela() {
  if (params.get('tela') === 'liga') {
    return <PartidaLiga dados={dados} resultado={{...jogo, resultado:'E', rodada:3, lances}} onFechar={()=>{}} />;
  }
  if (params.get('tela') === 'copa') {
    return <CopaEscolha campanha={campanha} modoJogador onMinimizar={()=>{}} />;
  }
  return <main style={{padding:16}}><ResumoPartida jogo={jogo} usuario={jogo.casa} lances={lances} /></main>;
}

createRoot(document.getElementById('root')).render(<Tela />);
