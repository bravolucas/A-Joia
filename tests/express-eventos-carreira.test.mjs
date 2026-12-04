import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES,LIGAS,NACIONALIDADES,POSICOES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {eventoCarreiraExpress} from '../src/jogador/express/eventosCarreira.js';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2026,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
test('decisões situacionais são determinísticas, válidas e têm consequências',()=>{
 let s=criarCarreiraExpress({codigo:'contexto-0',nome:'Atleta',nac:'BRA',posicao:'ATA'},cat);
 s=avancarCarreiraExpress(s,{tipo:'clube',clube:s.ofertas[0].clube},cat);
 const clube=CLUBES.find(c=>c.nome===s.clube),e=eventoCarreiraExpress(s,clube);
 assert.equal(e.id,'estreia');assert.deepEqual(e,eventoCarreiraExpress(JSON.parse(JSON.stringify(s)),clube));
 assert.equal(avancarCarreiraExpress(s,{tipo:'decidir',id:'invalido'},cat),s);
 const a=avancarCarreiraExpress(s,{tipo:'decidir',id:e.opcoes[0].id},cat),b=avancarCarreiraExpress(s,{tipo:'decidir',id:e.opcoes[1].id},cat);
 assert.equal(a.etapa,'resumo');assert.equal(a.temporadas.length,1);assert.equal(a.temporadas[0].eventoCarreira.escolha,e.opcoes[0].id);
 assert.notDeepEqual(a.perfil,b.perfil);
 assert.equal(avancarCarreiraExpress(a,{tipo:'decidir',id:e.opcoes[0].id},cat),a);
 const lesao={...s,ano:2027,temporadas:[{clube:s.clube,lesao:true}]};
 assert.equal(eventoCarreiraExpress(lesao,clube).id,'recuperacao');
 const mudou={...lesao,temporadas:[{clube:'Outro',lesao:false}]};
 assert.equal(eventoCarreiraExpress(mudou,clube).id,'adaptacao');
});
test('carreiras completas usam decisões situacionais e mercado anual',()=>{
 const vistos=new Set();
 for(let i=0;i<8;i++){
  let s=criarCarreiraExpress({codigo:'contexto-'+i,nome:'Atleta',nac:['BRA','ENG','POR','ARG'][i%4],posicao:POSICOES[i%POSICOES.length].id},cat);
  s=avancarCarreiraExpress(s,{tipo:'clube',clube:s.ofertas[i%3].clube},cat);
  for(let j=0;j<24;j++){
   const clube=CLUBES.find(c=>c.nome===s.clube),e=eventoCarreiraExpress(s,clube),op=e.opcoes[(i+j)%e.opcoes.length];
   vistos.add(e.id);
   s=avancarCarreiraExpress(s,{tipo:'decidir',id:op.id},cat);
   assert.equal(s.etapa,'resumo');assert.equal(s.temporadas.length,j+1);
   assert.equal(s.temporadas.at(-1).eventoCarreira.escolha,op.id);
   s=avancarCarreiraExpress(s,{tipo:'continuar'},cat);
   if(j<23){assert.equal(s.etapa,'mercado');assert.ok(s.ofertas.length);s=avancarCarreiraExpress(s,{tipo:'clube',clube:i%2||s.renovacao?.obrigatorio?s.ofertas[0].clube:s.clube},cat);}
  }
  assert.equal(s.etapa,'fim');assert.equal(s.perfil.idade,40);
 }
 assert.ok(vistos.size>=5);
});
