import test from 'node:test';
import assert from 'node:assert/strict';
import {pactoDiretoriaHistoria,fixarPactoDiretoriaHistoria,meritoEsportivoHistoria,avaliarDiretoriaTemporada,reavaliarDiretoriaTecnico} from '../src/treinador/exigenciasTecnico.js';
import {objetivoTecnico,painelEstabilidadeTecnico} from '../src/treinador/tecnico.js';
const base={modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'Londrina',liga:'serieB',ano:2030,diretoria:60,torcida:55,temporadas:[]};
const meta={id:'titulo',nome:'Disputar o título',posicao:2};
test('pacto preserva meta e política da abertura; identidade por clube, liga e edição',()=>{
 const t=fixarPactoDiretoriaHistoria(base,meta),p=pactoDiretoriaHistoria(t);
 assert.deepEqual(p.objetivo,meta);assert.equal(p.ano,2030);
 assert.equal(base.pactoDiretoriaHistoria,undefined);
 assert.equal(fixarPactoDiretoriaHistoria(t,{...meta,posicao:1}),t);
 assert.deepEqual(objetivoTecnico(t),meta);
 assert.deepEqual(painelEstabilidadeTecnico(t).pacto,p);
 for(const alterado of [{ano:2031},{clube:'Guingamp'},{liga:'brasileirao'},{modalidade:'express'},{tipoEquipe:'selecao'},{motorTecnicoVersao:1}])
  assert.equal(pactoDiretoriaHistoria({...t,...alterado}),null);
 const salvo=JSON.parse(JSON.stringify(t));assert.deepEqual(pactoDiretoriaHistoria(salvo),p);
 assert.equal(fixarPactoDiretoriaHistoria({...base,modalidade:'express'},meta).pactoDiretoriaHistoria,undefined);
});
test('avaliação pendente conserva política e confiança originais após acesso, sem aplicar duas vezes',()=>{
 const t=fixarPactoDiretoriaHistoria(base,meta);
 const a={ano:2030,clube:'Londrina',liga:'serieB',posicao:1,objetivoPosicao:2,cumpriuObjetivo:true,campeao:true,acesso:{de:'serieB',para:'brasileirao'},titulosConquistados:['Série B']};
 const pend=avaliarDiretoriaTemporada(t,a,{pendente:true});
 assert.deepEqual(pend.politica,pactoDiretoriaHistoria(t).politica);
 const c={tecnico:{...t,ano:2031,liga:'brasileirao',ligasMundo:{Londrina:'brasileirao'},diretoria:1,torcida:1,temporadas:[{...a,avaliacaoDiretoria:pend}]}};
 const r=reavaliarDiretoriaTecnico(c),avaliacao=r.tecnico.temporadas[0].avaliacaoDiretoria;
 assert.equal(avaliacao.pendente,false);assert.deepEqual(avaliacao.politica,pend.politica);
 assert.equal(avaliacao.base.diretoria,60);assert.equal(avaliacao.base.torcida,55);
 assert.equal(reavaliarDiretoriaTecnico(r),r);
 assert.equal(c.tecnico.temporadas[0].avaliacaoDiretoria.pendente,true);
});
test('mérito esportivo não confunde posição, acesso, título e decisão pendente',()=>{
 const a={ano:2030,clube:'Londrina',liga:'serieB',objetivoPosicao:6,posicao:1,campeao:true,acesso:{para:'brasileirao'}};
 assert.deepEqual(meritoEsportivoHistoria(a),{meta:6,posicao:1,saldo:5,status:'superou',acesso:true,campeao:true,avaliacaoPendente:false});
 assert.equal(meritoEsportivoHistoria({...a,posicao:6,campeao:false,acesso:null}).status,'cumpriu');
 assert.equal(meritoEsportivoHistoria({...a,posicao:8}).status,'abaixo');
 assert.equal(meritoEsportivoHistoria({...a,posicao:19,rebaixado:true}).status,'rebaixado');
 assert.equal(meritoEsportivoHistoria({...a,avaliacaoDiretoria:{pendente:true}}).avaliacaoPendente,true);
 for(const x of [{...a,interrompida:true},{...a,tipoEquipe:'selecao'},{...a,objetivoPosicao:undefined},{...a,posicao:0}])assert.equal(meritoEsportivoHistoria(x),null);
});

