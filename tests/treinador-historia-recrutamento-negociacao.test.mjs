import test from 'node:test';
import assert from 'node:assert/strict';
import {consultarCompraScoutingHistoria,negociarElencoTecnico,prepararGestaoTecnico} from '../src/treinador/mercadoTecnico.js';
import {pesquisarScoutingHistoria,agirScoutingHistoria} from '../src/treinador/scoutingHistoria.js';
import {gerarMundoJogadores} from '../src/comum/lib.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {VERSAO_ECONOMIA} from '../src/simulacao/economia.js';
function pronto(){return prepararGestaoTecnico({nome:'Treinador',idade:45,ano:2030,mundo:gerarMundoJogadores(geradorTecnico('unificado')),tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'Avaí',liga:'brasileirao',elenco:65,ano:2030,fase:'pretemporada',temporadas:[],personagens:[],reputacao:50,moral:50,diretoria:60,torcida:50}});}
function candidato(c){for(const p of c.mundo.jogadores){if(!p.clubeNome||p.clubeNome===c.tecnico.clube||p.aposentado||p.emprestimo)continue;const q=consultarCompraScoutingHistoria(c,p.id);if(q.status==='negociavel'&&q.piso<q.pedido&&q.piso<=q.saldo&&q.salarioExigido<=q.espacoSalarial)return q;}throw Error('Fixture sem candidato negociável');}
const ofertar=(c,q,valor)=>negociarElencoTecnico(c,'compra-scouting',q.id,{cotacao:q,valor,salario:q.salarioExigido});
test('filtros não presumem informações financeiras e usam somente a faixa observada',()=>{
 let c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030},mundo:{jogadores:[{id:1,nome:'Um',clubeNome:'B',posicao:'ATA',ovr:78,idade:22,nac:'BRA',liga:'brasileirao',contrato:1,valor:900,economia:VERSAO_ECONOMIA},{id:2,nome:'Dois',clubeNome:'B',posicao:'ATA',ovr:99,valor:100,contrato:1,liga:'brasileirao',nac:'BRA'}]}};
 assert.deepEqual(pesquisarScoutingHistoria(c,{liga:'brasileirao',nacionalidade:'BRA',contratoMax:1,valorMax:1000}).map(j=>j.id),['1']);
 assert.equal(pesquisarScoutingHistoria(c,{ovrMin:70}).length,0);
 c=agirScoutingHistoria(c,{tipo:'relatorio',id:'1',clube:'A',ano:2030});
 assert.deepEqual(pesquisarScoutingHistoria(c,{ovrMin:76}).map(j=>j.id),['1']);
 assert.equal(pesquisarScoutingHistoria(c,{ovrMin:79}).length,0);
});
test('proposta aceita credita preço efetivo e não duplica jogador nem transação',()=>{
 const c=pronto(),q=candidato(c),antes=structuredClone(c),valor=q.piso,r=ofertar(c,q,valor);
 assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);
 assert.deepEqual(c,antes);assert.equal(r.tecnico.gestao.saldo,c.tecnico.gestao.saldo-valor);
 const p=r.mundo.jogadores.filter(p=>String(p.id)===q.id);assert.equal(p.length,1);assert.equal(p[0].clubeNome,c.tecnico.clube);
 assert.equal(r.mundo.transferencias.at(-1).valor,valor);assert.equal(r.tecnico.gestao.movimentos.at(-1).valor,valor);
 if(Number.isFinite(c.mundo.caixaClubes?.[q.origem]))assert.equal(r.mundo.caixaClubes[q.origem],c.mundo.caixaClubes[q.origem]+valor);
 const repetida=ofertar(r,q,valor);assert.equal(repetida.tecnico.avisoGestao.erro,true);assert.deepEqual(repetida.mundo,r.mundo);
});
test('recusa, valor inválido, cotação alterada e janela fechada não movem caixa nem atleta',()=>{
 const c=pronto(),q=candidato(c);
 for(const [estado,cotacao,valor] of [[c,q,0],[c,q,q.piso-1],[c,{...q,pedido:q.pedido+1},q.piso],[{...c,tecnico:{...c.tecnico,fase:'resultado'}},q,q.piso],[{...c,tecnico:{...c.tecnico,modalidade:'express'}},q,q.piso]]){
  const r=ofertar(estado,cotacao,valor);assert.equal(r.tecnico.avisoGestao.erro,true);assert.deepEqual(r.mundo,estado.mundo);assert.equal(r.tecnico.gestao.saldo,estado.tecnico.gestao.saldo);
 }
});
test('cotação é pura e limita proposta por janela, vendedor e finanças',()=>{
 const c=pronto(),q=candidato(c),antes=structuredClone(c);assert.deepEqual(consultarCompraScoutingHistoria(c,q.id),q);assert.deepEqual(c,antes);
 assert.equal(consultarCompraScoutingHistoria({...c,tecnico:{...c.tecnico,fase:'resultado'}},q.id).status,'janela');
 assert.equal(consultarCompraScoutingHistoria({...c,tecnico:{...c.tecnico,gestao:{...c.tecnico.gestao,saldo:0}}},q.id).status,'orcamento');
 assert.equal(consultarCompraScoutingHistoria({...c,tecnico:{...c.tecnico,gestao:{...c.tecnico.gestao,tetoSalarial:0}}},q.id).status,'salario');
});

