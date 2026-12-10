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

import {criarCampanhaCopa,rodadaAutomaticaCopa,decisaoCopa,avancarCopaAutomatica} from '../src/treinador/copasEscolha.js';
import {criarAgenda} from '../src/competicoes/calendarioCopas.js';
import {aplicarCopaTecnico,chaveCopaTecnico} from '../src/treinador/copasCarreiraTecnico.js';
test('Libertadores externa avança no calendário antes de cada rodada da Sul-Americana e só fornece terceiros comprovados',()=>{
 const s=congelarVagasSulHistoria(vagas,ano,catalogo),lib=s.participantes.libertadores,dir=s.participantes.sulamericana;
 const externa=criarCampanhaCopa({nome:'Libertadores',usuario:lib[0].nome,forcaUsuario:lib[0].forca,clubes:lib,ano,formato:'grupos',seed:'lib-externa-sync',motorTecnicoVersao:2,gruposSincronizadosHistoria:true,externaSulHistoria:true});
 const sul=criarCampanhaCopa({nome:'Copa Sul-Americana',usuario:dir[0].nome,forcaUsuario:dir[0].forca,clubes:dir,ano,formato:'grupos',seed:'sul-local-sync',motorTecnicoVersao:2,gruposSincronizadosHistoria:true,repescagemReal:true});
 let c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,ano,clube:dir[0].nome,temporadas:[],fase:'calendario',temporadaPausada:{tipo:'calendario'},copasEmJogo:{...criarAgenda([externa,sul],{ano,clube:dir[0].nome}),vagasSulHistoria:s}}};
 for(let r=1;r<=6;r++){
  const t=c.tecnico,p=t.copasEmJogo;assert.equal(p.indice,0);assert.ok(rodadaAutomaticaCopa(p.campeonatos[0]));assert.equal(decisaoCopa(p.campeonatos[0]),null);
  const chave=chaveCopaTecnico(t);const n=aplicarCopaTecnico(c,chave,'continuar');assert.notEqual(n,c);assert.deepEqual(aplicarCopaTecnico(JSON.parse(JSON.stringify(c)),chave,'continuar'),n);c=n;
  const a=c.tecnico.copasEmJogo;assert.equal(a.indice,1);assert.equal(a.campeonatos[0].rodada,r);assert.equal(a.campeonatos[0].campeao,null);
  if(r<6)assert.equal(a.campeonatos[1].repescagem,undefined);
  else assert.deepEqual(a.campeonatos[1].repescagem,repescagemConfirmadaSulHistoria(a.campeonatos[0],s).map(x=>x.nome));
  // Simula a decisão local sem escalação (fixture de motor).
  const d=decisaoCopa(a.campeonatos[1]);assert.ok(d?.grupo);
  c=aplicarCopaTecnico(c,d.chave,'controlar');c=aplicarCopaTecnico(c,chaveCopaTecnico(c.tecnico),'continuar');
 }
 const p=c.tecnico.copasEmJogo;assert.equal(p.campeonatos[0].campeao,null);assert.equal(p.campeonatos[1].classificadosRepescagem.length,8);
 assert.equal(resumoCampanhaCopa(p.campeonatos[0]).jogosUsuario.length,0);
});

test('Sul-Americana externa preserva as seis rodadas e entrega o playoff ao terceiro colocado real da Libertadores',()=>{
 const s=congelarVagasSulHistoria(vagas,ano,catalogo),lib=s.participantes.libertadores,dir=s.participantes.sulamericana;
 // Obtém um cenário determinístico com terceiro lugar, sem fabricar placares.
 let local=null;
 for(let i=0;i<100;i++){
  const cp=simularCampanhaCopa({nome:'Libertadores',usuario:lib[0].nome,forcaUsuario:lib[0].forca,clubes:lib,ano,formato:'grupos',seed:'lib-local-'+i,motorTecnicoVersao:2});
  if(cp.repescagemSulamericana&&repescagemConfirmadaSulHistoria(cp,s)){local=cp;break;}
 }
 assert.ok(local,'fixture precisa de terceiro comprovado');
 const seed=local.seed;
 const inicial=criarCampanhaCopa({nome:'Libertadores',usuario:lib[0].nome,forcaUsuario:lib[0].forca,clubes:lib,ano,formato:'grupos',seed,motorTecnicoVersao:2,gruposSincronizadosHistoria:true});
 const externa=criarCampanhaCopa({nome:'Copa Sul-Americana',usuario:dir[0].nome,forcaUsuario:dir[0].forca,clubes:dir,ano,formato:'grupos',seed:'sula-externa-repescagem',motorTecnicoVersao:2,gruposSincronizadosHistoria:true,externaSulHistoria:true,repescagemReal:true});
 // Usa o estado real de grupos da Libertadores e os primeiros cinco avanços
 // da Sula para comprovar que nenhuma partida antiga é recalculada.
 let e=externa;for(let i=0;i<5;i++)e=avancarCopaAutomatica(e);
 const gruposAntes=JSON.parse(JSON.stringify(e.grupos));
 const cp={...local,gruposSincronizadosHistoria:1,rodada:6,totalRodadas:6,fase:'mata',tamanho:16,campeao:null,vice:null,fases:[],resultado:{penaltisPendentes:false},pendenteIA:{ordem:local.grupos.flatMap(g=>g.classificacao.slice(0,2).map(x=>x.nome)),playoff:false,entradaUsuario:false}};
 let c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,ano,clube:lib[0].nome,temporadas:[],fase:'calendario',temporadaPausada:{tipo:'calendario'},copasEmJogo:{...criarAgenda([inicial,e],{ano,clube:lib[0].nome}),campeonatos:[cp,e],indice:0,dataAtual:6.1,vagasSulHistoria:s}}};
 c=aplicarCopaTecnico(c,chaveCopaTecnico(c.tecnico),'continuar');
 let p=c.tecnico.copasEmJogo;assert.equal(p.campeonatos.length,2);assert.equal(p.indice,1);assert.equal(p.campeonatos[1].usuarioRepescagemHistoria.nome,lib[0].nome);
 const chave=chaveCopaTecnico(c.tecnico),n=aplicarCopaTecnico(c,chave,'continuar');
 assert.deepEqual(aplicarCopaTecnico(JSON.parse(JSON.stringify(c)),chave,'continuar'),n);
 p=n.tecnico.copasEmJogo;const sul=p.campeonatos[1];
 assert.equal(sul.usuario,lib[0].nome);assert.equal(sul.externaSulHistoria,false);assert.equal(sul.participantes,40);assert.equal(sul.campeao,null);assert.equal(sul.jogosUsuario.length,0);
 assert.equal(sul.classificadosRepescagem.length,8);assert.equal(p.dataAtual,7.4);assert.ok(decisaoCopa(sul));
 for(const g of gruposAntes){const atual=sul.grupos.find(x=>x.grupo===g.grupo);assert.equal(atual.jogos.length,12);assert.deepEqual(atual.jogos.slice(0,g.jogos.length),g.jogos);}
 assert.equal(aplicarCopaTecnico(n,chave,'continuar'),n);
});
