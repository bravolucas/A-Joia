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
