import test from 'node:test';
import assert from 'node:assert/strict';
import {dossieAdversarioTecnico} from '../src/treinador/dossieAdversario.js';
const tabela=[{nome:'Meu',meuClube:true,posicao:3,jogos:10,golsPro:15,golsContra:8,pontos:20},{nome:'Rival',posicao:15,jogos:10,golsPro:9,golsContra:18,pontos:10},{nome:'Forte',posicao:1,jogos:10,golsPro:22,golsContra:6,pontos:26}];
test('dossiê: sugestão por força, defesa frágil e ataque perigoso fora',()=>{
 const a=dossieAdversarioTecnico({clube:'Meu',forca:70,adversario:{nome:'Rival',forca:69,casa:true},tabela});
 assert.equal(a.sugestao,'atacar');assert.match(a.leituras.join(' '),/1\.8 gols/);assert.equal(a.tabela.posicao,15);
 const b=dossieAdversarioTecnico({clube:'Meu',forca:66,adversario:{nome:'Forte',forca:75,casa:false},tabela});
 assert.equal(b.sugestao,'proteger');assert.equal(b.equilibrio,'desfavoravel');assert.ok(b.leituras.includes('Jogo fora de casa.'));
 const c=dossieAdversarioTecnico({clube:'Meu',forca:70,adversario:{nome:'Novo',forca:70,casa:true},tabela});
 assert.equal(c.sugestao,'manter');assert.equal(c.tabela,null);
 assert.equal(dossieAdversarioTecnico({adversario:{nome:'Folga',folga:true}}),null);
 assert.equal(dossieAdversarioTecnico({}),null);
});
test('dossiê: confrontos anteriores do ponto de vista do meu clube',()=>{
 const recentes=[{rodada:2,casa:'Rival',fora:'Meu',golsCasa:2,golsFora:1},{rodada:5,casa:'Outro',fora:'Meu',golsCasa:0,golsFora:0}];
 const d=dossieAdversarioTecnico({clube:'Meu',forca:70,adversario:{nome:'Rival',forca:70,casa:true},tabela,recentes});
 assert.deepEqual(d.confrontos,[{rodada:2,placar:'1-2',mando:'fora'}]);
});
