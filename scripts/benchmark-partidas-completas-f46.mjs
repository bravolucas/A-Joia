import assert from 'node:assert/strict';
import {simularDinamicaHistoria,PARAMETROS_DISCIPLINA_HISTORIA} from '../src/simulacao/dinamicaPartidaHistoria.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
const n=Number(process.argv[2]||400);
if(!Number.isInteger(n)||n<100||n>2000)throw Error('Amostra inválida');
const vagas=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','PD','PE','ATA'];
const taxas={pro:1.55,contra:1.25};
const disciplina={...PARAMETROS_DISCIPLINA_HISTORIA,amareloPorMinuto:0,vermelhoPorMinuto:0,lesaoPorMinuto:0};
const cenarios={original:null,neutro:70,forte:99,fraco:40};
const totais=Object.fromEntries(Object.keys(cenarios).map(k=>[k,{pro:0,contra:0,chutes:0,xg:0,escanteios:0,faltas:0,xgEscanteioPro:0,xgEscanteioContra:0,escanteioPro:0,escanteioContra:0}]));
function contexto(semente,nota){
 const v=nota??70;
 const titulares=vagas.map((vaga,i)=>({vaga,jogador:{id:String(i),nome:'Atleta '+i,posicao:vaga,ovr:70,atributosF46:{passe:v,drible:v,finalizacao:v,fisico:v,defesa:v}}}));
 return {semente,pro:'A',contra:'B',escalacao:{clube:'A',titulares,cadastroConfirmadoHistoria:true},...(nota===null?{}:{bolasParadasF46:{ofensiva:'curta',defensiva:'zona'}})};
}
const esportivo=r=>({pro:r.pro,contra:r.contra,finalizacoes:r.finalizacoes.map(f=>[f.minuto,f.lado,f.xg,f.desfecho])});
const inicio=performance.now();
for(let i=0;i<n;i++){
 const s='f46-partida-completa|'+i;
 let original;
 for(const [k,nota] of Object.entries(cenarios)){
  const r=simularDinamicaHistoria(taxas,geradorTecnico(s),contexto(s,nota),{disciplina});
  assert.equal(r.dinamicaHistoria.ate,90);
  assert.ok(!r.dinamicaHistoria.encerramento);
  if(k==='original')original=esportivo(r);
  if(k==='neutro')assert.deepEqual(esportivo(r),original,'rotina neutra não deve alterar eventos esportivos');
  const a=totais[k];a.pro+=r.pro;a.contra+=r.contra;
  for(const lado of ['pro','contra'])assert.equal(r[lado],r.finalizacoes.filter(f=>f.lado===lado&&f.desfecho==='gol').length);
  for(const f of r.finalizacoes){
   assert.ok(f.minuto>=1&&f.minuto<=90&&f.xg>0&&f.xg<1);
   a.chutes++;a.xg+=f.xg;
   if(f.origemF46==='escanteio'){a.escanteios++;if(f.lado==='pro'){a.xgEscanteioPro+=f.xg;a.escanteioPro++;}else{a.xgEscanteioContra+=f.xg;a.escanteioContra++;}}
   if(f.origemF46==='falta')a.faltas++;
   if(k==='original')assert.equal(f.origemF46,undefined);
  }
 }
}
const base=totais.original;
for(const k of ['neutro','forte','fraco']){
 const a=totais[k];assert.ok(Math.abs(a.escanteios/a.chutes-.12)<.025,k+' frequência de escanteios');
 assert.ok(Math.abs(a.faltas/a.chutes-.06)<.025,k+' frequência de faltas');
 assert.ok(Math.abs((a.pro+a.contra-base.pro-base.contra)/n)<.25,k+' desvio de gols');
 assert.ok(Math.abs(a.chutes/base.chutes-1)<.05,k+' desvio de volume');
}
console.log(JSON.stringify({partidas:n*4,partidasPorCenario:n,minutos:n*4*90,tempoMs:Math.round(performance.now()-inicio),escopo:'motor de 90 minutos; escalação fixa, OVR igual, disciplina desativada para isolar F4.6; não é calibração empírica',resultados:Object.fromEntries(Object.entries(totais).map(([k,a])=>[k,{...a,golsPorJogo:(a.pro+a.contra)/n,chutesPorJogo:a.chutes/n,percentualEscanteios:a.escanteios/a.chutes,percentualFaltas:a.faltas/a.chutes,xgMedioEscanteioPro:a.escanteioPro?a.xgEscanteioPro/a.escanteioPro:null,xgMedioEscanteioContra:a.escanteioContra?a.xgEscanteioContra/a.escanteioContra:null}]))},null,2));
