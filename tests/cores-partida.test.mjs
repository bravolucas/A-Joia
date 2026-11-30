import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {paletaClube,coresDaPartida} from '../src/comum/coresPartida.js';
test('preserva cores de cadastro e clareia preto e verde escuro para leitura',()=>{
 const a=paletaClube('Corinthians'),b=paletaClube('Palmeiras');
 assert.equal(a.principal,'#000000');assert.equal(b.principal,'#006437');
 assert.notEqual(a.legivel,a.principal);assert.notEqual(a.legivel,b.legivel);
 const c=coresDaPartida('Corinthians','Palmeiras');
 assert.equal(c['--casa-cor'],a.principal);assert.equal(c['--fora-cor'],b.principal);
});
test('liga usa lados separados, copa preserva layout padrão',()=>{
 const ler=p=>readFileSync(new URL('../src/'+p,import.meta.url),'utf8');
 assert.match(ler('treinador/PartidaLiga.jsx'),/separarTimes/);
 assert.doesNotMatch(ler('treinador/CopaEscolha.jsx'),/separarTimes/);
 const css=ler('comum/ResumoPartida.css');
 assert.match(css,/data-lado="casa"\]>.resumo-evento\{grid-column:1/);
 assert.match(css,/data-lado="fora"\]>.resumo-evento\{grid-column:3/);
});
