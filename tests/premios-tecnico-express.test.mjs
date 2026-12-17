import test from 'node:test';
import assert from 'node:assert/strict';
import {premiacaoTecnicoExpress,premioPessoalTecnicoExpress,mudancaTecnicoExpress} from '../src/jogador/express/premiosTecnico.js';
const clubes=[{nome:'A',forca:90},{nome:'B',forca:80},{nome:'C',forca:70},{nome:'D',forca:60}];
const mercado={comandoAno:{ano:2030,postos:{A:'a',B:'usuario',C:'c',D:'d'}},tecnicos:{a:{nome:'Ana'},c:{nome:'Carlos'},d:{nome:'Davi'}}};
test('ranking compara técnicos da temporada e não garante prêmio ao usuário',()=>{
 const r=premiacaoTecnicoExpress({ano:2030,clubes,ranking:{liga:['D','A','C','B']},campeoes:[{clube:'D',tipo:'liga'}],mercado,nomeUsuario:'Lucas'});
 assert.equal(r.liga.top3[0].id,'d');assert.equal(premioPessoalTecnicoExpress(r,'liga'),null);
 const b=premiacaoTecnicoExpress({ano:2030,clubes,ranking:{liga:['B','A','C','D']},campeoes:[],mercado,nomeUsuario:'Lucas'});
 assert.equal(premioPessoalTecnicoExpress(b,'liga').posicao,1);
});
test('mudança de trabalho não é gerada ao renovar no mesmo clube',()=>{
 assert.equal(mudancaTecnicoExpress({clube:'A'},'A',2030),null);
 assert.deepEqual(mudancaTecnicoExpress({clube:'A'},'B',2030),{ano:2030,de:'A',para:'B',tipo:'transferencia'});
 assert.equal(mudancaTecnicoExpress({temporadas:[]},'A',2030).tipo,'estreia');
});
