import test from 'node:test';
import assert from 'node:assert/strict';
import {contratoAtual,precoTransferencia,saiLivre,salarioOferta,valorExpress} from '../src/jogador/express/economiaExpress.js';
import {INSIGNIAS,insigniasExpress} from '../src/jogador/express/insignias.js';
const ano=(x={})=>({ano:2030,idade:25,clube:'A',ligaId:'brasileirao',ovrAntes:78,jogos:40,gols:10,nota:7,titulos:[],premios:[],...x});
const oferta=(temporadas,perfil,liga,clube='B')=>salarioOferta({contrato:contratoAtual({temporadas}),perfil,clube,liga});
const craque={ovr:90,idade:26},comum={ovr:70,idade:26};
test('valor de mercado segue o mercado de 2026',()=>{
 const topo=valorExpress({ovr:97,idade:20,liga:'espanha'});assert.ok(topo>=190000&&topo<=250000,String(topo));
 assert.ok(valorExpress({ovr:88,idade:26,liga:'inglaterra'})>valorExpress({ovr:88,idade:26,liga:'brasileirao'}));
 assert.ok(valorExpress({ovr:88,idade:26,liga:'inglaterra'})>4*valorExpress({ovr:88,idade:35,liga:'inglaterra'}));
 const d={codigo:'x',ano:2030,ovr:92,idade:25,origem:'inglaterra',destino:'inglaterra',clube:'B'};
 assert.equal(precoTransferencia(d),precoTransferencia(d));assert.ok(precoTransferencia(d)>=110000&&precoTransferencia(d)<=190000);
});
test('Arábia paga até dez vezes o contrato atual e bem mais que a Europa',()=>{
 const anos=[ano({ovrAntes:80}),ano({ovrAntes:84})],atual=contratoAtual({temporadas:anos}).salario;
 const arabia=oferta(anos,{ovr:84,idade:26},'arabia'),europa=oferta(anos,{ovr:84,idade:26},'espanha');
 assert.ok(arabia/atual>=6&&arabia/atual<=12,String(arabia/atual));assert.ok(arabia/europa>=2.5&&arabia/europa<=7,String(arabia/europa));
});
test('MLS paga como estrela só para craque ou carreira pesada',()=>{
 const anos=[ano({ovrAntes:70})],campeao=[ano({ovrAntes:70,titulos:Array(9).fill({tipo:'continental',nome:'X'}),premios:[{nome:'Bola de Ouro'}]})];
 assert.ok(oferta(anos,comum,'mls')<=oferta(anos,comum,'brasileirao')*1.05);
 assert.ok(oferta(anos,craque,'mls')>oferta(anos,craque,'brasileirao')*2);
 assert.ok(oferta(campeao,comum,'mls')>oferta(anos,comum,'mls')*2.5);
});
test('salário aceito vira o contrato, carreira pesa e empréstimo não muda',()=>{
 const base=[ano()],o=oferta(base,{ovr:80,idade:26},'espanha'),ct=t=>contratoAtual({temporadas:t}).salario;
 const foi=[...base,ano({idade:26,clube:'B',ligaId:'espanha',ovrAntes:80})];assert.equal(ct(foi),o);
 assert.equal(ct([...foi,ano({idade:27,clube:'C',emprestimo:'B',ligaId:'serieB'})]),o);
 assert.ok(oferta([ano({titulos:[{tipo:'liga'},{tipo:'mundial'}],premios:[{nome:'Bola de Ouro'}]})],{ovr:80,idade:26},'espanha')>o);
});
test('só o veterano sai livre',()=>{assert.equal(saiLivre(null,'fim',25),false);assert.equal(saiLivre(null,'fim',33),true);assert.equal(saiLivre('renovacao','mercado',33),false);assert.equal(saiLivre(null,'retorno',33),false);});
test('insígnias saem do histórico',()=>{
 const ids=d=>insigniasExpress(d).map(i=>i.id);assert.deepEqual(ids({}),[]);assert.equal(new Set(INSIGNIAS.map(i=>i.id)).size,INSIGNIAS.length);
 const triplo=ano({idade:18,titulos:[{tipo:'liga',nome:'La Liga'},{tipo:'copa',nome:'Copa del Rey'},{tipo:'continental',nome:'Champions League'}],premios:[{nome:'Bola de Ouro'}]});
 assert.deepEqual(ids({temporadas:[triplo]}),['bola','europa','triplice','precoce']);
 assert.ok(ids({temporadas:[triplo],tecnico:[{titulos:[{nome:'La Liga'}]}]}).includes('banco'));
 const casa=Array.from({length:12},(_,i)=>ano({idade:20+i,cleanSheets:26,gols:45}));
 assert.ok(!ids({temporadas:casa}).includes('um'));assert.ok(ids({temporadas:casa,fim:true}).includes('um'));
 assert.ok(ids({temporadas:casa}).includes('gols'));assert.ok(ids({temporadas:casa,posicao:'GOL'}).includes('muralha'));assert.ok(!ids({temporadas:casa,posicao:'GOL'}).includes('gols'));
});
