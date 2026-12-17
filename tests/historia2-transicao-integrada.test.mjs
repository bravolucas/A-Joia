import test from 'node:test';
import assert from 'node:assert/strict';
import {criarJogador,jogarTemporada,fecharTemporada,aposentar} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnico} from '../src/treinador/tecnico.js';
import {congelarLegadoH15,consultarLegadoH15} from '../src/jogador/historia2/historicoLegado.js';
test('H15 transição real preserva identidade, universo, temporada e retrospectiva',()=>{
 const c=criarJogador({nome:'Auditoria Legado',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',codigo:'H15-TRANSICAO'});
 c.museuId='audit-h15';c.clubeNome='Flamengo';c.primeiroClube='Flamengo';c.flags.baseEscolhida=true;
 const {c:simulado,card}=jogarTemporada(c);
 const f=fecharTemporada(simulado,card);
 // Fixture de idade para exercitar a passagem; não representa carreira completa.
 const a=congelarLegadoH15(aposentar({...f.c,idade:35}),{optIn:true});
 const antes=JSON.stringify(a.legadoH15);
 const t=iniciarCarreiraTecnico(a);
 assert.equal(t.tecnico.origem,'historia-jogador');assert.equal(t.tecnico.anoInicio,a.ano);
 assert.equal(t.museuId,a.museuId);assert.equal(t.mundo,a.mundo);
 assert.deepEqual(t.temporadas,a.temporadas);assert.equal(JSON.stringify(t.legadoH15),antes);
 const recarregado=JSON.parse(JSON.stringify(t));
 assert.equal(consultarLegadoH15(recarregado).temporadas,1);
 assert.equal(JSON.stringify(recarregado.legadoH15),antes);
});
