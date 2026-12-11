import { perfilAtletaHistoria, atributoEscala20Historia } from './perfilAtletaHistoria.js';
import { normalizarPosicao } from './profundidadeElenco.js';
import { podeAtuarNaVaga } from './escalacaoApta.js';

const papel = (id, nome, posicoes, pesos) => Object.freeze({
  id, nome, posicoes: Object.freeze(posicoes), pesos: Object.freeze(pesos)
});

// Pesos do A JOIA para adequação à função. Cada conjunto soma 100.
export const FUNCOES_F1 = Object.freeze([
  papel('goleiro', 'Goleiro', ['GOL'], { reflexos: 36, posicionamento: 28, agilidade: 15, concentracao: 12, decisao: 9 }),
  papel('zagueiro', 'Zagueiro de cobertura', ['ZAG'], { posicionamento: 30, desarme: 26, velocidade: 18, concentracao: 16, forca: 10 }),
  papel('lateral', 'Lateral de apoio', ['LD', 'LE'], { resistencia: 26, cruzamento: 24, velocidade: 18, desarme: 16, passe: 10, posicionamento: 6 }),
  papel('volante', 'Volante de proteção', ['VOL', 'MC'], { posicionamento: 27, desarme: 25, decisao: 20, passe: 15, resistencia: 8, forca: 5 }),
  papel('organizador', 'Organizador', ['MC', 'MEI', 'VOL'], { passe: 31, visao: 29, decisao: 20, compostura: 13, drible: 7 }),
  papel('ponta', 'Ponta de profundidade', ['PD', 'PE'], { velocidade: 30, drible: 29, agilidade: 19, cruzamento: 14, finalizacao: 8 }),
  papel('finalizador', 'Finalizador', ['ATA'], { finalizacao: 40, posicionamento: 26, compostura: 20, decisao: 9, forca: 5 })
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
