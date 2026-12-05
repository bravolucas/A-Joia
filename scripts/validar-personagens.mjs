import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {POSES_OBRIGATORIAS,idIdentidadeValido} from '../src/comum/identidadesCinematicas.js';
import {fileURLToPath} from 'node:url';
import {MODELOS_CALIBRADOS,calibracaoIdentidade,enquadramentoIdentidade} from '../src/comum/calibracaoIdentidades.js';
import {IDS_BIBLIOTECA} from '../src/comum/posesCinematicas.js';
const dir=fileURLToPath(new URL('../arte/jornada/personagens/',import.meta.url));
const errors=[];
const files=existsSync(dir)?readdirSync(dir):[];
function validarArquivo(file,b){
 if(b.length<30||b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP'||b.readUInt32LE(4)!==b.length-8){errors.push(file+': WebP inválido');return;}
 let alpha=false,width=0,height=0,offset=12;
 while(offset+8<=b.length){
   const type=b.toString('ascii',offset,offset+4),size=b.readUInt32LE(offset+4),start=offset+8;
   if(start+size>b.length){errors.push(file+': bloco truncado');break;}
   if(type==='VP8X'&&size>=10){alpha=Boolean(b[start]&16);width=1+b.readUIntLE(start+4,3);height=1+b.readUIntLE(start+7,3);}
   offset=start+size+(size%2);
 }
 if(!alpha||width!==720||height!==768)errors.push(file+': esperado WebP RGBA de 720×768');
}
// Conferir originais e cada identidade adicional. Nenhum pacote parcial é aceito.
const hashes=new Map();
let quantidade=0;
function verificar(path,rotulo){
 if(!existsSync(path)){errors.push(rotulo+': ausente');return;}
 const bytes=readFileSync(path);validarArquivo(rotulo,bytes);
 const hash=createHash('sha256').update(bytes).digest('hex');
 if(hashes.has(hash)&&rotulo.includes('/'))errors.push(rotulo+': imagem duplicada de '+hashes.get(hash));
 else hashes.set(hash,rotulo);
 quantidade++;
}
for(const id of IDS_BIBLIOTECA)verificar(join(dir,id+'.webp'),id+'.webp');
const raiz=join(dir,'identidades');
const modelos=existsSync(raiz)?readdirSync(raiz,{withFileTypes:true}).filter(x=>x.isDirectory()):[];
// Detectar remoção acidental de um pacote já liberado, inclusive da pasta inteira.
for(const id of MODELOS_CALIBRADOS)if(!modelos.some(m=>m.name===id))errors.push(id+': pacote calibrado ausente');
const retanguloValido=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isFinite)&&r[0]>=0&&r[1]>=0&&r[2]<=720&&r[3]<=768&&r[2]>r[0]&&r[3]>r[1];
for(const modelo of modelos){
 if(!idIdentidadeValido(modelo.name)){errors.push(modelo.name+': identificador inválido');continue;}
 const pasta=join(raiz,modelo.name),nomes=readdirSync(pasta);
 for(const pose of POSES_OBRIGATORIAS){
  const rotulo=modelo.name+'/'+pose;
  verificar(join(pasta,pose+'.webp'),rotulo+'.webp');
  const cal=calibracaoIdentidade(modelo.name,pose);
  if(!cal){errors.push(rotulo+': sem calibração individual');continue;}
  if(!retanguloValido(cal.cabelo)||(cal.tecido&&!retanguloValido(cal.tecido))){errors.push(rotulo+': região de cabelo/tecido inválida');continue;}
  if(cal.escudo){const [x,y,w,h]=cal.escudo;if(!retanguloValido([x-w/2,y-h/2,x+w/2,y+h/2]))errors.push(rotulo+': escudo fora do recorte');}
  const q=enquadramentoIdentidade(cal);
  if(!q||!retanguloValido([q.x,q.y,q.x+q.largura,q.y+q.altura])||q.x>cal.cabelo[0]||q.y>cal.cabelo[1]||q.x+q.largura<cal.cabelo[2]||q.y+q.altura<cal.cabelo[3])errors.push(rotulo+': enquadramento inválido');
 }
 for(const nome of nomes)if(nome.endsWith('.webp')&&!POSES_OBRIGATORIAS.includes(nome.slice(0,-5)))errors.push(modelo.name+'/'+nome+': pose sem correspondência no catálogo');
}
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
else console.log(quantidade+' recortes WebP conferidos; '+modelos.length+' identidades adicionais completas.');
