import test from 'node:test';
import assert from 'node:assert/strict';
import {resumoConquistas,conquistaDeSelecao} from '../src/simulacao/historicoConquistas.js';
import {registrarSelecoesDoAno} from '../src/simulacao/selecoesAtletas.js';
const t=(nome,tipo,campeao='Brasil')=>({nome,tipo,campeao,fases:[{fase:'Final',jogos:[{casa:'Brasil',fora:'Argentina',golsCasa:1,golsFora:0}]}]});
test('recupera títulos nacionais por ID e valida campeão, edição e ano',()=>{
 const titulos=[{nome:'Copa do Mundo',ano:2026},{nome:'Copa América',ano:2028},{nome:'Eliminatórias',ano:2027},{nome:'Eurocopa',ano:2028},{nome:'Copa América',ano:2032}];
 const u={atletas:{p:{conquistas:[[2026,'titulo','Brasileirão','Flamengo','liga']]}},selecoes:{Brasil:{atletas:{p:{id:'p',nome:'Mesmo Nome',jogos:8,anos:[2026,2027,2028],titulos},q:{id:'q',nome:'Mesmo Nome',jogos:1,anos:[2026],titulos:[]}}}},edicoes:[
 {...t('Copa do Mundo','copaMundo'),ano:2026},
 {...t('Copa América','continentalSelecao'),ano:2028},
 {...t('Eliminatórias','eliminatorias'),ano:2027},
 {...t('Eurocopa','continentalSelecao','França'),ano:2028},
 {...t('Copa América','continentalSelecao'),ano:2032,finalPendente:true}
 ]};
 const c={tecnico:{universo:u}},antes=JSON.stringify(c);
 const r=resumoConquistas(c,'p');assert.equal(r.titulos.length,3);
 assert.deepEqual(r.titulos.filter(conquistaDeSelecao).map(x=>[x.nome,x.clube]),[['Copa América','Brasil'],['Copa do Mundo','Brasil']]);
 assert.equal(resumoConquistas(c,'q').titulos.length,0);
 assert.equal(JSON.stringify(c),antes);assert.deepEqual(resumoConquistas(JSON.parse(antes),'p'),r);
});
test('seleções: apenas atletas que disputaram o torneio campeão; sem título de eliminatórias ou edição pendente',()=>{
 const jogadores=Array.from({length:23},(_,i)=>({id:'p'+i,nome:'Atleta '+i,nac:'BRA',posicao:'ATA',ovr:i<11?95:40}));
 const anterior={Brasil:{atletas:{p22:{id:'p22',nome:'Atleta 22',jogos:1,gols:0,assist:0,anos:[2026],titulos:[]}}}};
 const antes=JSON.stringify(anterior);
 const a={ano:2026,torneios:[t('Copa do Mundo','copaMundo'),t('Eliminatórias','eliminatorias'),{...t('Copa América','continentalSelecao'),finalPendente:true}]};
 const r=registrarSelecoesDoAno(anterior,a,jogadores,'teste');
 assert.equal(JSON.stringify(anterior),antes);
 assert.equal(r.Brasil.atletas.p22.titulos.length,0);
 const premiados=Object.values(r.Brasil.atletas).filter(p=>p.titulos.length);
 assert.equal(premiados.length,11);assert.ok(premiados.every(p=>p.titulos.length===1&&p.titulos[0].nome==='Copa do Mundo'));
});
test('a campanha efetivamente disputada substitui a versão externa da mesma edição',()=>{
 const p={id:'a',nome:'Atleta',posicao:'ATA',nac:'BRA',ovr:90};
 const a={ano:2026,torneiosMundo:[t('Copa do Mundo','copaMundo')],torneios:[t('Copa do Mundo','copaMundo','Argentina')]};
 const r=registrarSelecoesDoAno({},a,[p],'teste');
 assert.equal(r.Brasil.atletas.a.jogos,1);assert.equal(r.Brasil.atletas.a.titulos.length,0);
});
