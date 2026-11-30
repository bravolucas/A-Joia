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
test('liga e copa usam lados separados e descrições com cores',()=>{
 const ler=p=>readFileSync(new URL('../src/'+p,import.meta.url),'utf8');
 assert.match(ler('treinador/PartidaLiga.jsx'),/separarTimes/);
 assert.match(ler('treinador/CopaEscolha.jsx'),/separarTimes/);
 const css=ler('comum/ResumoPartida.css');
 assert.match(css,/data-lado="casa"\]\s*>\s*\.resumo-evento\s*\{\s*grid-column:\s*1/);
 assert.match(css,/data-lado="fora"\]\s*>\s*\.resumo-evento\s*\{\s*grid-column:\s*3/);
});

test('tipos e descrições dos eventos recebem cores e lados espelhados',()=>{
 const css=readFileSync(new URL('../src/comum/ResumoPartida.css',import.meta.url),'utf8');
 assert.match(css,/resumo-descricao-evento\s*\{\s*color:\s*var\(--time-legivel/);
 assert.match(css,/resumo-tipo-evento\s*\{\s*color:\s*var\(--evento-cor/);
 for(const tipo of ['gol','amarelo','vermelho','var','defesa','lesao','substituicao'])assert.ok(css.includes('data-evento="'+tipo+'"'));
});
