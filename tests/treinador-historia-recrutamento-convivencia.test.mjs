import test from 'node:test';
import assert from 'node:assert/strict';
import {agirConvivenciaHistoria,registrarConvivenciaHistoria,estadoConvivenciaHistoria,avaliarExpectativaHistoria} from '../src/treinador/convivenciaHistoria.js';
const base=()=>({tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030,gestao:{clube:'A',elenco:[{id:'1',nome:'Um'},{id:'2',nome:'Dois'}]}}});
const acao=(c,papel='titular',id='1',tipo='definir')=>agirConvivenciaHistoria(c,{clube:'A',ano:2030,id,papel,tipo});
const jogo=(n,min=90,extra={})=>({partidaId:'p'+n,ano:2030,escalacao:{clube:'A',titulares:Array.from({length:11},(_,i)=>({jogador:{id:String(i+2)}})),banco:[{id:'1'}]},cargaFisicaHistoria:[['2',90],...(min?[['1',min]]:[])],...extra});
test('acordo individual sem alteração retroativa e isolamento',()=>{
 const c=base(),a=acao(c);assert.equal(estadoConvivenciaHistoria(a.tecnico).acordos[0].papel,'titular');assert.strictEqual(acao(a,'reserva'),a);assert.strictEqual(acao(c,'titular','3'),c);
 for(const patch of [{modalidade:'express'},{tipoEquipe:'selecao'},{desempregado:true}]){const n={...c,tecnico:{...c.tecnico,...patch}};assert.strictEqual(acao(n),n);}
});
test('minutos reais, duplicação e janela de oito',()=>{
 let t=acao(base()).tecnico;for(let i=0;i<12;i++)t=registrarConvivenciaHistoria(t,jogo(i,i<4?0:90));
 assert.equal(t.convivenciaHistoria.acordos[0].jogos.length,8);assert.equal(avaliarExpectativaHistoria(t.convivenciaHistoria.acordos[0]).status,'satisfeito');assert.strictEqual(registrarConvivenciaHistoria(t,jogo(0)),t);
});
test('afastamentos prévios não punem e folha ausente não inventa minutos',()=>{
 let t=acao(base()).tecnico;const j=jogo(1,0);j.escalacao.lesionados=[{id:'1'}];t=registrarConvivenciaHistoria(t,j);assert.equal(t.convivenciaHistoria.acordos[0].jogos.length,0);
 assert.strictEqual(registrarConvivenciaHistoria(t,jogo(2,0,{escalacao:null})),t);
 assert.strictEqual(registrarConvivenciaHistoria(t,jogo(3,0,{cargaFisicaHistoria:[]})),t);
});
test('conversa não apaga déficit e pedido surge somente após amostra suficiente',()=>{
 let t=acao(base()).tecnico;for(let i=0;i<5;i++)t=registrarConvivenciaHistoria(t,jogo(i,0));
 assert.equal(avaliarExpectativaHistoria(t.convivenciaHistoria.acordos[0]).status,'insatisfeito');
 t=acao({tecnico:t},'titular','1','conversar').tecnico;assert.equal(t.convivenciaHistoria.acordos[0].conversa,true);
 for(let i=5;i<8;i++)t=registrarConvivenciaHistoria(t,jogo(i,0));assert.equal(avaliarExpectativaHistoria(t.convivenciaHistoria.acordos[0]).status,'pedido_transferencia');
 assert.equal(estadoConvivenciaHistoria({...t,ano:2031}).acordos.length,0);assert.deepEqual(estadoConvivenciaHistoria(JSON.parse(JSON.stringify(t))),t.convivenciaHistoria);
});
