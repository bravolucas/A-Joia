import test from 'node:test';
import assert from 'node:assert/strict';
import {congelarVagasSulHistoria,participantesSulHistoria,repescagemConfirmadaSulHistoria,torneiosAgendaSulHistoria} from '../src/competicoes/vagasSulHistoria.js';
import {simularCampanhaCopa,resumoCampanhaCopa} from '../src/treinador/copasEscolha.js';
const ano=2030,catalogo=Array.from({length:64},(_,i)=>({nome:'Clube '+i,forca:60+i%20,pais:'P'+i%10,liga:'sulamericano'}));
const vagas=Object.fromEntries(catalogo.map((x,i)=>[x.nome,{ano,competicao:i<32?'libertadores':'sulamericana',entrada:'principal'}]));
test('snapshot exclusivo respeita edição e preserva vagas de clubes extras sem recalcular',()=>{
 const v={...vagas,'Bolívar':{ano,competicao:'libertadores',entrada:'pre'},'Ausente':{ano,competicao:'sulamericana',entrada:'principal'},'Antigo':{ano:ano-1,competicao:'libertadores',entrada:'principal'}};
 const s=congelarVagasSulHistoria(v,ano,catalogo);assert.equal(s.participantes.libertadores.length,33);assert.equal(s.participantes.sulamericana.length,32);assert.deepEqual(s.ausentes,['Ausente']);
 assert.equal(s.participantes.libertadores.find(x=>x.nome==='Bolívar').entrada,'pre');assert.equal(participantesSulHistoria(s,'libertadores',ano+1).length,0);
 assert.equal(new Set([...s.participantes.libertadores,...s.participantes.sulamericana].map(x=>x.nome)).size,65);
 assert.deepEqual(congelarVagasSulHistoria(JSON.parse(JSON.stringify(v)),ano,[...catalogo].reverse()),s);
 const antes=JSON.stringify(s);v['Clube 0']={...v['Clube 0'],competicao:'sulamericana'};assert.equal(JSON.stringify(s),antes);
});
test('Libertadores externa gera oito terceiros reais para Sul-Americana e resumo único',()=>{
 const s=congelarVagasSulHistoria(vagas,ano,catalogo),lib=s.participantes.libertadores,dir=s.participantes.sulamericana;
 // O teste anterior não altera o objeto de origem: cada vaga do fixture é
 // reconstruída antes da simulação para evitar dependência de ordem.
 assert.equal(lib.length,32);assert.equal(dir.length,32);
 const c=simularCampanhaCopa({nome:'Libertadores',usuario:lib[0].nome,forcaUsuario:lib[0].forca,clubes:lib,ano,formato:'grupos',seed:'externa-sul-teste',motorTecnicoVersao:2});
 const terceiros=repescagemConfirmadaSulHistoria(c,s);assert.equal(terceiros?.length,8);
 const sul=simularCampanhaCopa({nome:'Copa Sul-Americana',usuario:dir[0].nome,forcaUsuario:dir[0].forca,clubes:dir,ano,formato:'grupos',seed:'sul-teste',repescagem:terceiros,repescagemReal:true,motorTecnicoVersao:2});
 assert.deepEqual(new Set(sul.classificadosRepescagem),new Set(terceiros.map(x=>x.nome)));
 assert.ok(sul.grupos.flatMap(g=>g.classificacao).every(x=>dir.some(p=>p.nome===x.nome)));
 const resumo=resumoCampanhaCopa(c),agenda={campeonatos:[sul],torneiosExternosSulHistoria:[resumo]};
 const t=torneiosAgendaSulHistoria(agenda,resumoCampanhaCopa);assert.equal(t.length,2);assert.deepEqual(t[1],resumo);assert.deepEqual(torneiosAgendaSulHistoria(JSON.parse(JSON.stringify(agenda)),resumoCampanhaCopa),t);
 assert.equal(torneiosAgendaSulHistoria({...agenda,campeonatos:[sul,c]},resumoCampanhaCopa).length,2);
 assert.equal(repescagemConfirmadaSulHistoria({...c,ano:ano+1},s),null);
});
