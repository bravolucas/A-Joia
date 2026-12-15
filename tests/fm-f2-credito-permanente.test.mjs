import test from 'node:test';
import assert from 'node:assert/strict';
import {aplicarCreditoMensalAtletaF2,creditoAplicadoValidoF2,atletaBaseCreditoF2,reconciliarOvrAnualF2} from '../src/simulacao/creditoPermanenteF2.js';
import {perfilAtletaHistoria,calcularOvrPerfilHistoria} from '../src/simulacao/perfilAtletaHistoria.js';
import {evolucaoProgressivaHistoria} from '../src/simulacao/desenvolvimentoAtletaHistoria.js';
const p={id:'jovem',idade:19,posicao:'MC',ovr:55,potencial:97,clubeNome:'A',picoIdade:28};
const ctx={ano:2030,temporada:5,seed:'teste'};
const registro=(p,meses)=>({id:p.id,base:{id:p.id,idade:p.idade+1,posicao:p.posicao,ovr:p.ovr,potencial:p.potencial,picoIdade:p.picoIdade??null},contexto:{estrutura:95,treino:1},utilizacoes:Array(meses).fill(1)});
test('F2: crédito inteiro usa base estável, é idempotente e respeita teto',()=>{
 const a=aplicarCreditoMensalAtletaF2(p,registro(p,6),ctx);assert.ok(a.ovr>p.ovr);
 const b=aplicarCreditoMensalAtletaF2(a,registro(p,12),ctx);assert.ok(b.ovr>=a.ovr&&b.ovr<=p.ovr+6&&b.ovr<=p.potencial);
 assert.strictEqual(aplicarCreditoMensalAtletaF2(b,registro(p,12),ctx),b);
 assert.equal(creditoAplicadoValidoF2(b,ctx).ovrInicial,p.ovr);
 assert.equal(calcularOvrPerfilHistoria(perfilAtletaHistoria(b).atributos,b.posicao),b.ovr);
 assert.equal(p.ovr,55);
});
test('F2: crédito sobrevive transferência e JSON; encerramento calcula alvo da abertura',()=>{
 const a=aplicarCreditoMensalAtletaF2(p,registro(p,8),ctx),transferido=JSON.parse(JSON.stringify({...a,clubeNome:'B',chegadaIntermediariaHistoria:{}}));
 const credito=creditoAplicadoValidoF2(transferido,ctx);assert.ok(credito);
 const base=atletaBaseCreditoF2(transferido,credito);
 const anual={ano:2030,seed:'teste',estrutura:95,treino:1,utilizacao:1};
 const aged={...transferido,idade:20};
 assert.equal(reconciliarOvrAnualF2(aged,base,credito,anual),Math.max(a.ovr,evolucaoProgressivaHistoria({...aged,ovr:p.ovr},anual)));
 const baixo=reconciliarOvrAnualF2(aged,base,credito,{...anual,utilizacao:0,estrutura:0,treino:0});assert.ok(baixo>=a.ovr&&baixo<=p.ovr+6);
 assert.equal(creditoAplicadoValidoF2(transferido,{...ctx,temporada:6}),null);
 assert.strictEqual(aplicarCreditoMensalAtletaF2(transferido,registro(p,12),ctx),transferido);
});
test('F2: sem crédito, veteranos e saves antigos mantêm a evolução normal',()=>{
 const antigo={...p,idade:35,ovr:80,potencial:90},anual={ano:2030,variacao:-4,utilizacao:.5};
 assert.strictEqual(aplicarCreditoMensalAtletaF2(antigo,registro(antigo,12),ctx),antigo);
 assert.equal(reconciliarOvrAnualF2(antigo,antigo,null,anual),evolucaoProgressivaHistoria(antigo,anual));
 const a=aplicarCreditoMensalAtletaF2(p,registro(p,6),ctx);
 assert.equal(creditoAplicadoValidoF2({...a,ovr:a.ovr+1},ctx),null);
 assert.strictEqual(aplicarCreditoMensalAtletaF2(p,{...registro(p,6),utilizacoes:[2]},ctx),p);
});
