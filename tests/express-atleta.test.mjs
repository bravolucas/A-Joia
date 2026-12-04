import test from 'node:test';
import assert from 'node:assert/strict';
import {POSICOES} from '../src/dados/data.js';
import {criarPerfilExpress,papelExpress,simularAtletaExpress,evoluirExpress} from '../src/jogador/express/atleta.js';
const competicoes=[{nome:'Liga',jogos:38,golsPro:55,cleanSheets:12},{nome:'Copa',jogos:6,golsPro:9,cleanSheets:2}];
const clube={forca:76};
test('perfil tem potencial variável, início aos 16 e sorteio reproduzível',()=>{
 const classes=new Set();
 for(let i=0;i<100;i++){
 const dados={codigo:'perfil-'+i,nome:'Atleta',posicao:'ATA',nac:'BRA'};
 const p=criarPerfilExpress(dados);
 assert.deepEqual(p,criarPerfilExpress(dados));assert.equal(p.idade,16);assert.ok(p.ovr<p.potencial);classes.add(p.classe);
 }
 assert.equal(classes.size,4);
});
test('participação depende do nível e do clube',()=>{
 assert.ok(papelExpress(85,75,24).share>papelExpress(65,75,24).share);
 assert.equal(papelExpress(55,85,16).nome,'Base');
});
test('carreiras completas mantêm totais coerentes e potencial individual',()=>{
 for(const pos of POSICOES)for(let i=0;i<10;i++){
 let perfil=criarPerfilExpress({codigo:pos.id+'-'+i,nome:'Atleta',posicao:pos.id,nac:'BRA'});
 for(let idade=16;idade<40;idade++){
 const args={perfil,clube,competicoes,posicoes:POSICOES,semente:i+'|'+idade};
 const antes=JSON.stringify(perfil),r=simularAtletaExpress(args);
 assert.equal(JSON.stringify(perfil),antes);
 assert.deepEqual(r,simularAtletaExpress(args));
 assert.equal(r.perfil.idade,idade+1);assert.ok(r.perfil.ovr>=40&&r.perfil.ovr<=perfil.potencial);
 assert.ok(r.card.jogos<=44);assert.ok(r.card.gols+r.card.assist<=64);
 assert.ok(r.card.cleanSheets<=r.card.jogos);
 if(pos.id==='GOL')assert.equal(r.card.gols,0);
 for(const [j,c] of r.card.porCompeticao.entries()){
 assert.ok(c.jogos<=competicoes[j].jogos);assert.ok(c.gols+c.assist<=competicoes[j].golsPro);
 }
 perfil=r.perfil;
 }
 }
});
test('declínio veterano e treino de preservação',()=>{
 const perfil={idade:37,ovr:88,potencial:95,posicao:'ATA',moral:65};
 const base={perfil,jogos:40,nota:7,semente:'veterano'};
 assert.ok(evoluirExpress(base).ovr<88);
 assert.ok(evoluirExpress({...base,treino:'preservar'}).ovr>=evoluirExpress(base).ovr);
});

test('talento excepcional evolui mais rapidamente sem exceder o potencial',()=>{
 const perfil={idade:18,ovr:65,potencial:96,posicao:'ATA',moral:65};
 const base={perfil,jogos:38,nota:7.4,treino:'evolucao',semente:'talento'};
 const a=evoluirExpress(base),b=evoluirExpress({...base,perfil:{...perfil,potencial:75}});
 assert.ok(a.ovr>b.ovr);
 for(const potencial of [75,85,96]){
  let p={...perfil,potencial,ovr:potencial-1};
  for(let i=0;i<12;i++){
   p=evoluirExpress({...base,perfil:p,semente:'teto-'+i});
   assert.ok(p.ovr<=potencial);
  }
 }
});
test('goleiros e jogadores de linha são avaliados conforme suas funções',()=>{
 for(const pos of ['GOL','ZAG','LD','MC','ATA']){
 const perfil={codigo:'nota-'+pos,idade:25,ovr:92,potencial:95,posicao:pos,moral:65};
 const args={perfil,clube:{forca:88},competicoes,posicoes:POSICOES,semente:'nota-'+pos};
 const r=simularAtletaExpress(args);
 assert.ok(r.card.nota>=5.2&&r.card.nota<=9.6);
 assert.ok(r.card.gols+r.card.assist<=64);
 assert.ok(r.card.cleanSheets<=r.card.jogos);
 if(pos==='GOL'){assert.equal(r.card.gols,0);assert.ok(r.card.defesas>0);}
 }
});
