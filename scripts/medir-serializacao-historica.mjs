import {createHash} from 'node:crypto';
import {blobJsonHistoricoIncremental} from '../src/simulacao/serializacaoHistoricaIncremental.js';
const modo=process.argv[2];
if(!['original','incremental'].includes(modo))throw Error('Modo inválido.');
// Fixture sintética, determinística, com a estrutura de edições e atletas.
// Não representa uma carreira real nem mede o consumo no telefone.
const universo={versao:1,anos:Array.from({length:45},(_,i)=>2026+i),atletas:{},edicoes:[]};
for(let i=0;i<10000;i++)universo.atletas[i]={nome:'Atleta '+i,historico:Array.from({length:25},(_,j)=>({ano:2026+j,clube:'Clube '+((i+j)%700),jogos:30+j%12,gols:i%18,assistencias:j%12}))};
for(const ano of universo.anos)universo.edicoes.push({ano,partidas:Array.from({length:5000},(_,i)=>({casa:'Clube '+i%700,fora:'Clube '+(i+11)%700,gols:[i%5,i%3],lances:[{minuto:i%90,autor:i%10000}]}))});
global.gc?.();const inicial=process.memoryUsage(),t=performance.now();
const blob=modo==='original'?new Blob([JSON.stringify(universo)]):blobJsonHistoricoIncremental(universo).blob;
const ms=Math.round(performance.now()-t),fim=process.memoryUsage();
const hash=createHash('sha256');for await(const chunk of blob.stream())hash.update(chunk);
console.log(JSON.stringify({modo,bytes:blob.size,sha256:hash.digest('hex'),ms,memoriaInicial:inicial,memoriaFinal:fim,maxRSSKiB:process.resourceUsage().maxRSS}));
