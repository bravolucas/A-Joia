import { perfilAtletaHistoria, atributoEscala20Historia } from './perfilAtletaHistoria.js';
import { normalizarPosicao } from './profundidadeElenco.js';
import { podeAtuarNaVaga } from './escalacaoApta.js';

const papel = (id, nome, posicoes, pesos) => Object.freeze({
  id, nome, posicoes: Object.freeze(posicoes), pesos: Object.freeze(pesos)
});

// Pesos do A JOIA para adequação à função. Cada conjunto soma 100.
export const FUNCOES_F1 = Object.freeze([
  papel('goleiro', 'Goleiro', ['GOL'], { reflexos: 32, posicionamento: 24, segurancaMaos: 18, umContraUm: 12, concentracao: 8, agilidade: 6 }),
  papel('zagueiro', 'Zagueiro de cobertura', ['ZAG'], { posicionamento: 26, desarme: 22, antecipacao: 17, velocidade: 15, marcacao: 12, concentracao: 8 }),
  papel('lateral', 'Lateral de apoio', ['LD', 'LE'], { resistencia: 26, cruzamento: 24, velocidade: 18, desarme: 16, passe: 10, posicionamento: 6 }),
  papel('volante', 'Volante de proteção', ['VOL', 'MC'], { posicionamento: 27, desarme: 25, decisao: 20, passe: 15, resistencia: 8, forca: 5 }),
  papel('organizador', 'Organizador', ['MC', 'MEI', 'VOL'], { passe: 27, visao: 25, decisao: 18, passeLongo: 12, compostura: 10, controleBola: 8 }),
  papel('ponta', 'Ponta de profundidade', ['PD', 'PE'], { velocidade: 24, drible: 24, aceleracao: 19, agilidade: 12, cruzamento: 11, controleBola: 6, finalizacao: 4 }),
  papel('finalizador', 'Finalizador', ['ATA'], { finalizacao: 38, movimentacao: 24, compostura: 19, posicionamento: 10, decisao: 6, forca: 3 })
]);

function avaliarFuncao(p, perfil, funcao) {
  const posicoes = funcao.posicoes.filter(posicao => podeAtuarNaVaga(p, posicao));
  if (!posicoes.length) return null;
  const soma = Object.entries(funcao.pesos)
    .reduce((total, [atributo, peso]) => total + perfil.atributos[atributo] * peso, 0);
  return {
    id: funcao.id, nome: funcao.nome, posicoes,
    principal: posicoes.includes(normalizarPosicao(p.posicao)),
    nota: atributoEscala20Historia(soma / 100),
    atributos: Object.keys(funcao.pesos),
    soma
  };
}

function ordenarAdequacao(a, b) {
  return b.soma - a.soma || Number(b.principal) - Number(a.principal) || a.id.localeCompare(b.id);
}

/** A adequação técnica requer posição cadastrada e é calculada a partir dos atributos atuais. */
export function funcoesAtletaF1(p) {
  const perfil = perfilAtletaHistoria(p);
  if (!perfil) return [];
  return FUNCOES_F1.map(funcao => avaliarFuncao(p, perfil, funcao))
    .filter(Boolean).sort(ordenarAdequacao).map(({ soma, ...funcao }) => funcao);
}

export function compararFuncaoF1(atletas, idFuncao) {
  const funcao = FUNCOES_F1.find(item => item.id === idFuncao);
  if (!funcao) return [];
  const vistos = new Set();
  return (atletas || []).flatMap(p => {
    const id = p?.mundoId ?? p?.id;
    if (id == null || p.aposentado || vistos.has(String(id))) return [];
    vistos.add(String(id));
    const perfil = perfilAtletaHistoria(p);
    const avaliacao = perfil && avaliarFuncao(p, perfil, funcao);
    if (!avaliacao) return [];
    return [{
      id: String(id), nome: p.nome || 'Atleta', posicao: perfil.posicao,
      nota: avaliacao.nota, principal: avaliacao.principal, soma: avaliacao.soma
    }];
  }).sort(ordenarAdequacao).map(({ soma, ...atleta }) => atleta);
}
