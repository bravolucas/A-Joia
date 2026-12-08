import test from 'node:test';
import assert from 'node:assert/strict';
import {diaMedicoHistoria,classificarLesaoHistoria,registrarLesoesHistoria,indisponibilidadeMedicaHistoria,painelMedicoHistoria} from '../src/treinador/departamentoMedicoHistoria.js';
import {escalacaoHistoricaTecnico} from '../src/treinador/escalacaoHistoricaTecnico.js';
const t={modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:'A'};
const jogo=(id,data,dias=42)=>({partidaId:id,ano:2030,data,escalacao:{clube:'A'},cronologia:[{tipo:'lesao',time:'A',minuto:40,atleta:{id:'0',nome:'Atleta 0'},recuperacao:{gravidade:'grave',dias}}]});
test('gravidade determinística e relógio compatível com calendário europeu',()=>{
 assert.equal(classificarLesaoHistoria(0).dias,4);assert.equal(classificarLesaoHistoria(.7).gravidade,'moderada');assert.equal(classificarLesaoHistoria(.99).gravidade,'grave');
 assert.equal(diaMedicoHistoria(2031,-5)-diaMedicoHistoria(2030,7),0);
 assert.equal(diaMedicoHistoria(2030,2)-diaMedicoHistoria(2030,1),28);
});
test('lesão atravessa competições, oito partidas e recarga, e expira no dia exato',()=>{
 let n=registrarLesoesHistoria(t,jogo('1',2));
 for(let i=1;i<=9;i++)n=registrarLesoesHistoria(n,{...jogo('outro'+i,2+i/28),cronologia:[]});
 n=JSON.parse(JSON.stringify(n));
 assert.equal(indisponibilidadeMedicaHistoria(n,{data:3}).get('0').diasRestantes,14);
 assert.equal(indisponibilidadeMedicaHistoria(n,{data:3.5}).size,0);
 assert.deepEqual(registrarLesoesHistoria(n,jogo('1',2)),n);
});
test('replay no mesmo dia é idempotente, sem duração inventada de súmula antiga',()=>{
 const n=registrarLesoesHistoria(t,jogo('1',2));
 assert.deepEqual(registrarLesoesHistoria(n,jogo('1',2)),n);
 assert.equal(indisponibilidadeMedicaHistoria({...n,modalidade:'express'},{data:2}).size,0);
 const antigo={...jogo('2',2),cronologia:[{tipo:'lesao',time:'A',atleta:{id:'1'}}]};
 assert.equal(registrarLesoesHistoria(n,antigo).medicoHistoria.ativos.length,1);
});
test('lesionados excluídos do XI e banco; retornam após recuperação',()=>{
 const posicoes=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','MEI','ATA','ATA','GOL','ATA'];
 const jogadores=posicoes.map((posicao,i)=>({id:String(i),nome:'Atleta '+i,posicao,ovr:i===0?95:75,clubeNome:'A'}));
 const n=registrarLesoesHistoria(t,jogo('1',2));
 const c={tecnico:n,mundo:{jogadores}};
 const folha=escalacaoHistoricaTecnico(c,n,{data:3});
 assert.equal(folha.lesionados[0].id,'0');assert.ok(!folha.titulares.some(p=>p.jogador?.id==='0'));assert.ok(!folha.banco.some(p=>p.id==='0'));
 assert.equal(painelMedicoHistoria(n,jogadores,{data:3})[0].diasRestantes,14);
 const recuperado=escalacaoHistoricaTecnico(c,n,{data:3.5});
 assert.ok(recuperado.titulares.some(p=>p.jogador?.id==='0'));assert.equal(recuperado.lesionados,undefined);
});
