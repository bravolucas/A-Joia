import {createHash} from 'node:crypto';
import {blobJsonHistoricoIncremental} from '../src/simulacao/serializacaoHistoricaIncremental.js';
import {codificarArquivoHistorico} from '../src/simulacao/arquivoHistoricoGzip.js';
const modo=process.argv[2],escala=Number(process.argv[3]||1);
if(![1,4].includes(escala))throw Error('Escala inválida.');
if(!['original','incremental','gzip-original','gzip-direto'].includes(modo))throw Error('Modo inválido.');
// Fixture sintética, determinística, com a estrutura de edições e atletas.
// Não representa uma carreira real nem mede o consumo no telefone.
const universo={versao:1,anos:Array.from({length:45},(_,i)=>2026+i),atletas:{},edicoes:[]};
for(let i=0;i<10000*escala;i++)universo.atletas[i]={nome:'Atleta '+i,historico:Array.from({length:25},(_,j)=>({ano:2026+j,clube:'Clube '+((i+j)%700),jogos:30+j%12,gols:i%18,assistencias:j%12}))};
for(const ano of universo.anos)universo.edicoes.push({ano,partidas:Array.from({length:5000*escala},(_,i)=>({casa:'Clube '+i%700,fora:'Clube '+(i+11)%700,gols:[i%5,i%3],lances:[{minuto:i%90,autor:i%10000}]}))});
global.gc?.();const inicial=process.memoryUsage(),t=performance.now();
const gzip=modo.startsWith('gzip-');
const registro=gzip?await codificarArquivoHistorico(universo,{limiarBlob:1,compressaoDireta:modo==='gzip-direto'}):null;
if(gzip&&registro.formatoArquivo!=='ajoia-universo-gzip-v1')throw Error('Benchmark não produziu gzip.');
const blob=gzip?registro.dados:modo==='original'?new Blob([JSON.stringify(universo)]):blobJsonHistoricoIncremental(universo).blob;
const ms=Math.round(performance.now()-t),fim=process.memoryUsage(),pico=process.resourceUsage().maxRSS;
const hash=createHash('sha256');
let bytes=0;
for await(const chunk of gzip?blob.stream().pipeThrough(new DecompressionStream('gzip')):blob.stream()){hash.update(chunk);bytes+=chunk.byteLength;}
console.log(JSON.stringify({modo,escala,bytes,bytesBlob:blob.size,sha256:hash.digest('hex'),ms,memoriaInicial:inicial,memoriaFinal:fim,maxRSSKiB:pico}));
