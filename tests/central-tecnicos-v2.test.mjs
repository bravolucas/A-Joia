import test from 'node:test';
import assert from 'node:assert/strict';
import {avaliarCandidaturaTecnico} from '../src/treinador/mercadoProfissionalV2.js';
import {perfilInstitucionalClube,PERFIS_INSTITUCIONAIS} from '../src/treinador/perfilInstitucional.js';
import {criarMercadoTecnicosIA,avancarMercadoTecnicosIA} from '../src/treinador/mercadoTecnicosIA.js';
const clube={nome:'Clube A',liga:'franca',forca:75},tecnico={clube:'Outro',reputacao:86,temporadas:[{ano:2030,liga:'franca',posicao:1,objetivoPosicao:10,campeao:true}]};
test('candidatura depende de vaga existente e compatibilidade esportiva',()=>{
 assert.equal(avaliarCandidaturaTecnico({tecnico,clube,vagas:new Set()}).status,'ocupado');
 const a=avaliarCandidaturaTecnico({tecnico,clube,vagas:new Set([clube.nome])});assert.equal(a.status,'elegivel');assert.ok(a.chance>0&&a.chance<1);
 assert.equal(avaliarCandidaturaTecnico({tecnico:{...tecnico,clube:clube.nome},clube,vagas:new Set([clube.nome])}).status,'indisponivel');
});
test('identidade do clube permanece estável sem depender da liga',()=>{
 const p=perfilInstitucionalClube('Clube A');assert.deepEqual(p,perfilInstitucionalClube('Clube A'));assert.ok(PERFIS_INSTITUCIONAIS[p.id]);assert.ok(p.paciencia>0&&p.contrato>=2);
});
test('aposentadoria ao fim do ano preserva a campanha e o título conquistado',()=>{
 const clubes=[clube,{nome:'Clube B',liga:'franca',forca:60}],m=criarMercadoTecnicosIA({clubes,ano:2030});
 const id=m.postos[clube.nome].tecnicoId;m.tecnicos[id].idade=74;
 const n=avancarMercadoTecnicosIA({mercado:m,clubes,ano:2030,ranking:{franca:clubes.map(c=>c.nome)}});
 assert.equal(n.tecnicos[id].aposentado,true);assert.equal(n.tecnicos[id].temporadas,1);assert.equal(n.tecnicos[id].titulos,1);
});

import {consultarVagasTecnico,candidatarTecnico} from '../src/treinador/tecnico.js';
import {selecionarProjetosTecnico} from '../src/treinador/mercadoProfissionalV2.js';
test('História V2 aceita candidatura manual em qualquer nível sem mudar ofertas espontâneas',()=>{
 const alto={nome:'Elite',liga:'inglaterra',forca:95},baixo={nome:'Local',liga:'serieB',forca:40},vagas=new Set(['Elite','Local']);
 const iniciante={modalidade:'historia',motorTecnicoVersao:2,reputacao:10,temporadas:[]};
 const consagrado={...iniciante,reputacao:99,ano:2031,clube:'Outro',temporadas:[{ano:2030,clube:'Outro',liga:'franca',posicao:1,campeao:true}]};
 const a=avaliarCandidaturaTecnico({tecnico:iniciante,clube:alto,vagas}),b=avaliarCandidaturaTecnico({tecnico:consagrado,clube:baixo,vagas});
 assert.equal(a.status,'elegivel');assert.equal(b.status,'elegivel');assert.ok(a.chance>0&&a.chance<.1);assert.ok(b.chance>0&&b.chance<1);
 assert.equal(a.projeto.nome,alto.nome);assert.equal(b.projeto.nome,baixo.nome);
 assert.deepEqual(selecionarProjetosTecnico({tecnico:iniciante,clubes:[alto],vagas,rng:()=>.5}),[]);
 assert.equal(avaliarCandidaturaTecnico({tecnico:{...iniciante,modalidade:'express'},clube:alto,vagas}).status,'incompativel');
 assert.equal(avaliarCandidaturaTecnico({tecnico:iniciante,clube:alto,vagas:new Set()}).status,'ocupado');
});
test('candidatarTecnico registra resposta após a quinta tentativa e não duplica candidatura',()=>{
 const nomes=['Real Madrid','Barcelona','Liverpool','Santos','Palmeiras','Corinthians','Flamengo','Avaí','Milan'];
 const postos=Object.fromEntries(nomes.map(nome=>[nome,{tecnicoId:null,motivoVaga:'fim-contrato'}]));
 const t={modalidade:'historia',motorTecnicoVersao:2,ano:2030,idade:40,fase:'resultado',clube:null,desempregado:true,reputacao:10,temporadas:[],propostas:[],mercadoTecnicosIA:{postos,tecnicos:{}},candidaturasTecnico:[]};
 let c={nome:'Candidato',codigo:'candidatura-livre',idade:40,tecnico:t};
 const vagas=consultarVagasTecnico(t);assert.ok(vagas.length>=7);
 for(const v of vagas){const n=candidatarTecnico(c,v.nome);assert.notEqual(n,c);assert.equal(n.tecnico.candidaturasTecnico.length,c.tecnico.candidaturasTecnico.length+1);assert.equal(candidatarTecnico(n,v.nome),n);c=n;}
 assert.ok(c.tecnico.candidaturasTecnico.length>5);
 assert.ok(c.tecnico.candidaturasTecnico.some(x=>!x.aceito));
 assert.ok(c.tecnico.propostas.every(p=>c.tecnico.candidaturasTecnico.some(x=>x.clube===p.nome&&x.aceito)));
 const legado={...c,tecnico:{...t,modalidade:'express',candidaturasTecnico:c.tecnico.candidaturasTecnico.slice(0,5)}};
 assert.equal(candidatarTecnico(legado,vagas.at(-1).nome),legado);
});
