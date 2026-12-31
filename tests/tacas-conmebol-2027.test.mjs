import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {LIGAS_SUL_2027} from '../src/dados/ligasSul2027.js';
import {resolverImagemCompeticao,slugCompeticao} from '../src/comum/arteCompeticoes.js';
const dir=new URL('../arte/competicoes/',import.meta.url);
const manifest=JSON.parse(readFileSync(new URL('conmebol-2027-fontes.json',dir),'utf8'));
const imagens=Object.fromEntries(readdirSync(dir).filter(f=>/\.(svg|png|webp)$/.test(f)).map(f=>[f.replace(/\.\w+$/,''),f]));
const nomes=Object.values(LIGAS_SUL_2027).flatMap(({nome,copa})=>[nome,copa]);
test('as 16 competições sul-americanas novas têm estado de cobertura explícito',()=>{
 const registradas=[...manifest.arquivos.map(x=>x.nome),...manifest.pendentes];
 assert.equal(nomes.length,16);
 assert.equal(new Set(registradas).size,16);
 assert.deepEqual([...registradas].sort(),[...nomes].sort());
});
test('cada taça integrada resolve para seu arquivo WebP local e distinto, com procedência e integridade',()=>{
 assert.equal(new Set(manifest.arquivos.map(x=>x.arquivo)).size,manifest.arquivos.length);
 for(const a of manifest.arquivos){
  assert.equal(resolverImagemCompeticao(a.nome,imagens),a.arquivo,a.nome);
  assert.equal(a.arquivo,slugCompeticao(a.nome)+'.webp');
  const bytes=readFileSync(new URL(a.arquivo,dir));
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.equal(createHash('sha256').update(bytes).digest('hex'),a.sha256);
  assert.ok(a.autor&&a.licenca&&a.fonte.startsWith('https://'));
  if(a.tipo==='renderizacao'){
   assert.match(a.autor,/renderização/);
   assert.match(a.licenca,/não verificados/);
  }else assert.ok(a.fonte.startsWith('https://commons.wikimedia.org/wiki/File:'));
  assert.ok(bytes.includes(Buffer.from('VP8X')) || bytes.includes(Buffer.from('VP8L')),a.nome+' não contém WebP com suporte a alpha');
 }
});
test('pendências não usam a imagem de outra competição',()=>{
 for(const nome of manifest.pendentes)assert.equal(resolverImagemCompeticao(nome,imagens),null,nome);
});
test('candidatos sem confirmação ficam fora do resolvedor e possuem integridade',()=>{
 assert.deepEqual(manifest.candidatos.map(c=>c.nome).sort(),[...manifest.pendentes].sort());
 for(const c of manifest.candidatos){
  assert.equal(c.status,'aguarda-referencia');
  assert.equal(c.arquivo,slugCompeticao(c.nome)+'.webp');
  const bytes=readFileSync(new URL('../'+c.pasta+c.arquivo,import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),c.sha256);
 }
});
