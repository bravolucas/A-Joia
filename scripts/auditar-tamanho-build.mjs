import {readFileSync,readdirSync,statSync,writeFileSync} from 'node:fs';
import {join,relative,resolve} from 'node:path';
import {gzipSync} from 'node:zlib';
const raiz=resolve(process.argv[2]||'dist'),saida=process.argv[3]||'auditoria-build.json';
const manifest=JSON.parse(readFileSync(join(raiz,'.vite/manifest.json'),'utf8'));
const files=(dir)=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(join(dir,e.name)):[join(dir,e.name)]);
const pathInfo=(file)=>{const p=join(raiz,file),b=readFileSync(p);return {arquivo:file,bytes:b.length,gzip:gzipSync(b).length};};
const entradas=Object.entries(manifest).filter(([,v])=>v.isEntry);
const relatorios=entradas.map(([entrada])=>{
 const visitados=new Set(),js=new Set(),css=new Set(),assets=new Set();
 function seguir(k){
  if(visitados.has(k))return;visitados.add(k);
  const m=manifest[k];if(!m)throw Error('Importação ausente no manifesto: '+k);
  if(m.file?.endsWith('.js'))js.add(m.file);
  for(const f of m.css||[])css.add(f);
  for(const f of m.assets||[])assets.add(f);
  for(const i of m.imports||[])seguir(i);
 }
 seguir(entrada);
 const detalhar=s=>[...s].map(pathInfo).sort((a,b)=>b.bytes-a.bytes);
 const soma=s=>s.reduce((n,x)=>n+x.bytes,0);
 const gzip=s=>s.reduce((n,x)=>n+x.gzip,0);
 const j=detalhar(js),c=detalhar(css);
 return {entrada,js:j,css:c,jsBytes:soma(j),jsGzip:gzip(j),cssBytes:soma(c),cssGzip:gzip(c),assetsReferenciados:[...assets],observacao:'Importações estáticas da entrada; referências de imagens não equivalem a downloads efetivos.'};
});
const catalogo=files(raiz).map(p=>({arquivo:relative(raiz,p).replaceAll('\\','/'),bytes:statSync(p).size})).sort((a,b)=>b.bytes-a.bytes);
const grupos={};for(const f of catalogo){const ext=f.arquivo.split('.').at(-1).toLowerCase();grupos[ext]??={arquivos:0,bytes:0};grupos[ext].arquivos++;grupos[ext].bytes+=f.bytes;}
const resultado={entradas:relatorios,totalBytes:catalogo.reduce((n,x)=>n+x.bytes,0),grupos,maioresArquivos:catalogo.slice(0,30)};
writeFileSync(saida,JSON.stringify(resultado,null,2)+'\n');
console.log(JSON.stringify({entradas:relatorios.map(({entrada,jsBytes,jsGzip,cssBytes,cssGzip})=>({entrada,jsBytes,jsGzip,cssBytes,cssGzip})),totalBytes:resultado.totalBytes,grupos},null,2));
