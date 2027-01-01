// Cenário isolado. Não mede transferências, copas, renderização ou o save completo.
import {simularLigaMundo} from '../src/treinador/classificacoesMundoTecnico.js';
import {simularLigaExpress} from '../src/jogador/express/motorAnual.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {CLUBES} from '../src/dados/data.js';
import {FORCAS_2027} from '../src/dados/forcas2027.js';
import {DIVISOES_BRASIL_2027} from '../src/dados/temporadaInicial2027.js';
import {gerarMundoJogadores} from '../src/comum/lib.js';

const base=DIVISOES_BRASIL_2027.brasileirao.map(nome=>({nome,liga:'brasileirao',forca:FORCAS_2027[nome]}));
const mundo=gerarMundoJogadores(geradorTecnico('teste-2027'));
console.log('Jogadores por clube (média atual)',mundo.jogadores.length/CLUBES.length);
const times=Array.from({length:10},(_,i)=>base.map(c=>({...c,nome:c.nome+' '+i,liga:'teste'+i})));
for(const qtd of [1,3,5,10]){
 for(const modo of ['Mundo','Express']){
  const amostras=[];
  let bytes;
  for(let j=0;j<35;j++){
   const inicio=performance.now();
   const ligas=times.slice(0,qtd).map((clubes,i)=>{
    const chave='carga-'+j+'-'+i;
    return modo==='Mundo'?simularLigaMundo(clubes,geradorTecnico(chave)):simularLigaExpress({clubes,semente:chave});
   });
   if(j>=5)amostras.push(performance.now()-inicio);
   bytes=Buffer.byteLength(JSON.stringify(ligas));
  }
  amostras.sort((a,b)=>a-b);
  console.log({qtd,modo,jogos:qtd*380,medianaMs:+((amostras[14]+amostras[15])/2).toFixed(2),KiBultimaAmostra:Math.round(bytes/1024)});
 }
}
const titulos={};
for(let i=0;i<500;i++){
 const campeao=simularLigaMundo(base,geradorTecnico('br-2027-'+i)).classificacao[0].nome;
 titulos[campeao]=(titulos[campeao]||0)+1;
}
console.log('Campeões da Série A em 500 simulações isoladas',titulos);
