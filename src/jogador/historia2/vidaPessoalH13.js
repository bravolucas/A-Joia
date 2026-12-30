// H13 — vida pessoal e livro de movimentos (motor História 2.0). Valores em mil EUR.
// A rotina vale até o atleta trocar. Efeitos pequenos e fixos: ajudam de um lado, cobram do outro.
// A fama guarda 92% de um ano para o outro: +2 por temporada soma cerca de +14 em dez anos.
export const ROTINAS_H13 = Object.freeze([
  {id: 'equilibrada', nome: 'Rotina equilibrada', custo: 0, descricao: 'Sem custo e sem efeito.'},
  {id: 'familia', nome: 'Família por perto', custo: 0.08, moral: 3, fama: -1, descricao: '+3 de estado mental e −1 de fama por temporada.'},
  {id: 'descanso', nome: 'Descanso e disciplina', custo: 0.05, lesao: 0.93, fama: -1, descricao: 'Risco de lesão 7% menor e −1 de fama por temporada.'},
  {id: 'publica', nome: 'Vida pública', custo: 0.1, fama: 2, moral: -1, lesao: 1.05, descricao: '+2 de fama, −1 de estado mental e risco de lesão 5% maior.'},
].map(Object.freeze));
export const MAX_MOVIMENTOS_H13 = 120;
const num = v => (Number.isFinite(v) ? v : 0);
const arred = v => Math.round(v * 1000) / 1000;
const ativo = c => c?.historia2?.motorLiga === 1 && !c.tecnico;

export function rotinaH13(c) {
  return (ativo(c) && ROTINAS_H13.find(r => r.id === c.vidaH13?.id)) || ROTINAS_H13[0];
}
export const custoRotinaH13 = (c, r = rotinaH13(c)) => Math.round(num(c?.contrato?.salario) * r.custo);

export function escolherRotinaH13(c, id) {
  if (!ativo(c) || c.aposentado || !ROTINAS_H13.some(r => r.id === id) || rotinaH13(c).id === id) return c;
  return {...c, vidaH13: {versao: 1, id, desde: c.ano}};
}

/** Registra em `depois` a diferença real de patrimônio em relação a `antes`. Não cria nem retira dinheiro. */
export function movimentarH13(antes, depois, texto) {
  if (!ativo(depois)) return depois;
  const saldo = arred(num(depois.patrimonio)), valor = arred(saldo - num(antes));
  if (!valor) return depois;
  const livro = Array.isArray(depois.livroH13) ? depois.livroH13 : [];
  return {...depois, livroH13: [...livro, {ano: depois.ano, texto, valor, saldo}].slice(-MAX_MOVIMENTOS_H13)};
}

/** Movimentos do mais novo ao mais antigo; `conciliado` acusa dinheiro que mudou fora do livro. */
export function livroH13(c) {
  const livro = Array.isArray(c?.livroH13) ? c.livroH13 : [];
  const passos = livro.every((m, i) => !i || Math.abs(livro[i - 1].saldo + m.valor - m.saldo) < 0.01);
  return {movimentos: [...livro].reverse(), conciliado: !livro.length || (passos && Math.abs(livro.at(-1).saldo - num(c.patrimonio)) < 0.01)};
}
