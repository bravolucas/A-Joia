import React, {useState} from 'react';
import {NACIONALIDADES} from '../dados/data.js';
import {ESTILOS_TECNICO} from './tecnico.js';

export default function CriacaoTecnico({onCriar, salvando}) {
  const [nome, setNome] = useState('');
  const [nac, setNac] = useState('BRA');
  const [idade, setIdade] = useState('30');
  const [estilo, setEstilo] = useState('equilibrado');

  function enviar(evento) {
    evento.preventDefault();
    if (nome.trim().length < 2 || salvando) return;
    const pais = NACIONALIDADES.find(item => item.id === nac).label;
    onCriar({nome: nome.trim(), nac, pais, idade: Number(idade), estilo});
  }

  return <section className="expresso-painel treinador-criacao">
    <span className="expresso-kicker">Modo Treinador</span>
    <h1>Seu primeiro vestiário</h1>
    <p>Monte seu perfil para conhecer os clubes interessados em contratar você.</p>
    <form onSubmit={enviar}>
      <label>Nome do treinador
        <input autoComplete="nickname" required minLength={2} maxLength={24} value={nome} onChange={e => setNome(e.target.value)} />
      </label>
      <div className="treinador-campos">
        <label>Nacionalidade
          <select value={nac} onChange={e => setNac(e.target.value)}>{NACIONALIDADES.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select>
        </label>
        <label>Idade inicial
          <input type="number" required min={24} max={60} value={idade} onChange={e => setIdade(e.target.value)} />
        </label>
      </div>
      <fieldset>
        <legend>Estilo de jogo</legend>
        <div className="treinador-estilos">
          {ESTILOS_TECNICO.map(item => <label key={item.id}><input type="radio" name="estilo" value={item.id} checked={estilo === item.id} onChange={() => setEstilo(item.id)} />{item.nome}</label>)}
        </div>
      </fieldset>
      <button className="expresso-primario" disabled={salvando || nome.trim().length < 2}>Ver propostas de clube</button>
    </form>
  </section>;
}
