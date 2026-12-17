import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const dir=process.argv[2]||'comparacao',rel=[];
for(const origem of ['direta','legado'])for(const modo of ['ativo','controle']){
 const x=JSON.parse(readFileSync(join(dir,'f2-'+origem+'-'+modo,'f2.json'),'utf8'));
 assert.equal(x.origem,origem);assert.equal(x.modo,modo);assert.equal(x.anos,10);assert.equal(x.concluido,true);assert.equal(x.temporadas.length,10);
 if(modo==='controle')assert.equal(x.totalAplicados,0);
 rel.push(x);
}
const resumo=rel.map(x=>({origem:x.origem,modo:x.modo,seed:x.seed,temporadasConcluidas:x.temporadas.filter(t=>t.status==='concluida').length,aptos:x.temporadas.reduce((s,t)=>s+(t.aptos||0),0),mesesObservados:x.temporadas.reduce((s,t)=>s+(t.mesesObservados||0),0),atletasTemporadaComCredito:x.totalAplicados,pontos:x.totalPontosMensais,renovacoes:x.renovacoes}));
for(const origem of ['direta','legado']){const a=rel.find(x=>x.origem===origem&&x.modo==='ativo'),b=rel.find(x=>x.origem===origem&&x.modo==='controle');assert.equal(a.seed,b.seed);}
console.log(JSON.stringify(resumo,null,2));writeFileSync('resumo-f2.json',JSON.stringify(resumo,null,2));
assert.ok(rel.filter(x=>x.modo==='ativo').reduce((s,x)=>s+x.totalAplicados,0)>0,'Amostra natural não exercitou crédito: ampliar auditoria, não liberar piloto.');
