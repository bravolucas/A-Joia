import test from 'node:test';
import assert from 'node:assert/strict';
import {avaliarNotaH6,bonusPosicionalNotaH6,ORIGEM_NOTA_H6} from '../src/jogador/historia2/notaPartida.js';
import {estatisticasPosicionaisH6} from '../src/jogador/historia2/estatisticasPosicionais.js';

const perfil=(posicao='GOL',extras={})=>({
 modo:'ativo',avaliacao:1,posicional:1,atletaId:'jogador-1',
 ano:2032,clube:'A',posicao,...extras
});
const card=(posicao='GOL',extras={})=>({
 ano:2032,clube:'A',posicao,livroH6:{
  versao:1,conflito:false,atletaId:'jogador-1',ano:2032,clube:'A',
  perfilProducao:perfil(posicao,extras)
 }
});
const jogo={casa:'A',fora:'B',golsCasa:2,golsFora:0};
const lance={jogou:true,titular:true,minutos:90,gols:0,assist:0};
const posicional=(simulado={},goleiro=null)=>({
 versao:1,origem:'simulacao-posicional-v1',
 simulado:{passesTentados:20,passesCertos:18,desarmes:0,interceptacoes:0,...simulado},
 goleiro
});
const aval=(c=card(),l=lance,j=jogo)=>avaliarNotaH6(c,j,'A',l);

test('H6 nota posicional melhora a atuação documentada sem mudar o caminho legado',()=>{
 const original=aval();
 const comDefesas=aval(card(),{...lance,posicional:posicional({},{
  origem:'finalizacoes-motor',defesas:3,golsSofridos:0,chutesNoAlvo:3
 })});
 assert.ok(comDefesas.nota>original.nota);
 assert.equal(comDefesas.origemNota,ORIGEM_NOTA_H6);
 assert.equal(aval(card('GOL',{posicional:0}),{...lance,posicional:posicional()}).nota,original.nota);
 assert.deepEqual(aval(card(),{...lance,posicional:{...posicional(),simulado:{passesTentados:5,passesCertos:9,desarmes:0,interceptacoes:0}}}),original);
});

test('H6 defesas só pontuam quando o goleiro cumpre minutos, titularidade e placar',()=>{
 const g={origem:'finalizacoes-motor',defesas:5,golsSofridos:0,chutesNoAlvo:5};
 const semG={...lance,posicional:posicional()};
 const comG={...lance,posicional:posicional({},g)};
 assert.ok(aval(card(),comG).nota>aval(card(),semG).nota);
 assert.equal(bonusPosicionalNotaH6(perfil(),{...comG,minutos:45},90,0),
  bonusPosicionalNotaH6(perfil(),{...semG,minutos:45},90,0));
 assert.equal(bonusPosicionalNotaH6(perfil(),{...comG,titular:false},90,0),
  bonusPosicionalNotaH6(perfil(),{...semG,titular:false},90,0));
 assert.equal(bonusPosicionalNotaH6(perfil(),comG,90,1),
  bonusPosicionalNotaH6(perfil(),semG,90,1));
 assert.equal(bonusPosicionalNotaH6(perfil(),comG,120,0),
  bonusPosicionalNotaH6(perfil(),semG,120,0));
});

test('H6 ações de zagueiro têm peso restrito e nota é reproduzível após JSON',()=>{
 const c=card('ZAG');
 const sem=aval(c,lance);
 const com={...lance,posicional:posicional({passesTentados:35,passesCertos:29,desarmes:4,interceptacoes:2})};
 const x=aval(c,com),r=aval(JSON.parse(JSON.stringify(c)),JSON.parse(JSON.stringify(com)));
 assert.deepEqual(x,r);
 assert.ok(x.nota>sem.nota);
 assert.ok(x.nota-sem.nota<=.4);
 assert.ok(x.nota<=10&&x.nota>=3);
 const atacante=aval(card('ATA'),{...lance,posicional:com.posicional}).nota;
 const atacanteSem=aval(card('ATA'),lance).nota;
 assert.ok(atacante>=atacanteSem&&atacante-atacanteSem<=.2); // Não recebe bônus de desarme.
});

test('H6 calibração: bônus médio e máximo por posição permanecem moderados',()=>{
 const posicoes=['GOL','ZAG','LD','LE','VOL','MC','MEI','PE','PD','ATA'];
 for(const posicao of posicoes){
  const c=card(posicao),base=aval(c).nota;
  c.livroH6.perfilProducao.passe=80;
  c.livroH6.perfilProducao.defesa=80;
  let delta=0,max=-Infinity,min=Infinity;
  for(let i=0;i<240;i++){
   const p=estatisticasPosicionaisH6(c,jogo,'A','nota-calibracao-'+i,lance);
   assert.ok(p,'geração posicional deve existir no piloto: '+posicao);
   const nota=aval(c,{...lance,posicional:p}).nota,d=nota-base;
   delta+=d;max=Math.max(max,d);min=Math.min(min,d);
   assert.ok(nota>=3&&nota<=10);
  }
  const media=delta/240;
  assert.ok(media>=-.16&&media<=.30,posicao+' teve viés médio de '+media);
  assert.ok(min>=-.2&&max<=.4,posicao+' excedeu os limites '+min+'/'+max);
 }
});
