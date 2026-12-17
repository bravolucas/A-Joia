import test from 'node:test';
import assert from 'node:assert/strict';
import {projetarHistoricoH14,congelarLegadoH15,consultarLegadoH15} from '../src/jogador/historia2/historicoLegado.js';
test('pódio incompleto não interrompe histórico',()=>{
 const h=projetarHistoricoH14({temporadas:[{ano:2026,bola:{pos:1,top:[null,{nome:'Atleta'}]}}]});
 assert.equal(h.premios[0].podio[0].nome,null);
 assert.equal(h.premios[0].podio[1].nome,'Atleta');
});
test('legado ignora rótulos inválidos sem modificar save original',()=>{
 const c={aposentado:true,museuId:'a',legadoNarrativo:[null,{nome:'Herói'}]};
 const novo=congelarLegadoH15(c,{optIn:true});
 assert.deepEqual(novo.legadoH15.rotulos,[{nome:'Herói',motivo:null}]);
 assert.equal(Object.hasOwn(c,'legadoH15'),false);
});
test('legado sem identidade não é aceito como encerramento registrado',()=>{
 assert.equal(consultarLegadoH15({aposentado:true,legadoH15:{versao:1}}).origem,'histórico legado');
});

import {projetarPosicionalTemporadaH14} from '../src/jogador/historia2/historicoPosicional.js';
function temporada(partida){
 return {ano:2026,clube:'A',posicao:'ATA',livroH6:{versao:1,atletaId:'a',ano:2026,clube:'A',perfilProducao:{modo:'ativo',posicional:1,atletaId:'a',ano:2026,clube:'A',posicao:'ATA'},partidas:[{id:'1',competicao:'liga',casa:'A',fora:'B',duracao:90,golsCasa:0,golsFora:0,...partida}]}};
}
test('H14 rejeita adversário ausente ou vazio',()=>{
 for(const fora of [undefined,null,'',' '])assert.equal(projetarPosicionalTemporadaH14(temporada({fora}),'a'),null);
});
test('H14 rejeita fichas de tipo inválido',()=>{
 for(const ficha of [false,0,'',[],true])assert.equal(projetarPosicionalTemporadaH14(temporada({ficha}),'a'),null);
});
test('H14 aceita partida sem ficha individual',()=>{
 assert.notEqual(projetarPosicionalTemporadaH14(temporada({ficha:null}),'a'),null);
});

test('taxa gratuita e taxa desconhecida permanecem distintas',()=>{
 const c={transferencias:[{ano:2026,de:'A',para:'B',valor:0},{ano:2027,de:'B',para:'C'},{ano:2028,de:'C',para:'D',valor:12000},null]};
 const antes=JSON.stringify(c);const h=projetarHistoricoH14(c);
 assert.deepEqual(h.transferencias.map(t=>t.valor),[0,null,12000]);assert.equal(JSON.stringify(c),antes);
});
test('empréstimo ativo não duplica registro cumulativo',()=>{
 const c={movimentosTemporarios:[{ano:2026,de:'A',para:'B',tipo:'emprestimo',anos:1}],emprestimo:{inicio:2026,origem:'A',destino:'B',duracao:1}};
 const h=projetarHistoricoH14(c);assert.equal(h.movimentosTemporarios.length,1);assert.equal(h.movimentosTemporarios[0].ativo,true);
});
test('save antigo sem movimentações mantém listas vazias',()=>{
 const h=projetarHistoricoH14({});assert.deepEqual(h.transferencias,[]);assert.deepEqual(h.movimentosTemporarios,[]);
});

test('legado financeiro e temporário sobrevive à serialização',()=>{
 const c={aposentado:true,museuId:'persistencia',transferencias:[{ano:2026,de:'A',para:'B',valor:12000}],movimentosTemporarios:[{ano:2027,de:'B',para:'C',tipo:'emprestimo',anos:1},{ano:2028,de:'C',para:'B',tipo:'retornoEmprestimo'}]};
 const novo=congelarLegadoH15(c,{optIn:true});const salvo=JSON.parse(JSON.stringify(novo));
 const l=consultarLegadoH15(salvo);assert.equal(l.transferencias[0].valor,12000);assert.equal(l.movimentosTemporarios.length,2);assert.equal(Object.hasOwn(c,'legadoH15'),false);
});

test('legado congelado não é sobrescrito na fase treinador',()=>{
 const c={aposentado:true,museuId:'treinador',temporadas:[{ano:2026,jogos:30,gols:10}],transferencias:[{ano:2026,de:'A',para:'B',valor:5000}]};
 const jogador=congelarLegadoH15(c,{optIn:true});const antes=JSON.stringify(jogador.legadoH15);
 const treinador={...jogador,tecnico:true,temporadas:[{ano:2040,jogos:50,gols:0}],transferencias:[]};
 assert.equal(congelarLegadoH15(treinador,{optIn:true}),treinador);assert.equal(JSON.stringify(treinador.legadoH15),antes);assert.equal(consultarLegadoH15(treinador).acumulado.gols,10);assert.equal(consultarLegadoH15(treinador).transferencias[0].valor,5000);
});

test('consulta de save antigo normaliza rótulos sem alterar o original',()=>{
 const c={aposentado:true,legadoNarrativo:[null,false,{}, {nome:' '},{nome:'Herói',motivo:42},{nome:'Ídolo',motivo:'Clube'}]};
 const antes=JSON.stringify(c);
 assert.deepEqual(consultarLegadoH15(c).rotulos,[{nome:'Herói',motivo:null},{nome:'Ídolo',motivo:'Clube'}]);
 assert.equal(JSON.stringify(c),antes);
});

test('H14/H15 não certificam totais e recordes de temporadas duplicadas',()=>{
 const c={aposentado:true,museuId:'a',temporadas:[{ano:2026,jogos:20,gols:5},{ano:2026,jogos:30,gols:10}],totais:{gols:10}};
 const h=projetarHistoricoH14(c);assert.equal(h.acumulado.gols,null);assert.equal(h.melhores.gols,null);assert.equal(h.totaisLegados.gols,10);assert.deepEqual(h.duplicados,[2026]);
 const l=consultarLegadoH15(congelarLegadoH15(c,{optIn:true}));assert.equal(l.acumulado.gols,null);assert.deepEqual(l.duplicados,[2026]);
});
