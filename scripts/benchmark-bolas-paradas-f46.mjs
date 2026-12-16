import assert from 'node:assert/strict';
import {simularFinalizacoesHistoria} from '../src/simulacao/finalizacoesHistoria.js';
import {prepararChancesF46,fatorEscanteioF46} from '../src/simulacao/eventosBolasParadasF46.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
const n=10000, taxas={pro:1.55,contra:1.25};
const vagas=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','PD','PE','ATA'];
function estado(nota,semente){return {semente,bolasParadasF46:{ofensiva:'curta',defensiva:'zona'},participantes:vagas.map((vaga,i)=>({id:String(i),vaga,posicao:vaga,inicio:1,fim:90,passe:nota,finalizacao:nota,drible:nota,fisico:nota,defesa:nota}))};}
const cenarios=['original','neutro','forte','fraco'];
const totais=Object.fromEntries(cenarios.map(k=>[k,{chutes:0,gols:0,xg:0,escanteio:0,falta:0,golsEscanteio:0,golsFalta:0,pro:0,contra:0}]));
for(let i=0;i<n;i++){
 const s='benchmark-f46|'+i;
 for(const k of cenarios){
  const e=estado(k==='forte'?99:k==='fraco'?40:70,s);
  // Benchmark do conversor: origem e qualidade constantes dentro do jogo.
  const preparo=k==='original'?null:prepararChancesF46(e,1);
  const r=simularFinalizacoesHistoria(taxas,geradorTecnico(s),{prepararChanceF46:preparo});
  const a=totais[k];a.pro+=r.pro;a.contra+=r.contra;
  for(const lado of ['pro','contra'])assert.equal(r[lado],r.finalizacoes.filter(f=>f.lado===lado&&f.desfecho==='gol').length);
  for(const f of r.finalizacoes){assert.ok(f.xg>0&&f.xg<1);a.chutes++;a.xg+=f.xg;if(f.desfecho==='gol')a.gols++;if(f.origemF46){a[f.origemF46]++;if(f.desfecho==='gol')a[f.origemF46==='escanteio'?'golsEscanteio':'golsFalta']++;}}
 }
}
const base=totais.original,neutro=totais.neutro;
for(const k of ['chutes','gols','xg','pro','contra'])assert.equal(neutro[k],base[k],'neutro deve preservar '+k);
for(const k of ['neutro','forte','fraco']){
 const a=totais[k];assert.ok(Math.abs(a.escanteio/a.chutes-.12)<.01);assert.ok(Math.abs(a.falta/a.chutes-.06)<.01);
 assert.ok(Math.abs(a.gols/n-base.gols/n)<.12,'variação média excessiva de gols');
 assert.ok(Math.abs(a.chutes/base.chutes-1)<.025,'variação excessiva de chutes');
}
assert.equal(fatorEscanteioF46(estado(70,'x'),1,'pro'),1);
assert.ok(fatorEscanteioF46(estado(99,'x'),1,'pro')>1);
assert.ok(fatorEscanteioF46(estado(99,'x'),1,'contra')<1);
assert.ok(fatorEscanteioF46(estado(40,'x'),1,'pro')<1);
assert.ok(fatorEscanteioF46(estado(40,'x'),1,'contra')>1);
assert.ok(totais.forte.pro>totais.fraco.pro);
assert.ok(totais.forte.contra<totais.fraco.contra);
console.log(JSON.stringify({partidasPorCenario:n,totalSimulacoes:n*cenarios.length,hipoteses:'12% escanteios, 6% faltas; parâmetros de design, não dados observacionais',resultados:Object.fromEntries(cenarios.map(k=>{const a=totais[k];return [k,{...a,golsPorJogo:a.gols/n,xgPorJogo:a.xg/n,chutesPorJogo:a.chutes/n,percentualEscanteios:a.escanteio/a.chutes,percentualFaltas:a.falta/a.chutes}];}))},null,2));
