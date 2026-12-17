import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readdirSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {loadConfigFromFile,build} from 'vite';
test('V12: o build emite imagem Diamond pequena como arquivo, não base64',async()=>{
 const {config}=await loadConfigFromFile({command:'build',mode:'production'},'vite.config.js');
 const regra=config.build.assetsInlineLimit;
 assert.equal(regra('/tmp/arte/diamond/r99-teste-1280.webp'),false);
 assert.equal(regra('/tmp/arte/legado.webp'),undefined);
 const raiz=mkdtempSync(join(tmpdir(),'diamond-build-'));
 try{
  mkdirSync(join(raiz,'arte','diamond'),{recursive:true});
  const bytes=Buffer.from('UklGRk4AAABXRUJQVlA4TEEAAAAv/8SzAAdQmIIUqP8BBW3bMOUPvzuO6H+G//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf//znP/+rAQA=','base64');
  writeFileSync(join(raiz,'arte','diamond','r99-teste-1280.webp'),bytes);
  writeFileSync(join(raiz,'index.html'),'<div id="teste"></div><script type="module" src="/main.js"></script>');
  writeFileSync(join(raiz,'main.js'),"const a=import.meta.glob('./arte/diamond/*.webp',{eager:true,query:'?url',import:'default'});document.getElementById('teste').textContent=Object.values(a)[0];");
  await build({root:raiz,configFile:false,base:'/A-Joia/',logLevel:'silent',build:{assetsInlineLimit:regra}});
  const assets=join(raiz,'dist','assets'),files=readdirSync(assets);
  const img=files.find(n=>/^r99-teste-1280-.*\.webp$/.test(n));assert.ok(img,files.join(','));
  assert.deepEqual(readFileSync(join(assets,img)),bytes);
  const js=files.filter(n=>n.endsWith('.js')).map(n=>readFileSync(join(assets,n),'utf8')).join('');
  assert.ok(js.includes('/A-Joia/assets/'+img));assert.ok(!js.includes('data:image/webp'));
 }finally{rmSync(raiz,{recursive:true,force:true});}
});
