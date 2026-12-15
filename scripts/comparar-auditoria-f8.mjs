import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
const dir=process.argv[2]||'comparacao';
const origens=['direta','legado'],politicas=['sem-acoes','renovar-vencimentos'];
function carregar(revisao,origem,politica){
 const r=JSON.parse(readFileSync(join(dir,'f8-'+revisao+'-'+origem+'-'+politica,'mercado-elencos.json'),'utf8'));
 assert.equal(r.concluido,true);assert.equal(r.anos,10);assert.equal(r.origem,origem);assert.equal(r.politica,politica);assert.equal(r.seed,origem==='direta'?'A':'B');
 const fechamentos=r.fotografias.filter(f=>['fechamento','fechamento-desempregado'].includes(f.etapa));
 assert.equal(fechamentos.length,10);
 const ult=fechamentos.at(-1);
 const somar=(campo)=>fechamentos.reduce((n,f)=>{const v=f.porControle?.ia?.[campo];assert.ok(Number.isInteger(v)&&v>=0,campo);return n+v;},0);
 for(const campo of ['abaixo22','carenciaPosicional','vagasNumericas'])assert.ok(Number.isInteger(ult.porControle?.ia?.[campo]),campo);
 return {abaixo22:ult.porControle.ia.abaixo22,carenciaPosicional:ult.porControle.ia.carenciaPosicional,vagasNumericasAcumuladas:somar('vagasNumericas'),abaixo11Acumulado:somar('abaixo11'),humano:ult.porControle.humano};
}
let falhas=[];
for(const politica of politicas){
 const pares=origens.map(origem=>({origem,base:carregar('base',origem,politica),candidato:carregar('candidato',origem,politica)}));
 const campos=['abaixo22','carenciaPosicional','vagasNumericasAcumuladas','abaixo11Acumulado'];
 const comparacao=Object.fromEntries(campos.map(campo=>[campo,Object.fromEntries(['base','candidato'].map(rev=>[rev,pares.reduce((n,p)=>n+p[rev][campo],0)]))]));
 console.log(JSON.stringify({politica,pares,comparacao},null,2));
 for(const campo of campos)if(comparacao[campo].candidato>comparacao[campo].base)falhas.push(politica+': '+campo+' piorou');
}
assert.deepEqual(falhas,[],'Candidato não supera o gate conservador; revisar antes de publicar.');
