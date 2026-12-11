import test from 'node:test';
import assert from 'node:assert/strict';
import {FUNCOES_F1,funcoesAtletaF1,compararFuncaoF1} from '../src/simulacao/funcoesAtletaF1.js';
import {relatorioDesenvolvimentoF2} from '../src/simulacao/relatorioDesenvolvimentoF2.js';
import {perfilAtletaHistoria,codificarAtributosHistoria,GRUPOS_ATRIBUTOS_HISTORIA,calcularOvrPerfilHistoria} from '../src/simulacao/perfilAtletaHistoria.js';
import {evolucaoProgressivaHistoria} from '../src/simulacao/desenvolvimentoAtletaHistoria.js';
const p={id:1,nome:'Atleta A',posicao:'MC',idade:20,ovr:70,potencial:90,posicoesSecundarias:['ATA',{posicao:'PD',apto:true},{posicao:'GOL',apto:false}]};
test('F1: funções usam aptidão explícita, não strings isoladas nem potencial',()=>{
 const antes=JSON.stringify(p),r=funcoesAtletaF1(p);
 assert.deepEqual(new Set(r.map(x=>x.id)),new Set(['volante','organizador','ponta']));
 assert.ok(r.every(x=>x.nota>=1&&x.nota<=20));
 assert.deepEqual(funcoesAtletaF1({...p,potencial:99}),r);
 const a=compararFuncaoF1([p,p,{...p,id:2,aposentado:true},{...p,id:3,nome:'B',posicao:'ATA',posicoesSecundarias:[]}],'organizador');
 assert.equal(a.length,1);assert.equal(a[0].id,'1');assert.equal(JSON.stringify(p),antes);
});
test('F1: especialização decide a comparação com o mesmo OVR e desempata notas exibidas iguais',()=>{
 const nivelado=Object.fromEntries(Object.values(GRUPOS_ATRIBUTOS_HISTORIA).flat().map(k=>[k,70]));
 const atacante=(id,alteracoes)=>{
  const atributos={...nivelado,...alteracoes};
  return {id,posicao:'ATA',ovr:calcularOvrPerfilHistoria(atributos,'ATA'),atributosHistoria:codificarAtributosHistoria(atributos)};
 };
 for(const funcao of FUNCOES_F1){
  assert.equal(Object.values(funcao.pesos).reduce((soma,peso)=>soma+peso,0),100);
  assert.ok(Object.keys(funcao.pesos).every(atributo=>Object.hasOwn(nivelado,atributo)));
 }
 const forte=atacante('a',{forca:80});
 const finalizador=atacante('z',{finalizacao:78});
 assert.equal(forte.ovr,finalizador.ovr);
 assert.deepEqual(compararFuncaoF1([forte,finalizador],'finalizador').map(p=>p.id),['z','a']);

 const regular=atacante('a',{});
 const ligeiramenteMelhor=atacante('z',{forca:71});
 const comparacao=compararFuncaoF1([regular,ligeiramenteMelhor],'finalizador');
 assert.equal(regular.ovr,ligeiramenteMelhor.ovr);
 assert.equal(comparacao[0].nota,comparacao[1].nota);
 assert.deepEqual(comparacao.map(p=>p.id),['z','a']);
});
test('F2: histórico não inventa anos e exclui conflitos, sem revelar PA exato',()=>{
 const linha=(temp,ano,inicial,final,jogos=20)=>[temp,ano,'A','liga',20,inicial,final,jogos,0,0,6.5];
 const a={...p,historicoTemporadas:[linha(1,2026,60,64),linha(1,2026,60,64),linha(2,2027,64,68),linha(2,2027,64,69),linha(4,2029,70,72),linha(5,2030,0,73)]};
 const r=relatorioDesenvolvimentoF2(a);assert.deepEqual(r.linhas.map(x=>x.ano),[2026,2029]);assert.equal(r.variacaoRegistrada,6);assert.equal(r.continua,false);assert.equal(r.conflitos,1);
 assert.equal(r.potencialObservado,'Excepcional');assert.equal(Object.hasOwn(r,'potencial'),false);
 assert.equal(relatorioDesenvolvimentoF2(p).variacaoRegistrada,null);
});
test('F1–F2: evolução mantém OVR e escalas coerentes depois da recarga',()=>{
 const next={...p,ovr:evolucaoProgressivaHistoria(p,{ano:2030,seed:'f1-f2',utilizacao:1,treino:1})};
 const r=perfilAtletaHistoria(next);
 assert.ok(next.ovr>=70&&next.ovr<=76);assert.ok(r.capacidadeInterna.ca>=perfilAtletaHistoria(p).capacidadeInterna.ca);
 assert.deepEqual(perfilAtletaHistoria(JSON.parse(JSON.stringify(next))),r);
 assert.equal(r.capacidadeInterna.pa,perfilAtletaHistoria(p).capacidadeInterna.pa);
});
