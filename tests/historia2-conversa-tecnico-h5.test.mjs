import test from 'node:test';
import assert from 'node:assert/strict';
import {avaliarPromessaH5,conversaTecnicoH5,bonusJanelaPromessaH5} from '../src/jogador/historia2/conversaTecnicoH5.js';

const f=(titular,nota=6.8,extra={})=>({jogou:titular!==null,titular:titular===true,minutos:titular?90:titular===false?20:0,nota:titular===null?null:nota,gols:0,assistencias:0,...extra});
const card=(fichas,{clube='Santos'}={})=>({clube,livroH6:{partidas:fichas.map((ficha,i)=>({id:String(i),competicao:'liga',ficha}))}});
const atleta=(papel,clube='Santos')=>({contrato:{clube,papel}});

test('H5 promessa: cedo, cumprida, em risco e descumprida',()=>{
 assert.equal(avaliarPromessaH5(atleta('titular'),card([f(true)])).situacao,'cedo');
 assert.equal(avaliarPromessaH5(atleta('titular'),card(Array(8).fill(f(true)))).situacao,'cumprida');
 assert.equal(avaliarPromessaH5(atleta('titular'),card([...Array(5).fill(f(true)),...Array(3).fill(f(false))])).situacao,'em-risco');
 const d=avaliarPromessaH5(atleta('titular'),card(Array(8).fill(f(null))));
 assert.equal(d.situacao,'descumprida');assert.equal(d.real,0);
 assert.equal(avaliarPromessaH5(atleta('reserva'),card(Array(8).fill(f(null)))),null,'reserva não é promessa de minutos');
 assert.equal(avaliarPromessaH5(atleta('rotacao'),card(Array(8).fill(f(false)))).situacao,'em-risco','rotação só entrando do banco fica em risco');
 assert.equal(avaliarPromessaH5(atleta('titular','Outro'),card(Array(8).fill(f(true)))),null,'contrato de outro clube');
 assert.equal(avaliarPromessaH5({contrato:null},card([])),null);
});

test('H5 promessa: lesão não conta contra o técnico; trecho de outro clube na janela fica de fora',()=>{
 const lesoes=Array(8).fill({jogou:false,titular:false,motivoAusencia:'lesao-h7'});
 assert.equal(avaliarPromessaH5(atleta('titular'),card([...lesoes,...Array(6).fill(f(true))])).situacao,'cumprida');
 const k=card(Array(8).fill(f(null)));k.livroH6.partidas.forEach(p=>p.trechoH8=0);
 assert.equal(avaliarPromessaH5(atleta('titular'),k).situacao,'cedo');
});

test('H5 conversa: firme, cobrado, disputa, banco, fora e lesão',()=>{
 const rival=[{nome:'Concorrente',ovr:80,disponivel:true}];
 const fala=(fichas)=>conversaTecnicoH5({},card(fichas),{treinador:{nome:'Prof. Teste'},concorrentes:rival});
 assert.equal(conversaTecnicoH5({},card([f(true),f(true)])),null,'precisa de três rodadas');
 assert.equal(fala(Array(5).fill(f(true,7.4))).situacao,'firme');
 const c=fala(Array(5).fill(f(true,6.0)));assert.equal(c.situacao,'cobrado');assert.match(c.fala,/6\.0/);assert.match(c.fala,/Concorrente/);
 assert.equal(fala([f(true),f(true),f(false),f(false),f(false)]).situacao,'disputa');
 assert.equal(fala(Array(5).fill(f(false))).situacao,'banco');
 assert.equal(fala(Array(5).fill(f(null))).situacao,'fora');
 assert.equal(fala([f(true),f(true),{jogou:false,titular:false,motivoAusencia:'lesao-h7'}]).situacao,'lesao');
 assert.equal(fala(Array(5).fill(f(true,7.4))).tecnico,'Prof. Teste');
});

test('H5 bônus na janela H8',()=>{
 assert.equal(bonusJanelaPromessaH5({situacao:'descumprida'}),10);
 assert.equal(bonusJanelaPromessaH5({situacao:'em-risco'}),4);
 assert.equal(bonusJanelaPromessaH5({situacao:'cumprida'}),0);
 assert.equal(bonusJanelaPromessaH5(null),0);
});
