import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const raiz=process.argv[2]||'auditoria',modelos=['controle','equilibrado','equilibrado-folha'],origens=['direta','legado'],sementes=['universo-validacao-I','universo-validacao-J'];
const pares=[];
const media=(a,k)=>a.reduce((s,r)=>s+r[k],0)/a.length;
function ler(origem,modelo,semente){
 const arquivo=path.join(raiz,'formacao-'+origem+'-'+modelo+'-'+semente,'carreira.log');
 const linhas=fs.readFileSync(arquivo,'utf8').split(/\r?\n/);
 const objetos=linhas.filter(x=>/^\s*(?:#\s*)?\{"/.test(x)).map(x=>JSON.parse(x.slice(x.indexOf('{'))));
 const codigo='F'+semente.at(-1)+(origem==='direta'?'D':'L')+'-AUD26';
 const sementesRegistradas=objetos.filter(x=>x.sementeEfetiva);assert.equal(sementesRegistradas.length,1,'semente duplicada ou ausente: '+arquivo);
 const sem=sementesRegistradas[0];assert.equal(sem.sementeEfetiva,codigo);assert.equal(sem.sementeSolicitada,semente);assert.equal(sem.origem,origem);
 assert.ok(linhas.some(l=>/^# fail 0\s*$/.test(l.trim())),'execução sem confirmação de zero falhas: '+arquivo);
 const anuais=objetos.filter(x=>x.origem===codigo&&Number.isFinite(x.ovrMedio)),diagnosticos=objetos.filter(x=>x.diagnosticoFormacao).map(x=>x.diagnosticoFormacao);
 assert.equal(anuais.length,45);assert.equal(diagnosticos.length,45);
 for(let i=0;i<45;i++){assert.equal(anuais[i].ano,anuais[0].ano+i);assert.equal(diagnosticos[i].ano,anuais[i].ano);}
 const metricas=anuais.map((a,i)=>({ano:a.ano,ovr:a.ovrMedio,top11:diagnosticos[i].top11.media,elite:diagnosticos[i].formados.elite,divida:diagnosticos[i].dividaAcimaReceita,dividaTotal:a.dividaTotal,folha:a.folhaSobreReceita,populacao:a.ativos,idade:a.idadeMedia,saveBytes:a.bytes,arquivoOriginal:a.arquivoOriginal,arquivoCompactado:a.arquivoCompactado}));
 for(const m of metricas)assert.ok(Object.values(m).every(Number.isFinite));
 const ultima=metricas.at(-1),cinco=metricas.slice(-5);
 return {codigo,primeiroAno:metricas[0].ano,ultima,ultimas5:Object.fromEntries(Object.keys(ultima).filter(k=>k!=='ano').map(k=>[k,media(cinco,k)]))};
}
for(const origem of origens)for(const semente of sementes)pares.push({origem,semente,modelos:Object.fromEntries(modelos.map(m=>[m,ler(origem,m,semente)]))});
for(const p of pares){const c=p.modelos.controle;for(const m of modelos){assert.equal(p.modelos[m].primeiroAno,c.primeiroAno,'edições iniciais não pareadas');assert.equal(p.modelos[m].ultima.ano,c.ultima.ano,'edições finais não pareadas');}}
const agregado=Object.fromEntries(modelos.map(m=>[m,Object.fromEntries(['ultima','ultimas5'].map(k=>[k,Object.fromEntries(['ovr','top11','elite','divida','dividaTotal','folha','populacao','idade','saveBytes','arquivoOriginal','arquivoCompactado'].map(f=>[f,media(pares.map(p=>p.modelos[m][k]),f)]))]))]));
const c=agregado.controle.ultimas5,criterios={};
for(const modelo of modelos.slice(1)){
 const m=agregado[modelo].ultimas5;
 criterios[modelo]={ovr: m.ovr>=c.ovr+1,top11:m.top11>=c.top11,elite:m.elite>=.8*c.elite&&m.elite<=1.25*c.elite,divida:m.divida<=c.divida,dividaTotal:m.dividaTotal<=c.dividaTotal,folha:m.folha<=c.folha,pares:pares.every(p=>{const a=p.modelos.controle.ultimas5,b=p.modelos[modelo].ultimas5;return b.ovr>=a.ovr&&b.divida<=a.divida&&b.dividaTotal<=a.dividaTotal;})};
}
console.log(JSON.stringify({temporadas:45*pares.length*modelos.length,pares,agregado,criterios,criterioExperimental:Object.fromEntries(Object.entries(criterios).map(([k,v])=>[k,Object.values(v).every(Boolean)])),publicacaoAutorizada:false},null,2));
