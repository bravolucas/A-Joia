import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const total=(xs,f)=>xs.reduce((n,x)=>n+f(x),0);
const numero=(x,k)=>{assert.ok(Number.isFinite(x[k]),`Indicador ausente: ${k}`);return x[k];};
function fechamentos(r){
 assert.equal(r.concluido,true,'Auditoria incompleta');
 const m=new Map();for(const x of r.fotografias){if(!['fechamento','fechamento-desempregado'].includes(x.etapa))continue;assert.ok(!m.has(x.ano),'Ano duplicado');m.set(x.ano,x);}
 assert.equal(m.size,r.anos,'Quantidade de fechamentos divergente');return m;
}
function indexar(f){const m=new Map();for(const c of f.clubes){assert.ok(c.clube&&!m.has(c.clube),'Clube ausente ou duplicado');m.set(c.clube,c);}return m;}
function indicadores(cs){
 const deficit=cs.filter(c=>numero(c,'profissionais')<22);
 const semMargem=c=>Number.isFinite(c.margem)&&c.margem<=0;
 return {clubes:cs.length,profissionais:total(cs,c=>numero(c,'profissionais')),abaixo22:deficit.length,abaixo11:cs.filter(c=>c.profissionais<11).length,abaixo7:cs.filter(c=>c.profissionais<7).length,vagasNumericas:total(cs,c=>Math.max(0,22-c.profissionais)),vagasPosicionais:total(cs,c=>numero(c,'carenciaPosicional')),deficitSemMargem:deficit.filter(semMargem).length,deficitComMargem:deficit.filter(c=>Number.isFinite(c.margem)&&c.margem>0).length,deficitMargemDesconhecida:deficit.filter(c=>!Number.isFinite(c.margem)).length,clubesEndividados:cs.filter(c=>Number.isFinite(c.divida)&&c.divida>0).length,dividasDesconhecidas:cs.filter(c=>!Number.isFinite(c.divida)).length,dividaConhecida:total(cs,c=>Number.isFinite(c.divida)?c.divida:0)};
}
function mercado(f){return {livres:numero(f.mercado,'livres'),emprestimosAtivos:numero(f.mercado,'emprestimosAtivos'),candidatosAcademia:numero(f.mercado,'candidatosAcademia'),duplicadosProfissionais:f.duplicados.profissionais.length,duplicadosAcademia:f.duplicados.academia.length};}
const diferenca=(a,b)=>Object.fromEntries(Object.keys(a).map(k=>[k,b[k]-a[k]]));
const par=(antes,depois)=>({antes,depois,delta:diferenca(antes,depois)});
export function compararAuditorias(a,b){
 for(const k of ['origem','seed','anos'])assert.equal(a[k],b[k],`Auditorias incompatíveis: ${k}`);
 const ma=fechamentos(a),mb=fechamentos(b),linhas=[];
 assert.deepEqual([...ma.keys()].sort(),[...mb.keys()].sort(),'Anos divergentes');
 for(const [ano,x] of [...ma.entries()].sort((a,b)=>a[0]-b[0])){
  const y=mb.get(ano),ax=indexar(x),by=indexar(y);
  assert.deepEqual([...ax.keys()].sort(),[...by.keys()].sort(),'Catálogos de clubes divergentes');
  const comuns=[...ax.keys()].filter(k=>ax.get(k).controlado===false&&by.get(k).controlado===false);
  const todosA=[...ax.values()],todosB=[...by.values()];
  linhas.push({ano,iaPareada:par(indicadores(comuns.map(k=>ax.get(k))),indicadores(comuns.map(k=>by.get(k)))),iaTotal:par(indicadores(todosA.filter(c=>c.controlado===false)),indicadores(todosB.filter(c=>c.controlado===false))),humanos:{antes:todosA.filter(c=>c.controlado===true).map(c=>({clube:c.clube,profissionais:c.profissionais})),depois:todosB.filter(c=>c.controlado===true).map(c=>({clube:c.clube,profissionais:c.profissionais}))},excluidosDaComparacaoIA:todosA.length-comuns.length,mercado:par(mercado(x),mercado(y))});
 }
 const ultimo=linhas.at(-1);assert.ok(ultimo,'Sem fechamentos');
 return {origem:a.origem,seed:a.seed,anos:a.anos,criterio:'Delta = depois menos antes; IA pareada exclui clubes humanos em qualquer cenário no mesmo ano.',linhas,ultimo};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [a,b,saida]=process.argv.slice(2);if(!a||!b)throw Error('Uso: node comparar-auditorias-mercado-f8.mjs antes.json depois.json [saida.json]');
 const resultado=compararAuditorias(JSON.parse(readFileSync(a,'utf8')),JSON.parse(readFileSync(b,'utf8'))),s=JSON.stringify(resultado,null,2);
 if(saida)writeFileSync(saida,s+'\n');console.log(JSON.stringify(resultado.ultimo,null,2));
}
