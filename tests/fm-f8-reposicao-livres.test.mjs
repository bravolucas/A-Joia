import test from 'node:test';
import assert from 'node:assert/strict';
import {MINIMOS_ELENCO,diagnosticarElenco} from '../src/simulacao/profundidadeElenco.js';
import {salarioMensalEuro} from '../src/simulacao/economia.js';
import {planejarReforcosTreinadorIA} from '../src/treinador/planejamentoElencosIA.js';
import {livreAptoReposicaoHistoria,reporLivresPosMercadoHistoria} from '../src/treinador/reposicaoLivresHistoria.js';
const clube=nome=>({nome,liga:'brasileirao',forca:70});
const p=(id,clubeNome,posicao='GOL',extra={})=>({id,clubeNome,posicao,idade:25,ovr:56,liga:'brasileirao',contrato:clubeNome?3:0,salario:clubeNome?10:0,...extra});
const elenco=(nome,falta='GOL',quantidade=1)=>Object.entries(MINIMOS_ELENCO).flatMap(([pos,n])=>Array.from({length:n-(pos===falta?quantidade:0)},(_,i)=>p(nome+pos+i,nome,pos,{ovr:70})));
const mover=(j,c,{tipo,valor})=>{assert.equal(tipo,'livre');assert.equal(valor,0);j.clubeNome=c.nome;j.liga=c.liga;j.contrato=3;j.salario=salarioMensalEuro(j);};
const executar=({jogadores,clubes,controlado=null,teto=100000,historia=true,maxCompras=3})=>{
 const caixa=Object.fromEntries(clubes.map(c=>[c.nome,0])),projetos=Object.fromEntries(clubes.map(c=>[c.nome,{teto}]));
 const negocios=planejarReforcosTreinadorIA({jogadores,clubes,caixa,projetos,clubeControlado:controlado,ano:2030,temporada:1,historia,maxCompras,mover});
 assert.ok(Object.values(caixa).every(n=>n===0));return negocios;
};
test('F8: livres acessíveis cobrem posição após o mercado normal, sem taxa nem criação',()=>{
 const jogadores=[...elenco('A'),...elenco('B'),p('l1',null),p('l2',null)];
 const r=executar({jogadores,clubes:[clube('A'),clube('B')]});
 assert.equal(r.length,2);assert.ok(r.every(n=>n.motivo==='reposicao-final-livre'&&n.valor===0));
 for(const nome of ['A','B'])assert.equal(diagnosticarElenco(jogadores,{clubeNome:nome}).totalFaltante,0);
 assert.equal(jogadores.length,44);assert.equal(new Set(jogadores.map(j=>j.id)).size,44);
});
test('F8: mantém prioridade do clube com menor plantel e distribuição por rodadas',()=>{
 const jogadores=[...elenco('A','GOL',2),...elenco('B','GOL',1),p('l1',null),p('l2',null)];
 const r=executar({jogadores,clubes:[clube('B'),clube('A')]});
 assert.deepEqual(r.map(n=>n.para),['A','B']);assert.equal(jogadores.filter(j=>j.clubeNome==='A').length,21);assert.equal(jogadores.filter(j=>j.clubeNome==='B').length,22);
});
test('F8: não contrata em clube humano, sem teto, modo legado ou mercado desabilitado',()=>{
 for(const op of [{controlado:'A'},{teto:0},{historia:false},{maxCompras:0}]){
  const jogadores=[...elenco('A'),p('l1',null)];const antes=JSON.stringify(jogadores);
  assert.equal(executar({jogadores,clubes:[clube('A')],...op}).length,0);assert.equal(JSON.stringify(jogadores),antes);
 }
});
test('F8: não aproveita livres lesionados, aposentados, controlados, sem contrato zero ou já movimentados',()=>{
 const invalidos=[{lesao:{jogosRestantes:2}},{suspenso:true},{aposentado:true},{voce:true},{emprestimo:{dono:'X'}},{contrato:2},{idade:41}];
 for(const extra of invalidos)assert.equal(livreAptoReposicaoHistoria(p('x',null,'GOL',extra)),false);
 const jogadores=[...elenco('A'),...invalidos.map((e,i)=>p('i'+i,null,'GOL',e)),p('movido',null,'GOL',{movimentos:[{temporada:1,de:'X',para:'Y'}]})];
 const antes=JSON.stringify(jogadores);assert.equal(executar({jogadores,clubes:[clube('A')]}).length,0);assert.equal(JSON.stringify(jogadores),antes);
});
test('F8: cobertura secundária válida evita contratação supérflua; margem é consumida uma vez',()=>{
 const ps=elenco('A','GOL',2),salario=salarioMensalEuro(p('l1',null));
 const folhas=new Map([['A',ps.length*10]]),projetos={A:{teto:ps.length*10+salario}};
 const jogadores=[...ps,p('l1',null),p('l2',null)];
 const r=reporLivresPosMercadoHistoria({jogadores,clubes:[clube('A')],caixa:{A:0},projetos,temporada:1,folhas,movidos:new Set(),mover});
 assert.equal(r.length,1);assert.equal(folhas.get('A'),projetos.A.teto);
 const completo=elenco('B','GOL',1);completo.push(p('versatil','B','MC',{ovr:70,posicoesSecundarias:[{posicao:'GOL',apto:true}]}));
 const lista=[...completo,p('l3',null)];
 assert.equal(reporLivresPosMercadoHistoria({jogadores:lista,clubes:[clube('B')],caixa:{B:0},projetos:{B:{teto:100000}},temporada:1,folhas:new Map(),movidos:new Set(),mover}).length,0);
});

