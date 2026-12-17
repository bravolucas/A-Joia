import test from 'node:test';
import assert from 'node:assert/strict';
import {avaliarEmprestimoHistoria,contratoAposEmprestimoHistoria} from '../src/treinador/emprestimoHistoria.js';
import {consultarEmprestimoScoutingHistoria,painelEmprestimosHistoria,negociarElencoTecnico,prepararGestaoTecnico,renovarJogadorTecnico} from '../src/treinador/mercadoTecnico.js';
import {gerarMundoJogadores,simularTemporadaMundo} from '../src/comum/lib.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
const pronto=()=>prepararGestaoTecnico({nome:'Treinador',idade:45,ano:2030,mundo:gerarMundoJogadores(geradorTecnico('unificado')),tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'Avaí',liga:'brasileirao',elenco:65,ano:2030,fase:'pretemporada',temporadas:[],personagens:[],reputacao:50,moral:50,diretoria:60,torcida:50}});
function candidato(c){for(const p of c.mundo.jogadores){if(!p.clubeNome||p.clubeNome===c.tecnico.clube||p.aposentado||p.emprestimo||p.idade>23)continue;const q=consultarEmprestimoScoutingHistoria(c,p.id);if(q.status==='negociavel')return q;}throw Error('Fixture sem empréstimo elegível');}
test('cotação revalidada e contrato descontado só no novo modelo',()=>{
 const q={status:'negociavel',id:'1',clube:'A',ano:2030,origem:'B',salario:20,contrato:3,ateTemporada:2,espacoSalarial:30};
 assert.equal(avaliarEmprestimoHistoria(q,q).aceita,true);assert.equal(avaliarEmprestimoHistoria(q,{...q,ano:2031}).aceita,false);
 assert.equal(avaliarEmprestimoHistoria({...q,espacoSalarial:10},q).aceita,false);
 assert.equal(contratoAposEmprestimoHistoria({contrato:3,emprestimo:{historiaV1:true}}),2);
 assert.equal(contratoAposEmprestimoHistoria({contrato:3,emprestimo:{}}),3);
});
test('empréstimo de scouting preserva identidade, orçamento e proprietário',()=>{
 const c=pronto(),q=candidato(c),antes=structuredClone(c),r=negociarElencoTecnico(c,'emprestimo-scouting',q.id,{cotacao:q});
 assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);assert.deepEqual(c,antes);
 assert.equal(r.tecnico.gestao.saldo,c.tecnico.gestao.saldo);
 const p=r.mundo.jogadores.find(p=>String(p.id)===q.id);assert.equal(p.clubeNome,c.tecnico.clube);assert.equal(p.emprestimo.dono,q.origem);assert.equal(p.emprestimo.historiaV1,true);
 assert.equal(p.emprestimo.ateTemporada,q.ateTemporada);assert.equal(p.contrato,q.contrato);
 assert.equal(r.mundo.transferencias.at(-1).valor,0);assert.equal(painelEmprestimosHistoria(r).find(j=>j.id===q.id).direcao,'entrada');
 const g=r.tecnico.gestao.elenco.find(j=>String(j.mundoId)===q.id);assert.throws(()=>renovarJogadorTecnico(r,g.id),/proprietário/);
 const duplicado=negociarElencoTecnico(r,'emprestimo-scouting',q.id,{cotacao:q});assert.equal(duplicado.tecnico.avisoGestao.erro,true);assert.deepEqual(duplicado.mundo,r.mundo);
 const mundo=simularTemporadaMundo(r.mundo,geradorTecnico('retorno-historia'),{ano:2030,clubeControlado:c.tecnico.clube,mercadoTreinadorV2:true});
 const retorno=mundo.jogadores.find(j=>String(j.id)===q.id);assert.equal(retorno.clubeNome,q.origem);assert.equal(retorno.contrato,q.contrato-1);assert.equal(retorno.emprestimo,undefined);
});
test('janela, modo e cotação obsoleta impedem operação sem alterar mundo',()=>{
 const c=pronto(),q=candidato(c);
 for(const [estado,cotacao] of [[c,{...q,ano:2031}],[{...c,tecnico:{...c.tecnico,fase:'resultado'}},q],[{...c,tecnico:{...c.tecnico,modalidade:'express'}},q]]){
  const r=negociarElencoTecnico(estado,'emprestimo-scouting',q.id,{cotacao});assert.equal(r.tecnico.avisoGestao.erro,true);assert.deepEqual(r.mundo,estado.mundo);
 }
});
