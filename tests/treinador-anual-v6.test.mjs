import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/treinador/tecnico.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
function carreira(){
 const c=T.iniciarCarreiraTecnico({codigo:'anual-v6',nome:'Treinador anual',ano:2030,idade:40,aposentado:true,legado:{pontos:500},temporadas:[]});
 c.tecnico={...c.tecnico,clube:'Flamengo',pais:'Brasil',liga:'brasileirao',clubeInicialEscolhido:true,elenco:85,diretoria:95,torcida:80,modoTreinadorRapido:true};
 return c;
}
test('ano completo usa o mesmo calendário, sem duplicar temporada ou título',()=>{
 const c=carreira(),rng1=geradorTecnico('anual-pareado'),rng2=geradorTecnico('anual-pareado');
 const manual=T.avancarCalendarioTecnico(T.iniciarCalendarioTecnico(c,null,rng1),{modo:'ate',data:Infinity},rng1);
 const anual=T.simularAnoCompletoTecnico(c,{},rng2);
 assert.equal(anual.tecnico.fase,'resultado');
 assert.equal(anual.tecnico.temporadas.length,1);
 assert.equal(anual.tecnico.ano,2031);
 assert.equal(anual.tecnico.copasEmJogo,null);
 assert.equal(anual.tecnico.temporadaPausada,null);
 assert.deepEqual(anual.tecnico.temporadas,manual.tecnico.temporadas);
 assert.equal(anual.tecnico.temporadas[0].avaliacaoDiretoria.pendente,false);
 assert.equal(T.simularAnoCompletoTecnico(anual),anual);
 assert.equal(c.tecnico.temporadas.length,0);
});
test('calendário já iniciado e aposentadoria não são sobrescritos',()=>{
 const c=carreira();
 const iniciado=T.iniciarCalendarioTecnico(c,null,geradorTecnico('iniciado'));
 assert.equal(T.simularAnoCompletoTecnico(iniciado),iniciado);
 const velho={...c,idade:85,tecnico:{...c.tecnico,idade:85}};
 assert.equal(T.simularAnoCompletoTecnico(velho),velho);
});
