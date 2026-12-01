import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const componentes = readFileSync(new URL('../src/comum/components.jsx', import.meta.url), 'utf8');
const rapido = readFileSync(new URL('../src/jogador/ModoRapido.jsx', import.meta.url), 'utf8');

test('anúncio do novo clube preserva opção de pular e conclusão', () => {
  assert.match(componentes, /function AnuncioClube\(/);
  assert.match(componentes, /onClick=\{onConcluir\}/);
  assert.match(componentes, /<ApresentacaoNovoClube|export function ApresentacaoNovoClube/);
});

// A seleção antiga por zonas foi substituída por decisão contextual a pedido do usuário.
// Comportamento e retomada são exercitados em decisao-de-jogo.test.mjs e
// penalti-jogavel.spec.mjs; não exigir uma implementação removida do Modo Rápido.

// As três direções da falta são exercitadas no navegador em
// arena-minigames.spec.mjs, incluindo foco, escolha e callback real.

test('animações da bola respeitam movimento reduzido', () => {
  assert.match(componentes, /prefers-reduced-motion:\s*reduce/);
  assert.match(componentes, /pen-bola-reduzida/);
  assert.match(rapido, /prefers-reduced-motion:\s*reduce/);
});
