import test from 'node:test';
import assert from 'node:assert/strict';
import {compactarTemporadasArquivadasTecnico} from '../src/treinador/compactarTemporadasTecnico.js';

const jogo=(r)=>({nome:'Rival',rodada:r,golsPro:2,golsContra:1,resultado:'V',casa:true,registroPartida:{partidaId:'p'+r,cronologia:[1,2,3]},escalacao:{clube:'A',titulares:[]}});
const t0={modalidade:'historia',temporadas:[{ano:2030,liga:'serieA',confrontos:[jogo(1),{folga:true}]},{ano:2031,liga:'serieA',confrontos:[jogo(1)]}],
 universo:{anos:[2030,2031],edicoes:[{ano:2030,tipo:'liga',jogos:[]},{ano:2031,tipo:'liga',jogos:[]}]}};

test('remove detalhe só das temporadas arquivadas, mantendo placar e a mais recente',()=>{
 const t=compactarTemporadasArquivadasTecnico(t0);
 const [a,b]=t.temporadas;
 assert.equal(a.detalhesPartidasNoArquivo,true);
 assert.equal(a.confrontos[0].registroPartida,undefined);
 assert.equal(a.confrontos[0].escalacao,undefined);
 assert.deepEqual([a.confrontos[0].golsPro,a.confrontos[0].golsContra,a.confrontos[0].rodada,a.confrontos[0].nome],[2,1,1,'Rival']);
 assert.deepEqual(a.confrontos[1],{folga:true});
 assert.ok(b.confrontos[0].registroPartida,'a última temporada fica intacta');
 assert.ok(t0.temporadas[0].confrontos[0].registroPartida,'não altera o original');
 assert.equal(compactarTemporadasArquivadasTecnico(t),t,'idempotente');
});

test('sem edição no arquivo, nada é removido',()=>{
 const t={...t0,universo:{anos:[2031],edicoes:[{ano:2031,tipo:'liga',jogos:[]}]}};
 assert.equal(compactarTemporadasArquivadasTecnico(t),t);
 const semJogos={...t0,universo:{anos:[2030,2031],edicoes:[{ano:2030,tipo:'copa',jogos:[]}]}};
 assert.equal(compactarTemporadasArquivadasTecnico(semJogos),semJogos);
});
