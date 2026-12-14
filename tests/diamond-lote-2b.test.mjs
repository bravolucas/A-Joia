import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {resolverCenarioDiamond} from '../src/comum/diamond/cenariosDiamond.js';
import {
 mostrarTunelDiamond,
 mostrarChegadaEstadioDiamond,
 mostrarObservacaoTreinoDiamond,
 mostrarRivalidadeDiamond,
 mostrarPremiacaoIndividualDiamond,
} from '../src/comum/diamond/cenariosExperienciaDiamond.js';

const raiz=fileURLToPath(new URL('../arte/diamond/',import.meta.url));
const manifesto=JSON.parse(readFileSync(resolve(raiz,'manifesto.json'),'utf8'));
const ids=['r31-vestiario-intervalo','r32-tunel','r33-chegada-estadio','r34-reuniao-diretoria','r35-recuperacao-indoor','r36-comissao-tecnica','r37-observacao-treino','r38-demissao','r39-despedida-treinador','r40-premiacao-individual','r41-rivalidade'];

test('R31–R41: os onze cenários resolvem somente com os pares locais revisados',()=>{
 for(const id of ids){
  const desktop=`${id}-1280.webp`,mobile=`${id}-768.webp`;
  const arquivos={[desktop]:`/assets/${desktop}`,[mobile]:`/assets/${mobile}`};
  const resultado=resolverCenarioDiamond(manifesto,arquivos,id,null);
  assert.deepEqual(resultado,{desktop:arquivos[desktop],mobile:arquivos[mobile]},id);
 }
});

test('renderização escolhe a imagem móvel e preserva o fallback existente',()=>{
 const componente=readFileSync(resolve(raiz,'../../src/comum/diamond/CenarioDiamond.jsx'),'utf8');
 assert.match(componente,/media="\(max-width:650px\)" srcSet=\{cenario\.mobile\}/);
 assert.match(componente,/<img src=\{cenario\.desktop\}/);
 assert.match(componente,/if\(!diamondPreviewAtivo\(\)\)return fallback/);
 assert.match(componente,/if\(!cenario\)return fallback/);
});

test('R32 e R31: o túnel aparece só antes da partida e o intervalo segue ativo',()=>{
 assert.equal(mostrarTunelDiamond({minuto:0,encerrada:false}),true);
 assert.equal(mostrarTunelDiamond({minuto:45,encerrada:false}),false);
 assert.equal(mostrarTunelDiamond({minuto:0,encerrada:true}),false);
});

test('R33: chegada ao estádio deriva do primeiro vínculo confirmado de História V2',()=>{
 const base={modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'Londrina',ano:2030,fase:'pretemporada',clubeInicialEscolhido:true,temporadas:[]};
 const antes=JSON.stringify(base);
 assert.equal(mostrarChegadaEstadioDiamond(base),true);
 assert.equal(JSON.stringify(base),antes);
 assert.equal(mostrarChegadaEstadioDiamond({...base,temporadas:[{ano:2030,clube:'Londrina'}]}),false);
 assert.equal(mostrarChegadaEstadioDiamond({...base,clubeInicialEscolhido:false}),false);
 assert.equal(mostrarChegadaEstadioDiamond({...base,modalidade:'express'}),false);
});

test('R37: observação de treino exige História V2 e treino previsto',()=>{
 const tecnico={modalidade:'historia',motorTecnicoVersao:2};
 assert.equal(mostrarObservacaoTreinoDiamond({tecnico,onPlano:()=>{},treino:{dias:3}}),true);
 assert.equal(mostrarObservacaoTreinoDiamond({tecnico:{...tecnico,modalidade:'express'},onPlano:()=>{},treino:{dias:3}}),false);
 assert.equal(mostrarObservacaoTreinoDiamond({tecnico,onPlano:null,treino:{dias:3}}),false);
 assert.equal(mostrarObservacaoTreinoDiamond({tecnico,onPlano:()=>{},treino:null}),false);
});

test('R40 e R41: só premiação e clássico confirmados recebem os cenários',()=>{
 assert.equal(mostrarPremiacaoIndividualDiamond({premios:[{nome:'BOLA DE OURO'}]}),true);
 assert.equal(mostrarPremiacaoIndividualDiamond({premios:[{nome:'LIGA'}]}),false);
 assert.equal(mostrarRivalidadeDiamond({tipo:'rival',rival:{nome:'Técnico rival',clube:'Clube'}}),true);
 assert.equal(mostrarRivalidadeDiamond({tipo:'normal',rival:{nome:'Técnico rival',clube:'Clube'}}),false);
 assert.equal(mostrarRivalidadeDiamond({tipo:'rival',rival:{nome:'Técnico rival'}}),false);
});
