import test from 'node:test';
import assert from 'node:assert/strict';
import {propostaRenovacaoTecnico} from '../src/treinador/mercadoTecnico.js';
const j={id:'x',nome:'Teste',salario:100,idade:27};
test('renovação sem opções mantém a regra antiga',()=>{
 const s=Math.ceil(100*1.1);assert.deepEqual(propostaRenovacaoTecnico(j,3),{salario:s,luvas:s*2,contrato:3});
});
test('papel combinado e idade mudam o pedido',()=>{
 const titular=propostaRenovacaoTecnico(j,3,{papel:'titular'}),reserva=propostaRenovacaoTecnico(j,3,{papel:'reserva'}),livre=propostaRenovacaoTecnico(j,3,{});
 assert.ok(titular.minimo<livre.minimo&&reserva.minimo>livre.minimo);
 assert.ok(propostaRenovacaoTecnico({...j,idade:33},3,{}).minimo<livre.minimo,'veterano aceita menos por contrato longo');
 assert.ok(propostaRenovacaoTecnico({...j,idade:21},4,{}).minimo>livre.minimo,'jovem pede mais por contrato longo');
 assert.throws(()=>propostaRenovacaoTecnico(j,3,{papel:'craque'}),/Papel/);
});
test('troca por luvas: salário menor, luvas maiores, sem vantagem gratuita',()=>{
 const sem=propostaRenovacaoTecnico(j,3,{}),com=propostaRenovacaoTecnico(j,3,{luvasPct:20});
 assert.ok(com.salario<sem.salario);assert.ok(com.luvas>sem.luvas);
 assert.equal(com.luvasTroca,Math.round((com.pedido-com.minimo)*12*3*.9));
 assert.ok(com.luvasTroca<(sem.salario-com.salario)*12*3,'o clube economiza um pouco pagando antes');
 assert.throws(()=>propostaRenovacaoTecnico(j,3,{luvasPct:15}),/luvas/);
});
test('salário oferecido: aceita a partir do mínimo, nível acompanha a oferta',()=>{
 const base=propostaRenovacaoTecnico(j,3,{});
 assert.equal(base.aceita,true);assert.equal(base.nivel,'medio');
 const baixa=propostaRenovacaoTecnico(j,3,{salario:base.minimo-1});assert.equal(baixa.aceita,false);assert.equal(baixa.nivel,'baixo');
 assert.equal(propostaRenovacaoTecnico(j,3,{salario:base.minimo*1.2}).nivel,'alto');
});

import {prepararGestaoTecnico,negociarElencoTecnico,renovarJogadorTecnico} from '../src/treinador/mercadoTecnico.js';
import {estadoConvivenciaHistoria} from '../src/treinador/convivenciaHistoria.js';
import {gerarMundoJogadores} from '../src/comum/lib.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
const pronto=()=>prepararGestaoTecnico({nome:'Treinador',idade:45,ano:2030,mundo:gerarMundoJogadores(geradorTecnico('unificado')),tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'Avaí',liga:'brasileirao',elenco:65,ano:2030,fase:'pretemporada',temporadas:[],personagens:[],reputacao:50,moral:50,diretoria:60,torcida:50}});

test('renovação negociada na carreira História grava salário, luvas e papel na convivência',()=>{
 const c=pronto(),alvo=c.tecnico.gestao.elenco.find(j=>j.contrato<=2&&!j.emprestimo&&!j.voce);
 assert.ok(alvo,'há contrato na janela de renovação');
 assert.throws(()=>renovarJogadorTecnico(c,alvo.id,{anos:3,salario:1}),/recusou/);
 const r=negociarElencoTecnico(c,'renovacao',alvo.id,{anos:3,papel:'titular',luvasPct:10});
 assert.equal(r.tecnico.avisoGestao?.erro??false,false,r.tecnico.avisoGestao?.texto);
 const novo=r.tecnico.gestao.elenco.find(j=>j.id===alvo.id),mov=r.tecnico.gestao.movimentos.at(-1);
 assert.equal(novo.contrato,3);assert.equal(mov.papel,'titular');assert.equal(novo.salario,mov.salario);
 assert.equal(r.tecnico.gestao.saldo,c.tecnico.gestao.saldo-mov.valor);
 const acordo=estadoConvivenciaHistoria(r.tecnico).acordos.find(a=>a.id===String(alvo.mundoId??alvo.id));
 assert.equal(acordo?.papel,'titular');assert.equal(acordo.renovacao.ano,c.tecnico.ano);
});
