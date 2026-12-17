import test from 'node:test';
import assert from 'node:assert/strict';
import {criarCacheRetratos,chaveRetrato} from '../src/comum/cacheRetratos.js';
test('chaves diferenciam identidade, cor, idade e delimitadores',()=>{
 const a={imagem:'x',id:'neutro',aparencia:{modelo:'modelo-01',tom:'original'},grau:0,u:{base:'#123456'}};
 const k=chaveRetrato(a);
 assert.equal(k,chaveRetrato({...a}));
 for(const variante of [{...a,grau:1},{...a,aparencia:{...a.aparencia,modelo:'modelo-02'}},{...a,u:{base:'#abcdef'}},{...a,limparEscudo:true}])assert.notEqual(k,chaveRetrato(variante));
 assert.notEqual(chaveRetrato({...a,imagem:'x|y',id:'z'}),chaveRetrato({...a,imagem:'x',id:'y|z'}));
});
test('trabalhos concorrentes usam uma promessa e falhas permitem nova tentativa',async()=>{
 const c=criarCacheRetratos();let chamadas=0,liberar;
 const p=c.obter('x',()=>{chamadas++;return new Promise(r=>{liberar=r})});
 const q=c.obter('x',()=>{throw Error('duplicado')});
 assert.equal(p,q);await Promise.resolve();assert.equal(chamadas,1);liberar('imagem');assert.equal(await p,'imagem');
 assert.equal(await c.obter('x',()=>{throw Error('cache perdido')}),'imagem');
 await assert.rejects(c.obter('erro',()=>{throw Error('falha')}),/falha/);
 assert.equal(await c.obter('erro',()=> 'recuperado'),'recuperado');
});
test('limita memória e quantidade, priorizando itens acessados recentemente',async()=>{
 const c=criarCacheRetratos({limite:2,maxBytes:12});
 await c.obter('a',()=> 'aaa');await c.obter('b',()=> 'bbb');await c.obter('a',()=> 'erro');
 await c.obter('c',()=> 'ccc');
 assert.deepEqual(c.estado(),{prontos:2,pendentes:0,bytes:12});
 assert.equal(await c.obter('a',()=> 'erro'),'aaa');
 assert.equal(await c.obter('b',()=> 'novo'),'novo');
 assert.ok(c.estado().bytes<=12);
 const grande='x'.repeat(20);await c.obter('grande',()=>grande);
 assert.equal(await c.obter('grande',()=> 'novo'),'novo');
});
