import test from 'node:test';
import assert from 'node:assert/strict';
import {criarPerfilExpress,evoluirExpress,simularAtletaExpress,papelExpress} from '../src/jogador/express/atleta.js';
import {rngExpress} from '../src/jogador/express/motorAnual.js';
import {painelCarreiraExpress} from '../src/jogador/express/painelCarreira.js';
import {CLUBES,LIGAS,NACIONALIDADES,POSICOES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {criarCarreiraExpress,avancarCarreiraExpress,vagasExpress} from '../src/jogador/express/carreira.js';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'})),anoInicio:2026};
test('Express independente: carreiras completas e recuperação de estado sem temporadas duplicadas',()=>{
 for(let i=0;i<10;i++){
 let s=criarCarreiraExpress({codigo:'integrado-'+i,nome:'Atleta',nac:['BRA','ENG','POR','ARG','JAP'][i%5],posicao:POSICOES[i%POSICOES.length].id},cat);
 assert.equal(s.ofertas.length,3);
 s=avancarCarreiraExpress(s,{tipo:'clube',clube:s.ofertas[i%3].clube},cat);
 for(let j=0;j<24;j++){
 const acao={tipo:'simular',treino:['equilibrio','evolucao','ataque','preservar'][i%4]};
 const a=avancarCarreiraExpress(s,acao,cat);
 assert.equal(a.etapa,'resumo');assert.equal(a.temporadas.length,j+1);assert.equal(a.ano,2027+j);assert.equal(a.perfil.idade,17+j);
 const c=a.temporadas.at(-1);
 assert.equal(c.jogos,c.porCompeticao.reduce((x,y)=>x+y.jogos,0));
 for(const t of c.titulos)if(t.tipo!=='selecao')assert.ok(c.campanhas.some(x=>x.nome===t.nome&&x.campeao===c.clube));
 assert.equal(avancarCarreiraExpress(a,acao,cat),a);
 if(i===0)assert.deepEqual(a,avancarCarreiraExpress(JSON.parse(JSON.stringify(s)),acao,cat));
 s=avancarCarreiraExpress(JSON.parse(JSON.stringify(a)),{tipo:'continuar'},cat);
 if(j<23){
 assert.equal(s.etapa,'mercado');assert.ok(s.ofertas.length>=1&&s.ofertas.length<=3);
 const anterior=s.clube, escolha=i%2===0?anterior:s.ofertas[i%s.ofertas.length].clube;
 s=avancarCarreiraExpress(s,{tipo:'clube',clube:escolha},cat);
 assert.equal(s.clube,escolha);assert.equal(s.etapa,'decisao');
 }

 }
 assert.equal(s.etapa,'fim');assert.equal(s.perfil.idade,40);
 assert.equal(s.totais.jogos,s.temporadas.reduce((sum,c)=>sum+c.jogos,0));
 }
});
test('Express rejeita escolha não oferecida e não permite aposentar aos 16',()=>{
 const s=criarCarreiraExpress({codigo:'guardas',nome:'Atleta',nac:'BRA',posicao:'ATA'},cat);
 assert.equal(avancarCarreiraExpress(s,{tipo:'clube',clube:'Não oferecido'},cat),s);
 const d=avancarCarreiraExpress(s,{tipo:'clube',clube:s.ofertas[0].clube},cat);
 assert.equal(avancarCarreiraExpress(d,{tipo:'aposentar'},cat),d);
});

test('classificação continental exclui rebaixados pela liga e preserva vaga legítima de copa',()=>{
 const ranking=Object.fromEntries(Object.keys(LIGAS).map(l=>[l,CLUBES.filter(c=>c.liga===l).sort((a,b)=>b.forca-a.forca).map(c=>c.nome)]));
 const nome=ranking.inglaterra[0],brasileiro=ranking.brasileirao[0];
 const divisoes={[nome]:'inglaterra2',[brasileiro]:'serieB'};
 const vagas=vagasExpress(ranking,CLUBES,[],divisoes);
 assert.ok(!Object.values(vagas).flat().includes(nome));
 assert.ok(!vagas.Libertadores.includes(brasileiro));
 assert.deepEqual(Object.values(vagas).map(x=>x.length),[36,36,36,32]);
 const comCopa=vagasExpress(ranking,CLUBES,[{tipo:'copa',nome:'FA Cup',clube:nome},{tipo:'copa',nome:'Copa do Brasil',clube:brasileiro}],divisoes);
 assert.ok(comCopa['Europa League'].includes(nome));assert.ok(comCopa.Libertadores.includes(brasileiro));
 assert.equal(new Set(Object.values(comCopa).flat()).size,140);
});

test('campeões continentais têm prioridade para a temporada seguinte sem duplicar vagas',()=>{
 const ranking=Object.fromEntries(Object.keys(LIGAS).map(l=>[l,CLUBES.filter(c=>c.liga===l).sort((a,b)=>b.forca-a.forca).map(c=>c.nome)]));
 const champions=ranking.inglaterra.at(-1),europa=ranking.espanha.at(-1),conference=ranking.italia.at(-1),libertadores=ranking.brasileirao.at(-1);
 const campeoes=[{tipo:'continental',nome:'Champions League',clube:champions},{tipo:'continental',nome:'Europa League',clube:europa},{tipo:'continental',nome:'Conference League',clube:conference},{tipo:'continental',nome:'Libertadores',clube:libertadores}];
 const divisoes={[champions]:'inglaterra2',[europa]:'espanha2',[conference]:'italia2',[libertadores]:'serieB'};
 const vagas=vagasExpress(ranking,CLUBES,campeoes,divisoes);
 assert.ok(vagas['Champions League'].includes(champions));assert.ok(vagas['Champions League'].includes(europa));
 assert.ok(vagas['Europa League'].includes(conference));assert.ok(vagas.Libertadores.includes(libertadores));
 assert.deepEqual(Object.values(vagas).map(v=>v.length),[36,36,36,32]);
 assert.equal(new Set(Object.values(vagas).flat()).size,140);
});

test('Express: escolher clube simula imediatamente e preserva a camisa entre temporadas',()=>{
 const inicial=criarCarreiraExpress({codigo:'fluxo-direto',nome:'Atleta',nac:'BRA',posicao:'ATA',numero:'27'},cat);
 const escolher=clube=>({tipo:'clube-e-simular',clube});
 assert.equal(avancarCarreiraExpress(inicial,escolher('Clube inexistente'),cat),inicial);
 const primeiro=avancarCarreiraExpress(inicial,escolher(inicial.ofertas[0].clube),cat);
 assert.equal(primeiro.etapa,'resumo');
 assert.equal(primeiro.temporadas.length,1);
 assert.equal(primeiro.perfil.numero,27);
 const janela=avancarCarreiraExpress(primeiro,{tipo:'continuar'},cat);
 const destino=janela.permanencia?primeiro.clube:janela.ofertas[0].clube;
 const segundo=avancarCarreiraExpress(primeiro,escolher(destino),cat);
 assert.equal(segundo.etapa,'resumo');
 assert.equal(segundo.temporadas.length,2);
 assert.equal(segundo.perfil.numero,27);
 assert.equal(segundo.transferencias.length,1+Number(destino!==primeiro.clube));
});

test('Fluxo direto: janelas jogáveis e renovação condicionada em carreiras completas',()=>{
 let renovou=false, encerrouVinculo=false;
 const variacoes=new Set();
 for(const [i,posicao] of ['ATA','GOL','ZAG','MEI','LD','PE'].entries()){
  let estado=criarCarreiraExpress({codigo:'janela-direta-'+i,nome:'Atleta',nac:i%2?'ARG':'BRA',posicao},cat);
  estado=avancarCarreiraExpress(estado,{tipo:'clube-e-simular',clube:estado.ofertas[0].clube},cat);
  while(estado.perfil.idade<40){
   const janela=avancarCarreiraExpress(estado,{tipo:'continuar'},cat);
   assert.equal(janela.etapa,'mercado');
   assert.ok(janela.ofertas.length+Number(Boolean(janela.permanencia))<=3);
   assert.ok(janela.ofertas.length||janela.permanencia);
   renovou||=janela.permanencia==='renovacao';
   encerrouVinculo||=janela.permanencia===null;
   if(janela.permanencia===null)assert.equal(avancarCarreiraExpress(estado,{tipo:'clube-e-simular',clube:estado.clube},cat),estado);
   const clube=janela.permanencia&&estado.ano%2?estado.clube:janela.ofertas[0]?.clube??estado.clube;
   const proximo=avancarCarreiraExpress(estado,{tipo:'clube-e-simular',clube},cat);
   assert.equal(proximo.perfil.idade,estado.perfil.idade+1);
   variacoes.add(Math.sign(proximo.perfil.ovr-estado.perfil.ovr));
   estado=proximo;
  }
  assert.equal(estado.temporadas.length,24);
  assert.equal(avancarCarreiraExpress(estado,{tipo:'continuar'},cat).etapa,'fim');
 }
 assert.ok(renovou&&encerrouVinculo);
 assert.deepEqual([...variacoes].sort(),[-1,0,1]);
});

test('painel Express separa clube e seleção com histórico integral e sem mutar o save',()=>{
 const temporadas=Array.from({length:8},(_,i)=>({ano:2026+i,clube:'Clube',jogos:40,gols:10,assist:5,defesas:0,cleanSheets:0,titulos:[]}));
 temporadas[4]={...temporadas[4],jogos:45,gols:13,assist:7,selecao:{nome:'Copa do Mundo',convocado:true},porCompeticao:[{nome:'Liga',jogos:40,gols:10,assist:5},{nome:'Copa do Mundo',jogos:5,gols:3,assist:2}],campanhas:[{nome:'Copa do Mundo',tipo:'selecao',resultado:'Campeão'}],titulos:[{nome:'Copa do Mundo',tipo:'selecao'}]};
 const anterior=JSON.stringify(temporadas),r=painelCarreiraExpress(temporadas);
 assert.equal(r.anos.length,8);assert.equal(r.clubes.jogos,320);assert.equal(r.clubes.gols,80);assert.equal(r.selecao.jogos,5);assert.equal(r.selecao.gols,3);assert.equal(r.selecao.assist,2);assert.equal(r.convocacoes,1);assert.equal(r.internacionais[0].titulos.length,1);assert.equal(JSON.stringify(temporadas),anterior);
 const legado=painelCarreiraExpress([{...temporadas[4],porCompeticao:undefined}]);assert.equal(legado.incompleto,true);assert.equal(legado.anos[0].statsClube.jogos,null);assert.equal(legado.selecao.jogos,0);
 const g=painelCarreiraExpress([{ano:2030,jogos:40,defesas:100,cleanSheets:12,selecao:{nome:'Copa do Mundo',convocado:true},porCompeticao:[{nome:'Copa do Mundo',jogos:4,defesas:15,cleanSheets:2}]}]);assert.equal(g.clubes.defesas,85);assert.equal(g.clubes.cleanSheets,10);assert.equal(g.selecao.defesas,15);
});

test('Express V3: 1000 trajetórias individuais anuais, referência por idade e variação real',()=>{
 const idades={},sinais=new Set(),picos=[];let quedasJovens=0,recuperacoes=0;
 for(let i=0;i<1000;i++){
  const codigo='cal-v3-'+i;
  let perfil=criarPerfilExpress({codigo,nome:'Teste',posicao:['ATA','GOL','ZAG','MEI','LD','PE'][i%6],nac:'BRA',fluxoDireto:true});
  assert.equal(perfil.ovr,50);
  for(let idade=16;idade<=40;idade++){
   (idades[idade]??=[]).push(perfil.ovr);
   if(idade===40)break;
   const r=rngExpress(codigo+'|fixture|'+idade),forca=Math.min(92,perfil.ovr+Math.round((r()-.5)*18));
   const jogos=Math.round(50*papelExpress(perfil.ovr,forca,idade).share*(.75+r()*.45));
   const nota=6.3+(perfil.ovr-65)*.023+(perfil.ovr-forca)*.014+r()*.8;
   const entrada={perfil,jogos,nota,lesao:r()<.09,semente:codigo+'|'+idade,equilibrioVersao:2,fluxoDireto:true};
   const novo=evoluirExpress(entrada);
   assert.deepEqual(novo,evoluirExpress({...entrada,perfil:JSON.parse(JSON.stringify(perfil))}));
   assert.equal(novo.idade,idade+1);assert.ok(novo.ovr>=40&&novo.ovr<=Math.max(perfil.ovr,perfil.potencial));
   const delta=novo.ovr-perfil.ovr;sinais.add(Math.sign(delta));if(idade<25&&delta<0)quedasJovens++;if(idade>=33&&delta>0)recuperacoes++;
   perfil=novo;
  }
  picos.push(perfil.pico);
 }
 const mediana=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)];
 // Faixas de engenharia, não probabilidades internas do Copero.
 for(const [idade,min,max] of [[19,60,67],[22,69,77],[25,73,83]])assert.ok(mediana(idades[idade])>=min&&mediana(idades[idade])<=max);
 assert.deepEqual([...sinais].sort(),[-1,0,1]);assert.ok(quedasJovens>0&&recuperacoes>0);
 assert.ok(Math.max(...picos)-Math.min(...picos)>=20);assert.ok(mediana(idades[40])<mediana(idades[28]));
});
test('Express V3: estreia OVR 50, estatísticas limitadas a partidas e recuperação determinística',()=>{
 const base=criarCarreiraExpress({codigo:'express-v3-integrado',nome:'Atleta',nac:'BRA',posicao:'ATA',numero:23,fluxoDireto:true},cat);
 assert.equal(base.perfil.ovr,50);assert.equal(base.fluxoDireto,true);
 const acao={tipo:'clube-e-simular',clube:base.ofertas[0].clube};
 const ano=avancarCarreiraExpress(base,acao,cat);assert.equal(ano.temporadas.length,1);
 assert.deepEqual(ano,avancarCarreiraExpress(JSON.parse(JSON.stringify(base)),acao,cat));
 const perfil=base.perfil,clube={forca:65},competicoes=[{nome:'Liga',jogos:38,golsPro:45,cleanSheets:10}];
 for(let i=0;i<100;i++){
  const {card}=simularAtletaExpress({perfil,clube,competicoes,posicoes:POSICOES,semente:'stat-v3-'+i,fluxoDireto:true,equilibrioVersao:2});
  assert.ok(card.jogos>=0&&card.jogos<=38);assert.ok(card.gols+card.assist<=45);
 }
});
