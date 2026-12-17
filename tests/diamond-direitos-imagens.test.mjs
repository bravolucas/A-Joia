import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const raiz=fileURLToPath(new URL('../arte/diamond/',import.meta.url));
const manifesto=JSON.parse(readFileSync(join(raiz,'manifesto.json'),'utf8'));
const listar=(p)=>readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?listar(join(p,e.name)):[join(p,e.name)]);
test('novas imagens Diamond possuem ficha de origem, revisão de uso e hash correspondente',()=>{
 const arquivos=listar(raiz).filter(p=>/\.(png|jpe?g|webp|avif|gif|svg)$/i.test(p)).map(p=>p.slice(raiz.length).replaceAll('\\','/')).sort();
 const fichas=manifesto.imagens;assert.ok(Array.isArray(fichas));
 assert.deepEqual(fichas.map(x=>x.arquivo).sort(),arquivos);
 for(const x of fichas){
  assert.ok(x.arquivo&&!x.arquivo.includes('..')&&!x.arquivo.startsWith('/'));
  for(const k of ['origem','referencia','termos','dataRevisao','responsavelRevisao','transformacoes'])assert.ok(typeof x[k]==='string'&&x[k].trim(),x.arquivo+': '+k);
  assert.ok(['original-gerada','original-propria','licenca-verificada'].includes(x.categoria));
  assert.equal(x.distribuicaoPublicaRevisada,true,x.arquivo);
  assert.equal(x.usoNoJogoRevisado,true,x.arquivo);
  assert.match(x.sha256,/^[a-f0-9]{64}$/);
  assert.equal(createHash('sha256').update(readFileSync(join(raiz,x.arquivo))).digest('hex'),x.sha256);
 }
});
