import {writeFileSync,readFileSync} from 'node:fs';
import {simularDinamicaHistoria,PARAMETROS_DISCIPLINA_HISTORIA} from '../src/simulacao/dinamicaPartidaHistoria.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {taxasPartidaTecnico,probabilidadesMotorTecnico} from '../src/simulacao/motorPartidaTecnico.js';
const n=4000;
const referencias=JSON.parse(readFileSync(new URL('../docs/REFERENCIAS_DISCIPLINA_HISTORIA.json',import.meta.url),'utf8'));
const perfis=[['equilibrado',{forca:70},{forca:70},0],['favorito',{forca:85,estilo:'ofensivo'},{forca:65},.13],['azarao',{forca:60},{forca:80,estilo:'defensivo'},-.13]];
const resultados=perfis.map(([nome,a,b,mando])=>{
 const taxas=taxasPartidaTecnico(a,b,mando),soma={pro:0,contra:0,V:0,E:0,D:0,amarelosPro:0,amarelosContra:0,vermelhosPro:0,vermelhosContra:0};
 const inicio=performance.now();
 for(let i=0;i<n;i++){
  const r=simularDinamicaHistoria(taxas,geradorTecnico(`placar|${nome}|${i}`),{semente:`dinamica|${nome}|${i}`,pro:'A',contra:'B'});
  soma.pro+=r.pro;soma.contra+=r.contra;soma[r.resultado]++;
  for(const c of r.dinamicaHistoria.disciplina)soma[`${c.tipo==='amarelo'?'amarelos':'vermelhos'}${c.equipe==='pro'?'Pro':'Contra'}`]++;
 }
 return {nome,partidas:n,projecaoInicial:probabilidadesMotorTecnico(a,b,mando),taxas,observado:Object.fromEntries(Object.entries(soma).map(([k,v])=>[k,v/n])),milissegundos:Math.round(performance.now()-inicio)};
});
const r={versao:1,partidas:n*perfis.length,parametros:PARAMETROS_DISCIPLINA_HISTORIA,resultados,referencias:referencias.amostras.map(a=>({liga:a.liga,temporada:a.temporada,papel:a.papel,amarelosPorEquipe:(a.medias_por_jogo.HY+a.medias_por_jogo.AY)/2,vermelhosPorEquipe:(a.medias_por_jogo.HR+a.medias_por_jogo.AR)/2})),limite:'Simulações com forças controladas e sem banco. Compara volume de cartões; não valida forças de clubes reais ou probabilidades pós-eventos. Referências agregadas não calibram o efeito causal das expulsões. Nenhum coeficiente de liga é alterado automaticamente.'};
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify(r,null,2));
