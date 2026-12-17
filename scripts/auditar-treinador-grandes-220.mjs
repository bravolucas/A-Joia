// Teste dirigido: medir domínio de clubes fortes sem desativar demissões.
// Estado inicial sintético para testar o motor após contratação, não a elegibilidade de início.
import {iniciarCarreiraTecnico,CLUBES_CONVITES_TECNICO,simularAnoCompletoTecnico,proximaTemporadaTecnico,carreiraTecnicoEncerrada} from '../src/treinador/tecnico.js';
import {writeFileSync} from 'node:fs';
const rngSeed=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
const atleta={nome:'Auditoria clubes fortes',idade:40,ano:2040,clubeNome:'Santos',aposentado:true,legado:{pontos:600},temporadas:[{ano:2037,clube:'Santos'},{ano:2038,clube:'Santos'},{ano:2039,clube:'Santos'}],totais:{gols:150}};
const resultados=[];
for(const nome of ['Flamengo','Real Madrid']){
 const clube=CLUBES_CONVITES_TECNICO.find(c=>c.nome===nome);
 if(!clube)throw Error('Clube ausente: '+nome);
 for(let i=0;i<4;i++){
  let c=iniciarCarreiraTecnico({...atleta,nome:'Auditoria '+nome+' '+i});
  const t=c.tecnico;
  c={...c,tecnico:{...t,clube:clube.nome,pais:clube.pais,liga:clube.liga,elenco:clube.elenco,clubeInicialEscolhido:true,reputacao:80,diretoria:65,torcida:55,moral:55,demitido:false,desempregado:false}};
  const rng=rngSeed(14877+i*919);
  const anos=[];
  for(let j=0;j<16;j++){
   if(carreiraTecnicoEncerrada(c.tecnico))break;
   if(c.tecnico.fase==='resultado')c=proximaTemporadaTecnico(c);
   const n=c.tecnico.temporadas.length;
   c=simularAnoCompletoTecnico(c,{},rng);
   if(c.tecnico.fase!=='resultado'||c.tecnico.temporadas.length!==n+1)throw Error('Temporada incompleta');
   const a=c.tecnico.temporadas.at(-1);
   if(anos.length&&a.ano<=anos.at(-1).ano)throw Error('Temporada duplicada');
   if(c.tecnico.copasEmJogo||c.tecnico.temporadaPausada)throw Error('Temporada pendente');
   anos.push({ano:a.ano,clube:a.clube,liga:a.liga,posicao:a.posicao,campeao:a.posicao===1,titulos:a.titulosConquistados||[],demitido:!!c.tecnico.demitido,desempregado:!!c.tecnico.desempregado,avaliacaoDiretoria:a.avaliacaoDiretoria?{risco:a.avaliacaoDiretoria.risco,motivo:a.avaliacaoDiretoria.motivo,diretoria:a.avaliacaoDiretoria.diretoria,torcida:a.avaliacaoDiretoria.torcida,base:a.avaliacaoDiretoria.base}:null});
   if(c.tecnico.demitido||c.tecnico.desempregado)break;
  }
  resultados.push({nome,seed:14877+i*919,anos,temporadas:anos.length,ligas:anos.filter(a=>a.campeao).length,titulos:anos.flatMap(a=>a.titulos).length,demitido:!!c.tecnico.demitido});
 }
}
const d={referencia:'https://copero.com.ar/juegos/simulador-carrera',nota:'Somente A JOIA; amostra pequena; encerramento de mandato na demissão, sem reposição artificial. Estado inicial sintético para testar clubes grandes, não acesso real inicial.',resultados};
writeFileSync('relatorio-treinador-grandes.json',JSON.stringify(d,null,2));
console.log(JSON.stringify(d,null,2));
