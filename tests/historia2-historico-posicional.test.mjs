import test from 'node:test';
import assert from 'node:assert/strict';
import {projetarHistoricoH14,congelarLegadoH15,consultarLegadoH15} from "../src/jogador/historia2/historicoLegado.js";
import {projetarPosicionalTemporadaH14,acumularPosicionalH14} from '../src/jogador/historia2/historicoPosicional.js';
const posicional={versao:1,origem:'simulacao-posicional-v1',simulado:{passesTentados:20,passesCertos:17,desarmes:0,interceptacoes:0},goleiro:{origem:'finalizacoes-motor',defesas:3,golsSofridos:1,chutesNoAlvo:4}};
const jogo=(id,competicao)=>({id,competicao,casa:'A',fora:'B',golsCasa:2,golsFora:1,duracao:90,ficha:{jogou:true,titular:true,minutos:90,gols:0,assistencias:0,posicional}});
const novo=()=>({ano:2030,clube:'A',posicao:'GOL',ligaNome:'Liga',livroH6:{versao:1,atletaId:'x',ano:2030,clube:'A',perfilProducao:{modo:'ativo',posicional:1,atletaId:'x',ano:2030,clube:'A',posicao:'GOL'},partidas:[jogo('l','liga'),jogo('c','Copa')]},conciliacaoEstatisticasH6:{versao:1,aplicado:true,partidas:2,problemas:[],totais:{jogos:2,minutos:180,gols:0,assist:0}}});
test('H14 histórico posicional separa competições e mantém dados imutáveis',()=>{
 const t=novo(),antes=JSON.stringify(t),r=projetarPosicionalTemporadaH14(t,'x');
 assert.equal(r.temporadaCompleta,true);assert.equal(r.totais.passesCertos,34);assert.equal(r.defesasRegistradas,6);
 assert.deepEqual(r.competicoes.map(c=>[c.nome,c.fichasSimuladas,c.defesasRegistradas]),[['Liga',1,3],['Copa',1,3]]);
 assert.equal(JSON.stringify(t),antes);assert.deepEqual(projetarPosicionalTemporadaH14(JSON.parse(antes),'x'),r);
});
test('H14 histórico posicional não apresenta amostra como temporada completa',()=>{
 const t=novo();delete t.conciliacaoEstatisticasH6;assert.equal(projetarPosicionalTemporadaH14(t,'x').temporadaCompleta,false);
 const a=novo();a.livroH6.partidas[1]={...a.livroH6.partidas[1],ficha:null};const r=projetarPosicionalTemporadaH14(a,'x');
 assert.equal(r.temporadaCompleta,false);assert.equal(r.fichasSimuladas,1);assert.equal(r.competicoes[1].totais.passesTentados,null);
 const b=novo();b.conciliacaoEstatisticasH6.totais.minutos=179;assert.equal(projetarPosicionalTemporadaH14(b,'x').temporadaCompleta,false);
});
test('H14 histórico posicional rejeita saves cruzados, duplicados e legados',()=>{
 const t=novo();assert.equal(projetarPosicionalTemporadaH14(t,'outro'),null);assert.equal(projetarPosicionalTemporadaH14({...t,ano:2031},'x'),null);
 assert.equal(projetarPosicionalTemporadaH14({...t,livroH6:undefined},'x'),null);
 t.livroH6.partidas.push(t.livroH6.partidas[0]);assert.equal(projetarPosicionalTemporadaH14(t,'x'),null);
});
test('H14 histórico posicional não atribui defesa incompatível com o placar ou minutos',()=>{
 const t=novo();t.livroH6.partidas[0]={...t.livroH6.partidas[0],golsFora:2};
 const r=projetarPosicionalTemporadaH14(t,'x');assert.equal(r.defesasRegistradas,3);assert.equal(r.competicoes[0].defesasRegistradas,null);
 assert.equal(t.livroH6.partidas[0].ficha.posicional.goleiro.defesas,3);
});

