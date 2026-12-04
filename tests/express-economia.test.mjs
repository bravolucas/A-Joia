import test from 'node:test';
import assert from 'node:assert/strict';
import {ganhosTemporadaExpress,salarioExpress,valorMercadoExpress,resumoLegadoExpress} from '../src/jogador/express/economia.js';
import {contratoExpress} from '../src/jogador/express/contratos.js';
test('salário é contratual, bônus depende de conquistas, patrimônio não duplica após reload',()=>{
 const perfil={codigo:'economia',ovr:70,idade:21},clube={nome:'A',forca:70};
 const contrato=contratoExpress({perfil,clube,ano:2028});
 const normal=ganhosTemporadaExpress({perfil,clube,contrato,card:{}});
 const campeao=ganhosTemporadaExpress({perfil:{...perfil,ovr:90},clube,contrato,card:{titulos:[{tipo:'continental',nome:'Libertadores'}]}});
 assert.equal(normal.salario,contrato.salarioAnual);assert.equal(campeao.salario,normal.salario);
 assert.ok(campeao.poupado>normal.poupado);assert.ok(valorMercadoExpress({...perfil,ovr:90})>valorMercadoExpress(perfil));
 const estado={perfil,temporadas:[{ano:2027,clube:'A',jogos:30},{ano:2028,clube:'A',jogos:45,financas:campeao,titulos:[{tipo:'continental',nome:'Libertadores'}]}]};
 const r=resumoLegadoExpress(estado);
 assert.equal(r.patrimonio,campeao.poupado);assert.equal(r.comDados,1);assert.equal(r.temporadas,2);
 assert.deepEqual(resumoLegadoExpress(JSON.parse(JSON.stringify(estado))),r);
 assert.ok(r.feitos.some(x=>x.nome==='Libertadores'));assert.ok(salarioExpress(perfil,clube)>0);
});
