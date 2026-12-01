import test from 'node:test';
import assert from 'node:assert/strict';
import {resolverCobranca,iniciarDisputa,avancarDisputa,ZONAS_PENALTI,situacaoDisputa} from '../src/competicoes/disputaPenaltis.js';
test('ordem, seis alvos, encerramento antecipado e morte súbita, sem segunda cobrança do usuário',()=>{
 let pulou=0,morte=0;
 for(let i=0;i<200;i++)for(let ordem=1;ordem<=5;ordem++){
  const p=avancarDisputa(iniciarDisputa({seed:'teste'+i,usuario:'A',adversario:'B',ordem,primeiro:i%2?'usuario':'adversario'}));
  const final=p.status==='concluida'?(pulou++,p):avancarDisputa(JSON.parse(JSON.stringify(p)),ZONAS_PENALTI[i%6]);
  assert.equal(final.status,'concluida');
  const proprias=final.batidas.filter(b=>b.proprio);
  assert.equal(proprias.length,p.status==='concluida'?0:1);
  if(proprias.length)assert.equal(proprias[0].ordem,ordem);
  assert.equal(final.placarUsuario,final.batidas.filter(b=>b.lado==='usuario'&&b.resultado==='gol').length);
  assert.equal(final.placarAdversario,final.batidas.filter(b=>b.lado==='adversario'&&b.resultado==='gol').length);
  assert.equal(final.vencedor,final.placarUsuario>final.placarAdversario?'A':'B');
  assert.strictEqual(avancarDisputa(final,'meio_cima'),final);
  assert.ok(situacaoDisputa(final));
  if(final.batidas.length>10)morte++;
 }
 assert.ok(pulou>0&&morte>0);
});
import {criarCampanhaCopa,decisaoCopa,escolherCopa} from '../src/treinador/copasEscolha.js';
test('integração: mata-mata mantém placar, guarda cobrança e vencedor sem duplicar a fase',()=>{
 let c;
 for(let i=0;i<200;i++){const cp=criarCampanhaCopa({nome:'Teste',usuario:'A',forcaUsuario:70,clubes:[{nome:'A',forca:70},{nome:'B',forca:70}],ano:2026,seed:'penal'+i,formato:'mata'});const d=decisaoCopa(cp);if(!d)continue;const j=escolherCopa(cp,d.chave,'controlar');if(j.resultado?.penaltisPendentes){c=j;break;}}
 assert.ok(c);
 const d=decisaoCopa(c),placar=[c.resultado.jogo.golsCasa,c.resultado.jogo.golsFora];
 const p=escolherCopa(c,d.chave,'penalti-ordem-1');assert.equal(p.resultado.penaltisPendentes,true);
 assert.equal(p.resultado.disputaPenaltis.status,'escolher-zona');
 assert.strictEqual(escolherCopa(p,d.chave,'penalti-ordem-2'),p);
 assert.strictEqual(escolherCopa(p,d.chave,'canto'),p);
 const salvo=JSON.parse(JSON.stringify(p)),final=escolherCopa(salvo,d.chave,'penalti-zona-meio_cima');
 assert.equal(final.resultado.penaltisPendentes,false);
 assert.deepEqual([final.resultado.jogo.golsCasa,final.resultado.jogo.golsFora],placar);
 assert.equal(final.resultado.jogo.vencedor,final.resultado.disputaPenaltis.vencedor);
 assert.equal(final.jogosUsuario.at(-1).disputaPenaltis.batidas.filter(x=>x.proprio).length,1);
 assert.strictEqual(escolherCopa(final,d.chave,'penalti-zona-meio_cima'),final);
});
import {notaCobrador,resumoPenaltis,perfilPenaltiDoCard} from '../src/competicoes/disputaPenaltis.js';
test('finalização individual é independente da força do time e goleiro vem do elenco',()=>{
 assert.ok(notaCobrador({finalizacao:95,ovr:80,moral:85})>notaCobrador({finalizacao:45,ovr:80,moral:40}));
 const card={perfilPenalti:{nome:'Atleta',finalizacao:90},calendarioLigasExternas:{elencos:{B:[{setor:'GOL',id:1,nome:'Goleiro',ovr:82},{setor:'ATA',ovr:99},{setor:'GOL',ovr:70}]}}};
 assert.equal(perfilPenaltiDoCard(card,'B').goleiroAdv.nome,'Goleiro');
 const p=avancarDisputa(iniciarDisputa({seed:'individual',usuario:'A',adversario:'B',ordem:1,...perfilPenaltiDoCard(card,'B')}));
 assert.equal(avancarDisputa(p,'meio_baixo').batidas.find(b=>b.proprio).cobrador,'Atleta');
 assert.equal(resumoPenaltis([{penaltisIndividuais:[{resultado:'gol'},{resultado:'defesa'},{resultado:'fora'}]}]).aproveitamento,33);
 assert.equal(resumoPenaltis([{}]).aproveitamento,null);
});
test('defesa exige a mesma direção e altura da cobrança',()=>{
 for(const [leitura, resultado] of [[.02,'gol'],[.7,'gol'],[.45,'defesa']]){
  const valores=[leitura,.08];
  assert.equal(resolverCobranca({alvo:'esquerda_baixo',rng:()=>valores.shift()}).resultado,resultado);
 }
});
