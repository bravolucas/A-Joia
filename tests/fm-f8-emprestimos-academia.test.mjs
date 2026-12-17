import test from 'node:test';
import assert from 'node:assert/strict';
import {cotarCessaoAcademiaHistoria,planejarCessoesAcademiaIAHistoria} from '../src/treinador/emprestimosAcademiaHistoria.js';
import {contratoAposEmprestimoHistoria,folhasSalariaisHistoria} from '../src/treinador/emprestimoHistoria.js';
import {salarioMensalEuro} from '../src/simulacao/economia.js';
const A={nome:'A',liga:'brasileirao',forca:80},B={nome:'B',liga:'brasileirao',forca:65};
const jovem=(id,extra={})=>({id,nome:'Jovem '+id,clubeNome:'A',clubeOrigem:'A',liga:A.liga,daBase:true,idade:18,ovr:58,potencial:75,posicao:'ZAG',contrato:3,carreira:{jogos:2,gols:0},...extra});
const fixture=()=>({jogadores:[],academias:{A:{ultimoAno:2031,candidatos:[jovem('j1'),jovem('j2'),jovem('j3'),jovem('j4'),jovem('j5')],promocoes:[]},B:{ultimoAno:2031,candidatos:[],promocoes:[]}},clubes:[A,B],ano:2030,temporada:5,caixa:{A:0,B:0},tetos:{A:100000,B:100000}});
test('cessões IA preservam ID, proprietário, vínculo e histórico, removendo o jovem da academia',()=>{
 const f=fixture(),antes=JSON.stringify(f),r=planejarCessoesAcademiaIAHistoria(f);
 assert.equal(r.negocios.length,2);assert.equal(r.jogadores.length,2);assert.equal(r.academias.A.candidatos.length,3);assert.deepEqual(r.academias.A.promocoes,[]);
 const ids=[...r.jogadores,...r.academias.A.candidatos].map(p=>p.id);assert.equal(new Set(ids).size,5);
 for(const p of r.jogadores){assert.equal(p.clubeNome,'B');assert.equal(p.clubeOrigem,'A');assert.equal(p.emprestimo.dono,'A');assert.equal(p.emprestimo.ateTemporada,6);assert.equal(p.contrato,3);assert.equal(contratoAposEmprestimoHistoria(p),2);assert.equal(p.carreira.jogos,2);assert.equal(p.movimentos.at(-1).valor,0);}
 assert.equal(JSON.stringify(f),antes);assert.equal(r.negocios.every(n=>n.tipo==='emprestimo'&&n.valor===0&&n.origemAcademia),true);
});
test('cessão parcial divide salário sem criar dinheiro e exige cobertura futura do proprietário',()=>{
 const f=fixture(),salario=salarioMensalEuro(jovem('j'));
 f.tetos={A:salario,B:Math.ceil(salario/2)};
 const r=planejarCessoesAcademiaIAHistoria(f);assert.equal(r.jogadores.length,1);assert.equal(r.jogadores[0].emprestimo.percentual,50);
 const folhas=folhasSalariaisHistoria(r.jogadores);assert.equal((folhas.get('A')||0)+(folhas.get('B')||0),salario);
 assert.deepEqual(f.caixa,{A:0,B:0});
 assert.equal(cotarCessaoAcademiaHistoria(jovem('j'),A,B,{ano:2030,temporada:5,margemDono:salario-1,margemDestino:salario,percentual:100}).status,'indisponivel');
});
test('protege clube humano, academias pequenas, contratos curtos e IDs já cadastrados',()=>{
 for(const alter of [f=>f.clubeControlado='A',f=>f.clubeControlado='B',f=>f.tetos.B=0,f=>f.academias.A.candidatos=f.academias.A.candidatos.slice(0,3),f=>f.academias.A.candidatos=f.academias.A.candidatos.map(p=>({...p,contrato:1})),f=>f.academias.A.candidatos=f.academias.A.candidatos.map(p=>({...p,idade:17})),f=>f.jogadores=f.academias.A.candidatos.map(p=>({...p,clubeNome:'A'}))]){
  const f=fixture();alter(f);assert.equal(planejarCessoesAcademiaIAHistoria(f).negocios.length,0);
 }
});
test('não cede para posição coberta e não negocia novamente o mesmo ID',()=>{
 const f=fixture();f.jogadores=Array.from({length:4},(_,i)=>({...jovem('z'+i),clubeNome:'B',daBase:false}));
 assert.equal(planejarCessoesAcademiaIAHistoria(f).negocios.length,0);
 const g=fixture(),r=planejarCessoesAcademiaIAHistoria(g);assert.equal(planejarCessoesAcademiaIAHistoria({...g,jogadores:r.jogadores,academias:r.academias}).negocios.length,0);
});
