import test from 'node:test';
import assert from 'node:assert/strict';
import {janelaRecrutamentoHistoria,custoDispensaHistoria} from '../src/treinador/janelaRecrutamentoHistoria.js';
import {consultarDispensaHistoria,negociarElencoTecnico,prepararGestaoTecnico,consultarCompraScoutingHistoria} from '../src/treinador/mercadoTecnico.js';
import {gerarMundoJogadores} from '../src/comum/lib.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
const inicial=()=>prepararGestaoTecnico({nome:'Treinador',idade:45,ano:2030,mundo:gerarMundoJogadores(geradorTecnico('unificado')),tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'Avaí',liga:'brasileirao',elenco:65,ano:2030,fase:'pretemporada',temporadas:[],personagens:[],reputacao:50,moral:50,diretoria:60,torcida:50}});
// Excedente explícito no cenário de teste, não no jogo.
const pronto=()=>{
 const c=inicial(),p=c.mundo.jogadores.find(j=>!j.aposentado&&j.clubeNome===c.tecnico.clube&&j.posicao==='GOL');
 assert.ok(p,'Fixture sem goleiro');
 const extra={...structuredClone(p),id:'fixture-dispensa-extra',nome:'Goleiro excedente de teste',contrato:1,salario:1,voce:false,movimentos:[]};
 delete extra.emprestimo;
 return prepararGestaoTecnico({...c,mundo:{...c.mundo,jogadores:[...c.mundo.jogadores,extra]}});
};
test('janela não abre com competição, partida manual ou save de outro modo',()=>{
 const t={modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030,fase:'pretemporada'};
 assert.equal(janelaRecrutamentoHistoria(t).aberta,true);assert.equal(janelaRecrutamentoHistoria({...t,fase:'calendario'}).aberta,false);
 for(const k of ['copasEmJogo','temporadaPausada','partidaManualHistoria','resultadoLigaPendente'])assert.equal(janelaRecrutamentoHistoria({...t,[k]:{}}).aberta,false);
 assert.equal(janelaRecrutamentoHistoria({...t,modalidade:'express'}),null);
 assert.equal(custoDispensaHistoria({contrato:2,salario:50}),1200);assert.equal(custoDispensaHistoria({contrato:2.5,salario:50}),null);
});
function candidato(c){const qs=c.tecnico.gestao.elenco.map(j=>consultarDispensaHistoria(c,j.mundoId??j.id));const q=qs.find(q=>q.id==='fixture-dispensa-extra'&&q.status==='negociavel');assert.ok(q,'Fixture sem atleta dispensável: '+JSON.stringify(qs.map(q=>({id:q.id,status:q.status,motivo:q.motivo}))));return q;}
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

test('História com cadastro completo permite dispensar último goleiro; legado mantém proteção',()=>{
 const c=inicial(),g=c.tecnico.gestao,candidatos=g.elenco.filter(j=>j.posicao==='GOL');
 assert.ok(candidatos.length>=1);
 const ultimo=String(candidatos[0].mundoId??candidatos[0].id);
 const retirar=new Set(candidatos.slice(1).map(j=>String(j.mundoId??j.id)));
 const n=prepararGestaoTecnico({...c,mundo:{...c.mundo,jogadores:c.mundo.jogadores.filter(j=>!retirar.has(String(j.id))).map(j=>j.clubeNome===g.clube?{...j,posicoesSecundarias:[],...(String(j.id)===ultimo?{contrato:1,salario:1}:{} )}:j)}});
 assert.equal(n.tecnico.gestao.elenco.filter(j=>j.posicao==='GOL').length,1);
 const q=consultarDispensaHistoria(n,ultimo);assert.equal(q.status,'negociavel',q.motivo);
 assert.match(q.motivo,/improvisação ou da base/);
 const legado={...n,mundo:{...n.mundo,elencosCompletos:false}};
 assert.equal(consultarDispensaHistoria(legado,ultimo).status,'elenco');
 const r=negociarElencoTecnico(n,'dispensa-historia',ultimo,{cotacao:q});
 assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);
 assert.equal(r.mundo.jogadores.find(p=>String(p.id)===ultimo).clubeNome,null);
 assert.equal(r.tecnico.gestao.elenco.filter(p=>p.posicao==='GOL').length,0);
});