test('F8: atleta recém-liberado pode ser contratado na própria janela, sem confundir fim de contrato com transferência',()=>{
 const jogadores=[...elenco('A'),p('recem-livre',null,'GOL',{ovr:70,movimentos:[{temporada:1,tipo:'fim-contrato',de:'X',para:null}]})];
 const r=executar({jogadores,clubes:[clube('A')]});
 assert.equal(r.length,1);assert.equal(r[0].id,'recem-livre');assert.equal(r[0].valor,0);assert.notEqual(r[0].motivo,'reposicao-final-livre');
});

test('F8: contingência só usa livre de nível inferior depois das opções regulares e para vaga real',()=>{
 const ps=elenco('A','GOL',1),qs=elenco('B','GOL',1);
 const jogadores=[...ps,...qs,p('baixo',null,'GOL',{ovr:49}),p('regular',null,'GOL',{ovr:56}),p('fora',null,'GOL',{ovr:46})];
 const r=executar({jogadores,clubes:[clube('B'),clube('A')]});
 assert.deepEqual(r.map(x=>[x.id,x.motivo]),[['regular','reposicao-final-livre'],['baixo','reposicao-final-contingencia']]);
 assert.equal(jogadores.find(x=>x.id==='fora').clubeNome,null);
 assert.equal(jogadores.filter(x=>x.clubeNome==='A').length,22);
 assert.equal(jogadores.filter(x=>x.clubeNome==='B').length,22);
});


test('F8: complemento numérico só entra após esgotar vagas posicionais de todos os clubes',()=>{
 const a=elenco('A','GOL',1),b=elenco('B','MC',1),jogadores=[...a,...b,p('livre-mc-1',null,'MC'),p('livre-mc-2',null,'MC')];
 const r=executar({jogadores,clubes:[clube('A'),clube('B')]});
 assert.deepEqual(r.map(n=>[n.para,n.motivo]),[['B','reposicao-final-livre'],['A','reposicao-final-numerica']]);
 assert.equal(jogadores.filter(j=>j.clubeNome==='A').length,22);
 assert.equal(diagnosticarElenco(jogadores,{clubeNome:'A'}).faltantes.GOL,1);
 assert.equal(new Set(jogadores.map(j=>j.id)).size,jogadores.length);
});
test('F8: complemento numérico não acumula goleiros ou mais de um extra por posição',()=>{
 const a=elenco('A','ZAG',3);a.push(p('extra-mc','A','MC',{ovr:70}));
 const jogadores=[...a,p('goleiro-livre',null,'GOL'),p('mc-livre',null,'MC'),p('ata-livre',null,'ATA'),p('ata-livre-2',null,'ATA')];
 const r=executar({jogadores,clubes:[clube('A')]});
 assert.equal(r.length,1);assert.equal(r[0].motivo,'reposicao-final-numerica');assert.match(r[0].id,/ata-livre/);
 assert.equal(jogadores.filter(j=>j.clubeNome==='A'&&j.posicao==='GOL').length,3);
 assert.equal(jogadores.filter(j=>j.clubeNome==='A'&&j.posicao==='MC').length,3);
 assert.equal(jogadores.filter(j=>j.clubeNome==='A'&&j.posicao==='ATA').length,3);
});
test('F8: complemento numérico respeita margem salarial e exclui clube humano',()=>{
 const a=elenco('A','GOL',1),l=p('livre-mc',null,'MC'),custo=salarioMensalEuro(l),folha=a.length*10;
 for(const [controlado,teto] of [['A',folha+custo],[null,folha+custo-1]]){
  const jogadores=[...a,l],antes=JSON.stringify(jogadores);
  assert.equal(reporLivresPosMercadoHistoria({jogadores,clubes:[clube('A')],caixa:{A:0},projetos:{A:{teto}},clubeControlado:controlado,temporada:1,folhas:new Map([['A',folha]]),movidos:new Set(),mover}).length,0);
  assert.equal(JSON.stringify(jogadores),antes);
 }
});
