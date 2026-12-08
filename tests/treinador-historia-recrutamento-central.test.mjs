import test from 'node:test';
import assert from 'node:assert/strict';
import {janelaRecrutamentoHistoria,custoDispensaHistoria} from '../src/treinador/janelaRecrutamentoHistoria.js';
import {consultarDispensaHistoria,negociarElencoTecnico,prepararGestaoTecnico,consultarCompraScoutingHistoria} from '../src/treinador/mercadoTecnico.js';
import {gerarMundoJogadores} from '../src/comum/lib.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
const pronto=()=>prepararGestaoTecnico({nome:'Treinador',idade:45,ano:2030,mundo:gerarMundoJogadores(geradorTecnico('unificado')),tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'Avaí',liga:'brasileirao',elenco:65,ano:2030,fase:'pretemporada',temporadas:[],personagens:[],reputacao:50,moral:50,diretoria:60,torcida:50}});
test('janela não abre com competição, partida manual ou save de outro modo',()=>{
 const t={modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030,fase:'pretemporada'};
 assert.equal(janelaRecrutamentoHistoria(t).aberta,true);assert.equal(janelaRecrutamentoHistoria({...t,fase:'calendario'}).aberta,false);
 for(const k of ['copasEmJogo','temporadaPausada','partidaManualHistoria','resultadoLigaPendente'])assert.equal(janelaRecrutamentoHistoria({...t,[k]:{}}).aberta,false);
 assert.equal(janelaRecrutamentoHistoria({...t,modalidade:'express'}),null);
 assert.equal(custoDispensaHistoria({contrato:2,salario:50}),1200);assert.equal(custoDispensaHistoria({contrato:2.5,salario:50}),null);
});
function candidato(c){const qs=c.tecnico.gestao.elenco.map(j=>consultarDispensaHistoria(c,j.mundoId??j.id));const q=qs.find(q=>q.status==='negociavel');assert.ok(q,'Fixture sem atleta dispensável');return q;}
test('rescisão conserva identidade, debita indenização e impede recompra imediata',()=>{
 const c=pronto(),q=candidato(c),antes=structuredClone(c),r=negociarElencoTecnico(c,'dispensa-historia',q.id,{cotacao:q});
 assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);assert.deepEqual(c,antes);
 assert.equal(r.tecnico.gestao.saldo,c.tecnico.gestao.saldo-q.custo);
 const p=r.mundo.jogadores.find(p=>String(p.id)===q.id);assert.equal(p.clubeNome,null);assert.equal(p.contrato,0);assert.equal(p.salario,0);
 assert.equal(p.movimentos.at(-1).indenizacao,q.custo);assert.equal(r.mundo.transferencias.at(-1).tipo,'dispensa');assert.equal(r.mundo.transferencias.at(-1).valor,0);
 assert.equal(r.mundo.transferencias.at(-1).indenizacao,q.custo);assert.equal(consultarCompraScoutingHistoria(r,q.id).status,'indisponivel');
 assert.equal(r.tecnico.gestao.elenco.length,c.tecnico.gestao.elenco.length-1);
 assert.equal(negociarElencoTecnico(r,'dispensa-historia',q.id,{cotacao:q}).tecnico.avisoGestao.erro,true);
});
test('cotação inválida, modo incompatível e janela fechada preservam caixa e mundo',()=>{
 const c=pronto(),q=candidato(c);
 for(const [estado,cotacao] of [[c,{...q,custo:q.custo+1}],[{...c,tecnico:{...c.tecnico,fase:'calendario'}},q],[{...c,tecnico:{...c.tecnico,modalidade:'express'}},q]]){
  const r=negociarElencoTecnico(estado,'dispensa-historia',q.id,{cotacao});assert.equal(r.tecnico.avisoGestao.erro,true);assert.deepEqual(r.mundo,estado.mundo);assert.equal(r.tecnico.gestao.saldo,estado.tecnico.gestao.saldo);
 }
});
