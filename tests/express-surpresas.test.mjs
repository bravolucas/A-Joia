import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES,LIGAS,POSICOES} from '../src/dados/data.js';
import {temporadaMagicaExpress,aplicarMagiaExpress,vagasSulAmericanaExpress,supercopasExpress,intercontinentalExpress} from '../src/jogador/express/surpresas.js';
import {finalUnicaExpress} from '../src/jogador/express/competicoes.js';
import {premiosTemporadaExpress} from '../src/jogador/express/legado.js';
import {criarCarreiraExpress,criarTreinadorExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2026};
const agir=(s,a)=>avancarCarreiraExpress(s,a,cat);
function carreira(k,anos){
 let s=criarCarreiraExpress({codigo:'surpresa-'+k,nome:'Atleta',nac:'BRA',posicao:'ATA',fluxoDireto:true,experiencia:3},cat);
 s=agir(s,{tipo:'clube-e-simular',clube:s.ofertas[0].clube});
 while(s.temporadas.length<anos){const j=agir(s,{tipo:'continuar'});if(j.etapa==='fim')break;
  s=agir(s,j.janela==='dilema'?{tipo:'dilema',opcao:j.dilema.opcoes[0].id}:j.janela==='emprestimo'?{tipo:'emprestimo',clube:j.ofertas[0].clube}:{tipo:'clube-e-simular',clube:(j.ofertas.find(o=>!o.emprestimo)||s).clube});}
 return s;
}
test('temporada mágica sorteia times fora dos favoritos, varia por ano e não altera o catálogo',()=>{
 const forca=new Map(CLUBES.map(c=>[c.nome,c.forca])),sorteados=new Set();
 for(let ano=0;ano<60;ano++){
  const m=temporadaMagicaExpress({clubes:CLUBES,ligas:LIGAS,semente:'x'+ano});
  assert.deepEqual(m,temporadaMagicaExpress({clubes:[...CLUBES].reverse(),ligas:LIGAS,semente:'x'+ano}));
  const br=CLUBES.filter(c=>c.liga==='brasileirao').sort((a,b)=>b.forca-a.forca||a.nome.localeCompare(b.nome));
  assert.equal(br.filter(c=>m[c.nome]).length,2);assert.ok(!m[br[0].nome]&&!m[br[1].nome]);
  br.forEach(c=>m[c.nome]&&sorteados.add(c.nome));
  for(const [n,g] of Object.entries(m)){assert.ok(g>=4&&g<=30);assert.ok(aplicarMagiaExpress({nome:n,forca:forca.get(n)},m).forca<=99);}
 }
 assert.equal(sorteados.size,18);
 assert.ok(CLUBES.every(c=>c.forca===forca.get(c.nome)));
 const t=aplicarMagiaExpress({nome:'A',forca:70,ataque:72,defesa:68},{A:10});assert.deepEqual([t.forca,t.ataque,t.defesa],[80,82,78]);
});
test('Sul-Americana só recebe quem ficou fora da Libertadores e segue na elite',()=>{
 const n=p=>Array.from({length:20},(_,i)=>p+i),ranking={brasileirao:n('b'),argentina:n('a')};
 const v=vagasSulAmericanaExpress({ranking,divisoes:{b19:'serieB'},ligaDe:x=>x[0]==='b'?'brasileirao':'argentina',libertadores:[...n('b').slice(0,9),...n('a').slice(0,9)]});
 assert.equal(v.length,16);assert.equal(new Set(v).size,16);assert.equal(v[0],'b9');assert.ok(!v.includes('b19')&&!v.includes('b8'));
});
test('supercopas reúnem os campeões; quem ganha liga e copa pega o vice',()=>{
 const campeoes=[{nome:'Copa do Brasil',clube:'A'},{nome:'FA Cup',clube:'Z'},{nome:'Champions League',clube:'X'},{nome:'Europa League',clube:'Y'},{nome:'Libertadores',clube:'A'},{nome:'Copa Sul-Americana',clube:'A'}];
 const s=Object.fromEntries(supercopasExpress({ranking:{brasileirao:['A','B'],inglaterra:['X','W']},campeoes}).map(x=>[x.nome,x.clubes]));
 assert.deepEqual(s,{'Supercopa do Brasil':['A','B'],'Community Shield':['X','Z'],'Supercopa da UEFA':['X','Y']});
 assert.deepEqual(intercontinentalExpress(campeoes)[0].clubes,['X','A']);assert.deepEqual(intercontinentalExpress([]),[]);
 const r=finalUnicaExpress({equipes:[{nome:'A',forca:80},{nome:'B',forca:70}],semente:'f',usuario:'A',nome:'Final'});
 assert.notEqual(r.campeao,r.vice);assert.equal(r.usuario.jogos,1);
});
test('carreira do jogador disputa as taças novas e o save reproduz o ano',()=>{
 let disputou=0;
 for(let k=0;k<8;k++){
  const s=carreira(k,12);assert.equal(s.vagas['Copa Sul-Americana'].length,16);assert.ok(!s.vagas['Copa Sul-Americana'].some(n=>s.vagas.Libertadores.includes(n)));
  s.temporadas.forEach((t,i)=>{const nomes=t.campeoes.map(c=>c.nome);assert.equal(new Set(nomes).size,nomes.length);
   assert.ok(nomes.includes('Copa Sul-Americana')&&nomes.includes('Copa Intercontinental FIFA'));assert.equal(nomes.includes('Supercopa do Brasil'),i>0);
   assert.ok(Math.abs(t.forcaClube-CLUBES.find(c=>c.nome===t.clube).forca)<=8);
   for(const x of t.titulos)assert.ok(t.campanhas.some(c=>c.nome===x.nome));
   disputou+=t.campanhas.filter(c=>['supercopa','mundial'].includes(c.tipo)||c.nome==='Copa Sul-Americana').length;});
  const salvo=x=>JSON.parse(JSON.stringify(x));assert.deepEqual(salvo(agir(salvo(s),{tipo:'continuar'})),salvo(agir(s,{tipo:'continuar'})));
 }
 assert.ok(disputou>0);
});
test('save antigo sem as taças novas continua e passa a recebê-las no ano seguinte',()=>{
 const s=carreira(1,3),antigo=JSON.parse(JSON.stringify(s));delete antigo.supercopas;delete antigo.vagas['Copa Sul-Americana'];
 const j=agir(antigo,{tipo:'continuar'}),r=agir(antigo,j.janela==='dilema'?{tipo:'dilema',opcao:j.dilema.opcoes[0].id}:{tipo:'clube-e-simular',clube:(j.ofertas.find(o=>!o.emprestimo)||s).clube});
 assert.equal(r.temporadas.length,4);assert.deepEqual(r.temporadas.slice(0,3),antigo.temporadas);
 assert.equal(r.vagas['Copa Sul-Americana'].length,16);assert.ok(r.supercopas.length>=11);
});
test('treinador do Express também disputa as taças novas',()=>{
 let s=criarTreinadorExpress({codigo:'surpresa-tec',nome:'Professor',nac:'BRA'},cat);
 s=agir(agir(s,{tipo:'clube-tecnico',clube:s.tecnicoExpress.ofertas[0].clube}),{tipo:'simular-tecnico',plano:'equilibrio'});
 assert.equal(s.tecnicoExpress.temporadas.length,1);assert.ok(s.supercopas.length>=11);assert.equal(s.vagas['Copa Sul-Americana'].length,16);
});
test('prêmios individuais podem se acumular no mesmo ano, sem a lista antiga',()=>{
 const liga=Array.from({length:20},(_,i)=>({nome:'T'+i,golsPro:40})),base={clube:'T0',ligaNome:'Liga',posLiga:1,jogos:45,gols:60,assist:30,nota:9,bolaOuro:{posicao:1},porCompeticao:[{nome:'Liga',jogos:38,gols:50,assist:28}]};
 const nomes=premiosTemporadaExpress({perfil:{posicao:'ATA',ovr:95,idade:20},card:base,rivais:[{jogos:30,gols:20}],liga,semente:'p'}).map(p=>p.nome);
 assert.deepEqual(nomes,['Artilheiro do Campeonato','Craque do Campeonato','Chuteira de Ouro','Joia do Ano']);
});
