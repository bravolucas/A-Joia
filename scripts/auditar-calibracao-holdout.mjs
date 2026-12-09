import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {taxasPartidaTecnico,probabilidadesMotorTecnico} from '../src/simulacao/motorPartidaTecnico.js';
const pasta=process.argv[2]||'/tmp/calibracao-historia';
const configs={alemanha:{codigo:'D1',n:306,clubes:18,baseV1:1.56,mandoV1:.17},espanha:{codigo:'SP1',n:380,clubes:20,baseV1:1.24,mandoV1:.16}};
const edicoes=['2223','2324','2425','2526'];
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function csvLinha(s){const r=[];let campo='',aspas=false;for(let i=0;i<s.length;i++){const x=s[i];if(x==='"'){if(aspas&&s[i+1]==='"'){campo+='"';i++;}else aspas=!aspas;}else if(x===','&&!aspas){r.push(campo.trim());campo='';}else campo+=x;}assert.equal(aspas,false,'CSV com aspas não fechadas');r.push(campo.trim());return r;}
function ler(liga,cfg,edicao){
 const path=pasta+'/'+edicao+'-'+cfg.codigo+'.csv',raw=fs.readFileSync(path),linhas=raw.toString('latin1').replace(/^\uFEFF|^ï»¿/,'').split(/\r?\n/).filter(x=>x.trim());
 const col=csvLinha(linhas.shift()),ix=Object.fromEntries(['Date','HomeTeam','AwayTeam','FTHG','FTAG'].map(k=>[k,col.indexOf(k)]));assert.ok(Object.values(ix).every(i=>i>=0),'Colunas ausentes');
 const partidas=linhas.map(csvLinha).filter(r=>r[ix.HomeTeam]||r[ix.AwayTeam]).map(r=>{
  const [d,m,y]=r[ix.Date].split('/').map(Number),ano=y<100?2000+y:y,data=Date.UTC(ano,m-1,d),a=r[ix.HomeTeam],b=r[ix.AwayTeam],x=Number(r[ix.FTHG]),z=Number(r[ix.FTAG]);
  assert.ok(a&&b&&a!==b&&Number.isFinite(data)&&String(r[ix.FTHG]).trim()!==''&&String(r[ix.FTAG]).trim()!==''&&Number.isInteger(x)&&Number.isInteger(z)&&x>=0&&z>=0);
  assert.ok(ano===2000+Number(edicao.slice(0,2))||ano===2000+Number(edicao.slice(2)));
  return {data,a,b,x,z};
 }).sort((a,b)=>a.data-b.data||a.a.localeCompare(b.a));
 assert.equal(partidas.length,cfg.n,liga+' '+edicao+' incompleta');assert.equal(new Set(partidas.map(j=>JSON.stringify([j.a,j.b]))).size,cfg.n);
 const clubes=new Set(partidas.flatMap(j=>[j.a,j.b]));assert.equal(clubes.size,cfg.clubes);
 for(const n of clubes){assert.equal(partidas.filter(j=>j.a===n).length,cfg.clubes-1);assert.equal(partidas.filter(j=>j.b===n).length,cfg.clubes-1);}
 return {partidas,sha256:createHash('sha256').update(raw).digest('hex')};
}
function probs(a,b){const dist=l=>{const p=[Math.exp(-l)];for(let i=1;i<=30;i++)p.push(p[i-1]*l/i);return p;};const pa=dist(a),pb=dist(b),r=[0,0,0];for(let i=0;i<pa.length;i++)for(let j=0;j<pb.length;j++)r[i>j?0:i===j?1:2]+=pa[i]*pb[j];const total=r.reduce((a,b)=>a+b,0);return r.map(v=>v/total);}
const asArray=p=>[p.vitoria,p.empate,p.derrota];
function estat(rows,key){const n=rows.length,avg=fn=>rows.reduce((s,j)=>s+fn(j),0)/n;return {n,brier:avg(j=>j[key].p.reduce((s,v,i)=>s+(v-Number(i===j.r))**2,0)),logLoss:avg(j=>-Math.log(Math.max(1e-15,j[key].p[j.r]))),acerto:avg(j=>Number(j[key].p.indexOf(Math.max(...j[key].p))===j.r)),wdlPrevisto:[0,1,2].map(i=>avg(j=>j[key].p[i])),wdlReal:[0,1,2].map(i=>avg(j=>Number(j.r===i))),golsPrevistos:avg(j=>j[key].taxas.pro+j[key].taxas.contra),golsReais:avg(j=>j.x+j.z)};}
function rng(seed){let x=seed;return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296;};}
function intervalo(rows){
 const grupos=Object.values(Object.groupBy(rows,j=>Math.floor(j.data/(7*86400000))));const r=rng(2526),amostras=[];
 for(let i=0;i<2000;i++){let s=0,n=0;for(let k=0;k<grupos.length;k++){const g=grupos[Math.floor(r()*grupos.length)];for(const j of g){s+=Math.log(j.original.p[j.r])-Math.log(j.v2.p[j.r]);n++;}}amostras.push(s/n);}
 amostras.sort((a,b)=>a-b);return [amostras[50],amostras[1949]];
}
for(const [liga,cfg] of Object.entries(configs)){
 const elo=new Map(),rows=[],hashes={};let anterior=-Infinity;
 for(const edicao of edicoes){
  for(const [n,v] of elo)elo.set(n,1500+(v-1500)*.8);
  const {partidas,sha256}=ler(liga,cfg,edicao);hashes[edicao]=sha256;
  for(let i=0;i<partidas.length;){
   const data=partidas[i].data,lote=[];assert.ok(data>anterior);anterior=data;
   while(i<partidas.length&&partidas[i].data===data)lote.push(partidas[i++]);
   const deltas=new Map();
   for(const j of lote){
    const ea=elo.get(j.a)??1500,eb=elo.get(j.b)??1500,a={forca:clamp(70+(ea-1500)/20,10,99)},b={forca:clamp(70+(eb-1500)/20,10,99)};
    const r=j.x>j.z?0:j.x===j.z?1:2;
    if(edicao==='2526'){
     const original={taxas:taxasPartidaTecnico(a,b,.13),p:asArray(probabilidadesMotorTecnico(a,b,.13))};
     const t1={pro:clamp(cfg.baseV1*Math.exp(.025*(a.forca-b.forca)+cfg.mandoV1),.16,5.5),contra:clamp(cfg.baseV1*Math.exp(-.025*(a.forca-b.forca)-cfg.mandoV1),.16,5.5)};
     const v1={taxas:t1,p:probs(t1.pro,t1.contra)};
     const v2={taxas:taxasPartidaTecnico({...a,calibracaoHistoria:liga},b,.13),p:asArray(probabilidadesMotorTecnico({...a,calibracaoHistoria:liga},b,.13))};
     rows.push({...j,r,original,v1,v2});
    }
    const esperado=1/(1+10**((eb-ea-50)/400)),delta=24*([1,.5,0][r]-esperado);deltas.set(j.a,(deltas.get(j.a)||0)+delta);deltas.set(j.b,(deltas.get(j.b)||0)-delta);
   }
   for(const [n,d] of deltas)elo.set(n,(elo.get(n)??1500)+d);
  }
 }
 assert.equal(rows.length,cfg.n);
 const original=estat(rows,'original'),v1=estat(rows,'v1'),v2=estat(rows,'v2'),ic=intervalo(rows);
 const erroWDL=x=>x.wdlPrevisto.reduce((s,p,i)=>s+Math.abs(p-x.wdlReal[i]),0)/3;
 const erroGols=x=>Math.abs(x.golsPrevistos-x.golsReais);
 const aprovado=v2.brier<original.brier&&v2.logLoss<original.logLoss&&erroWDL(v2)<=erroWDL(original)&&erroGols(v2)<=erroGols(original)&&ic[1]<0;
 console.log(JSON.stringify({holdout:{liga,edicao:'2025/26',hashes,original,v1,v2,deltaLogLossIC95Semanas:ic,criterioProxyAprovado:aprovado,publicacaoAutorizada:false}}));
}
