import {
  aplicarMomento, aposentar, aposentadoriaForcada, chanceMomento, comSemente,
  criarJogador, escolherPretemporada, eventoDaJanela, eventoImpasse, fecharNegociacao,
  fecharTemporada, iniciarNegociacao, jogarTemporada, opcoesPretemporada, resolverCopaAuto,
  resolverEvento, segundoEvento, sortearEvento,
} from './rapido.js';

export function criarExpress(dados, museuId) {
  const c = {...criarJogador({...dados, origem: 'base', ritmo: 'intenso'}), museuId};
  return {etapa: 'decisao', c, evento: sortearEvento(c, {somente: 'base'})};
}

function decidirEvento(c, evento, opcao) {
  if (!opcao.negociar) return resolverEvento(c, evento, opcao.id);
  const negociacao = fecharNegociacao(c, iniciarNegociacao(c, opcao.negociar));
  return resolverEvento(negociacao.c, evento, opcao.id, {
    contrato: negociacao.contrato,
    luvas: opcao.negociar.luvas ? Math.round(negociacao.contrato.salario * 0.5) : 0,
  });
}

export function avancarExpress(estado, acao, id) {
  const {etapa, c, evento} = estado;
  if (etapa === 'decisao' && acao === 'escolher') {
    const opcao = (evento ? evento.opcoes : opcoesPretemporada(c)).find(item => item.id === id && !item.escolherLiga);
    if (!opcao) return estado;
    const r = evento ? decidirEvento(c, evento, opcao) : {
      c: escolherPretemporada(c, opcao.id),
      resultado: `${opcao.nome} será o foco da sua preparação nesta temporada.`,
    };
    const impasse = eventoImpasse(r.c);
    const saida = impasse?.opcoes.find(item => !item.negociar && !item.escolherLiga);
    const ajuste = saida ? decidirEvento(r.c, impasse, saida) : null;
    return {etapa: 'consequencia', c: ajuste?.c ?? r.c,
      resultado: [r.resultado, ajuste?.resultado].filter(Boolean).join(' ') || 'Decisão registrada.'};
  }
  if (etapa === 'consequencia' && acao === 'simular') {
    const temporada = jogarTemporada(c);
    let card = temporada.card;
    card = comSemente(c.codigo, `express:${c.ano}`, () => {
      while (card.pendente) card = aplicarMomento(card, Math.random() < chanceMomento(temporada.c, card.pendente.mini));
      return resolverCopaAuto(temporada.c, card);
    });
    const encerrada = fecharTemporada(temporada.c, card);
    // O ano já está no histórico do atleta, inclusive após recarregar a tela.
    return {etapa: 'resumo', c: encerrada.c};
  }
  if (etapa === 'resumo') {
    const motivo = aposentadoriaForcada(c);
    if (acao === 'aposentar' || (acao === 'continuar' && motivo)) {
      return {etapa: 'fim', c: aposentar(c), resultado: motivo};
    }
    if (acao === 'continuar') {
      const proximo = eventoDaJanela(c) || segundoEvento(c, null);
      const eventoComEscolhas = proximo?.opcoes.some(opcao => !opcao.escolherLiga) ? proximo : null;
      return {etapa: 'decisao', c, evento: eventoComEscolhas};
    }
  }
  return estado;
}
