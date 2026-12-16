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
