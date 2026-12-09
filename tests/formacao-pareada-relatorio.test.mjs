import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const script=fileURLToPath(new URL('../scripts/avaliar-formacao-pareada.mjs',import.meta.url));
function fixture(t,mutacao){
 const raiz=fs.mkdtempSync(path.join(os.tmpdir(),'ajoia-formacao-'));
 t.after(()=>fs.rmSync(raiz,{recursive:true,force:true}));
 for(const origem of ['direta','legado'])for(const modelo of ['controle','equilibrado','equilibrado-folha'])for(const semente of ['universo-validacao-I','universo-validacao-J']){
  const codigo='F'+semente.at(-1)+(origem==='direta'?'D':'L')+'-AUD26';
  const pasta=path.join(raiz,'formacao-'+origem+'-'+modelo+'-'+semente);
  fs.mkdirSync(pasta);
  const sem={sementeSolicitada:semente,sementeEfetiva:codigo,origem};
  let linhas=['# '+JSON.stringify(sem)];
  const alvo=origem==='direta'&&modelo==='equilibrado'&&semente.endsWith('I');
  if(alvo&&mutacao==='semente')linhas.push('# '+JSON.stringify(sem));
  for(let i=0;i<(alvo&&mutacao==='incompleto'?44:45);i++){
   const ano=2026+i+(alvo&&mutacao==='edicao'?1:0);
   linhas.push('# '+JSON.stringify({diagnosticoFormacao:{ano,top11:{media:70},formados:{elite:4},dividaAcimaReceita:10}}));
   linhas.push('# '+JSON.stringify({origem:codigo,ano,ovrMedio:modelo==='controle'?56:58,dividaTotal:100,folhaSobreReceita:.4,ativos:900,idadeMedia:25,bytes:100000,arquivoOriginal:50000,arquivoCompactado:10000}));
  }
  linhas.push(alvo&&mutacao==='falha'?'# fail 1':'# fail 0');
  fs.writeFileSync(path.join(pasta,'carreira.log'),linhas.join('\n'));
 }
 return spawnSync(process.execPath,[script,raiz],{encoding:'utf8'});
}
test('consolida 540 temporadas e apresenta métricas auxiliares sem autorizar publicação',t=>{
 const r=fixture(t);assert.equal(r.status,0,r.stderr);
 const d=JSON.parse(r.stdout);assert.equal(d.temporadas,540);assert.equal(d.pares.length,4);
 assert.equal(d.publicacaoAutorizada,false);assert.equal(d.agregado.controle.ultimas5.populacao,900);
 assert.equal(d.agregado.controle.ultima.idade,25);assert.equal(d.agregado.controle.ultima.saveBytes,100000);
 assert.equal(d.criterioExperimental.equilibrado,true);
});
for(const mutacao of ['semente','edicao','incompleto','falha'])test('rejeita '+mutacao,t=>{
 const r=fixture(t,mutacao);assert.notEqual(r.status,0);assert.equal(r.stdout,'');
});
