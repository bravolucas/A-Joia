import test from 'node:test';
import assert from 'node:assert/strict';
import {selecionarProjetosTecnico,prestigioClubeMercado} from '../src/treinador/mercadoProfissionalV2.js';
import {CLUBES_CONVITES_TECNICO} from '../src/treinador/tecnico.js';
const clubes=CLUBES_CONVITES_TECNICO;
const nivel=n=>prestigioClubeMercado(clubes.find(c=>c.nome===n));
const ordenados=clubes.filter(c=>c.liga==='brasileirao').sort((a,b)=>nivel(b.nome)-nivel(a.nome)),grande=ordenados[0];
const tecnico=(campanha,extra={})=>({modalidade:'historia',motorTecnicoVersao:2,reputacao:30,ano:2031,clube:grande.nome,anosDesempregado:0,...extra,
 temporadas:[{ano:2030,clube:grande.nome,liga:grande.liga,objetivoPosicao:4,jogos:38,vitorias:12,empates:10,...campanha}]});
const propostas=t=>selecionarProjetosTecnico({tecnico:t,clubes,referencia:grande,rng:()=>.5,limite:200});
const teto=t=>Math.max(...propostas(t).map(c=>nivel(c.nome)));
const demitido=tecnico({posicao:17,demitido:true},{demitido:true,desempregado:true});
const comum=tecnico({posicao:5}),campeao=tecnico({posicao:1,campeao:true,cumpriuObjetivo:true});
test('demissão não abre clube maior que o anterior; o mérito abre',()=>{
 assert.ok(teto(demitido)<nivel(grande.nome));
 assert.ok(teto(demitido)<teto(comum));assert.ok(teto(comum)<teto(campeao));
});
test('mesmo em baixa há clubes de entrada disponíveis',()=>{
 const pequeno=clubes.filter(c=>c.liga==='serieC').sort((a,b)=>nivel(a.nome)-nivel(b.nome))[0];
 const t={...demitido,reputacao:10,clube:pequeno.nome};
 const lista=selecionarProjetosTecnico({tecnico:t,clubes,referencia:pequeno,rng:()=>.5,limite:200});
 assert.ok(lista.length>=5);assert.ok(lista.every(c=>nivel(c.nome)<=54));
});
test('Express e carreiras antigas mantêm a regra anterior',()=>{
 const antigo={...demitido,modalidade:'express'};
 assert.ok(teto(antigo)>teto(demitido));
});
