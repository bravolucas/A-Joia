import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES,LIGAS,POSICOES,NACIONALIDADES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {painelCarreiraExpress} from '../src/jogador/express/painelCarreira.js';
import {registrarAcervoExpress,lerAcervoExpress} from '../src/jogador/express/acervo.js';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2026,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
const clone=s=>JSON.parse(JSON.stringify(s));
test('Homologação V3: 50 carreiras completas pelo fluxo direto e legado preservado',()=>{
 let anos=0,janelas=0,titulos=0,premios=0,carreirasPremiadas=0,transicoes=0,convocacoes=0;
 const clubes=new Set(),sinais=new Set(),m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
 const nacs=['BRA','ENG','ARG','POR','JAP','FRA','MAR','EUA','NZL','ITA'];
 for(let i=0;i<50;i++){
  let s=criarCarreiraExpress({codigo:'homologacao-v3-'+i,nome:'Atleta '+i,nac:nacs[i%10],posicao:POSICOES[i%POSICOES.length].id,numero:23,fluxoDireto:true},cat);
  let destino=s.ofertas[i%3].clube,bolas=0;
  for(let j=0;j<24;j++){
   const acao={tipo:'clube-e-simular',clube:destino};
   const prox=avancarCarreiraExpress(s,acao,cat);
   assert.equal(prox.etapa,'resumo');assert.equal(prox.temporadas.length,j+1);
   assert.equal(prox.perfil.idade,17+j);assert.equal(prox.perfil.numero,23);
   if(j%8===0)assert.deepEqual(prox,avancarCarreiraExpress(clone(s),acao,cat));
   const c=prox.temporadas.at(-1);
   assert.equal(c.jogos,c.porCompeticao.reduce((n,x)=>n+x.jogos,0));assert.ok(c.cleanSheets<=c.jogos);
   for(const t of c.titulos){assert.ok(c.campanhas.some(x=>x.nome===t.nome&&x.campeao===(t.tipo==='selecao'?t.clube:c.clube)));if(t.tipo==='selecao')assert.ok(c.porCompeticao.some(x=>x.nome===t.nome&&x.jogos>0));}
   if(c.premios.some(x=>x.nome==='Bola de Ouro')){assert.equal(c.bolaOuro.posicao,1);bolas++;}
   sinais.add(Math.sign(c.ovrDepois-c.ovrAntes));clubes.add(c.clube);anos++;titulos+=c.titulos.length;premios+=c.premios.length;convocacoes+=(c.selecoes||[]).filter(r=>r.convocado).length;
   s=clone(prox);
   const janela=avancarCarreiraExpress(s,{tipo:'continuar'},cat);
   if(j===23){assert.equal(janela.etapa,'fim');s=janela;break;}
   janelas++;assert.equal(janela.etapa,'mercado');assert.equal(janela.ofertas.length+Number(Boolean(janela.permanencia)),3);
   assert.equal(new Set(janela.ofertas.map(o=>o.clube)).size,janela.ofertas.length);
   if(janela.permanencia===null)assert.equal(avancarCarreiraExpress(s,{tipo:'clube-e-simular',clube:s.clube},cat),s);
   destino=i%3===0&&janela.permanencia?s.clube:i%3===1?[...janela.ofertas].sort((a,b)=>b.forca-a.forca)[0]?.clube??s.clube:janela.ofertas[j%janela.ofertas.length]?.clube??s.clube;
  }
  carreirasPremiadas+=Number(bolas>0);
  assert.equal(s.perfil.idade,40);assert.equal(s.temporadas.length,24);assert.equal(s.totais.jogos,s.temporadas.reduce((n,c)=>n+c.jogos,0));
  const painel=painelCarreiraExpress(s.temporadas);assert.equal(painel.incompleto,false);assert.equal(painel.clubes.jogos+painel.selecao.jogos,s.totais.jogos);
  // Exercitar legado real e início do treinador sem alterar histórico do atleta.
  if(i<3){
   registrarAcervoExpress(s,storage);
   assert.ok(lerAcervoExpress(storage).carreiras.find(x=>x.id===s.perfil.codigo)?.cartas.some(x=>x.edicao==='hall'));
   const antes=clone(s),tec=avancarCarreiraExpress(s,{tipo:'iniciar-tecnico'},cat);
   assert.equal(tec.etapa,'tecnico');assert.equal(tec.tecnicoExpress.modalidade,'express');assert.deepEqual(tec.temporadas,antes.temporadas);assert.deepEqual(s,antes);
   const oferta=tec.tecnicoExpress.ofertas[0];assert.ok(oferta);
   const escolhido=avancarCarreiraExpress(tec,{tipo:'clube-tecnico',clube:oferta.clube},cat);
   const avancado=avancarCarreiraExpress(escolhido,{tipo:'simular-tecnico',plano:'equilibrio'},cat);
   assert.equal(avancado.tecnicoExpress.temporadas.length,1);assert.deepEqual(avancado.temporadas,antes.temporadas);assert.deepEqual(avancado.totais,antes.totais);
   transicoes++;
  }
 }
 assert.equal(anos,1200);assert.equal(janelas,1150);assert.equal(transicoes,3);
 assert.deepEqual([...sinais].sort(),[-1,0,1]);assert.ok(clubes.size>=100&&titulos>0&&convocacoes>0);
 assert.ok(carreirasPremiadas>=1&&carreirasPremiadas<=15,'Bola de Ouro alcançável e rara');
 assert.ok(premios<=60);
 console.log('Homologação Express V3:',JSON.stringify({anos,janelas,titulos,premios,carreirasPremiadas,convocacoes,clubes:clubes.size,transicoes}));
});
