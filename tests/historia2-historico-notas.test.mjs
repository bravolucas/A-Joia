import test from 'node:test';
import assert from 'node:assert/strict';
import {ORIGEM_NOTA_H6} from '../src/jogador/historia2/notaPartida.js';
import {projetarNotasTemporadaH14,acumularNotasCarreiraH14} from '../src/jogador/historia2/historicoNotas.js';
import {projetarHistoricoH14,congelarLegadoH15,consultarLegadoH15} from '../src/jogador/historia2/historicoLegado.js';

const partida=(id,competicao,nota=7.2,minutos=90)=>({
 id,competicao,casa:'A',fora:'B',golsCasa:2,golsFora:0,duracao:90,
 ficha:{jogou:minutos>0,titular:minutos===90,minutos,gols:0,assistencias:0,
  nota:minutos>=15?nota:null,...(minutos>=15&&nota!==null?{origemNota:ORIGEM_NOTA_H6}:{})}
});
const temporada=(ano=2030)=>({
 ano,clube:'A',posicao:'ATA',ligaNome:'Liga 1',nota:7.6,origemNota:ORIGEM_NOTA_H6,
 livroH6:{versao:1,atletaId:'id-1',ano,clube:'A',partidas:[
  partida('l','liga',7.2),partida('c','Copa',8),partida('r','Copa',null,0)
 ],perfilProducao:{modo:'ativo',avaliacao:1,atletaId:'id-1',ano,clube:'A',posicao:'ATA'}},
 conciliacaoEstatisticasH6:{versao:1,aplicado:true,notaAplicada:true,partidas:3,problemas:[]}
});
test('H14 notas conciliadas preservam amostra e origem por competição',()=>{
 const t=temporada(),before=JSON.stringify(t),r=projetarNotasTemporadaH14(t,'id-1');
 assert.equal(r.partidas,3);assert.equal(r.fichas,3);
 assert.equal(r.elegiveis,2);assert.equal(r.avaliadas,2);assert.equal(r.media,7.6);
 assert.equal(r.completa,true);assert.equal(r.arquivosConciliados,true);
 assert.equal(r.notaAnualCorresponde,true);
 assert.deepEqual(r.competicoes.map(c=>[c.nome,c.partidas,c.avaliadas,c.media]),[['Liga 1',1,1,7.2],['Copa',2,1,8]]);
 assert.equal(JSON.stringify(t),before);
 assert.deepEqual(projetarNotasTemporadaH14(JSON.parse(before),'id-1'),r);
});
test('H14 não confunde ausência de ficha, avaliação antiga e participação curta',()=>{
 const t=temporada();t.livroH6.partidas[0].ficha=null;
 const r=projetarNotasTemporadaH14(t,'id-1');
 assert.equal(r.fichas,2);assert.equal(r.elegiveis,1);assert.equal(r.avaliadas,1);
 assert.equal(r.media,8);assert.equal(r.completa,false);assert.equal(r.notaAnualCorresponde,null);
 const t2=temporada();t2.livroH6.partidas[0].ficha.origemNota='outra-origem';
 const r2=projetarNotasTemporadaH14(t2,'id-1');
 assert.equal(r2.elegiveis,2);assert.equal(r2.avaliadas,1);assert.equal(r2.completa,false);
 assert.equal(r2.competicoes[0].media,null);
 const r3=projetarNotasTemporadaH14(temporada(),'id-1');
 assert.equal(r3.competicoes[1].elegiveis,1); // Banco 0 min não entra no denominador.
});
test('H14 não apresenta notas de save cruzado, partida duplicada ou ficha inconsistente',()=>{
 assert.equal(projetarNotasTemporadaH14(temporada(),'id-invalido'),null);
 const errado=temporada();errado.livroH6.ano=2031;assert.equal(projetarNotasTemporadaH14(errado,'id-1'),null);
 const duplicado=temporada();duplicado.livroH6.partidas.push(duplicado.livroH6.partidas[0]);
 assert.equal(projetarNotasTemporadaH14(duplicado,'id-1'),null);
 const fora=temporada();fora.livroH6.partidas[0].casa='C';assert.equal(projetarNotasTemporadaH14(fora,'id-1'),null);
 const f=temporada();f.livroH6.partidas[1].ficha.minutos=200;
 assert.equal(projetarNotasTemporadaH14(f,'id-1'),null);
});
test('H14 e H15 mostram discrepância anual sem alterar ranking ou nota',()=>{
 const t=temporada();t.nota=8.1;
 const r=projetarNotasTemporadaH14(t,'id-1');assert.equal(r.notaAnualCorresponde,false);
 const c={museuId:'id-1',aposentado:true,temporadas:[t],totais:{},lista:[]};
 const h=projetarHistoricoH14(c);
 assert.equal(h.temporadas[0].nota,8.1);assert.equal(h.temporadas[0].notasH14.media,7.6);
 assert.equal(h.notasCarreira.media,7.6);
 assert.deepEqual(h.premios,[]);
});
test('H14 média ponderada da carreira não usa média simples de temporadas',()=>{
 const a=temporada(),b=temporada(2031);
 b.nota=6;b.livroH6.partidas=[partida('s','liga',6)];
 b.conciliacaoEstatisticasH6.partidas=1;
 const c={museuId:'id-1',temporadas:[a,b],totais:{}};
 const h=projetarHistoricoH14(c);
 assert.equal(h.notasCarreira.avaliadas,3);assert.equal(h.notasCarreira.media,7.07);
 assert.equal(h.notasCarreira.completa,true);
 const legado={...c,temporadas:[...c.temporadas,{ano:2032,clube:'A'}]};
 assert.equal(projetarHistoricoH14(legado).notasCarreira.completa,false);
 const repetida=acumularNotasCarreiraH14([h.temporadas[0],h.temporadas[0],h.temporadas[1]]);
 assert.equal(repetida.avaliadas,1);assert.deepEqual(repetida.anosExcluidos,[2030]);
});
test('H15 snapshot preserva nota ponderada após transição para treinador',()=>{
 const c={museuId:'id-1',nome:'Teste',ano:2050,idade:40,aposentado:true,temporadas:[temporada()],totais:{},lista:[]};
 const before=JSON.stringify(c);
 const frozen=congelarLegadoH15(c,{optIn:true});
 assert.equal(frozen.legadoH15.notasCarreira.media,7.6);
 assert.equal(JSON.stringify(c),before);
 const restored=JSON.parse(JSON.stringify(frozen));
 restored.tecnico={temporadas:[{ano:2051}]};restored.temporadas=[];
 assert.equal(consultarLegadoH15(restored).notasCarreira.avaliadas,2);
 assert.equal(congelarLegadoH15(restored,{optIn:true}),restored);
 const sem={...c,temporadas:[{ano:2030,clube:'A'}]};
 assert.equal(projetarHistoricoH14(sem).notasCarreira,undefined);
});
