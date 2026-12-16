import test from 'node:test';
import assert from 'node:assert/strict';
import {planejarRotinaBolasParadasHistoria,configurarBolasParadasHistoria,preferenciasBolasParadasHistoria} from '../src/treinador/rotinasBolasParadasHistoria.js';
const t={modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'A',ano:2030,fase:'calendario'};
const elenco=Array.from({length:10},(_,i)=>({id:i+1,nome:'Atleta '+i,posicao:'MC',passe:90-i,finalizacao:60+i,defesa:50+i,fisico:65+i,drible:70+i}));
test('F4.6: rotinas não duplicam atletas por fase nem alteram dados',()=>{
 const lista=[...elenco,{...elenco[0]},{id:99,posicao:'GOL',passe:99},{id:98,posicao:'MC',suspenso:true,passe:99}];
 const antes=JSON.stringify(lista);
 for(const ofensiva of ['primeiro-pau','segundo-pau','curta'])for(const defensiva of ['zona','individual','mista']){
 const r=planejarRotinaBolasParadasHistoria(lista,{ofensiva,defensiva});
 for(const grupo of [[...r.cobrador,...r.alvos,...r.cobertura],[...r.marcadores,...r.rebote]]){assert.equal(new Set(grupo.map(p=>p.id)).size,grupo.length);assert.ok(grupo.every(p=>!['98','99'].includes(p.id)));}
 assert.equal(r.cobrador.length,1);assert.equal(r.marcadores.length,defensiva==='zona'?4:3);
 }
 assert.equal(JSON.stringify(lista),antes);
 assert.equal(planejarRotinaBolasParadasHistoria(lista,{ofensiva:'invalida'}),null);
});
test('F4.6: preferências serializáveis e restritas a clube e temporada',()=>{
 const c={tecnico:t},op={clube:'A',ano:2030,ofensiva:'curta',defensiva:'zona'};
 const n=configurarBolasParadasHistoria(c,op);
 assert.equal(preferenciasBolasParadasHistoria(JSON.parse(JSON.stringify(n)).tecnico).ofensiva,'curta');
 assert.equal(preferenciasBolasParadasHistoria({...n.tecnico,ano:2031}).ofensiva,'segundo-pau');
 assert.equal(c.tecnico.bolasParadasF46,undefined);
 for(const patch of [{modalidade:'express'},{partidaManualHistoria:{}},{resultadoLigaPendente:true},{clube:'B'}])assert.throws(()=>configurarBolasParadasHistoria({tecnico:{...t,...patch}},op));
 assert.throws(()=>configurarBolasParadasHistoria(c,{...op,defensiva:'invalida'}));
});

test('F4.6: reserva escolhas manuais e substitui indisponíveis sem alterar preferências',()=>{
 const manuais={alvos:['1'],cobertura:['2'],rebote:['10']};
 const plano=planejarRotinaBolasParadasHistoria(elenco,{manuais});
 assert.equal(plano.alvos[0].id,'1');assert.equal(plano.cobertura[0].id,'2');assert.equal(plano.rebote[0].id,'10');
 assert.equal(plano.cobrador[0].id,'3');
 const novo=planejarRotinaBolasParadasHistoria(elenco.map(p=>p.id===1?{...p,suspenso:true}:p),{manuais});
 assert.ok(novo.alvos.every(p=>p.id!=='1'));assert.equal(novo.alvos.length,2);assert.deepEqual(manuais.alvos,['1']);
 const op={clube:'A',ano:2030,ofensiva:'curta',defensiva:'mista',manuais};
 assert.deepEqual(preferenciasBolasParadasHistoria(configurarBolasParadasHistoria({tecnico:t},op).tecnico).manuais.alvos,['1']);
 assert.throws(()=>configurarBolasParadasHistoria({tecnico:t},{...op,manuais:{cobrador:['1'],alvos:['1']}}));
});
