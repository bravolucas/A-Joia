import test from 'node:test';
import assert from 'node:assert/strict';
import {painelVestiarioHistoria,ajusteVestiarioHistoria} from '../src/treinador/convivenciaHistoria.js';
const elenco=Array.from({length:11},(_,i)=>({id:'v'+i,mundoId:'v'+i,nome:'Atleta '+i,idade:23,qualidade:70,posicao:'MC'}));
const acordo=(id,minutos)=>({id,papel:'titular',jogos:Array.from({length:8},()=>({minutos,duracao:90})),conversa:false});
// v0 não joga; v1 a v3 cumprem a meta. Só muda quem é o capitão.
const tecnico=(capitao,extra={})=>({clube:'Santos',ano:2030,modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',fase:'calendario',moral:55,
 gestao:{clube:'Santos',ano:2030,elenco},
 convivenciaHistoria:{versao:1,clube:'Santos',ano:2030,capitao,acordos:[acordo('v0',0),acordo('v1',90),acordo('v2',90),acordo('v3',90)],partidas:[]},...extra});
const folha={clube:'Santos',titulares:elenco.map(j=>({jogador:{id:j.id,ovr:70}}))};
test('insatisfação do capitão pesa mais que a de um reserva',()=>{
 const lider=tecnico('v0'),comum=tecnico('v1'),antes=structuredClone(lider);
 assert.ok(painelVestiarioHistoria(lider).coesao<painelVestiarioHistoria(comum).coesao);
 assert.ok(ajusteVestiarioHistoria(lider,folha)<ajusteVestiarioHistoria(comum,folha));
 assert.deepEqual(lider,antes);
});
test('clima por grupo aponta quem está insatisfeito e não inventa avaliação',()=>{
 const p=painelVestiarioHistoria(tecnico('v0'));
 const cap=p.clima.find(g=>g.grupo==='capitao'),resto=p.clima.find(g=>g.grupo==='elenco');
 assert.equal(cap.clima,'insatisfeito');assert.deepEqual(cap.insatisfeitos,[{id:'v0',nome:'Atleta 0'}]);
 assert.equal(resto.clima,'satisfeito');assert.equal(resto.avaliados,3);
 assert.equal(p.clima.reduce((n,g)=>n+g.total,0),11);
 const vazio=tecnico('v0');vazio.convivenciaHistoria.acordos=[];
 const q=painelVestiarioHistoria(vazio);
 assert.ok(q.clima.every(g=>g.clima==='sem-amostra'));assert.equal(q.coesao,null);assert.equal(ajusteVestiarioHistoria(vazio,folha),0);
});
test('impacto na partida continua limitado',()=>{
 for(const cap of ['v0','v1',null]){const a=ajusteVestiarioHistoria(tecnico(cap),folha);assert.ok(a>=-.6&&a<=.35);}
});
