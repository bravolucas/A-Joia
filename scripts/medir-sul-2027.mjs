// Executar com node scripts/medir-sul-2027.mjs. Mesmo motor, sementes e
// política de escolhas em cada par. A expansão pode mudar a trajetória.
import assert from 'node:assert/strict';
import {POSICOES} from '../src/dados/data.js';
import {NACIONALIDADES,CONFEDERACAO_POR_NACAO} from '../src/jogador/express/nacoesExpress.js';
import {IDS_SUL_2027,PILOTO_SUL} from '../src/dados/ligasSul2027.js';
import {CLUBES_EXPRESS,LIGAS_EXPRESS} from '../src/jogador/express/catalogoExpress.js';
import {criarCarreiraExpress,avancarCarreiraExpress,clubesAtuais} from '../src/jogador/express/carreira.js';

const expandido={clubes:CLUBES_EXPRESS,ligas:LIGAS_EXPRESS,posicoes:POSICOES,anoInicio:2027,
 selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
const controle={...expandido,clubes:clubesAtuais({ligasSul2027:true},expandido),
 ligas:Object.fromEntries(Object.entries(LIGAS_EXPRESS).filter(([id])=>!IDS_SUL_2027.includes(id)||PILOTO_SUL.includes(id)))};
function rodar(cat,i){
 const inicio=performance.now();
 let s=criarCarreiraExpress({nome:'Teste',codigo:'sul-pares-'+i,nac:'BRA',posicao:'ATA',fluxoDireto:true,experiencia:3},cat);
 const agir=a=>avancarCarreiraExpress(s,a,cat);
 for(let j=0;j<10;j++){
  const w=j?agir({tipo:'continuar'}):s;
  const o=w.dilema?.opcoes[0];
  const clube=j&&w.permanencia!=null?w.clube:w.dono||w.ofertas.find(x=>!x.emprestimo)?.clube;
  const p=o?agir({tipo:'dilema',opcao:o.id,clube:o.clubes[0]}):clube?agir({tipo:'clube-e-simular',clube}):s;
  s=p!==s?p:agir({tipo:'emprestimo',clube:w.ofertas.find(x=>x.emprestimo)?.clube});
  assert.equal(s.temporadas.length,j+1);
  assert.equal(s.ano,2028+j);
  const lib=s.vagas.Libertadores,sula=s.vagas['Copa Sul-Americana'];
  assert.equal(lib.length,32);assert.equal(sula.length,cat===controle?16:32);
  assert.equal(new Set([...lib,...sula]).size,32+sula.length);
 }
 const ms=performance.now()-inicio;
 const json=JSON.stringify(s);
 assert.equal(JSON.parse(json).temporadas.length,10);
 return {ms,bytes:Buffer.byteLength(json)};
}
const amostras=[[],[]],bases=[controle,expandido];
for(let i=-2;i<10;i++){
 for(const j of i%2?[1,0]:[0,1]){
  const dados=rodar(bases[j],i);
  if(i>=0)amostras[j].push(dados);
 }
}
for(const [j,lista] of amostras.entries()){
 const mediana=campo=>{
  const v=lista.map(d=>d[campo]).sort((a,b)=>a-b);
  return (v[4]+v[5])/2;
 };
 console.log({clubes:bases[j].clubes.length,ms10anos:mediana('ms'),KiB:mediana('bytes')/1024});
}
