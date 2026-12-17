import test from 'node:test';
import assert from 'node:assert/strict';
import {estatisticasPosicionaisH6,validarPosicionalH6,resumirPosicionalH6} from '../src/jogador/historia2/estatisticasPosicionais.js';
import {iniciarLivroH6,registrarPartidaH6,resumirLivroH6} from '../src/jogador/historia2/participacao.js';
const c={museuId:'posicional',ano:2030,posicao:'GOL',attrs:{finalizacao:30,passe:75,drible:40,defesa:85},historia2:{versao:1,ativo:true,motorLiga:1,motorEstatisticas:1,motorProducao:1,motorProducaoAtiva:1,motorPosicional:1}};
const novo=(atleta=c)=>iniciarLivroH6(atleta,{ano:2030,clube:'A',posicao:atleta.posicao},{optIn:true});
const j={casa:'A',fora:'B',golsCasa:1,golsFora:1,finalizacoes:[{time:'A',minuto:5,desfecho:'gol'},{time:'B',minuto:10,desfecho:'gol'},{time:'B',minuto:20,desfecho:'defesa'},{time:'B',minuto:30,desfecho:'defesa'},{time:'B',minuto:40,desfecho:'fora'}]};
const l=(minutos=90)=>({jogou:minutos>0,titular:minutos===90,minutos,gols:0,assist:0});
const calcular=(a=novo(),jogo=j,f=l(),chave='rodada')=>estatisticasPosicionaisH6(a,jogo,'A',chave,f);
test('H6 posicional exige opt-in, identidade e participação válida',()=>{
 const a=novo();
 assert.equal(calcular(novo({...c,historia2:{...c.historia2,motorPosicional:0}})),null);
 assert.equal(calcular(a,j,l(0)),null);assert.equal(calcular(a,j,l(91)),null);
 assert.equal(calcular({...a,livroH6:{...a.livroH6,atletaId:'outro'}}),null);
 assert.equal(calcular(a,{...j,agregado:true}),null);
});
test('H6 goleiro só recebe defesas de finalizações conciliadas e partida integral',()=>{
 assert.deepEqual(calcular().goleiro,{defesas:2,golsSofridos:1,chutesNoAlvo:3,origem:'finalizacoes-motor'});
 assert.equal(calcular(novo(),{...j,finalizacoes:undefined}).goleiro,null);
 assert.equal(calcular(novo(),{...j,golsFora:2}).goleiro,null);
 assert.equal(calcular(novo(),j,l(45)).goleiro,null);
 assert.equal(calcular(novo({...c,posicao:'ZAG'})).goleiro,null);
});
test('H6 ações simuladas são determinísticas e respeitam posição, minutos e limites',()=>{
 const a=novo({...c,posicao:'VOL'}),b=novo({...c,posicao:'ATA'});
 let completos=0,curtos=0,vol=0,ata=0;
 for(let i=0;i<200;i++){
  const k=String(i),x=calcular(a,j,l(),k),y=calcular(a,j,l(15),k);
  assert.deepEqual(x,calcular(JSON.parse(JSON.stringify(a)),j,l(),k));
  assert.ok(x.simulado.passesCertos<=x.simulado.passesTentados);
  completos+=x.simulado.passesTentados;curtos+=y.simulado.passesTentados;
  vol+=x.simulado.desarmes;ata+=calcular(b,j,l(),k).simulado.desarmes;
 }
 assert.ok(completos>curtos*3);assert.ok(vol>ata*3);
});
test('H6 ficha preserva proveniência, cobertura e valores desconhecidos',()=>{
 const a=novo(),p=calcular(a),b=registrarPartidaH6(a,{...j,ano:2030,competicao:'liga',data:1,lances:{...l(),posicional:p}},'liga|L|1');
 assert.deepEqual(b.livroH6.partidas[0].ficha.posicional,p);
 const s=resumirLivroH6(b.livroH6).posicional;
 assert.equal(s.fichasGoleiro,1);assert.equal(s.defesasRegistradas,2);assert.equal(s.completa,true);
 assert.equal(validarPosicionalH6({...p,simulado:{...p.simulado,passesCertos:1000}}),null);
 assert.equal(resumirPosicionalH6([b.livroH6.partidas[0],b.livroH6.partidas[0]]),null);
 assert.equal(resumirLivroH6(a.livroH6).posicional.defesasRegistradas,null);
 assert.deepEqual(resumirLivroH6(JSON.parse(JSON.stringify(b)).livroH6).posicional,s);
});
