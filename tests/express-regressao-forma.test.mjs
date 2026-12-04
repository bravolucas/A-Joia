import test from 'node:test';
import assert from 'node:assert/strict';
import {momentoExpress,evoluirExpress} from '../src/jogador/express/atleta.js';
const perfil={codigo:'regressao-forma',nome:'Atleta',posicao:'ATA',nac:'BRA',idade:20,ovr:65,potencial:88,forma:0,moral:65};
test('forma neutra permite ascensão e crise sem viés positivo excessivo',()=>{
 const cont={ascensao:0,regular:0,crise:0};
 for(let i=0;i<1000;i++){
  const s='forma-neutra-'+i;
  const f=momentoExpress({perfil,semente:s});
  assert.deepEqual(f,momentoExpress({perfil:JSON.parse(JSON.stringify(perfil)),semente:s}));
  assert.ok(f.forma>=-3&&f.forma<=3);
  cont[f.momento]++;
 }
 assert.ok(cont.ascensao>=80&&cont.ascensao<=200);
 assert.ok(cont.crise>=90&&cont.crise<=250);
 assert.ok(cont.regular>=550);
 assert.ok(cont.ascensao<=cont.crise*1.5);
});
test('crise e falta de minutos podem reduzir o overall de jovem sem ultrapassar os limites',()=>{
 for(let i=0;i<100;i++){
  const base={perfil,jogos:5,nota:5.8,treino:'equilibrio',semente:'forma-neutra-'+i};
  const crise=evoluirExpress({...base,momento:-3}),regular=evoluirExpress({...base,momento:0});
  assert.ok(crise.ovr<perfil.ovr&&crise.ovr<regular.ovr);
  assert.ok(crise.ovr>=40&&crise.ovr<=perfil.potencial);
  assert.equal(crise.idade,perfil.idade+1);
 }
});
