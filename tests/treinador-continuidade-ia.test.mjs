import test from 'node:test';
import assert from 'node:assert/strict';
import {riscoContinuidadeIA} from '../src/treinador/mercadoTecnicosIA.js';
test('continuidade recompensa campanhas positivas no clube',()=>{
 const perfil={riscoSaida:.24};
 assert.equal(riscoContinuidadeIA(perfil),.24);
 assert.ok(riscoContinuidadeIA(perfil,[{delta:5,campeao:true}])<.24);
 assert.ok(riscoContinuidadeIA(perfil,[{delta:-5}])>.24);
 assert.ok(riscoContinuidadeIA(perfil,[{delta:100,campeao:true}])>=.04);
});