test('H14 taxas usam minutos das fichas válidas e precisão ponderada',()=>{
 const t=novo();
 t.livroH6.partidas[0]={...t.livroH6.partidas[0],ficha:{...t.livroH6.partidas[0].ficha,posicional:{...posicional,simulado:{passesTentados:10,passesCertos:5,desarmes:3,interceptacoes:2}}}};
 t.livroH6.partidas[1]={...t.livroH6.partidas[1],ficha:{...t.livroH6.partidas[1].ficha,minutos:45,posicional:{...posicional,simulado:{passesTentados:30,passesCertos:27,desarmes:2,interceptacoes:1}}}};
 const r=projetarPosicionalTemporadaH14(t,'x');
 assert.equal(r.taxas.minutosAmostra,135);assert.equal(r.taxas.acertoPasses,80);
 assert.equal(r.taxas.desarmes90,3.33);assert.equal(r.taxas.interceptacoes90,2);
 assert.equal(r.taxas.percentualDefesas,75);assert.equal(r.goleiroCompleto,false);
 assert.equal(r.competicoes[0].taxas.acertoPasses,50);assert.equal(r.competicoes[1].taxas.acertoPasses,90);
 assert.equal(r.competicoes[1].taxas.percentualDefesas,null);
});
test('H14 taxas preservam denominadores desconhecidos e cobertura de goleiro',()=>{
 const t=novo();assert.equal(projetarPosicionalTemporadaH14(t,'x').goleiroCompleto,true);
 t.livroH6.partidas[0]={...t.livroH6.partidas[0],ficha:{...t.livroH6.partidas[0].ficha,posicional:null}};
 const r=projetarPosicionalTemporadaH14(t,'x');
 assert.equal(r.taxas.minutosAmostra,90);assert.equal(r.taxas.acertoPasses,85);
 assert.equal(r.competicoes[0].taxas.acertoPasses,null);assert.equal(r.competicoes[0].taxas.desarmes90,null);
 assert.equal(r.goleiroCompleto,false);assert.equal(r.temporadaCompleta,false);
});

const linha=(t,ano=t.ano)=>({ano,clube:t.clube,posicao:t.posicao,posicional:projetarPosicionalTemporadaH14(t,'x')});
test('H14 carreira pondera taxas e exclui temporadas sem dados dos denominadores',()=>{
 const a=linha(novo()),t=novo();t.livroH6.partidas[1]={...t.livroH6.partidas[1],ficha:null};
 t.livroH6.partidas[0]={...t.livroH6.partidas[0],ficha:{...t.livroH6.partidas[0].ficha,posicional:{...posicional,simulado:{passesTentados:10,passesCertos:5,desarmes:2,interceptacoes:1}}}};
 const b=linha(t,2031),r=acumularPosicionalH14([a,b,{ano:2032,posicao:'ATA'}]);
 assert.equal(r.temporadasRegistradas,3);assert.equal(r.temporadas,2);assert.equal(r.temporadasCompletas,1);assert.equal(r.completa,false);
 assert.equal(r.totais.passesTentados,50);assert.equal(r.totais.passesCertos,39);assert.equal(r.taxas.acertoPasses,78);assert.equal(r.taxas.minutosAmostra,270);
 assert.equal(r.taxas.desarmes90,.67);assert.equal(r.defesasRegistradas,9);assert.equal(r.taxas.percentualDefesas,75);
 assert.deepEqual(r.porPosicao[0].recordes.defesas,{ano:2030,clube:'A',valor:6});
});
test('H14 carreira não soma ano duplicado e separa posições',()=>{
 const a=linha(novo()),t=novo();t.posicao='ZAG';t.livroH6.perfilProducao.posicao='ZAG';const b=linha(t,2031);
 const r=acumularPosicionalH14([a,a,b]);assert.deepEqual(r.anosExcluidos,[2030]);assert.equal(r.temporadas,1);assert.equal(r.porPosicao[0].posicao,'ZAG');assert.equal(r.defesasRegistradas,null);assert.equal(r.completa,false);
 assert.deepEqual(acumularPosicionalH14([a,b],[2030]),r);
 assert.equal(acumularPosicionalH14([{ano:2029}]),null);
 const ambos=acumularPosicionalH14([a,b]);assert.equal(ambos.completa,true);assert.deepEqual(ambos.porPosicao.map(x=>x.posicao),['GOL','ZAG']);
});
test('H15 congela amostra posicional ao aposentar e preserva legado após recarga',()=>{
 const c={museuId:'x',aposentado:true,temporadas:[novo()],totais:{}};
 const antes=JSON.stringify(c),h=projetarHistoricoH14(c),r=congelarLegadoH15(c,{optIn:true});
 assert.deepEqual(r.legadoH15.posicionalCarreira,h.posicionalCarreira);assert.equal(JSON.stringify(c),antes);
 assert.equal(congelarLegadoH15(r,{optIn:true}),r);assert.equal(congelarLegadoH15(c),c);
 const reaberto=JSON.parse(JSON.stringify(r));reaberto.tecnico=true;reaberto.temporadas=[];
 assert.deepEqual(consultarLegadoH15(reaberto).posicionalCarreira,h.posicionalCarreira);
 assert.equal(projetarHistoricoH14({...c,temporadas:[novo(),novo()]}).posicionalCarreira,undefined);
 assert.equal(consultarLegadoH15({...c,temporadas:[]}).posicionalCarreira,undefined);
});
