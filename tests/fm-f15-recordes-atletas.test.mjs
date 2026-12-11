import test from 'node:test';
import assert from 'node:assert/strict';
import {recordesAtletasCompeticaoF15} from '../src/simulacao/recordesAtletasF15.js';
// Linha compactada do arquivo: [ano,clube,jogos,gols,assist,defesas,cs,titulos,destino,aposentou,porCompeticao]
const linha=(ano,clube,comp)=>[ano,clube,0,0,0,null,null,[],null,0,comp];
test('F15.4: soma por competição, ignora outras competições e preserva ordem estável',()=>{
 const atletas={
  '1':{id:1,nome:'Ana',posicao:'ATA',historico:[linha(2026,'A',[['Liga',30,20,3,0,0],['Copa',5,9,0,0,0]]),linha(2027,'A',[['Liga',28,15,4,0,0]])]},
  '2':{id:2,nome:'Bia',posicao:'MC',historico:[linha(2026,'B',[['Liga',34,10,12,0,0]])]},
  '3':{id:3,nome:'Caio',posicao:'GOL',historico:[linha(2026,'C',[['Liga',38,0,0,90,12]])]},
  '4':{id:4,nome:'Duda',posicao:'ATA',historico:[linha(2026,'D',[['Copa',3,1,0,0,0]])]},
 };
 const antes=JSON.stringify(atletas),r=recordesAtletasCompeticaoF15(atletas,'Liga');
 assert.equal(JSON.stringify(atletas),antes);
 assert.equal(r.atletasComDados,3);
 assert.deepEqual(r.artilheiros.map(x=>[x.nome,x.gols,x.temporadas]),[['Ana',35,2],['Bia',10,1]]);
 assert.deepEqual(r.assistencias.map(x=>x.nome),['Bia','Ana']);
 assert.deepEqual(r.defesas.map(x=>[x.nome,x.defesas]),[['Caio',90]]);
 assert.deepEqual(r.melhoresTemporadas.map(x=>[x.nome,x.ano,x.gols,x.clube]),[['Ana',2026,20,'A'],['Ana',2027,15,'A'],['Bia',2026,10,'B']]);
 assert.deepEqual(r.jogos.map(x=>[x.nome,x.jogos]),[['Ana',58],['Caio',38],['Bia',34]]);
});
test('F15.4: temporada duplicada e divergente é excluída, não somada; ausência não vira zero',()=>{
 const atletas={'1':{id:1,nome:'Ana',historico:[linha(2026,'A',[['Liga',30,20,3,0,0]]),linha(2026,'A',[['Liga',30,25,3,0,0]]),linha(2027,'A',[['Liga',10,4,0,0,0]])]},
  '2':{id:2,nome:'Sem dados',historico:[linha(2026,'B',[])]},'3':{id:3,nome:'Igual',historico:[linha(2026,'B',[['Liga',1,1,0,0,0]]),linha(2026,'B',[['Liga',1,1,0,0,0]])]}};
 const r=recordesAtletasCompeticaoF15(atletas,'Liga');
 assert.equal(r.temporadasConflitantes,1);
 assert.deepEqual(r.artilheiros.map(x=>[x.nome,x.gols]),[['Ana',4],['Igual',1]]);
 assert.equal(r.atletasComDados,2);
 assert.equal(recordesAtletasCompeticaoF15(atletas,''),null);
 assert.equal(recordesAtletasCompeticaoF15(null,'Liga').atletasComDados,0);
});
test('F15.4: limite respeitado',()=>{
 const atletas=Object.fromEntries(Array.from({length:30},(_,i)=>[i,{id:i,nome:'J'+String(i).padStart(2,'0'),historico:[linha(2026,'A',[['Liga',10,i+1,0,0,0]])]}]));
 const r=recordesAtletasCompeticaoF15(atletas,'Liga',{limite:5});
 assert.equal(r.artilheiros.length,5);assert.equal(r.artilheiros[0].gols,30);
});
