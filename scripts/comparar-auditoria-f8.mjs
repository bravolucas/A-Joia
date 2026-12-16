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
// Diagnóstico por clube e temporada: separa regressões estruturais da
// mudança de clube controlado. Usa apenas os fluxos e causas registrados.
function diagnosticarPar(origem,politica){
 const ler=rev=>JSON.parse(readFileSync(join(dir,'f8-'+rev+'-'+origem+'-'+politica,'mercado-elencos.json'),'utf8'));
 const base=ler('base'),candidato=ler('candidato');
 const finais=r=>r.fotografias.filter(f=>['fechamento','fechamento-desempregado'].includes(f.etapa));
 const b=finais(base),c=finais(candidato),regressoes=[];
 for(let i=0;i<c.length;i++){
  const antes=new Map(b[i].clubes.map(x=>[x.clube,x]));
  for(const atual of c[i].clubes){
   const a=antes.get(atual.clube);
   if(!a||a.controlado||atual.controlado)continue;
   const delta={profissionais:atual.profissionais-a.profissionais,carencia:atual.carenciaPosicional-a.carenciaPosicional};
   if(delta.profissionais>=0&&delta.carencia<=0)continue;
   if(atual.profissionais>=22&&delta.carencia<=0)continue;
   regressoes.push({ano:c[i].ano,clube:atual.clube,liga:atual.liga,base:{profissionais:a.profissionais,carencia:a.carenciaPosicional,margem:a.margem},candidato:{profissionais:atual.profissionais,carencia:atual.carenciaPosicional,margem:atual.margem,faltantes:atual.faltantes},delta,fluxosRegistrados:c[i].fluxos?.clubes?.[atual.clube]??null,saidasConfirmadas:(c[i].rastreio||[]).filter(x=>x.de===atual.clube).map(x=>({id:x.id,posicao:x.posicao,causa:x.causa}))});
  }
 }
 regressoes.sort((a,b)=>a.candidato.profissionais-b.candidato.profissionais||b.delta.carencia-a.delta.carencia||a.delta.profissionais-b.delta.profissionais||a.clube.localeCompare(b.clube));
 return {origem,politica,totalRegressoes:regressoes.length,criticos:regressoes.filter(x=>x.candidato.profissionais<11),piores:regressoes.slice(0,20)};
}
let falhas=[];
for(const politica of politicas){
 const pares=origens.map(origem=>({origem,base:carregar('base',origem,politica),candidato:carregar('candidato',origem,politica)}));
 const campos=['abaixo22','carenciaPosicional','vagasNumericasAcumuladas','abaixo11Acumulado'];
 const comparacao=Object.fromEntries(campos.map(campo=>[campo,Object.fromEntries(['base','candidato'].map(rev=>[rev,pares.reduce((n,p)=>n+p[rev][campo],0)]))]));
 console.log(JSON.stringify({politica,pares,comparacao},null,2));
 for(const campo of campos)if(comparacao[campo].candidato>comparacao[campo].base)falhas.push(politica+': '+campo+' piorou');
}
if(falhas.length)for(const politica of politicas)for(const origem of origens)console.log(JSON.stringify({diagnosticoF8:diagnosticarPar(origem,politica)},null,2));
assert.deepEqual(falhas,[],'Candidato não supera o gate conservador; revisar antes de publicar.');
