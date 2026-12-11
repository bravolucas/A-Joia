import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ICONES} from '../src/comum/icones.js';
import {ICONES_MENU} from '../src/comum/iconesMenu.js';
test('ícones da abertura mantêm o SVG original e cobrem os modos exibidos',()=>{
 const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
 const usados=[...app.matchAll(/icone="([^"]+)"/g)].map(m=>m[1]);
 assert.ok(usados.length>0);
 for(const k of usados){assert.ok(ICONES_MENU[k],k);assert.equal(ICONES_MENU[k],ICONES[k]);}
 assert.deepEqual(Object.keys(ICONES_MENU).sort(),[...new Set(usados)].sort());
});
