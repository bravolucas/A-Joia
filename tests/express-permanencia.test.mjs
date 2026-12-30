import test from 'node:test';
import assert from 'node:assert/strict';
import {NACIONALIDADES,CONFEDERACAO_POR_NACAO,POSICOES} from '../src/dados/data.js';
import {CLUBES_EXPRESS,LIGAS_EXPRESS} from '../src/jogador/express/catalogoExpress.js';
import {avancarCarreiraExpress as agir,criarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {anosNoClubeExpress,interesseRenovacaoExpress} from '../src/jogador/express/mercado.js';
import {avaliarDiretoriaExpress} from '../src/jogador/express/universoTecnico.js';
const taxa=(perfil,extra={})=>{let n=0;for(let i=0;i<1000;i++)if(interesseRenovacaoExpress({perfil:{codigo:'fica-'+i,...perfil},atual:{nome:'A',forca:75},ultima:{nota:6.6,jogos:30},ano:2030,...extra}))n++;return n/1000;};
test('contrato: o clube não dispensa o jogador nas primeiras temporadas',()=>{
 assert.equal(taxa({idade:25,ovr:60},{anosNoClube:1}),1);assert.equal(taxa({idade:25,ovr:60},{anosNoClube:2}),1);
 assert.equal(taxa({idade:34,ovr:60},{anosNoClube:1}),1);assert.ok(taxa({idade:34,ovr:60},{anosNoClube:2})<.8);
});
test('depois do contrato, quem rende quase sempre pode ficar e quem ficou para trás pode sair',()=>{
 assert.ok(taxa({idade:27,ovr:75},{anosNoClube:3})>=.88);assert.ok(taxa({idade:36,ovr:62},{anosNoClube:6})<=.6);
});
test('anos no clube contam só a passagem atual, sem o empréstimo',()=>{
 const t=(clube,emprestimo)=>({clube,emprestimo});
 assert.equal(anosNoClubeExpress([t('A'),t('B'),t('A'),t('A')],'A'),2);assert.equal(anosNoClubeExpress([t('A','B'),t('A')],'A'),1);assert.equal(anosNoClubeExpress([],'A'),0);
});
test('treinador: cair com time candidato à queda não demite na estreia; derrubar time forte demite',()=>{
 const clube={nome:'Clube Teste'},linha={jogos:38,posicao:20};
 assert.equal(avaliarDiretoriaExpress({clube,linha,esperado:18,acesso:'Rebaixamento',titulos:[],estreia:true}).demitido,false);
 assert.equal(avaliarDiretoriaExpress({clube,linha,esperado:5,acesso:'Rebaixamento',titulos:[],estreia:true}).demitido,true);
 assert.equal(avaliarDiretoriaExpress({clube,linha,esperado:18,acesso:'Rebaixamento',titulos:[],dirAnterior:20}).demitido,true);
});

test('jovem pode recusar o empréstimo: às vezes ganha espaço, às vezes fica no banco',()=>{
 const cat={clubes:CLUBES_EXPRESS,ligas:LIGAS_EXPRESS,posicoes:POSICOES,anoInicio:2026,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
 const jogos={ganhou:[],banco:[]};
 for(let i=0;i<60&&(jogos.ganhou.length<4||jogos.banco.length<4);i++){
  let s=criarCarreiraExpress({codigo:'briga-'+i,nome:'Jovem',nac:'BRA',posicao:'ATA',fluxoDireto:true,experiencia:3},cat);
  s=agir(s,{tipo:'clube-e-simular',clube:[...s.ofertas].sort((a,b)=>b.forca-a.forca)[0].clube},cat);
  for(let k=0;k<4;k++){
   const j=agir(s,{tipo:'continuar'},cat);
   if(j.janela==='emprestimo'){
    assert.equal(j.ofertas.length,2);assert.equal(j.permanencia,'briga');
    const n=agir(s,{tipo:'clube-e-simular',clube:s.clube},cat),u=n.temporadas.at(-1);
    assert.equal(n.clube,s.clube);assert.equal(u.emprestimo,undefined);assert.equal(n.transferencias.length,s.transferencias.length);assert.equal(u.situacao.id,'briga-por-vaga');
    jogos[u.situacao.opcao].push(u.jogos);
    assert.equal(agir(s,{tipo:'emprestimo',clube:j.ofertas[0].clube},cat).temporadas.at(-1).emprestimo,s.clube);break;
   }
   if(j.janela==='dilema'||j.permanencia===null)break;
   s=agir(s,{tipo:'clube-e-simular',clube:s.clube},cat);
  }
 }
 const media=v=>v.reduce((a,b)=>a+b,0)/v.length;
 assert.ok(jogos.ganhou.length>=2&&jogos.banco.length>=2,JSON.stringify(jogos));assert.ok(media(jogos.ganhou)>media(jogos.banco)+5,JSON.stringify(jogos));
});
