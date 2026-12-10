import {nacionalidadeAtletaReal} from './nacionalidadesAtletasReais.js';

const idMundo = jogador => String(jogador.mundoId ?? jogador.id).replace(/^m(?=\d+$)/, '');

/** Atualiza o cadastro e suas cópias operacionais sem reescrever partidas ou convocações passadas. */
function atualizarNacionalidades(c, consultar) {
  if (!Array.isArray(c?.mundo?.jogadores)) return c;

  const porId = new Map();
  let mudou = false;
  const jogadores = c.mundo.jogadores.map(jogador => {
    const nac = consultar(jogador);
    if (nac === undefined) return jogador;
    porId.set(String(jogador.id), nac);
    if (nac === jogador.nac) return jogador;
    mudou = true;
    return {...jogador, nac};
  });

  function atualizarLista(lista) {
    if (!Array.isArray(lista)) return lista;
    let alterada = false;
    const atualizada = lista.map(jogador => {
      const nac = porId.get(idMundo(jogador));
      if (nac === undefined || nac === jogador.nac) return jogador;
      alterada = true;
      return {...jogador, nac};
    });
    return alterada ? atualizada : lista;
  }

  const elenco = atualizarLista(c.elenco);
  const gestao = c.tecnico?.gestao;
  const elencoTecnico = atualizarLista(gestao?.elenco);
  const mercadoTecnico = atualizarLista(gestao?.mercado);

  if (!mudou && elenco === c.elenco && elencoTecnico === gestao?.elenco &&
      mercadoTecnico === gestao?.mercado) return c;

  return {
    ...c,
    ...(mudou ? {mundo: {...c.mundo, jogadores}} : {}),
    ...(elenco !== c.elenco ? {elenco} : {}),
    ...(gestao && (elencoTecnico !== gestao.elenco || mercadoTecnico !== gestao.mercado)
      ? {tecnico: {...c.tecnico, gestao: {...gestao, elenco: elencoTecnico, mercado: mercadoTecnico}}}
      : {}),
  };
}

export function corrigirNacionalidadesAtletasReais(c) {
  return atualizarNacionalidades(c, jogador => {
    if (jogador.daBase || jogador.id == null) return undefined;
    return nacionalidadeAtletaReal(jogador.nome, jogador.clubeOrigem);
  });
}

export function corrigirNacionalidadeHistoricaJhonArias(c) {
  return atualizarNacionalidades(c, jogador =>
    jogador.nome === 'Jhon Arias' && jogador.clubeOrigem === 'Palmeiras' &&
    (jogador.nac === 'BRA' || jogador.nac == null) ? 'COL' : undefined,
  );
}
