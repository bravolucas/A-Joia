import test from 'node:test';
import assert from 'node:assert/strict';
import {opcaoAposRetornoHistoria,opcaoCompraVigenteHistoria} from '../src/treinador/emprestimoHistoria.js';
import {consultarOpcaoCompraHistoria,opcoesCompraHistoria,negociarElencoTecnico,prepararGestaoTecnico} from '../src/treinador/mercadoTecnico.js';
import {gerarMundoJogadores} from '../src/comum/lib.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
test('retorno gera direito facultativo limitado ao clube e edição',()=>{
 const p={clubeNome:'B',emprestimo:{dono:'A',historiaV1:true,opcaoCompra:{valor:500}}};
 const o=opcaoAposRetornoHistoria(p,1);assert.equal(o.valor,500);
 const r={...p,clubeNome:'A',emprestimo:undefined,opcaoCompraHistoria:o};
 assert.deepEqual(opcaoCompraVigenteHistoria(r,1,'B'),o);
 for(const [j,t,c] of [[r,2,'B'],[r,1,'C'],[{...r,clubeNome:'C'},1,'B'],[{...r,aposentado:true},1,'B']])assert.equal(opcaoCompraVigenteHistoria(j,t,c),null);
});
test('exercício de direito retornado usa preço fixo, identidade, caixa e contrato canônico',()=>{
 let c=prepararGestaoTecnico({nome:'Treinador',idade:45,ano:2031,mundo:gerarMundoJogadores(geradorTecnico('unificado')),tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'Avaí',liga:'brasileirao',elenco:65,ano:2031,fase:'pretemporada',temporadas:[],personagens:[],reputacao:50,moral:50,diretoria:60,torcida:50}});
 const p=c.mundo.jogadores.find(j=>!j.aposentado&&!j.emprestimo&&j.clubeNome&&j.clubeNome!==c.tecnico.clube&&j.salario>=1&&j.salario<10);
 assert.ok(p);
 c={...c,mundo:{...c.mundo,jogadores:c.mundo.jogadores.map(j=>j.id===p.id?{...j,opcaoCompraHistoria:{versao:1,comprador:c.tecnico.clube,vendedor:p.clubeNome,valor:1,temporada:c.mundo.temporada||0}}:j)}};
 const q=consultarOpcaoCompraHistoria(c,p.id);assert.equal(q.status,'negociavel',q.motivo);
 assert.equal(opcoesCompraHistoria(c).length,1);
 const r=negociarElencoTecnico(c,'opcao-compra-historia',p.id,{cotacao:q});
 assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);assert.equal(r.tecnico.gestao.saldo,c.tecnico.gestao.saldo-1);
 const atleta=r.mundo.jogadores.find(j=>j.id===p.id);assert.equal(atleta.clubeNome,c.tecnico.clube);assert.equal(atleta.contrato,3);assert.equal(atleta.opcaoCompraHistoria,undefined);
 assert.equal(r.mundo.transferencias.at(-1).valor,1);assert.equal(opcoesCompraHistoria(r).length,0);
 const duplicado=negociarElencoTecnico(r,'opcao-compra-historia',p.id,{cotacao:q});assert.equal(duplicado.tecnico.avisoGestao.erro,true);
});
