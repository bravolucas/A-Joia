// Avaliar demissão isoladamente: não altera o motor nem a regressão de publicação.
import {avaliarDiretoriaTemporada,exigenciaClubeTecnico} from '../src/treinador/exigenciasTecnico.js';
import {writeFileSync} from 'node:fs';
const casos=[];
for(const [clube,liga] of [['Flamengo','brasileirao'],['Real Madrid','espanha']]){
 const t={clube,liga,diretoria:80,torcida:80,temporadas:[]};
 const politica=exigenciaClubeTecnico(t);
 for(const posicao of [1,2,3,4,5,6,8,16]){
  for(const titulosConquistados of [[],['Copa nacional'],[clube==='Flamengo'?'Libertadores':'UEFA Champions League']]){
   for(const reincidente of [false,true]){
    const resultados=[];
    for(let ano=2040;ano<2080;ano++){
     const tecnico={...t,temporadas:reincidente?[{clube,ano:ano-1,cumpriuObjetivo:false}]:[]};
     const a={clube,liga,ano,posicao,cumpriuObjetivo:posicao<=politica.meta,titulosConquistados};
     const r=avaliarDiretoriaTemporada(tecnico,a);
     resultados.push(r);
    }
    casos.push({clube,politica:politica.perfil,meta:politica.meta,posicao,titulosConquistados,reincidente,n:resultados.length,risco:resultados[0].risco,demissoes:resultados.filter(x=>x.demitido).length,diretoria:resultados[0].diretoria,torcida:resultados[0].torcida,motivo:resultados[0].motivo});
   }
  }
 }
}
const relatorio={nota:'Cenários controlados; 40 anos por combinação; sem alteração da política. Não é amostra do Copero.',n:casos.reduce((s,x)=>s+x.n,0),casos};
writeFileSync('relatorio-politica-demissao.json',JSON.stringify(relatorio,null,2));
console.log(JSON.stringify(relatorio,null,2));