import {perfilMercadoTecnico,temporadasMeritoHistoria,afinidadeProjetoHistoria,selecionarProjetosTecnico,avaliarCandidaturaTecnico} from '../src/treinador/mercadoProfissionalV2.js';
const acesso={ano:2030,clube:'Londrina',liga:'serieB',posicao:1,objetivoPosicao:10,cumpriuObjetivo:true,campeao:true,acesso:{de:'serieB',para:'brasileirao'},estilo:'defensivo',formacao:'4-4-2'};
const frances={ano:2032,clube:'Guingamp',liga:'franca',posicao:1,objetivoPosicao:10,cumpriuObjetivo:true,campeao:true,estilo:'ofensivo',formacao:'4-3-3'};
const clubes=[{nome:'Londrina',liga:'brasileirao',elenco:61},{nome:'Coritiba',liga:'brasileirao',elenco:69},{nome:'Santos',liga:'brasileirao',elenco:77},{nome:'Guingamp',liga:'franca',elenco:72},{nome:'Lyon',liga:'franca',elenco:82},{nome:'Milan',liga:'italia',elenco:88},{nome:'Vila Nova',liga:'serieB',elenco:58}];
test('reputação contextual usa apenas campanhas concluídas e agrupa divisões',()=>{
 const t={...base,ano:2033,reputacao:80,temporadas:[acesso,{...acesso,ano:2031,liga:'brasileirao',posicao:8,campeao:false,acesso:null},frances,{...frances,ano:2033,interrompida:true},{...frances,ano:2034,avaliacaoDiretoria:{pendente:true}},null]};
 const p=perfilMercadoTecnico(t);
 assert.equal(temporadasMeritoHistoria(t).length,3);assert.equal(p.contexto.temporadas,3);
 assert.equal(p.contexto.ligas[0].liga,'brasileirao');assert.equal(p.contexto.ligas[0].temporadas,2);
 assert.equal(p.contexto.ligas[0].acessos,1);assert.equal(p.contexto.ligas.find(x=>x.liga==='franca').titulos,1);
 assert.equal(p.ultima.ano,2032);assert.equal(p.elite,true);
 assert.deepEqual(perfilMercadoTecnico(JSON.parse(JSON.stringify(t))),p);
 for(const c of clubes){const a=afinidadeProjetoHistoria(p.contexto,c);assert.ok(a.nota>=-3&&a.nota<=7);assert.equal(a.nota,a.experiencia+a.tatica);}
});
test('acesso do Londrina favorece progressão e respeita vagas reais em 100 sementes',()=>{
 const t={...base,ano:2031,reputacao:55,temporadas:[acesso]};
 const ref=clubes[0],vagas=new Set(['Coritiba','Santos','Vila Nova']);
 for(let i=0;i<100;i++){
  const r=selecionarProjetosTecnico({tecnico:t,clubes,referencia:ref,vagas,rng:()=>i/100});
  assert.ok(r.length>0);assert.ok(r.every(c=>vagas.has(c.nome)));assert.equal(r[0].liga,'brasileirao');assert.ok(r[0].nivelProjeto>0);
  assert.ok(r[0].afinidadeProjeto);
 }
 assert.equal(avaliarCandidaturaTecnico({tecnico:t,clube:clubes[5],referencia:ref,vagas}).status,'ocupado');
});
test('título francês não oferece segunda divisão brasileira, mesmo com poucas vagas',()=>{
 const t={...base,clube:'Guingamp',liga:'franca',ano:2033,reputacao:96,temporadas:[acesso,frances]};
 const ref=clubes[3],vagas=new Set(['Lyon','Milan','Vila Nova']);
 for(const patch of [{},{desempregado:true,clube:null,anosDesempregado:0},{demitido:true,clube:null,anosDesempregado:1}]){
  const r=selecionarProjetosTecnico({tecnico:{...t,...patch},clubes,referencia:ref,vagas,rng:()=>.5});
  assert.ok(r.length);assert.ok(r.every(c=>c.liga!=='serieB'));
  const somenteBaixo=selecionarProjetosTecnico({tecnico:{...t,...patch},clubes,referencia:ref,vagas:new Set(['Vila Nova']),rng:()=>.5});
  assert.deepEqual(somenteBaixo,[]);
 }
 assert.equal(avaliarCandidaturaTecnico({tecnico:t,clube:clubes[6],referencia:ref,vagas}).status,'incompativel');
 const express={...t,modalidade:'express'};
 assert.equal(perfilMercadoTecnico(express).contexto,undefined);
 assert.ok(selecionarProjetosTecnico({tecnico:express,clubes,referencia:ref,vagas,rng:()=>.5}).every(c=>!Object.hasOwn(c,'afinidadeProjeto')));
});
