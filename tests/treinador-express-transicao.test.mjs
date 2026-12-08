import test from 'node:test';
import assert from 'node:assert/strict';
import {avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
const cat={clubes:[{nome:'A',liga:'teste',forca:64},{nome:'B',liga:'teste',forca:61},{nome:'C',liga:'teste',forca:58},{nome:'D',liga:'teste',forca:55}],ligas:{teste:{nome:'Liga teste'}},selecoes:[]};
function jogador(){return {versao:1,etapa:'fim',ano:2046,perfil:{codigo:'teste',nome:'João',idade:40,ovr:72,pico:85},clube:'A',temporadas:[{ano:2045,clube:'A',titulos:[]}],totais:{jogos:700,gols:200},divisoes:{},transferencias:[],vagas:{},recordes:{gols:{valor:30}}};}
const agir=(e,a)=>avancarCarreiraExpress(e,a,cat);
test('treinador Express nasce somente depois da aposentadoria e preserva identidade e legado',()=>{
 const e=jogador(),antes=JSON.stringify(e);
 assert.equal(agir({...e,etapa:'resumo'},{tipo:'iniciar-tecnico'}).tecnicoExpress,undefined);
 const n=agir(e,{tipo:'iniciar-tecnico'});
 assert.equal(n.etapa,'tecnico');assert.equal(n.tecnicoExpress.modalidade,'express');assert.equal(n.ano,2046);assert.equal(n.perfil,e.perfil);assert.equal(n.temporadas,e.temporadas);assert.equal(JSON.stringify(e),antes);assert.equal(agir(n,{tipo:'iniciar-tecnico'}),n);
});
test('temporada técnica não acrescenta gols ou jogos à carreira de atleta nem duplica anos',()=>{
 const e=jogador(),n=agir(e,{tipo:'iniciar-tecnico'}),o=n.tecnicoExpress.ofertas[0];
 assert.ok(o);const c=agir(n,{tipo:'clube-tecnico',clube:o.clube});
 const r=agir(c,{tipo:'simular-tecnico',plano:'equilibrio'});
 assert.equal(r.ano,2047);assert.equal(r.tecnicoExpress.idade,41);assert.equal(r.tecnicoExpress.temporadas.length,1);
 assert.equal(r.temporadas,e.temporadas);assert.equal(r.totais,e.totais);assert.equal(r.perfil,e.perfil);
 const a=r.tecnicoExpress.temporadas[0];assert.equal(a.jogos,a.vitorias+a.empates+a.derrotas);assert.equal(a.pontos,3*a.vitorias+a.empates);
 assert.equal(agir(r,{tipo:'simular-tecnico',plano:'equilibrio'}),r);
 const retomado=JSON.parse(JSON.stringify(r));const proximo=agir(retomado,{tipo:'clube-tecnico',clube:o.clube});
 const segundo=agir(proximo,{tipo:'simular-tecnico',plano:'equilibrio'});assert.deepEqual(segundo.tecnicoExpress.temporadas.map(x=>x.ano),[2046,2047]);
});
test('encerramento aos 85 preserva campanhas e bloqueia novas temporadas',()=>{
 const n=agir(jogador(),{tipo:'iniciar-tecnico'}),o=n.tecnicoExpress.ofertas[0];
 const c=agir({...n,tecnicoExpress:{...n.tecnicoExpress,idade:84}},{tipo:'clube-tecnico',clube:o.clube});
 const r=agir(c,{tipo:'simular-tecnico',plano:'equilibrio'});assert.equal(r.tecnicoExpress.idade,85);assert.equal(agir(r,{tipo:'clube-tecnico',clube:o.clube}),r);
 const fim=agir(r,{tipo:'aposentar-tecnico'});assert.equal(fim.tecnicoExpress.fase,'fim');assert.equal(fim.tecnicoExpress.temporadas.length,1);
});

test('janela inicial de iniciante não depende da ordem alfabética do catálogo',()=>{
 const original=jogador(),a=agir(original,{tipo:'iniciar-tecnico'}),b=avancarCarreiraExpress(original,{tipo:'iniciar-tecnico'},{...cat,clubes:[...cat.clubes].reverse()});
 assert.ok(a.tecnicoExpress.ofertas.length);assert.deepEqual(a.tecnicoExpress.ofertas,b.tecnicoExpress.ofertas);
 const vagas=a.tecnicoExpress.mercadoTecnicosIA.postos;
 assert.ok(a.tecnicoExpress.ofertas.every(o=>vagas[o.clube].tecnicoId===null));
});
