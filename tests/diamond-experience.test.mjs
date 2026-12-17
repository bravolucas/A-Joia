import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {visualizarDiamond,aplicarDiamondPreview} from '../src/comum/diamond/visualDiamond.js';
test('prévia exige opt-in explícito e não altera tema salvo',()=>{
 const raiz={dataset:{visual:'classico'}};
 for(const q of ['', '?visualDiamond=0','?visualDiamond=true','?aberturaSeletiva=1'])assert.equal(visualizarDiamond(q),false);
 assert.equal(aplicarDiamondPreview(raiz,'?visualDiamond=1&aberturaSeletiva=1'),true);
 assert.deepEqual(raiz.dataset,{visual:'classico',diamondPreview:'1'});
 assert.equal(aplicarDiamondPreview(raiz,''),false);assert.deepEqual(raiz.dataset,{visual:'classico'});
});
test('contraste das combinações de texto propostas >= 4.5:1',()=>{
 const css=readFileSync(new URL('../src/comum/diamond/DiamondExperience.css',import.meta.url),'utf8');
 const cor=k=>{const m=css.match(new RegExp('--dx-'+k+': (#[0-9a-fA-F]{6});'));assert.ok(m,k);return m[1];};
 const lum=h=>{const a=h.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2];};
 for(const [a,b] of [["texto","fundo"],["secundario","superficie"],["secundario","elevada"],["fundo","acento"],["ouro","superficie"],["positivo","elevada"],["negativo","elevada"],["acento","elevada"]]){const x=lum(cor(a)),y=lum(cor(b));assert.ok((Math.max(x,y)+.05)/(Math.min(x,y)+.05)>=4.5,a+'/'+b);}
});
test('estilos limitados ao piloto do tema diamante e arte local existente',()=>{
 const css=readFileSync(new URL('../src/comum/diamond/DiamondExperience.css',import.meta.url),'utf8');
 const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
 assert.match(app,/import tunel from '\.\.\/arte\/inicio\/tunel-a-joia\.webp'/);
 assert.ok(css.includes('html[data-diamond-preview="1"][data-visual="diamante"]'));
 for(const m of css.matchAll(/url\("([^"]+)"\)/g))assert.ok(readFileSync(new URL(m[1],new URL('../src/comum/diamond/DiamondExperience.css',import.meta.url))).length>0);
});
