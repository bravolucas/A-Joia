// Auditoria natural do motor legado + projeções H14/H15; NÃO valida efeitos H4/H5/H7.
// 10 partes de 10 carreiras, seeds distintas; grava evidência mesmo em falha.
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {mkdirSync,writeFileSync} from 'node:fs';
import {simularCarreiraAutomatica} from '../src/jogador/rapido.js';
import {congelarLegadoH15,projetarHistoricoH14,consultarLegadoH15} from '../src/jogador/historia2/historicoLegado.js';
const parte=Number(process.env.H16_PARTE||1),partes=Number(process.env.H16_PARTES||10),total=Number(process.env.H16_TOTAL||100);
assert.ok(Number.isInteger(parte)&&parte>=1&&parte<=partes&&Number.isInteger(total)&&total>=1&&Number.isInteger(partes)&&partes>=1);
const posicoes=['GOL','ZAG','LD','LE','VOL','MC','MEI','PD','PE','ATA'],nacoes=['BRA','ARG','POR','ESP','FRA','ENG','ALE','ITA'];
const resultados=[];
for(let i=parte-1;i<total;i+=partes){
 const codigo='H16-'+String(i+1).padStart(3,'0'),inicio=performance.now();
 try{
  const c=simularCarreiraAutomatica({nome:'Auditoria '+codigo,nac:nacoes[Math.floor(i/10)%nacoes.length],posicao:posicoes[i%10],origem:'base',personalidade:'ascensao',ritmo:'normal',codigo,pe:'destro',numero:9});
  assert.ok(c.aposentado);assert.ok(c.temporadas.length>0);assert.ok(c.temporadas.length<=30);
  const h=projetarHistoricoH14(c);assert.equal(h.duplicados.length,0);
  assert.ok(c.temporadas.every((t,j)=>!j||t.ano>c.temporadas[j-1].ano));
  assert.ok(c.temporadas.every(t=>[t.jogos,t.gols,t.assist].every(x=>Number.isSafeInteger(x)&&x>=0)));
  const a=congelarLegadoH15({...c,museuId:codigo},{optIn:true});
  const json=JSON.stringify(a);const rec=JSON.parse(json);assert.deepEqual(consultarLegadoH15(rec).acumulado,h.acumulado);
  resultados.push({codigo,posicao:c.posicao,idade:c.idade,temporadas:h.temporadas.length,picoOvr:c.picoOvr,bytes:Buffer.byteLength(json),tempoMs:Math.round(performance.now()-inicio),divergenciasTitulos:(h.titulosSemLista?.length||0)+(h.listaSemTemporada?.length||0),metricasNaoConciliadas:h.temporadas.reduce((n,t)=>n+Object.values(t.conciliacao).filter(v=>v===false).length,0),ok:true});
 }catch(e){resultados.push({codigo,ok:false,erro:String(e?.stack||e).slice(0,4000)});}
 console.log(JSON.stringify(resultados.at(-1)));
}
mkdirSync('resultados-auditoria',{recursive:true});writeFileSync('resultados-auditoria/h16-parte-'+parte+'.json',JSON.stringify({sha:process.env.GITHUB_SHA||null,parte,partes,total,escopo:'motor automático legado, projeções e serialização H14/H15; não H6 interativo ou storage real',resultados},null,2));
if(resultados.some(x=>!x.ok))process.exitCode=1;
