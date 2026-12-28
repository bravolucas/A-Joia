import test from 'node:test';
import assert from 'node:assert/strict';
import {POSICOES,POSICOES_COM_LEGADO,posicaoNova} from '../src/dados/data.js';
import {posicaoDe,criarRival} from '../src/jogador/rapido.js';
import {calcOVR} from '../src/comum/lib.js';
import {posicoesCompativeis} from '../src/jogador/posicoesCarreira.js';
import {criarPerfilExpress,simularAtletaExpress} from '../src/jogador/express/atleta.js';

test('SA é retirado do catálogo ativo, sem apagar o registro histórico',()=>{
 assert.equal(POSICOES.length,14);assert.ok(!POSICOES.some(p=>p.id==='SA'));
 assert.equal(POSICOES_COM_LEGADO.find(p=>p.id==='SA').label,'Segundo atacante');
 assert.equal(posicaoDe('SA').id,'SA');assert.equal(posicaoNova('SA'),'ATA');
 assert.equal(posicaoNova('GOL'),'GOL');
 const attrs={defesa:60,fisico:70,velocidade:70,passe:77,drible:78,finalizacao:82,fintas:3,pernaRuim:3};
 const c={posicao:'ATA',idade:30,ano:2035,attrs,pe:'destro',temporadas:[]};
 assert.ok(!posicoesCompativeis(c).some(p=>p.destino==='SA'));
 assert.ok(posicoesCompativeis({...c,posicao:'SA'}).some(p=>p.destino==='ATA'));
 assert.ok(Number.isFinite(calcOVR(attrs,'SA')));
 for(let i=0;i<100;i++)assert.notEqual(criarRival({...c,nac:'BRA'}).posicao,'SA');
});
test('carreira Express nova converte SA obsoleto; perfil legado ainda pode simular',()=>{
 const perfil=criarPerfilExpress({codigo:'legacy-test',nome:'Atleta',nac:'BRA',posicao:'SA'});
 assert.equal(perfil.posicao,'ATA');
 const legado={...perfil,posicao:'SA'};
 const r=simularAtletaExpress({perfil:legado,clube:{nome:'Clube',forca:65},competicoes:[{nome:'Liga',jogos:20,golsPro:30}],posicoes:POSICOES_COM_LEGADO,semente:'sa-legado'});
 assert.ok(r.card);assert.equal(legado.posicao,'SA');
});
