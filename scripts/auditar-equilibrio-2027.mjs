// Amostra de carreiras com sementes fixas. Executar com Node 24.
import assert from 'node:assert/strict';
import {POSICOES} from '../src/dados/data.js';
import {NACIONALIDADES,CONFEDERACAO_POR_NACAO} from '../src/jogador/express/nacoesExpress.js';
import {IDS_SUL_2027} from '../src/dados/ligasSul2027.js';
import {CLUBES_EXPRESS,LIGAS_EXPRESS} from '../src/jogador/express/catalogoExpress.js';
import {criarCarreiraExpress,avancarCarreiraExpress,clubesAtuais} from '../src/jogador/express/carreira.js';
import {ofertasDiretasExpress,ofertasEmprestimoExpress} from '../src/jogador/express/mercado.js';

const cat={clubes:CLUBES_EXPRESS,ligas:LIGAS_EXPRESS,posicoes:POSICOES,anoInicio:2027,
 selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
const nacoes=['BRA','ARG','COL','URU','CHI','EQU','PER','PAR','BOL','VEN','ENG','ESP','ITA','ALE','FRA','POR','HOL','TUR','EUA','ARS'];
const porNome=new Map(cat.clubes.map(c=>[c.nome,c.liga]));
const resultados={},mercado={},titulos={},vagas={},base={};
const contar=(obj,chave,n=1)=>obj[chave]=(obj[chave]||0)+n;
const liga=(n,d={})=>d[n]||porNome.get(n);
const novas=n=>IDS_SUL_2027.includes(liga(n));
const torneios=['Libertadores','Copa Sul-Americana','Champions League'];
const clubes=clubesAtuais(criarCarreiraExpress({codigo:'controle',nome:'Controle',nac:'BRA',posicao:'ATA'},cat),cat);
for(const [nome,gerar] of [['compra',ofertasDiretasExpress],['emprestimo',ofertasEmprestimoExpress]]){
 const m=mercado[nome]={total:0,novas:0,porLiga:{}};
 for(let i=0;i<500;i++){
  const perfil={codigo:'janela-'+i,nac:'ENG',idade:20,ovr:60+i%11,potencial:82};
  const ofertas=gerar({perfil,atual:clubes.find(c=>c.liga==='inglaterra'),clubes,ligas:cat.ligas,ano:2028});
  for(const o of ofertas){m.total++;if(novas(o.clube))m.novas++;contar(m.porLiga,o.ligaId);}
 }
}
for(const nac of nacoes)for(let i=0;i<6;i++){
 let s=criarCarreiraExpress({nome:'Teste',codigo:'equilibrio-'+nac+i,nac,posicao:['ATA','MC','ZAG'][i%3],fluxoDireto:true,experiencia:3},cat);
 const inicial=s.perfil.ovr;
 const agir=a=>avancarCarreiraExpress(s,a,cat);
 for(let j=0;j<6;j++){
  const divisoes=s.divisoes;
  const w=j?agir({tipo:'continuar'}):s;
  const o=w.dilema?.opcoes[0];
  const clube=j?(w.dono||w.ofertas.find(x=>!x.emprestimo)?.clube||(w.permanencia!=null?w.clube:null)):s.ofertas[Math.floor(i/2)].clube;
  const p=o?agir({tipo:'dilema',opcao:o.id,clube:o.clubes[0]}):clube?agir({tipo:'clube-e-simular',clube}):s;
  s=p!==s?p:agir({tipo:'emprestimo',clube:w.ofertas.find(x=>x.emprestimo)?.clube});
  assert.equal(s.temporadas.length,j+1);
  const t=s.temporadas.at(-1);
  const lib=s.vagas.Libertadores,sula=s.vagas['Copa Sul-Americana'];
  assert.equal(lib.length,32);assert.equal(sula.length,32);assert.equal(new Set([...lib,...sula]).size,64);
  for(const n of lib)contar(vagas,liga(n,s.divisoes));
  for(const nome of torneios){
   const c=t.campeoes.find(x=>x.nome===nome)?.clube;
   assert.ok(c,nome);
   contar(titulos[nome]??={},liga(c,divisoes));
  }
  const g=base[nac]??={jogosEstreia:0,ganhoTresAnos:0};
  if(!j)g.jogosEstreia+=t.jogos;
  if(j===2)g.ganhoTresAnos+=s.perfil.ovr-inicial;
  if(j&&t.clube!==s.temporadas.at(-2).clube)contar(resultados,t.ligaId);
 }
}
console.log(JSON.stringify({mercado,titulos,vagas,mudancas:resultados,base},null,2));
