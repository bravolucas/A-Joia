import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,copyFileSync,readdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
// Imagens sintéticas de cor sólida, exclusivamente para testes.
const amostras={1280:'UklGRk4AAABXRUJQVlA4TEEAAAAv/8SzAAdQmIIUqP8BBW3bMOUPvzuO6H+G//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf//znP/+rAQA=',768:'UklGRjQAAABXRUJQVlA4TCgAAAAv/8JrAAdQmIIUqP8BBW3bMOUPvzuO6H+G//znP//5z3/+85///C8C'};
test('importador valida lote completo, bloqueia revisão pendente e protege manifesto',()=>{
 const tmp=mkdtempSync(join(tmpdir(),'diamond-import-'));
 try{
  const scripts=join(tmp,'repo','scripts'),dest=join(tmp,'repo','arte','diamond'),origem=join(tmp,'lote'),arte=join(origem,'arte','diamond');
  for(const p of [scripts,dest,arte])mkdirSync(p,{recursive:true});
  for(const n of ['importar-cenarios-diamond.mjs','dimensoes-webp.mjs'])copyFileSync(new URL('../scripts/'+n,import.meta.url),join(scripts,n));
  const manifesto=join(dest,'manifesto.json'),ficha=join(origem,'fichas-pendentes.json');
  writeFileSync(manifesto,JSON.stringify({versao:1,imagens:[]}));
  const imagens=Object.entries(amostras).map(([n,b])=>{const arquivo='r99-teste-'+n+'.webp',bytes=Buffer.from(b,'base64');writeFileSync(join(arte,arquivo),bytes);return {arquivo,sha256:createHash('sha256').update(bytes).digest('hex'),origem:'Amostra sintética de teste',referencia:'fixture',categoria:'original-propria',termos:'Somente teste isolado',transformacoes:'Cor sólida',dataRevisao:'',responsavelRevisao:'',distribuicaoPublicaRevisada:false,usoNoJogoRevisado:false};});
  const salvar=()=>writeFileSync(ficha,JSON.stringify({imagens}));salvar();
  const executar=(...args)=>spawnSync(process.execPath,[join(scripts,'importar-cenarios-diamond.mjs'),origem,...args],{encoding:'utf8'});
  const sim=executar();assert.equal(sim.status,0,sim.stderr);assert.equal(JSON.parse(sim.stdout).revisaoPendente.length,2);
  assert.notEqual(executar('--aplicar').status,0);assert.deepEqual(readdirSync(dest),['manifesto.json']);
  // Revisão fictícia apenas da fixture, jamais dos cenários reais.
  for(const f of imagens)Object.assign(f,{dataRevisao:'2026-12-11',responsavelRevisao:'Fixture automatizada',distribuicaoPublicaRevisada:true,usoNoJogoRevisado:true});
  salvar();
  const original=imagens[0].sha256;imagens[0].sha256='0'.repeat(64);salvar();assert.notEqual(executar('--aplicar').status,0);assert.deepEqual(readdirSync(dest),['manifesto.json']);
  imagens[0].sha256=original;salvar();
  const r=executar('--aplicar');assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(readFileSync(manifesto,'utf8')).imagens.length,2);assert.equal(readdirSync(dest).length,3);
  assert.notEqual(executar('--aplicar').status,0);
 }finally{rmSync(tmp,{recursive:true,force:true});}
});
