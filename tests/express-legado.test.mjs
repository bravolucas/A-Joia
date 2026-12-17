import test from 'node:test';
import assert from 'node:assert/strict';
import {rankingPremioExpress,gerarRivaisPremiosExpress,classificarProximaTemporadaExpress,fecharHistoricoExpress} from '../src/jogador/express/legado.js';
import {CLUBES,LIGAS} from '../src/dados/data.js';
test('Bola de Ouro depende de concorrentes e desempenho, não apenas de overall',()=>{
 const rivais=gerarRivaisPremiosExpress({clubes:CLUBES,ligas:LIGAS,semente:'2035'});
 assert.ok(rivais.length>=3);assert.equal(new Set(rivais.map(x=>x.id)).size,rivais.length);
 const perfil={idade:26,ovr:94,posicao:'ATA',nome:'Atleta'};
 const card={jogos:50,gols:40,assist:12,nota:8.5,clube:'Real Madrid',titulos:[{tipo:'continental',nome:'Champions League'}]};
 const args={perfil,card,rivais,semente:'2035'};
 const r=rankingPremioExpress(args);
 assert.deepEqual(r,rankingPremioExpress(args));assert.equal(r.top3.length,3);
 assert.equal(r.premios.length>0,r.posicao===1);
 assert.equal(rankingPremioExpress({...args,card:{...card,jogos:3}}).posicao,null);
 assert.equal(rankingPremioExpress({...args,rivais:[]}).premios.length,0);
 const fraco=rankingPremioExpress({...args,card:{...card,nota:6,gols:1,assist:0,titulos:[]}});
 assert.ok(fraco.posicao>=r.posicao);
});
test('vagas continentais não são duplicadas e respeitam ordem e campeão de copa',()=>{
 const tabela=Array.from({length:20},(_,i)=>({nome:'Clube '+i}));
 const r=classificarProximaTemporadaExpress({classificacao:tabela,regra:{vagas:{Champions:4,Europa:2,Conference:1},copaPara:'Europa',descenso:3},campeaoCopa:'Clube 9'});
 assert.equal(new Set(Object.values(r.vagas).flat()).size,7);
 assert.ok(r.vagas.Europa.includes('Clube 9'));assert.equal(r.rebaixados.length,3);
});
test('fechamento persistível por ano, sem duplicar conquistas ou estatísticas',()=>{
 let estado={ano:2026,perfil:{idade:16,ovr:55},temporadas:[]};
 for(let i=0;i<24;i++){
 const card={ano:estado.ano,clube:'Clube',jogos:40,gols:15,assist:10,titulos:[{tipo:'liga',nome:'Liga'},{tipo:'liga',nome:'Liga'}]};
 const perfilNovo={idade:estado.perfil.idade+1,ovr:70};
 const next=fecharHistoricoExpress({estado,card,perfilNovo});
 assert.equal(next.temporadas.length,i+1);assert.equal(next.totais.gols,15*(i+1));
 assert.equal(next.temporadas.at(-1).titulos.length,1);
 assert.equal(fecharHistoricoExpress({estado:next,card,perfilNovo}),next);
 estado=next;
 }
 assert.equal(estado.perfil.idade,40);
});
