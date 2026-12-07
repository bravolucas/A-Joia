// Diagnóstico pareado da política V6: mesmas sementes, clubes e temporadas.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {avaliarDiretoriaTemporada,exigenciaClubeTecnico} from '../src/treinador/exigenciasTecnico.js';
const casos=[];
const historicos={
 novo:[],
 campeao:[{ano:2039,cumpriuObjetivo:true,titulosConquistados:['Liga','Copa']},{ano:2038,cumpriuObjetivo:true,titulosConquistados:['Liga']}],
 reincidente:[{ano:2038,cumpriuObjetivo:false},{ano:2039,cumpriuObjetivo:false}]
};
for(const [clube,liga,continental] of [['Flamengo','brasileirao','Libertadores'],['Real Madrid','espanha','UEFA Champions League']]){
 for(const diretoria of [35,60,90])for(const [historico,anos] of Object.entries(historicos))for(const posicao of [1,2,3,4,6,8])for(const conquista of ['nenhuma','nacional','continental']){
  const t={clube,liga,diretoria,torcida:80,temporadas:anos.map(x=>({...x,clube})).sort((a,b)=>a.ano-b.ano)};
  const a={clube,liga,ano:2040,posicao,cumpriuObjetivo:posicao<=exigenciaClubeTecnico(t).meta,titulosConquistados:conquista==='continental'?[continental]:conquista==='nacional'?['Copa nacional']:[]};
  const legacy=avaliarDiretoriaTemporada(t,a);
  const resultados=Array.from({length:256},(_,i)=>avaliarDiretoriaTemporada({...t,sementeDiretoria:'auditoria-v6-'+i},a));
  const v6=resultados[0];
  assert.ok(resultados.every(r=>Number.isFinite(r.risco)&&r.risco>=0&&r.risco<=1));
  if(clube==='Real Madrid'&&conquista==='continental')assert.ok(resultados.every(r=>!r.demitido&&r.risco===0),'Champions precisa garantir permanência');
  if(posicao===1)assert.ok(resultados.every(r=>!r.demitido),'Campeão não deve ser demitido nestes cenários');
  casos.push({clube,diretoria,historico,posicao,conquista,riscoLegado:legacy.risco,riscoV6:v6.risco,demissoes:resultados.filter(r=>r.demitido).length,n:resultados.length,diretoriaFinal:v6.diretoria});
 }
}
const relatorio={origem:'A JOIA V6; não mede Copero',n:casos.reduce((n,x)=>n+x.n,0),casos};
writeFileSync('relatorio-confianca-v6.json',JSON.stringify(relatorio,null,2));
console.log(JSON.stringify({n:relatorio.n,resumo:casos.filter(x=>[2,4,6].includes(x.posicao)&&x.diretoria===90&&x.historico!=='reincidente')},null,2));
