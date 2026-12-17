import test from 'node:test';
import assert from 'node:assert/strict';
import {compararDestinosH8,confirmarAcaoMercadoH8} from '../src/jogador/historia2/mercado.js';
const c={ano:2030,clubeNome:'Atual',emprestimo:{destino:'Emprestado'},sondagensEmpresario:[{ano:2029,clube:'A',status:'positivo'},{ano:2030,clube:'B',status:'negativo'},{ano:2031,clube:'C',status:'positivo'}]};
const catalogo=['Atual','Emprestado','A','B','C','D'].map(nome=>({nome,pais:'Brasil',ligaNome:'Liga',forca:75}));
const diag=()=>({distancia:0,concorrencia:'Disputada',melhor:{nome:'Atleta'},qualidadeConcorrente:75,custo:0,investimentoMaximo:100,caixaConhecido:false,semVerba:false});
test('H8 compara até três destinos existentes, sem clube próprio ou duplicata',()=>{
 const m=compararDestinosH8(c,catalogo,['Atual','A','A','Emprestado','B','X','C','D'],diag);
 assert.deepEqual(m.map(x=>x.clube),['A','B','C']);assert.deepEqual(m.map(x=>x.sondagem),['positivo','negativo',null]);
 assert.equal(m[0].distancia,0);assert.equal(m[0].custo,0);assert.equal(m[0].caixaConhecido,false);
});
test('H8 não inventa diagnóstico quando dados faltam',()=>{
 const m=compararDestinosH8(c,catalogo,['A','B'],n=>n==='A'?null:{});
 assert.equal(m.length,1);assert.equal(m[0].custo,null);assert.equal(m[0].concorrencia,null);
});
test('H8 aguarda confirmação real, sem sucesso prematuro',async()=>{
 let resolve;let terminou=false;
 const tarefa=confirmarAcaoMercadoH8(()=>new Promise(r=>resolve=r),'interesse','A').then(x=>{terminou=true;return x;});
 await Promise.resolve();assert.equal(terminou,false);resolve(true);
 assert.equal(await tarefa,'Pedido de sondagem registrado.');
 for(const v of [false,undefined,null])await assert.rejects(()=>confirmarAcaoMercadoH8(()=>v,'retornos'),/confirmar/);
 await assert.rejects(()=>confirmarAcaoMercadoH8(()=>{throw Error('falha');},'retornos'),/falha/);
});

test('H8 tolera entradas legadas inválidas e prioriza contato mais recente da edição',()=>{
 const s={...c,sondagensEmpresario:[null,{clube:'A',ano:2030,status:'positivo'},{clube:'A',ano:2030,status:'negativo'},{clube:'A',ano:2031,status:'positivo'}]};
 assert.equal(compararDestinosH8(s,[null,...catalogo],[null,'A'],diag)[0].sondagem,'negativo');
 assert.equal(compararDestinosH8({...s,sondagensEmpresario:{}},catalogo,['A'],diag)[0].sondagem,null);
});
