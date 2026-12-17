import test from 'node:test';
import assert from 'node:assert/strict';
import {definirFocoIndividualF5,registrarExposicaoIndividualF5,exposicaoFocoIndividualF5,focosEvolucaoF5} from '../src/treinador/focoIndividualF5.js';
import {evoluirAtributosHistoria,perfilAtletaHistoria,calcularOvrPerfilHistoria} from '../src/simulacao/perfilAtletaHistoria.js';
import {diaMedicoHistoria} from '../src/treinador/departamentoMedicoHistoria.js';
const p={id:'p',clubeNome:'A',posicao:'MC',idade:20,ovr:70,potencial:90};
const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030,fase:'calendario'},mundo:{jogadores:[p]}};
function janela(c,data,tipos=['tecnica','tatica','fisico','descanso','recuperacao','tecnica']){
 const t=c.tecnico,dia=diaMedicoHistoria(t.ano,data),treino={chave:'j'+dia,clube:'A',ano:2030,anterior:dia-tipos.length-1,dia,sessoesF5:tipos.map((tipo,i)=>({dia:dia-tipos.length+i,tipo})),lesoes:[]};
 const r={ano:2030,data,escalacao:{clube:'A',treinoHistoria:treino}};
 const confirmado={...t,ultimoTreinoHistoria:treino};
 return {r,confirmado,c:{...c,tecnico:registrarExposicaoIndividualF5(c,confirmado,r)}};
}
test('F5: treino confirmado acumula só sessões elegíveis e não conta replay',()=>{
 const a=definirFocoIndividualF5(c,'p','organizador'),j=janela(a,2);
 assert.equal(exposicaoFocoIndividualF5(j.c.tecnico,p)[0].dias,4);
 assert.strictEqual(registrarExposicaoIndividualF5(j.c,j.c.tecnico,j.r),j.c.tecnico);
 assert.equal(focosEvolucaoF5(j.c.tecnico,[p],2030,'A').size,0);
 const b=janela(j.c,2.4).c,d=janela(b,2.8).c;
 assert.deepEqual(focosEvolucaoF5(d.tecnico,[p],2030,'A').get('p'),{atributos:['passe','visao','decisao'],intensidade:1});
 assert.equal(focosEvolucaoF5(d.tecnico,[p],2031,'A').size,0);
 assert.equal(focosEvolucaoF5(d.tecnico,[{...p,clubeNome:'B'}],2030,'A').size,0);
 assert.deepEqual(exposicaoFocoIndividualF5(JSON.parse(JSON.stringify(d.tecnico)),p),exposicaoFocoIndividualF5(d.tecnico,p));
});
test('F5: escolha posterior não credita treinos prévios; lesão/reabilitação impede crédito',()=>{
 const sem=janela(c,2).c,a=definirFocoIndividualF5(sem,'p','organizador'),dia=diaMedicoHistoria(2030,2.4);
 const lesionado={...a,tecnico:{...a.tecnico,medicoHistoria:{ativos:[{id:'p',inicio:dia-20,retorno:dia+1}]}}};
 assert.deepEqual(exposicaoFocoIndividualF5(janela(lesionado,2.4).c.tecnico,p),[]);
 assert.equal(exposicaoFocoIndividualF5(janela(a,2.4).c.tecnico,p)[0].dias,4);
});
test('F5: especialização preserva OVR, potencial e evolução de veterano',()=>{
 const atual={...p,idade:21,ovr:72},ctx={ano:2030,seed:'teste-f5',utilizacao:.8};
 const normal=perfilAtletaHistoria({...atual,atributosHistoria:evoluirAtributosHistoria(p,atual,ctx)});
 const foco={atributos:['passe','visao','decisao'],intensidade:2};
 const especializado=perfilAtletaHistoria({...atual,atributosHistoria:evoluirAtributosHistoria(p,atual,{...ctx,focoIndividual:foco})});
 assert.equal(calcularOvrPerfilHistoria(especializado.atributos,'MC'),72);
 assert.equal(especializado.capacidade.potencial,90);
 const soma=x=>foco.atributos.reduce((n,k)=>n+x.atributos[k],0);
 assert.ok(soma(especializado)>=soma(normal));
 const velho={...p,idade:35},queda={...velho,idade:36,ovr:68};
 assert.equal(evoluirAtributosHistoria(velho,queda,ctx),evoluirAtributosHistoria(velho,queda,{...ctx,focoIndividual:foco}));
});
