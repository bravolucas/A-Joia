import test from 'node:test';
import assert from 'node:assert/strict';
import {planejarReforcosTreinadorIA} from '../src/treinador/planejamentoElencosIA.js';
import {folhasSalariaisHistoria,contratoAposEmprestimoHistoria} from '../src/treinador/emprestimoHistoria.js';
const clubes=['A','B'].map(nome=>({nome,liga:'brasileirao',forca:70}));
const jogador=(id,clubeNome,posicao)=>({id,clubeNome,posicao,idade:24,ovr:70,potencial:75,liga:'brasileirao',contrato:3,salario:10});
function executar({teto=85,controle=null,historia=true,contrato=3}={}){
 const jogadores=[...Array.from({length:6},(_,i)=>jogador('a'+i,'A','MC')),...Array.from({length:20},(_,i)=>({...jogador('b'+i,'B','MC'),contrato}))];
 const caixa={A:0,B:0},projetos={A:{teto},B:{teto:200}};
 const antes=structuredClone(jogadores);
 const negocios=planejarReforcosTreinadorIA({jogadores,clubes,caixa,projetos,clubeControlado:controle,ano:2030,temporada:1,historia,
 mover:()=>{throw Error('Não há caixa para compra nem livres');},
 ceder:(p,c,{percentual,temporada})=>{const dono=p.clubeNome;p.clubeNome=c.nome;p.emprestimo={dono,historiaV1:true,percentual,ateTemporada:temporada+1};}});
 return {jogadores,negocios,caixa,antes,folhas:folhasSalariaisHistoria(jogadores)};
}
test('empréstimos sem taxa preservam contrato, dono, ID e soma das folhas',()=>{
 const r=executar({teto:110});
 assert.equal(r.negocios.length,5);assert.equal(r.jogadores.filter(p=>p.clubeNome==='A').length,11);
 assert.ok(r.negocios.every(n=>n.tipo==='emprestimo'&&n.percentual===100&&n.valor===0));
 for(const p of r.jogadores.filter(p=>p.emprestimo)){
  assert.equal(p.emprestimo.dono,'B');assert.equal(p.emprestimo.ateTemporada,2);assert.equal(p.contrato,3);assert.equal(contratoAposEmprestimoHistoria(p),2);
 }
 assert.equal(r.folhas.get('A')+r.folhas.get('B'),260);assert.equal(r.jogadores.length,r.antes.length);
 assert.deepEqual(r.caixa,{A:0,B:0});assert.equal(new Set(r.jogadores.map(p=>p.id)).size,r.jogadores.length);
});
test('cessões de 50% cabem na margem quando salário integral não cabe',()=>{
 const r=executar({teto:85});
 assert.equal(r.folhas.get('A'),85);assert.equal(r.folhas.get('A')+r.folhas.get('B'),260);
 assert.ok(r.negocios.some(n=>n.percentual===50));assert.ok(r.negocios.every(n=>n.tipo==='emprestimo'));
});
test('não cede sem margem, contrato suficiente, ou participação do treinador humano',()=>{
 for(const args of [{teto:60},{controle:'A'},{controle:'B'},{contrato:1},{historia:false}]){
  const r=executar(args);assert.equal(r.negocios.length,0,JSON.stringify(args));assert.deepEqual(r.jogadores,r.antes);
 }
});
