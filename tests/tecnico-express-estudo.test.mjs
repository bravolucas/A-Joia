import test from 'node:test';
import assert from 'node:assert/strict';
import {NACIONALIDADES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {CLUBES_EXPRESS,LIGAS_EXPRESS} from '../src/jogador/express/catalogoExpress.js';
import {avancarCarreiraExpress as agir} from '../src/jogador/express/carreira.js';
const cat={clubes:CLUBES_EXPRESS,ligas:LIGAS_EXPRESS,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
const parado=(codigo,reputacao)=>{
 const e=agir({versao:1,etapa:'fim',ano:2050,perfil:{codigo,nome:'Teste',nac:'BRA',idade:40,ovr:50,pico:68},clube:'América-MG',temporadas:[{ano:2049,clube:'América-MG',titulos:[]}],totais:{},divisoes:{},transferencias:[],vagas:{},recordes:{}},{tipo:'iniciar-tecnico'},cat);
 return {...e,tecnicoExpress:{...e.tecnicoExpress,reputacao,demitido:true,desempregado:true,ofertas:[],ofertasSelecao:[]}};
};
test('um ano de estudo sempre devolve o técnico ao mercado',()=>{
 for(const [i,rep] of [10,20,30,35].entries()){
  const antes=parado('estudo-'+i,rep),depois=agir(antes,{tipo:'aguardar-tecnico',estudar:true},cat),t=depois.tecnicoExpress;
  assert.equal(depois.ano,antes.ano+1);assert.deepEqual(t.estudos,[2050]);assert.equal(t.idade,antes.tecnicoExpress.idade+1);
  assert.ok(t.reputacao>rep&&t.reputacao<=65,`rep ${rep} -> ${t.reputacao}`);assert.ok(t.ofertas.length>=2,`rep ${rep}: ${t.ofertas.length}`);
  const c=agir(depois,{tipo:'clube-tecnico',clube:t.ofertas[0].clube},cat);assert.equal(c.tecnicoExpress.clube,t.ofertas[0].clube);
  assert.equal(agir(c,{tipo:'simular-tecnico'},cat).tecnicoExpress.temporadas.length,1);
 }
});
test('esperar não muda a reputação e estudar só vale para quem está sem proposta',()=>{
 const p=parado('estudo-espera',35);assert.equal(agir(p,{tipo:'aguardar-tecnico'},cat).tecnicoExpress.reputacao,35);
 const com={...p,tecnicoExpress:{...p.tecnicoExpress,ofertas:[{clube:'Figueirense'}]}},d=agir(com,{tipo:'aguardar-tecnico',estudar:true},cat);
 assert.equal(d.tecnicoExpress.reputacao,35);assert.equal(d.tecnicoExpress.estudos,undefined);
});
