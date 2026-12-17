import {writeFileSync} from 'node:fs';
import {placarFinalizacoesHistoria} from '../src/simulacao/finalizacoesHistoria.js';
import {taxasPartidaTecnico,probabilidadesMotorTecnico} from '../src/simulacao/motorPartidaTecnico.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
const n=24000;
const cenarios=[['equilibrado',{forca:70},{forca:70},0],['favorito-mandante',{forca:85,estilo:'ofensivo'},{forca:65},.13],['azarão-visitante',{forca:60},{forca:80,estilo:'defensivo'},-.13]];
const resultados=cenarios.map(([nome,a,b,mando])=>{
 const rng=geradorTecnico(`benchmark|${a.forca}|${b.forca}`),inicio=performance.now();
 const soma={pro:0,contra:0,V:0,E:0,D:0,xgPro:0,chutesPro:0,zeroAZero:0,goleadas:0};
 for(let i=0;i<n;i++){
  const j=placarFinalizacoesHistoria(a,b,mando,rng);soma.pro+=j.pro;soma.contra+=j.contra;soma[j.resultado]++;
  if(j.pro===0&&j.contra===0)soma.zeroAZero++;if(Math.abs(j.pro-j.contra)>=4)soma.goleadas++;
  for(const f of j.finalizacoes)if(f.lado==='pro'){soma.chutesPro++;soma.xgPro+=f.xg;}
 }
 const observado=Object.fromEntries(Object.entries(soma).map(([k,v])=>[k,Number((v/n).toFixed(6))]));
 const taxas=taxasPartidaTecnico(a,b,mando),probabilidades=probabilidadesMotorTecnico(a,b,mando);
 return {nome,partidas:n,a,b,mando,taxas,probabilidades,observado,milissegundos:Math.round(performance.now()-inicio)};
});
const relatorio={versao:1,objetivo:'Verificar consistência matemática das chances com o modelo pré-jogo; não é calibração com partidas reais.',semente:'benchmark|forcaA|forcaB',partidas:n*cenarios.length,resultados};
const destino=process.argv[2];if(destino)writeFileSync(destino,JSON.stringify(relatorio,null,2)+'\n');
console.log(JSON.stringify(relatorio,null,2));
