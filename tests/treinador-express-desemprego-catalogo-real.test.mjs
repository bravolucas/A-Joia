import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES,LIGAS,NACIONALIDADES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {avancarCarreiraExpress as agir} from '../src/jogador/express/carreira.js';
const cat={clubes:CLUBES,ligas:LIGAS,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
test('catálogo real: dez anos sem clube, contratação e cinco campanhas com save anual',()=>{
 let e={versao:1,etapa:'fim',ano:2046,perfil:{codigo:'auditoria-catalogo-real',nome:'Auditoria',idade:40,ovr:85,pico:95},clube:'Corinthians',temporadas:[{ano:2045,clube:'Corinthians',titulos:[]}],totais:{jogos:700,gols:200},divisoes:{},transferencias:[],vagas:{},recordes:{}};
 const legado=JSON.stringify([e.perfil,e.temporadas,e.totais]);
 assert.equal(new Set(cat.clubes.map(c=>c.nome)).size,cat.clubes.length);
 e=agir(e,{tipo:'iniciar-tecnico'},cat);
 for(let i=0;i<10;i++){
  const ano=e.ano;e=agir(e,{tipo:'aguardar-tecnico'},cat);const t=e.tecnicoExpress;
  assert.equal(e.ano,ano+1);assert.equal(t.temporadas.length,0);assert.equal(t.anosDesempregado,i+1);assert.equal(t.periodosSemClube.length,i+1);
  assert.ok(!Object.values(t.mercadoTecnicosIA.postos).some(p=>p.tecnicoId==='usuario'));
  assert.equal(t.universoCompacto.edicoes.length,i+1);assert.ok(t.ofertas.every(o=>t.mercadoTecnicosIA.postos[o.clube]?.tecnicoId===null));
  assert.equal(JSON.stringify([e.perfil,e.temporadas,e.totais]),legado);
  e=JSON.parse(JSON.stringify(e));
 }
 assert.ok(e.tecnicoExpress.ofertas.length>0);
 for(let i=0;i<5;i++){
  const t=e.tecnicoExpress,c=t.clube||t.ofertas[0]?.clube,ano=e.ano;assert.ok(c);
  e=agir(e,{tipo:'clube-tecnico',clube:c},cat);assert.equal(e.tecnicoExpress.fase,'decisao');assert.equal(e.tecnicoExpress.anosDesempregado,0);
  e=agir(e,{tipo:'simular-tecnico',plano:'equilibrio'},cat);
  assert.equal(e.ano,ano+1);const a=e.tecnicoExpress.temporadas.at(-1);
  assert.equal(a.ano,ano);assert.equal(a.jogos,a.vitorias+a.empates+a.derrotas);
  assert.equal(JSON.stringify([e.perfil,e.temporadas,e.totais]),legado);
  assert.ok(Object.values(e.tecnicoExpress.universoCompacto.clubes).every(d=>Number.isFinite(d.caixa)&&d.caixa>=0&&d.divida>=0));
  e=JSON.parse(JSON.stringify(e));
 }
 assert.equal(e.tecnicoExpress.temporadas.length,5);assert.equal(e.tecnicoExpress.periodosSemClube.length,10);
 assert.equal(e.tecnicoExpress.universoCompacto.edicoes.length,15);assert.equal(e.tecnicoExpress.mundoSelecoes.edicoes.length,4);
});
