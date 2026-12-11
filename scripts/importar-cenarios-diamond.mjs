// Importação local de um lote EXTRAÍDO fora do repositório.
// Uso: node scripts/importar-cenarios-diamond.mjs /caminho/lote --aplicar
// Sem --aplicar, verifica as condições sem escrever arquivos.
// O responsável deve revisar e preencher fichas-pendentes.json antes da importação.
import {readFileSync,writeFileSync,existsSync,readdirSync,mkdirSync,copyFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {dimensoesWebP} from './dimensoes-webp.mjs';
const raiz=fileURLToPath(new URL('../arte/diamond/',import.meta.url));
const origem=resolve(process.argv[2]||'.'),aplicar=process.argv.includes('--aplicar');
assert.ok(process.argv[2]&&!process.argv[2].startsWith('--'),'Informe o diretório extraído do lote');
const lote=JSON.parse(readFileSync(join(origem,'fichas-pendentes.json'),'utf8'));
const manifesto=JSON.parse(readFileSync(join(raiz,'manifesto.json'),'utf8'));
assert.ok(Array.isArray(lote.imagens)&&lote.imagens.length>0&&Array.isArray(manifesto.imagens));
const nomes=new Set(),grupos=new Map(),pendentes=[];
for(const f of lote.imagens){
 const nome=f.arquivo,m=/^(r\d{2}-[a-z0-9-]+)-(1280|768)\.webp$/.exec(nome);
 assert.ok(m,'Nome inválido: '+nome);assert.ok(!nomes.has(nome),'Duplicado: '+nome);nomes.add(nome);
 const tamanhos=grupos.get(m[1])||new Set();tamanhos.add(m[2]);grupos.set(m[1],tamanhos);
 const arquivo=join(origem,'arte','diamond',nome),bytes=readFileSync(arquivo);
 const largura=Number(m[2]),altura=largura===1280?720:432;
 assert.deepEqual(dimensoesWebP(bytes),[largura,altura],'Dimensões divergentes: '+nome);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),f.sha256,'Hash divergente: '+nome);
 assert.ok(!manifesto.imagens.some(x=>x.arquivo===nome)&&!existsSync(join(raiz,nome)),'Não sobrescrever: '+nome);
 const revisada=f.distribuicaoPublicaRevisada===true&&f.usoNoJogoRevisado===true&&
 ['origem','referencia','termos','transformacoes','responsavelRevisao','dataRevisao'].every(k=>typeof f[k]==='string'&&f[k].trim()&&!/pendente/i.test(f[k]))&&
 ['original-gerada','original-propria','licenca-verificada'].includes(f.categoria)&&
 /^\d{4}-\d{2}-\d{2}$/.test(f.dataRevisao);
 if(!revisada)pendentes.push(nome);
}
for(const [id,tamanhos] of grupos)assert.ok(tamanhos.has('1280')&&tamanhos.has('768')&&tamanhos.size===2,'Par incompleto: '+id);
const recebidos=readdirSync(join(origem,'arte','diamond')).filter(n=>/\.(webp|png|jpe?g|avif|gif|svg)$/i.test(n));
assert.deepEqual(recebidos.sort(),[...nomes].sort(),'Arquivos sem ficha ou ausentes');
console.log(JSON.stringify({arquivos:nomes.size,cenarios:grupos.size,revisaoPendente:pendentes,aplicar},null,2));
if(!aplicar)process.exit(0);
assert.equal(pendentes.length,0,'Revisão de procedência obrigatória; nenhum arquivo foi copiado');
mkdirSync(raiz,{recursive:true});
for(const nome of nomes)copyFileSync(join(origem,'arte','diamond',nome),join(raiz,nome));
writeFileSync(join(raiz,'manifesto.json'),JSON.stringify({...manifesto,imagens:[...manifesto.imagens,...lote.imagens]},null,2)+'\n');
console.log('Lote importado localmente. Execute os testes de direitos e cenários antes de criar um commit. Nenhuma publicação automática.');
