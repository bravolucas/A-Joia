// H16: 100 carreiras naturais com o motor História 2.0 ativo (todas as flags opt-in),
// do início à aposentadoria, pelo calendário interativo resolvido automaticamente.
// Diferente de auditar-historia2-h16.mjs (motor legado). Não cobre IndexedDB real.
// Uso: H16A_PARTE=1 H16A_PARTES=20 H16A_TOTAL=100 node scripts/auditar-historia2-motor-ativo.mjs
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {mkdirSync,writeFileSync} from 'node:fs';
import {simularCarreiraAutomatica,ovrDe} from '../src/jogador/rapido.js';
import {iniciarLivroH6} from '../src/jogador/historia2/participacao.js';
import {iniciarCicloH} from '../src/jogador/historia2/cicloTemporada.js';
import {prepararEscalacaoH} from '../src/jogador/historia2/escalacaoLiga.js';
import {iniciarEvolucaoH4} from '../src/jogador/historia2/evolucaoEfetiva.js';
import {iniciarSaudeH7} from '../src/jogador/historia2/saudeLiga.js';
import {projetarHistoricoH14,congelarLegadoH15,consultarLegadoH15} from '../src/jogador/historia2/historicoLegado.js';

const parte=Number(process.env.H16A_PARTE||1),partes=Number(process.env.H16A_PARTES||20),total=Number(process.env.H16A_TOTAL||100);
const limite=Number(process.env.H16A_LIMITE||0);
assert.ok(Number.isInteger(parte)&&parte>=1&&parte<=partes&&Number.isInteger(total)&&total>=1);
export const FLAGS_MOTOR_ATIVO={versao:1,ativo:true,registros:[],motorLiga:1,motorEvolucao:1,motorSaude:1,motorEstatisticas:1,motorProducao:1,motorProducaoAtiva:1,motorNotas:1,motorPosicional:1,motorCopasAutomaticas:1,motorPlayoffs:1,motorProrrogacao:1,motorMercado:1};
const prepararCard=(a,k)=>iniciarSaudeH7(a,iniciarEvolucaoH4(a,prepararEscalacaoH(a,iniciarCicloH(a,iniciarLivroH6(a,k,{optIn:true})),ovrDe(a))));
const posicoes=['GOL','ZAG','LD','LE','VOL','MC','MEI','PD','PE','ATA'],nacoes=['BRA','ARG','POR','ESP','FRA','ENG','ALE','ITA'];
const resultados=[];let feitas=0;
for(let i=parte-1;i<total;i+=partes){
 if(limite&&feitas++>=limite)break;
 const codigo='H16A-'+String(i+1).padStart(3,'0'),inicio=performance.now(),fechamentos=[];
 try{
  const c=simularCarreiraAutomatica({nome:'Ativo '+codigo,nac:nacoes[Math.floor(i/10)%nacoes.length],posicao:posicoes[i%10],origem:'base',personalidade:'ascensao',ritmo:'normal',codigo,pe:'destro',numero:9,simulacaoLiga:'jogo-a-jogo'},undefined,undefined,{
   motorAtivo:FLAGS_MOTOR_ATIVO,prepararCard,
   // H8: política determinística por carreira, para percorrer todos os caminhos da janela.
   janelaH8:(a,k)=>{
    const of=(k.janelaH8?.ofertas||[]).filter(o=>o.situacao==='aberta'),modo=i%4;
    const imediata=of.find(o=>o.modo==='imediata'),depois=of.find(o=>o.modo!=='imediata');
    if(modo===1&&imediata)return {acao:'aceitar',clube:imediata.clube};
    if(modo===2&&depois)return {acao:depois.preContrato?'preContrato':'aceitar',clube:depois.clube};
    if(modo===3&&of[0])return {acao:'aceitar',clube:of[0].clube,negociar:of[0].papelMaximo!==of[0].papel?'papel':'salario'};
    return {acao:'recusar'};
   },
   aoFechar:x=>{const t=x.temporadas.at(-1);if(process.env.H16A_VERBOSO)console.error(codigo,t.ano,t.clube,t.jogos,Math.round(performance.now()-inicio)+'ms');fechamentos.push({ano:t.ano,clube:t.clube,jogos:t.jogos,fichasH6:!!t.livroH6,conciliado:t.conciliacaoEstatisticasH6?.aplicado===true,problemas:t.conciliacaoEstatisticasH6?.problemas?.length??null});}
  });
  assert.ok(c.aposentado,'carreira deve terminar aposentada');
  assert.ok(c.temporadas.length>0&&c.temporadas.length<=30);
  assert.ok(c.temporadas.every((t,j)=>!j||t.ano>c.temporadas[j-1].ano),'anos crescentes');
  assert.ok(c.temporadas.every(t=>[t.jogos,t.gols,t.assist].every(x=>Number.isSafeInteger(x)&&x>=0)),'totais inteiros');
  const h=projetarHistoricoH14(c);assert.deepEqual(h.duplicados,[]);
  const a=congelarLegadoH15({...c},{optIn:true});const json=JSON.stringify(a);
  assert.deepEqual(consultarLegadoH15(JSON.parse(json)).acumulado,h.acumulado,'legado serializado');
  const naoConciliadas=fechamentos.filter(f=>!f.conciliado).length;
  resultados.push({codigo,posicao:c.posicao,idadeFinal:c.idade,temporadas:c.temporadas.length,picoOvr:c.picoOvr,
   clubes:new Set(c.temporadas.map(t=>t.clube)).size,titulos:(c.titulos||[]).length,
   temporadasConciliadasH6:fechamentos.length-naoConciliadas,temporadasNaoConciliadasH6:naoConciliadas,
   divergenciasTitulos:(h.titulosSemLista?.length||0)+(h.listaSemTemporada?.length||0),
   metricasNaoConciliadas:h.temporadas.reduce((n,t)=>n+Object.values(t.conciliacao).filter(v=>v===false).length,0),
   bytes:Buffer.byteLength(json),maioresCampos:Object.entries(a).map(([k,v])=>[k,Buffer.byteLength(JSON.stringify(v)??'')]).sort((x,y)=>y[1]-x[1]).slice(0,6),
   bytesTemporadas:c.temporadas.map(t=>Buffer.byteLength(JSON.stringify(t))),tempoMs:Math.round(performance.now()-inicio),ok:true});
 }catch(e){resultados.push({codigo,ok:false,temporadasAteFalha:fechamentos.length,erro:String(e?.stack||e).slice(0,4000)});}
 console.log(JSON.stringify(resultados.at(-1)));
}
mkdirSync('resultados-auditoria',{recursive:true});
writeFileSync('resultados-auditoria/h16-ativo-parte-'+parte+'.json',JSON.stringify({sha:process.env.GITHUB_SHA||null,parte,partes,total,escopo:'motor História 2.0 ativo, calendário interativo resolvido automaticamente, fechamento real, H14/H15; não IndexedDB real',resultados},null,2));
if(resultados.some(x=>!x.ok))process.exitCode=1;
