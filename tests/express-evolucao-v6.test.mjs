import test from 'node:test';import assert from 'node:assert/strict';
import {simularAtletaExpress,evoluirExpress} from '../src/jogador/express/atleta.js';
import {POSICOES} from '../src/dados/data.js';
const perfil={codigo:'teste-v6',nome:'Atleta',nac:'BRA',posicao:'ATA',idade:21,ovr:75,potencial:88,pico:75,moral:65,forma:0};
const args={clube:{nome:'Clube',forca:77},competicoes:[{nome:'Liga',jogos:38,golsPro:55,cleanSheets:12},{nome:'Copa',jogos:6,golsPro:9,cleanSheets:2}],posicoes:POSICOES,equilibrioVersao:2};
test('confiança e forma influenciam a participação e rendimento médio em cenários pareados',()=>{
 const sim=(moral,forma,i)=>simularAtletaExpress({...args,perfil:{...perfil,moral,forma},semente:'pareado-'+i});
 const baixo=[],alto=[];
 for(let i=0;i<400;i++){baixo.push(sim(25,-2,i));alto.push(sim(90,2,i));}
 const soma=(a,k)=>a.reduce((n,r)=>n+r.card[k],0);
 assert.ok(soma(alto,'jogos')>soma(baixo,'jogos'));
 assert.ok(soma(alto,'gols')>soma(baixo,'gols'));
 assert.ok(soma(alto,'ovrDepois')>soma(baixo,'ovrDepois'));
 assert.ok([...baixo,...alto].every(r=>r.card.jogos<=44&&r.perfil.ovr<=88&&r.perfil.moral>=0&&r.perfil.moral<=100));
});
test('poucos minutos dificultam a evolução e confiança zero não é substituída por 65',()=>{
 const base={perfil:{...perfil,moral:0},nota:6.2,semente:'mesma',equilibrioVersao:2};
 const pouco=evoluirExpress({...base,jogos:5}),muito=evoluirExpress({...base,jogos:40});
 assert.ok(pouco.ovr<muito.ovr);assert.ok(pouco.moral<25);
});
test('veteranos não ganham overall depois do pico, mesmo com confiança máxima',()=>{
 for(let i=0;i<100;i++){
 const p={...perfil,idade:35,moral:100,ovr:90,potencial:95,pico:90};
 const r=evoluirExpress({perfil:p,jogos:45,nota:9,treino:'evolucao',semente:'veterano-'+i,equilibrioVersao:2});
 assert.ok(r.ovr<=90);assert.equal(r.pico,90);}
});
test('motor legado mantém comportamento sem versão explícita e V6 reproduz resultado salvo',()=>{
 const a={...args,perfil,semente:'recarregar'};
 assert.deepEqual(simularAtletaExpress({...a,equilibrioVersao:undefined}),simularAtletaExpress({...a,equilibrioVersao:1}));
 assert.deepEqual(simularAtletaExpress(a),simularAtletaExpress(JSON.parse(JSON.stringify(a))));
});