test('contrato individual e luvas persistem no mesmo atleta e debitam somente o custo inicial',()=>{
 const c=pronto(),q=candidato(c),valor=q.piso,salario=q.salarioExigido,anos=5;
 const luvas=Math.min(10,q.saldo-valor);
 assert.ok(luvas>=0);
 const r=negociarElencoTecnico(c,'compra-scouting',q.id,{cotacao:q,valor,salario,anos,luvas});
 assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);
 const p=r.mundo.jogadores.find(j=>String(j.id)===q.id),g=r.tecnico.gestao;
 assert.equal(p.contrato,5);assert.equal(p.salario,salario);
 assert.equal(g.saldo,c.tecnico.gestao.saldo-valor-luvas);
 assert.equal(g.movimentos.at(-1).luvas,luvas);assert.equal(p.movimentos.at(-1).contrato,5);
 assert.equal(r.mundo.transferencias.at(-1).valor,valor);
 if(Number.isFinite(c.mundo.caixaClubes?.[q.origem]))assert.equal(r.mundo.caixaClubes[q.origem],c.mundo.caixaClubes[q.origem]+valor);
 const recarga=JSON.parse(JSON.stringify(r));assert.equal(recarga.mundo.jogadores.find(j=>String(j.id)===q.id).contrato,5);
});
test('salário inválido e luvas sem caixa não fecham negócio',()=>{
 const c=pronto(),q=candidato(c);
 for(const termos of [{salario:0,anos:3,luvas:0},{salario:q.salario,anos:3,luvas:q.saldo+1}]){
  const r=negociarElencoTecnico(c,'compra-scouting',q.id,{cotacao:q,valor:q.piso,...termos});
  assert.equal(r.tecnico.avisoGestao.erro,true);assert.deepEqual(r.mundo,c.mundo);assert.equal(r.tecnico.gestao.saldo,c.tecnico.gestao.saldo);
 }
});


test('proposta superior ao preço de referência é processada e registrada pelo valor efetivo',()=>{
 const c=pronto();let q=null;
 for(const p of c.mundo.jogadores){if(!p.clubeNome||p.clubeNome===c.tecnico.clube||p.aposentado||p.emprestimo)continue;const x=consultarCompraScoutingHistoria(c,p.id);if(x.status==='negociavel'&&x.ofertaAberta&&Math.max(x.pedido+1,x.piso)<=x.saldo&&x.salarioExigido<=x.espacoSalarial){q=x;break;}}
 assert.ok(q,'Fixture sem candidato acessível para oferta acima da referência');
 const valor=Math.max(q.pedido+1,q.piso),salario=q.salarioExigido,antes=structuredClone(c);
 const r=negociarElencoTecnico(c,'compra-scouting',q.id,{cotacao:q,valor,salario,anos:3,luvas:0});
 assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);assert.equal(r.tecnico.gestao.saldo,c.tecnico.gestao.saldo-valor);assert.equal(r.mundo.transferencias.at(-1).valor,valor);assert.equal(r.mundo.jogadores.find(p=>String(p.id)===q.id).clubeNome,c.tecnico.clube);assert.deepEqual(c,antes);
});


test('oferta salarial inferior à exigência do agente não altera jogador ou caixa',()=>{
 const c=pronto(),q=candidato(c),r=negociarElencoTecnico(c,'compra-scouting',q.id,{cotacao:q,valor:q.piso,salario:Math.max(1,q.salarioExigido-1),anos:3,luvas:0});
 assert.ok(q.salarioExigido>1,'Fixture deve ter salário superior a um');assert.equal(r.tecnico.avisoGestao.erro,true);assert.match(r.tecnico.avisoGestao.texto,/agente/i);assert.deepEqual(r.mundo,c.mundo);assert.equal(r.tecnico.gestao.saldo,c.tecnico.gestao.saldo);
});
