import test from 'node:test';
import assert from 'node:assert/strict';
import {definirFocoIndividualF5 as definir,consultarFocoIndividualF5 as consultar,opcoesFocoIndividualF5 as opcoes} from '../src/treinador/focoIndividualF5.js';
const p={id:'p',clubeNome:'A',posicao:'MC',idade:20,ovr:70,potencial:90,posicoesSecundarias:[{posicao:'PD',apto:true},{posicao:'ATA',apto:false}]};
const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030,fase:'calendario'},mundo:{jogadores:[p]}};
test('F5: foco por função apta, persistência compacta e remoção',()=>{
 const antes=JSON.stringify(c),a=definir(c,'p','organizador');
 assert.equal(consultar(a,p).funcao,'organizador');assert.deepEqual(consultar(a,p).atributos,['passe','visao','decisao']);
 assert.deepEqual(consultar(JSON.parse(JSON.stringify(a)),p),consultar(a,p));
 assert.equal(consultar(definir(a,'p',null),p),null);
 assert.equal(JSON.stringify(c),antes);assert.strictEqual(a.mundo,c.mundo);
 assert.ok(opcoes(p).some(x=>x.id==='ponta'));assert.ok(!opcoes(p).some(x=>x.id==='finalizador'));
});
test('F5: rejeita outro clube, posição não apta, modo Express e partida ativa',()=>{
 assert.throws(()=>definir(c,'ausente','organizador'));
 assert.throws(()=>definir(c,'p','finalizador'));
 for(const extra of [{modalidade:'express'},{partidaManualHistoria:{}},{fase:'resultado'},{tipoEquipe:'selecao'},{demitido:true}])assert.throws(()=>definir({...c,tecnico:{...c.tecnico,...extra}},'p','organizador'));
});
test('F5: plano de outro clube ou edição não aparece e saída elimina referência ativa',()=>{
 const a=definir(c,'p','organizador');
 assert.equal(consultar({...a,tecnico:{...a.tecnico,ano:2031}},p),null);
 assert.equal(consultar(a,{...p,clubeNome:'B'}),null);
 const novo={...p,id:'q'},b=definir({...a,mundo:{jogadores:[novo]}},'q','volante');
 assert.deepEqual(b.tecnico.focosIndividuaisF5.planos,[{id:'q',funcao:'volante'}]);
});
