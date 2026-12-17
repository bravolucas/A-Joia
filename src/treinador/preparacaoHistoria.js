// Ajustes iniciais na escala de ataque e defesa do A JOIA. Calibrar por competição.
export const PLANOS_PREPARACAO_HISTORIA = [
  {
    id: 'coletivo',
    nome: 'Saída apoiada e bloco médio',
    descricao: 'Com posse, construa com apoio. Sem posse, proteja o centro no bloco médio. Pequeno ganho defensivo e ritmo neutro.',
    estilo: 'equilibrado',
    ataque: 0,
    defesa: 0.6,
  },
  {
    id: 'ataque',
    nome: 'Transição vertical e pressão alta',
    descricao: 'Com posse, acelere rumo à área. Sem posse, pressione alto. Mais criação, com espaço para o adversário nas transições.',
    estilo: 'ofensivo',
    ataque: 1.6,
    defesa: -1.6,
  },
  {
    id: 'recuperacao',
    nome: 'Saída direta e bloco baixo',
    descricao: 'Priorize recuperação e cobertura sem posse. A equipe protege melhor a área e cria menos chances.',
    estilo: 'defensivo',
    ataque: -1.4,
    defesa: 1.6,
  },
];

export function preparoVigenteHistoria(tecnico) {
  const preparo = tecnico?.preparoHistoria;
  if (tecnico?.motorTecnicoVersao !== 2 || tecnico.modalidade !== 'historia'
    || !preparo || preparo.ano !== tecnico.ano || preparo.clube !== tecnico.clube) return null;

  return PLANOS_PREPARACAO_HISTORIA.find(plano => plano.id === preparo.plano) ?? null;
}

/** Ajustes de uma partida, em função da diferença de força no calendário. */
export function preparoAdversarioHistoria(tecnico, forca, adversario) {
  if (tecnico?.motorTecnicoVersao !== 2 || tecnico.modalidade !== 'historia'
    || !Number.isFinite(forca) || !Number.isFinite(adversario?.forca)) return null;

  const diferenca = Math.max(-20, Math.min(20, forca - adversario.forca));
  if (tecnico.estrategiaRodada === 'atacar') {
    return {ataque: 0.9 + diferenca * 0.025, defesa: -1.1 + diferenca * 0.025};
  }
  if (tecnico.estrategiaRodada === 'proteger') {
    return {ataque: -1.1, defesa: 0.9 - diferenca * 0.025};
  }
  return null;
}
