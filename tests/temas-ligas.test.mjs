import test from 'node:test';
import assert from 'node:assert/strict';
import {LIGAS} from '../src/dados/data.js';
import {temaLiga} from '../src/competicoes/temasLigas.js';
import {ARQUIVOS_LOGOS_LIGAS,fonteLogoLiga,imagemLogoLiga} from '../src/competicoes/logosLigas.js';

test('todas as ligas cadastradas possuem identidade visual distinta e imagem de fundo',()=>{
 const ids=new Set();
 for(const [id,l] of Object.entries(LIGAS)){
  const tema=temaLiga(l.nome);
  assert.equal(tema.id,id,l.nome);
  assert.equal(temaLiga('',id).id,id);
  for(const cor of [tema.cor,tema.secundaria,tema.fundo])assert.match(cor,/^#[0-9a-f]{6}$/i);
  assert.ok(tema.motivo&&tema.cena&&tema.sigla,l.nome);
  assert.ok(!ids.has(tema.id));ids.add(tema.id);
 }
});
test('primeira e segunda divisões não compartilham a mesma identidade',()=>{
 for(const [a,b] of [['espanha','espanha2'],['inglaterra','inglaterra2'],['italia','italia2'],['alemanha','alemanha2'],['franca','franca2'],['portugal','portugal2'],['brasileirao','serieB']]){
  assert.notEqual(temaLiga('',a).cor,temaLiga('',b).cor);
  assert.notEqual(temaLiga('',a).fundo,temaLiga('',b).fundo);
 }
 assert.equal(temaLiga('LaLiga EA Sports Hypermotion').id,'espanha2');
 assert.equal(temaLiga('La Liga 2').id,'espanha2');
 assert.equal(temaLiga('Liga desconhecida').id,'liga');
});

test('marcas das ligas reais possuem referência própria; agrupamento genérico utiliza fallback',()=>{
 const ids=Object.keys(LIGAS).filter(id=>id!=='sulamericano');
 assert.equal(Object.keys(ARQUIVOS_LOGOS_LIGAS).length,ids.length);
 const fontes=new Set();
 for(const id of ids){
  const src=imagemLogoLiga(id),fonte=fonteLogoLiga(id);
  assert.ok(src?.startsWith('https://commons.wikimedia.org/wiki/Special:FilePath/'),id);
  assert.ok(fonte?.startsWith('https://commons.wikimedia.org/wiki/File:'),id);
  assert.ok(!fontes.has(fonte),id);fontes.add(fonte);
 }
 assert.equal(imagemLogoLiga('sulamericano'),null);
 assert.equal(imagemLogoLiga('desconhecida'),null);
});
