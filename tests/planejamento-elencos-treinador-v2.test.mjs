import test from 'node:test';
import assert from 'node:assert/strict';
import {planejarReforcosTreinadorIA,podeLiberarPosicaoIA} from '../src/treinador/planejamentoElencosIA.js';
import {MINIMOS_ELENCO} from '../src/simulacao/profundidadeElenco.js';
import {podeCederCoberturaEssencialF8} from '../src/treinador/protecoesMercadoF8.js';
const clube=(nome)=>({nome,forca:70,liga:'brasileirao'});
function executar({caixaB=100000,tetoB=100000,controlado=null,sobra=true,livre=false}={}){
 const clubes=[clube('A'),clube('B')],jogadores=[];
 let id=0;
 for(const c of clubes)for(const [pos,n] of Object.entries(MINIMOS_ELENCO))for(let i=0;i<n+(c.nome==='A'&&pos==='ATA'&&sobra?1:0)-(c.nome==='B'&&pos==='ATA'?1:0);i++)jogadores.push({id:++id,clubeNome:c.nome,posicao:pos,idade:25,ovr:70,potencial:75,liga:c.liga,contrato:3,salario:10});
 if(livre)jogadores.push({id:++id,clubeNome:null,posicao:'ATA',idade:24,ovr:71,potencial:75,liga:'brasileirao',contrato:0,salario:0});
 const caixa={A:100000,B:caixaB},projetos={A:{teto:100000},B:{teto:tetoB}},antes=jogadores.length;
 const negocios=planejarReforcosTreinadorIA({jogadores,clubes,caixa,projetos,clubeControlado:controlado,ano:2030,temporada:1,mover:(p,c,{valor})=>{caixa[c.nome]-=valor;if(p.clubeNome)caixa[p.clubeNome]+=valor;p.clubeNome=c.nome;}});
 assert.equal(jogadores.length,antes);
 return {negocios,jogadores,caixa};
}
test('preenche déficit real com atleta existente e preserva mínimo de origem',()=>{
 const r=executar();assert.equal(r.negocios.length,1);assert.equal(r.negocios[0].de,'A');assert.equal(r.negocios[0].para,'B');assert.equal(r.negocios[0].posicao,'ATA');assert.ok(r.negocios[0].valor>0);
 for(const nome of ['A','B'])assert.equal(r.jogadores.filter(p=>p.clubeNome===nome&&p.posicao==='ATA').length,2);
});
test('não vende posição sem sobra nem automatiza o clube do usuário',()=>{
 assert.equal(executar({sobra:false}).negocios.length,0);assert.equal(executar({controlado:'A'}).negocios.length,0);assert.equal(executar({controlado:'B'}).negocios.length,0);
 assert.equal(podeLiberarPosicaoIA({posicao:'ATA'},{ATA:2}),false);
});
test('caixa e folha limitam compras, jogador livre pode suprir déficit sem taxa',()=>{
 assert.equal(executar({caixaB:0}).negocios.length,0);assert.equal(executar({tetoB:1}).negocios.length,0);
 const r=executar({caixaB:0,livre:true});assert.equal(r.negocios.length,1);assert.equal(r.negocios[0].valor,0);assert.equal(r.negocios[0].de,null);
});

test('F8: cobertura essencial protege a última posição principal e dois zagueiros, sem exigir 22',()=>{
 for(const posicao of ['GOL','LD','LE','VOL','MC','MEI','PD','PE','ATA']){
  assert.equal(podeCederCoberturaEssencialF8({clubeNome:'A',posicao},{[posicao]:1}),false);
  assert.equal(podeCederCoberturaEssencialF8({clubeNome:'A',posicao},{[posicao]:2}),true);
 }
 assert.equal(podeCederCoberturaEssencialF8({clubeNome:'A',posicao:'CB'},{ZAG:2}),false);
 assert.equal(podeCederCoberturaEssencialF8({clubeNome:'A',posicao:'CB'},{ZAG:3}),true);
 assert.equal(podeCederCoberturaEssencialF8({clubeNome:null,posicao:'GOL'},{}),true);
 assert.equal(podeCederCoberturaEssencialF8({clubeNome:'A',posicao:'GOL'},{}),false);
});
test('F8: reposição História não toma o último goleiro de outro clube, mas permite excedente',()=>{
 const clubes=[clube('A'),clube('B')];
 for(const quantidade of [1,2]){
  const jogadores=Object.entries(MINIMOS_ELENCO).flatMap(([pos,n])=>Array.from({length:pos==='GOL'?quantidade:n},(_,i)=>({id:'A'+pos+i,clubeNome:'A',posicao:pos,idade:25,ovr:70,potencial:75,liga:'brasileirao',contrato:3,salario:10})));
  for(const [pos,n] of Object.entries(MINIMOS_ELENCO))if(pos!=='GOL')for(let i=0;i<n;i++)jogadores.push({id:'B'+pos+i,clubeNome:'B',posicao:pos,idade:25,ovr:70,potencial:75,liga:'brasileirao',contrato:3,salario:10});
  const caixa={A:0,B:100000},projetos={A:{teto:100000},B:{teto:100000}};
  const r=planejarReforcosTreinadorIA({jogadores,clubes,caixa,projetos,historia:true,ano:2030,temporada:1,mover:(p,c,{valor})=>{caixa[c.nome]-=valor;caixa[p.clubeNome]+=valor;p.clubeNome=c.nome;}});
  assert.equal(r.filter(x=>x.de==='A'&&x.posicao==='GOL').length,quantidade-1);
  assert.equal(jogadores.filter(p=>p.clubeNome==='A'&&p.posicao==='GOL').length,1);
 }
});
