import {readFileSync,writeFileSync} from 'node:fs';
import {simularDinamicaHistoria} from '../src/simulacao/dinamicaPartidaHistoria.js';
import {taxasPartidaTecnico} from '../src/simulacao/motorPartidaTecnico.js';
import {perfilCalibracaoHistoria} from '../src/simulacao/calibracaoHistoria.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
const referencias=JSON.parse(readFileSync(new URL('../docs/REFERENCIAS_DISCIPLINA_HISTORIA.json',import.meta.url),'utf8'));
const n=Number(process.env.A_JOIA_AMOSTRA??2000);
if(!Number.isInteger(n)||n<100||n>100000)throw Error('Amostra inválida');
function sim(liga,usar){
 const a={forca:70,...(usar?{calibracaoHistoria:liga}:{})},b={forca:70},taxas=taxasPartidaTecnico(a,b,.13);
 const soma={FTHG:0,FTAG:0,HS:0,AS:0,HST:0,AST:0,HY:0,AY:0,HR:0,AR:0,mandante:0,empate:0,visitante:0,zero:0,goleada:0};let divergencias=0;
 for(let i=0;i<n;i++){
  const j=simularDinamicaHistoria(taxas,geradorTecnico(`calibracao-v1|${liga}|${i}`),{semente:`calibracao-dinamica|${liga}|${i}`,pro:'A',contra:'B',...(usar?{calibracaoHistoria:liga}:{})});
  soma.FTHG+=j.pro;soma.FTAG+=j.contra;soma[j.pro>j.contra?'mandante':j.pro<j.contra?'visitante':'empate']++;
  if(j.pro+j.contra===0)soma.zero++;if(Math.abs(j.pro-j.contra)>=4)soma.goleada++;
  for(const x of j.finalizacoes){const h=x.lado==='pro';soma[h?'HS':'AS']++;if(x.desfecho!=='fora')soma[h?'HST':'AST']++;}
  for(const x of j.dinamicaHistoria.disciplina)soma[(x.equipe==='pro'?'H':'A')+(x.tipo==='amarelo'?'Y':'R')]++;
  if(j.finalizacoes.filter(x=>x.desfecho==='gol').length!==j.pro+j.contra)divergencias++;
 }
 return {taxas,medias:Object.fromEntries(Object.entries(soma).map(([k,v])=>[k,+(v/n).toFixed(4)])),divergencias};
}
const erro=(r,ref)=>Object.keys(ref.medias_por_jogo).reduce((a,k)=>a+Math.abs(r.medias[k]-ref.medias_por_jogo[k])/ref.medias_por_jogo[k],0)/10;
const resultados=[['alemanha','Bundesliga'],['espanha','La Liga']].map(([liga,nome])=>{
 const base=sim(liga,false),ajuste=sim(liga,true),referencia=referencias.amostras.find(x=>x.liga===nome&&x.papel==='referencia'),temporal=referencias.amostras.find(x=>x.liga===nome&&x.papel==='validacao_temporal');
 return {liga,nome,perfil:perfilCalibracaoHistoria(liga),base,ajuste,erroReferencia:{base:erro(base,referencia),ajuste:erro(ajuste,referencia)},erroTemporal:{base:erro(base,temporal),ajuste:erro(ajuste,temporal)}};
});
const r={versao:1,simulacoes:n*4,partidasHistoricas:referencias.partidas,partidasPorCenario:n,metrica:'média dos erros relativos absolutos de dez médias, não acurácia de partidas',limite:'Forças iguais; sem elenco identificado, banco, lesões ou treino. Segunda temporada de La Liga usada na escolha conservadora; não é holdout independente. Empates, 0–0 e goleadas apenas diagnósticos simulados sem comparação histórica de distribuição.',resultados};
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(r,null,2)+'\n');
console.log(JSON.stringify(r,null,2));
