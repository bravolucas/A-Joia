import test from 'node:test';
import assert from 'node:assert/strict';
import {pesquisarAcademiasHistoria,consultarCessaoAcademiaUsuarioHistoria,confirmarCessaoAcademiaUsuarioHistoria} from '../src/treinador/mercadoAcademiasHistoria.js';
import {prepararGestaoTecnico} from '../src/treinador/mercadoTecnico.js';
import {gerarMundoJogadores,simularTemporadaMundo} from '../src/comum/lib.js';
import {folhasSalariaisHistoria} from '../src/treinador/emprestimoHistoria.js';
import {salarioMensalEuro} from '../src/simulacao/economia.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
const origem='Flamengo',destino='Avaí';
const jovem=(i,extra={})=>({id:'fixture-academia-'+i,nome:'Jovem '+i,clubeNome:origem,clubeOrigem:origem,liga:'brasileirao',posicao:'ZAG',idade:18,ovr:55,potencial:72,contrato:3,daBase:true,carreira:{jogos:2},...extra});
function fixture(){
 let c=prepararGestaoTecnico({nome:'Treinador',idade:45,ano:2030,mundo:gerarMundoJogadores(geradorTecnico('f8-academia')),tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:destino,liga:'brasileirao',elenco:65,ano:2030,fase:'pretemporada',temporadas:[],personagens:[],reputacao:50,moral:50,diretoria:60,torcida:50}});
 const m=c.mundo,g={...c.tecnico.gestao,tetoSalarial:1000000};
 return {...c,tecnico:{...c.tecnico,gestao:g},mundo:{...m,academiasV2:{...m.academiasV2,[origem]:{ultimoAno:2030,candidatos:[1,2,3,4,5].map(i=>jovem(i)),promocoes:[]}},caixaClubes:{...m.caixaClubes,[origem]:10000,[destino]:g.saldo},tetosMercadoInicialHistoria:{...m.tetosMercadoInicialHistoria,[origem]:1000000,[destino]:1000000}}};
}
test('pesquisa separa academia externa e filtra nome, clube, posição e idade',()=>{
 const c=fixture();assert.equal(pesquisarAcademiasHistoria(c,{clube:origem,posicao:'ZAG',busca:'Jovem',idadeMax:18}).length,5);
 assert.equal(pesquisarAcademiasHistoria(c,{clube:destino}).length,0);
 assert.equal(pesquisarAcademiasHistoria(c,{clube:origem,posicao:'GOL'}).length,0);
});
test('cessão manual conserva identidade, não debita caixa, atualiza projeção e não permite repetição',()=>{
 const c=fixture(),id='fixture-academia-1',q=consultarCessaoAcademiaUsuarioHistoria(c,id,50),antes=JSON.stringify(c);
 assert.equal(q.status,'negociavel',q.motivo);
 const n=confirmarCessaoAcademiaUsuarioHistoria(c,id,{cotacao:q,percentual:50});
 const p=n.mundo.jogadores.filter(p=>String(p.id)===id);assert.equal(p.length,1);assert.equal(p[0].clubeNome,destino);assert.equal(p[0].emprestimo.dono,origem);assert.equal(p[0].contrato,3);assert.equal(p[0].carreira.jogos,2);assert.equal(p[0].emprestimo.ateTemporada,(c.mundo.temporada||0)+1);
 assert.ok(n.tecnico.gestao.elenco.some(j=>String(j.mundoId??j.id)===id));assert.equal(n.tecnico.gestao.saldo,c.tecnico.gestao.saldo);assert.equal(n.mundo.academiasV2[origem].candidatos.length,4);assert.equal(n.mundo.transferencias.at(-1).valor,0);assert.equal(JSON.stringify(c),antes);
 assert.throws(()=>confirmarCessaoAcademiaUsuarioHistoria(n,id,{cotacao:q,percentual:50}));
 assert.throws(()=>confirmarCessaoAcademiaUsuarioHistoria(c,id,{cotacao:q,percentual:100}));
 assert.equal(consultarCessaoAcademiaUsuarioHistoria({...c,tecnico:{...c.tecnico,fase:'resultado'}},id).status,'janela');
});


test('margem vigente do treinador prevalece sobre teto salvo de edição anterior',()=>{
 const c=fixture(),id='fixture-academia-1';
 const folhas=folhasSalariaisHistoria(c.mundo.jogadores,p=>p.salario??salarioMensalEuro(p));
 const g={...c.tecnico.gestao,tetoSalarial:folhas.get(destino)||0,comissao:[]};
 const bloqueado={...c,tecnico:{...c.tecnico,gestao:g}};
 assert.notEqual(consultarCessaoAcademiaUsuarioHistoria(bloqueado,id,50).status,'negociavel');
 assert.equal(consultarCessaoAcademiaUsuarioHistoria(c,id,50).status,'negociavel');
});
test('jovem emprestado retorna ao profissional do proprietário na virada real do motor',()=>{
 const c=fixture(),id='fixture-academia-1',q=consultarCessaoAcademiaUsuarioHistoria(c,id,50);
 assert.equal(q.status,'negociavel',q.motivo);
 const n=confirmarCessaoAcademiaUsuarioHistoria(c,id,{cotacao:q,percentual:50});
 const antes=JSON.stringify(n.mundo);
 const mundo=simularTemporadaMundo(n.mundo,geradorTecnico('retorno-academia-f8'),{ano:2030,clubeControlado:destino,mercadoTreinadorV2:true});
 const ps=mundo.jogadores.filter(p=>String(p.id)===id);assert.equal(ps.length,1);
 const p=ps[0];assert.equal(p.clubeNome,origem);assert.equal(p.contrato,q.contrato-1);assert.equal(p.emprestimo,undefined);assert.equal(p.salario,q.salario);assert.equal(p.daBase,true);assert.ok(p.carreira.jogos>=2);
 assert.equal(Object.values(mundo.academiasV2||{}).flatMap(a=>a.candidatos||[]).filter(p=>String(p.id)===id).length,0);
 assert.ok(p.movimentos.some(m=>m.tipo==='retornoEmprestimo'&&m.de===destino&&m.para===origem&&m.valor===0));assert.equal(JSON.stringify(n.mundo),antes);
});
