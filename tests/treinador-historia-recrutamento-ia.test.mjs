import test from 'node:test';
import assert from 'node:assert/strict';
import {planejarReforcosTreinadorIA,necessidadesPreventivasIA} from '../src/treinador/planejamentoElencosIA.js';
import {MINIMOS_ELENCO} from '../src/simulacao/profundidadeElenco.js';
const clubes=['A','B','C'].map(nome=>({nome,forca:70,liga:'brasileirao'}));
function executar({motivo='sucessao',sobra=true,livre=false,caixaB=100000,tetoB=100000,controlado=null,deficit=false,maxCompras=3,repetido=false}={}){
 const jogadores=[];let id=0;
 for(const c of clubes)for(const [pos,n] of Object.entries(MINIMOS_ELENCO))for(let i=0;i<n+(c.nome==='A'&&pos==='ATA'&&sobra?1:0)-(c.nome==='B'&&pos==='LE'&&deficit?1:0);i++){
  const alvo=c.nome==='B'&&pos==='ATA';
  const p={id:++id,clubeNome:c.nome,posicao:pos,idade:alvo&&motivo==='sucessao'?35:25,ovr:alvo&&motivo==='qualidade'?64:70,potencial:75,liga:c.liga,contrato:3,salario:10};
  if(repetido&&c.nome==='A'&&pos==='ATA')p.movimentos=[{temporada:1,de:'X',para:'A'}];
  jogadores.push(p);
 }
 if(livre)jogadores.push({id:++id,clubeNome:null,posicao:'ATA',idade:22,ovr:72,potencial:77,liga:'brasileirao',contrato:0,salario:0});
 const caixa={A:100000,B:caixaB,C:100000},projetos={A:{teto:100000},B:{teto:tetoB},C:{teto:100000}},antes=jogadores.length;
 const negocios=planejarReforcosTreinadorIA({jogadores,clubes,caixa,projetos,clubeControlado:controlado,ano:2030,temporada:1,maxCompras,mover:(p,c,{valor})=>{caixa[c.nome]-=valor;if(p.clubeNome)caixa[p.clubeNome]+=valor;p.clubeNome=c.nome;p.liga=c.liga;}});
 assert.equal(jogadores.length,antes);
 return {negocios,jogadores,caixa};
}
test('IA antecipa sucessão sem criar atleta nem desfalcar vendedor',()=>{
 const r=executar();assert.equal(r.negocios.length,1);assert.equal(r.negocios[0].motivo,'sucessao');assert.equal(r.negocios[0].para,'B');assert.equal(r.negocios[0].de,'A');
 assert.equal(r.jogadores.filter(p=>p.clubeNome==='A'&&p.posicao==='ATA').length,2);
 assert.equal(r.jogadores.filter(p=>p.clubeNome==='B'&&p.posicao==='ATA').length,3);
 assert.equal(r.caixa.A+r.caixa.B+r.caixa.C,300000);
});
test('posição coberta mas fraca recebe reforço técnico; posição competitiva não gera compra',()=>{
 const r=executar({motivo:'qualidade'});assert.equal(r.negocios.length,1);assert.equal(r.negocios[0].motivo,'qualidade');
 assert.equal(executar({motivo:'nenhum'}).negocios.length,0);
 const a=[{id:1,posicao:'ATA',idade:35,ovr:70,contrato:1},{id:2,posicao:'ATA',idade:23,ovr:70,contrato:3}];
 assert.equal(necessidadesPreventivasIA(a,clubes[0]).length,0);
});
test('protege clube do usuário, caixa, teto, mínimo do vendedor e negócios repetidos',()=>{
 for(const op of [{controlado:'B'},{controlado:'A'},{sobra:false},{caixaB:0},{tetoB:1},{maxCompras:0},{repetido:true}])assert.equal(executar(op).negocios.length,0,JSON.stringify(op));
});
test('livre é alternativa de sucessão sem taxa; carência estrutural ainda sem solução bloqueia compra preventiva',()=>{
 const r=executar({sobra:false,livre:true,caixaB:0});assert.equal(r.negocios.length,1);assert.equal(r.negocios[0].valor,0);assert.equal(r.negocios[0].de,null);
 assert.equal(executar({deficit:true}).negocios.length,0);
});
test('determinismo de mercado em cenários idênticos',()=>assert.deepEqual(executar(),executar()));
