import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, relative, isAbsolute, sep } from 'node:path';
import postcss from 'postcss';

const cssUrl = new URL('../src/comum/diamond/DiamondExperience.css', import.meta.url);
const css = postcss.parse(readFileSync(cssUrl, 'utf8'));
const scope = 'html[data-diamond-preview="1"][data-visual="diamante"]';
const artRoot = fileURLToPath(new URL('../arte/', import.meta.url));
const fallbacks = new Map([
  ['.dx-coluna-trajetoria', 'contents'],
  ['.dx-retrato,.dx-carreira-hero,.dx-tecnico-compacto', 'none'],
]);

test('V12: nenhuma regra visual altera temas existentes fora do opt-in', () => {
  const seen = new Set();
  css.walkRules(rule => {
    const selectors = rule.selectors;
    if (selectors.every(s => s.trim() === scope || s.trim().startsWith(scope + ' '))) return;
    const selector = selectors.map(s => s.trim()).join(',');
    assert.ok(fallbacks.has(selector), 'Seletor fora do piloto: ' + selector);
    assert.equal(rule.nodes.length, 1, selector);
    assert.equal(rule.nodes[0].type, 'decl', selector);
    assert.equal(rule.nodes[0].prop, 'display', selector);
    assert.equal(rule.nodes[0].value, fallbacks.get(selector), selector);
    seen.add(selector);
  });
  assert.deepEqual([...seen].sort(), [...fallbacks.keys()].sort());
});

test('V12: cenarios decorativos usam somente arquivos locais de arte, sem importacao remota', () => {
  css.walkAtRules('import', rule => assert.fail('Importacao CSS proibida no piloto: ' + rule.params));
  let count = 0;
  css.walkDecls(decl => {
    for (const match of decl.value.matchAll(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/gi)) {
      const target = match[2].trim();
      assert.match(target, /^\.\.\/\.\.\/\.\.\/arte\/[a-z0-9_./-]+\.(webp|avif|png|jpe?g)$/i, 'URL nao aprovada: ' + target);
      const local = resolve(fileURLToPath(new URL('.', cssUrl)), target);
      const rel = relative(artRoot, local);
      assert.ok(rel && rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel), target);
      assert.ok(statSync(local).isFile(), target);
      count++;
    }
    assert.equal((decl.value.match(/url\s*\(/gi) || []).length, [...decl.value.matchAll(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/gi)].length, 'URL invalida: ' + decl.value);
  });
  assert.ok(count > 0);
});

test('V12: tokens Diamond têm declaração ou fallback explícito',()=>{
 const declarados=new Set();
 css.walkDecls(/^--dx-/,d=>declarados.add(d.prop));
 css.walkDecls(d=>{
  for(const m of d.value.matchAll(/var\(\s*(--dx-[\w-]+)\s*([,)])/g)){
   assert.ok(declarados.has(m[1])||m[2]===',','Token sem definição nem fallback: '+m[1]);
  }
 });
});
