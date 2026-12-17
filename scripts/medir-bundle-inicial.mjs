import fs from 'node:fs';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
function medir(dir){
 const m=JSON.parse(fs.readFileSync(path.join(dir,'.vite/manifest.json'),'utf8'));
 const entradas=Object.keys(m).filter(k=>m[k].isEntry);
 if(!entradas.length)throw Error('Manifest sem entrada.');
 const visitados=new Set(),js=new Set(),css=new Set();
 function visitar(k){
  if(visitados.has(k))return;visitados.add(k);
  const c=m[k];if(!c)throw Error('Import estático ausente: '+k);
  if(c.file.endsWith('.js'))js.add(c.file);
  for(const f of c.css||[])css.add(f);
  for(const i of c.imports||[])visitar(i);
 }
 for(const k of entradas)visitar(k);
 const medirArquivos=s=>[...s].map(f=>{const b=fs.readFileSync(path.join(dir,f));return {arquivo:f,bytes:b.length,gzip:gzipSync(b).length};});
 const a=medirArquivos(js),b=medirArquivos(css),soma=(v,k)=>v.reduce((n,x)=>n+x[k],0);
 return {js:a,css:b,totalJS:soma(a,'bytes'),gzipJS:soma(a,'gzip'),totalCSS:soma(b,'bytes'),gzipCSS:soma(b,'gzip')};
}
const original=medir(process.argv[2]),novo=medir(process.argv[3]);
console.log(JSON.stringify({original,novo,reducaoJS:1-novo.totalJS/original.totalJS,reducaoGzipJS:1-novo.gzipJS/original.gzipJS,observacao:'Fechamento de imports estáticos; não é tempo de rede nem memória de aparelho físico.'},null,2));
