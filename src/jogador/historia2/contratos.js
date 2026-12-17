// H1 — contratos piloto. Não importar no motor ativo antes da homologação.
// A fonte de verdade continua sendo rapido.js/copasJogador.js.
import { SAVE_HISTORIA } from '../../simulacao/chavesCarreira.js';

export const VERSAO_HISTORIA2 = 1;
const objeto = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const texto = x => typeof x === 'string' && x.trim() ? x : null;
const numero = x => typeof x === 'number' && Number.isFinite(x) ? x : null;
const inteiro = x => Number.isSafeInteger(x) && x >= 0 ? x : null;
const tipos = new Set(['participacao', 'evento', 'oferta', 'progresso']);

export function elegivelHistoria2(estado, chave) {
  const c = estado?.c;
  return chave === SAVE_HISTORIA && estado?.v === 1 &&
    objeto(c) && objeto(c.attrs) && Array.isArray(c.temporadas) &&
    !!texto(estado.etapa) && !['criacao','fim','tecnico'].includes(estado.etapa) &&
    !c.tecnico && !c.aposentado;
}

// Nunca inferir identidade de um nome, seed compartilhada ou índice.
export function projetarAtletaHistoria2(c) {
  if (!objeto(c)) return null;
  return {
    versao: VERSAO_HISTORIA2, origem: 'jogador-historia',
    id: texto(c.museuId), nome: texto(c.nome), pais: texto(c.nac),
    posicao: texto(c.posicao), idade: inteiro(c.idade), ano: inteiro(c.ano),
    clube: texto(c.emprestimo?.destino) ?? texto(c.clubeNome),
    numero: inteiro(c.numero), atributos: objeto(c.attrs) ?
      Object.fromEntries(Object.entries(c.attrs).filter(([,v]) => numero(v) !== null)) : null
  };
}

// Aceita somente valores explicitamente conhecidos. Zero não é ausência.
export function criarRegistroHistoria2({tipo, atletaId, idOrigem, ano, dados} = {}) {
  if (!tipos.has(tipo) || !texto(atletaId) || !texto(idOrigem) ||
      inteiro(ano) === null || !objeto(dados)) throw Error('Registro H1 sem identidade ou dados válidos.');
  let carga;
  if (tipo === 'participacao') {
    carga = {minutos: inteiro(dados.minutos), gols: inteiro(dados.gols),
      assistencias: inteiro(dados.assistencias), nota: numero(dados.nota)};
  } else if (tipo === 'evento') {
    carga = {categoria: texto(dados.categoria), escolha: texto(dados.escolha)};
  } else if (tipo === 'oferta') {
    carga = {clube: texto(dados.clube), estado: texto(dados.estado),
      salarioAnual: numero(dados.salarioAnual), moeda: texto(dados.moeda)};
  } else {
    carga = {atributo: texto(dados.atributo), antes: numero(dados.antes), depois: numero(dados.depois)};
  }
  return {versao: VERSAO_HISTORIA2, tipo, atletaId, idOrigem, ano,
    chave: JSON.stringify([tipo, atletaId, ano, idOrigem]), dados: carga};
}

export function habilitarHistoria2(estado, chave, {optIn = false} = {}) {
  if (optIn !== true || !elegivelHistoria2(estado, chave)) return estado;
  // Não substituir extensão existente (inclusive versões futuras/inválidas).
  if (Object.hasOwn(estado.c, 'historia2')) return estado;
  return {...estado, c: {...estado.c, historia2: {
    versao: VERSAO_HISTORIA2, ativo: true, registros: []
  }}};
}

export function historia2Ativa(estado, chave) {
  const h = estado?.c?.historia2;
  return elegivelHistoria2(estado, chave) && h?.versao === VERSAO_HISTORIA2 &&
    h.ativo === true && Array.isArray(h.registros);
}

// Piloto isolado: não executa ação esportiva, não grava no storage, não altera totais.
// Repetir a mesma chave com os mesmos dados é no-op; conflito não sobrescreve.
export function registrarHistoria2(estado, chave, entrada) {
  if (!historia2Ativa(estado, chave)) return estado;
  const registro = criarRegistroHistoria2(entrada);
  if (registro.atletaId !== texto(estado.c.museuId)) throw Error('Registro de outra carreira.');
  const h = estado.c.historia2;
  const anterior = h.registros.find(x => x.chave === registro.chave);
  if (anterior) {
    if (JSON.stringify(anterior) !== JSON.stringify(registro)) throw Error('Conflito de registro H1.');
    return estado;
  }
  return {...estado, c: {...estado.c, historia2: {...h, registros: [...h.registros, registro]}}};
}
