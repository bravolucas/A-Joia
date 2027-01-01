import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES,LIGAS,NACIONALIDADES,POSICOES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {DILEMAS_EXPRESS} from '../src/jogador/express/dilemas.js';
import {legadoTorcidas,STATUS_TORCIDA} from '../src/jogador/express/torcida.js';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2026,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
const agir=(s,a)=>avancarCarreiraExpress(s,a,cat);
export function carreira(k,escolher,posicao=['ATA','MEI','ZAG','GOL'][k%4]){
 let s=criarCarreiraExpress({codigo:'painel-v3-'+k,nome:'Atleta',nac:['BRA','ENG','ARG','FRA'][k%4],posicao,fluxoDireto:true,experiencia:3},cat);
 const tipos=[];
 s=agir(s,{tipo:'clube-e-simular',clube:s.ofertas[escolher?0:2].clube});
 while(s.perfil.idade<40){
  const j=agir(s,{tipo:'continuar'});tipos.push(j.dilema?.raro?'raro':j.janela);
  let a;
  if(j.janela==='dilema'){
   const o=j.dilema.opcoes[(k+s.ano)%j.dilema.opcoes.length],tela=[s.clube,...j.ofertas.map(x=>x.clube)];
   assert.ok(j.ofertas.length>=1&&j.permanencia!==null,'dilema divide a tela com clubes e o clube atual');
   for(const x of j.dilema.opcoes){assert.ok(x.clubes.length>0);assert.ok(x.clubes.every(c=>tela.includes(c)));}
   a={tipo:'dilema',opcao:o.id,clube:o.clubes[s.ano%o.clubes.length]};
   assert.equal(agir(s,{...a,clube:'Clube que não ligou'}),s);
  }
  else if(j.janela==='emprestimo')a={tipo:'emprestimo',clube:j.ofertas[k%j.ofertas.length].clube};
  else if(j.janela==='retorno')a=j.ofertas.some(o=>o.renovacao)?{tipo:'emprestimo',clube:s.clube}:{tipo:'clube-e-simular',clube:j.dono||s.clube};
  else{const l=[...j.ofertas,...(j.permanencia!==null?[{clube:s.clube,forca:CLUBES.find(c=>c.nome===s.clube).forca}]:[])];
   a={tipo:'clube-e-simular',clube:(escolher?escolher(l,s):l[(s.ano+k)%l.length]).clube};}
  const n=agir(s,a);
  assert.equal(n.temporadas.length,s.temporadas.length+1,j.janela+' avança um ano');
  assert.equal(n.etapa,'resumo');assert.equal(n.perfil.idade,s.perfil.idade+1);
  assert.deepEqual(agir(s,a),n,'determinístico');
  s=JSON.parse(JSON.stringify(n));
 }
 assert.equal(s.temporadas.length,24);assert.equal(agir(s,{tipo:'continuar'}).etapa,'fim');
 return {s,tipos};
}
test('24 carreiras completas com mercado, empréstimo, retorno, fim de contrato e dilema',()=>{
 const conta={};let dil=0;const picos=[],plato=[];
 for(let k=0;k<24;k++){
  const {s,tipos}=carreira(k);
  for(const t of tipos)conta[t]=(conta[t]||0)+1;
  dil+=tipos.filter(t=>t==='dilema').length;
  for(let i=1;i<tipos.length;i++)assert.ok(!(tipos[i]==='dilema'&&tipos[i-1]==='dilema'),'dilemas não se repetem em anos seguidos');
  for(const t of s.temporadas){assert.ok(t.ovrDepois<=97&&t.ovrDepois>=40);if(t.emprestimo)assert.notEqual(t.emprestimo,t.clube);}
  for(let i=1;i<24;i++)assert.equal(s.temporadas[i].ovrAntes,s.temporadas[i-1].ovrDepois,'OVR contínuo de um ano para o outro');
  picos.push(s.temporadas.reduce((a,b)=>b.ovrDepois>a.ovrDepois?b:a).idade);
  plato.push(...s.temporadas.filter(t=>t.idade>=26&&t.idade<=31).map(t=>Math.abs(t.ovrDepois-t.ovrAntes)));
 }
 console.log('JANELAS',conta,'dilemas/carreira',(dil/24).toFixed(1),'pico',(picos.reduce((a,b)=>a+b)/24).toFixed(1),'variação no auge',(plato.reduce((a,b)=>a+b)/plato.length).toFixed(2));
 for(const t of ['mercado','emprestimo','retorno','fim','dilema'])assert.ok(conta[t]>0,'apareceu '+t);
 assert.ok(dil/24>=4&&dil/24<=10);
 assert.ok(plato.reduce((a,b)=>a+b)/plato.length<1.6);
});
test('cada dilema tem ganho e custo coerentes e probabilidades que somam 1',()=>{
 assert.equal(new Set(DILEMAS_EXPRESS.map(d=>d.id)).size,DILEMAS_EXPRESS.length);
 for(const d of DILEMAS_EXPRESS){assert.ok([2,3].includes(d.opcoes.length));for(const o of d.opcoes){
  if(o.resultados.length>1)assert.ok(Math.abs(o.resultados.reduce((n,r)=>n+r.p,0)-1)<1e-9,d.id);
  assert.ok(!(o.sair&&o.fica),d.id);
 }}
});
test('o OVR prometido no texto do desafio é o que entra na nota',()=>{
 let conferidos=0;
 for(const d of DILEMAS_EXPRESS)for(const o of d.opcoes)for(const r of o.resultados)for(const [,sinal,n,resto] of `${r.texto}|${r.extra||''}`.matchAll(/([+−])(\d+) OVR([^|]*)/g)){
  const valor=(sinal==='+'?1:-1)*n;assert.equal(/temporada/.test(resto)?r.fase:r.ovr,valor,d.id+'/'+o.id);conferidos++;
 }
 assert.ok(conferidos>50);
});
test('o bônus de uma temporada no topo ou no piso da nota não vira perda nem ganho permanente',()=>{
 const vistos=new Set();
 for(let k=0;k<400&&vistos.size<2;k++){
  let s=criarCarreiraExpress({codigo:'fase-'+k,nome:'A',nac:'BRA',posicao:'ATA',fluxoDireto:true,experiencia:3},cat);s=agir(s,{tipo:'clube-e-simular',clube:s.ofertas[0].clube});
  // Só o ano da decisão importa: um veterano na borda da escala.
  for(const [nota,bom] of [[97,true],[40,false]]){
   const v={...s,perfil:{...s.perfil,idade:35,ovr:nota,potencial:nota}},j=agir(v,{tipo:'continuar'});
   if(j.dilema?.id!=='despedida')continue;
   const n=agir(v,{tipo:'dilema',opcao:'tudo'}),card=n.temporadas.at(-1);
   if((card.dilema.tom==='bom')!==bom)continue;
   vistos.add(bom);assert.ok(Math.abs(card.ovrDepois-nota)<=6,nota+' virou '+card.ovrDepois);assert.ok(n.perfil.potencial<=nota+1);
  }
 }
 assert.equal(vistos.size,2);
});
test('eventos raros: um de cada grupo por carreira, na idade e na nota certas, e só por um ano',()=>{
 const faixas={virada:s=>s.idade>=25&&s.idade<=30&&s.ovr<70,lendario:s=>s.idade>=35&&s.idade<=38&&s.ovr<=75,despedida:s=>s.idade===39&&s.ovr<70};
 const raros=DILEMAS_EXPRESS.filter(d=>d.raro),visto={suspenso:0,encerra:0,bonus:0};
 assert.deepEqual(raros.map(d=>d.raro).sort(),[...Array(1).fill('despedida'),...Array(4).fill('lendario'),...Array(5).fill('virada')]);
 for(const d of raros)for(const o of d.opcoes)for(const x of o.resultados){assert.equal(x.ovr,undefined,'nada permanente');if(x.tom==='bom'&&x.p)assert.ok(x.p>=.5,d.id);}
 for(let k=0;k<60;k++){
  let s=criarCarreiraExpress({codigo:'raro-'+k,nome:'A',nac:'BRA',posicao:['ATA','GOL','ZAG'][k%3],fluxoDireto:true,experiencia:3},cat);s=agir(s,{tipo:'clube-e-simular',clube:s.ofertas[0].clube});
  const grupos=[];
  while(s.perfil.idade<40){
   const j=agir(s,{tipo:'continuar'}),raro=j.dilema?.raro;
   if(raro){grupos.push(raro);assert.ok(faixas[raro](s.perfil));}
   const n=agir(s,j.janela==='dilema'?{tipo:'dilema',opcao:j.dilema.opcoes[0].id}:j.janela==='emprestimo'?{tipo:'emprestimo',clube:j.ofertas[0].clube}:{tipo:'clube-e-simular',clube:(j.ofertas.find(o=>!o.emprestimo)||s).clube});
   if(raro){const c=n.temporadas.at(-1),x=DILEMAS_EXPRESS.find(d=>d.id===j.dilema.id).opcoes[0].resultados[c.dilema.resultado];
    assert.ok(Math.abs(c.ovrDepois-c.ovrAntes)<=6,'a nota volta no fim do ano');
    if(x.suspenso){visto.suspenso++;assert.equal(c.jogos,0);assert.deepEqual(c.titulos,[]);assert.deepEqual(c.premios,[]);assert.ok(!c.selecoes.some(r=>r.convocado));}
    if(x.encerra){visto.encerra++;assert.ok(c.lesao&&c.jogos<=15,'parou cedo: '+c.jogos);assert.equal(agir(n,{tipo:'continuar'}).etapa,'fim');}
    if(x.fase){visto.bonus++;assert.equal(c.dilema.ovrAno,Math.max(40,Math.min(97,c.ovrAntes+x.fase)));}}
   s=n;
  }
  assert.equal(new Set(grupos).size,grupos.length);
 }
 for(const [k,n] of Object.entries(visto))assert.ok(n>0,'apareceu '+k);
});
test('sem a nova experiência o motor antigo não muda de janela',()=>{
 let s=criarCarreiraExpress({codigo:'legado',nome:'Atleta',nac:'BRA',posicao:'ATA',fluxoDireto:true},cat);
 s=agir(s,{tipo:'clube-e-simular',clube:s.ofertas[2].clube});
 for(let i=0;i<8;i++){const j=agir(s,{tipo:'continuar'});assert.equal(j.janela,undefined);assert.equal(agir(s,{tipo:'dilema',opcao:'topar'}),s);s=agir(s,{tipo:'clube-e-simular',clube:j.ofertas[0].clube});}
});
test('empréstimo: renovar ou ficar de vez se alternam, sem passar de três anos no mesmo clube',()=>{
 let renovar=0,definitivo=0,repetidos=0;
 for(let k=0;k<60;k++){
  let s=criarCarreiraExpress({codigo:'renova-'+k,nome:'Atleta',nac:'BRA',posicao:'ATA',fluxoDireto:true,experiencia:3},cat);s=agir(s,{tipo:'clube-e-simular',clube:s.ofertas[2].clube});
  while(s.perfil.idade<25){
   const j=agir(s,{tipo:'continuar'});let a;
   if(j.janela==='retorno'){
    const r=j.ofertas.find(o=>o.renovacao);assert.equal(!!r,j.permanencia===null,'uma saída ou a outra');
    if(r){renovar++;assert.equal(r.clube,s.clube);assert.ok(j.ofertas.length>=2);const dono=s.emprestimo.dono;s=agir(s,{tipo:'emprestimo',clube:r.clube});assert.equal(s.temporadas.at(-1).emprestimo,dono);assert.equal(s.clube,r.clube);repetidos++;
     let n=0;for(const t of [...s.temporadas].reverse()){if(t.clube!==s.clube||!t.emprestimo)break;n++;}assert.ok(n<=3);continue;}
    definitivo++;a={tipo:'clube-e-simular',clube:s.clube};
   }else if(j.janela==='emprestimo')a={tipo:'emprestimo',clube:j.ofertas[0].clube};
   else if(j.janela==='dilema')a={tipo:'dilema',opcao:j.dilema.opcoes[0].id};
   else a={tipo:'clube-e-simular',clube:[...j.ofertas].sort((x,y)=>y.forca-x.forca)[0].clube};
   s=agir(s,a);
  }
 }
 assert.ok(renovar>5&&definitivo>5,`renovar ${renovar}, definitivo ${definitivo}`);
});
test('legado: ídolo, bagre e turista saem do que o atleta fez em cada clube',()=>{
 const ano=(clube,ano,x={})=>({clube,ano,idade:ano-2010,jogos:38,gols:6,assist:3,nota:7,titulos:[],premios:[],...x});
 const st=(l,o)=>Object.fromEntries(legadoTorcidas(l,o).map(c=>[c.nome,c.status]));
 const taca=[{tipo:'liga',nome:'Liga'},{tipo:'copa',nome:'Copa'}],craque=[{tipo:'premio',nome:'Craque da Galera'}];
 const historia=[ano('A',2030,{jogos:6,nota:6.1}),...[31,32,33,34,35].map(a=>ano('B',2000+a,{nota:7.9,titulos:taca,premios:craque})),ano('C',2036,{nota:5.6}),ano('C',2037,{nota:5.5})];
 const r=st(historia,{posicao:'MC'});assert.equal(r.A,'Turista');assert.ok(['Ídolo','Lenda'].includes(r.B),r.B);assert.equal(r.C,'Bagre');
 const medio=[ano('D',2030)];assert.ok(legadoTorcidas(medio,{clubeAtual:'D'})[0].atual);
 const com=x=>legadoTorcidas([ano('D',2030,x)])[0].pontos;assert.ok(com({premios:craque})>com({}));assert.ok(com({dilema:{torcida:-14}})<com({}));assert.ok(com({acesso:'Rebaixamento'})<com({}));
 const vistos=new Set();for(let k=0;k<24;k++){const {s}=carreira(k);for(const c of legadoTorcidas(s.temporadas,{posicao:s.perfil.posicao})){assert.ok(STATUS_TORCIDA.includes(c.status),c.status);assert.ok(c.termometro>=0&&c.termometro<=100);vistos.add(c.status);}}
 assert.ok(vistos.size>=10,[...vistos].join());
});
test('prêmios individuais aparecem na carreira, são poucos e não se repetem no mesmo ano',()=>{
 const conta={};for(let k=0;k<24;k++)for(const t of carreira(k,l=>[...l].sort((a,b)=>b.forca-a.forca)[0]).s.temporadas){assert.equal(new Set(t.premios.map(p=>p.nome)).size,t.premios.length);for(const p of t.premios)conta[p.nome]=(conta[p.nome]||0)+1;}
 console.log('PRÊMIOS',conta);assert.ok(conta['Craque do Campeonato']>0);assert.ok(Object.values(conta).reduce((a,b)=>a+b,0)/24<3);
 const lista=['Bola de Ouro','Chuteira de Ouro','Luva de Ouro','Craque do Campeonato','Artilheiro do Campeonato','Joia do Ano'];for(const n in conta)assert.ok(lista.includes(n),n);
});
test('reencontro usa o placar real da liga, uma vez por saída, e a recepção segue o legado',()=>{
 let n=0;const recepcoes=new Set();
 for(let k=0;k<24;k++){const {s}=carreira(k);
  s.temporadas.forEach((t,i)=>{const r=t.reencontro;if(!r)return;n++;recepcoes.add(r.recepcao);
   assert.notEqual(r.clube,t.clube);assert.notEqual(r.clube,t.emprestimo);assert.ok(s.temporadas.slice(0,i).some(a=>a.clube===r.clube));
   assert.ok(Number.isInteger(r.golsPro)&&Number.isInteger(r.golsContra));if(r.gol)assert.ok(r.golsPro>0);
   const saida=s.temporadas.slice(0,i).findLastIndex(a=>a.clube===r.clube);assert.ok(!s.temporadas.slice(saida+1,i).some(a=>a.reencontro?.clube===r.clube));
  });}
 assert.ok(n>10);assert.deepEqual([...recepcoes].sort(),['aplausos','respeito','vaias']);
});
test('volta do ídolo: só depois dos 32, para clube que ama o atleta, com espaço para jogar e uma vez',()=>{
 let voltas=0;
 for(let k=0;k<70;k++){const chamou=[];let s=criarCarreiraExpress({codigo:'top'+k,nome:'Atleta',nac:'BRA',posicao:['ATA','PE','MEI'][k%3],fluxoDireto:true,experiencia:3},cat);s=agir(s,{tipo:'clube-e-simular',clube:s.ofertas[2].clube});const f=x=>CLUBES.find(c=>c.nome===x).forca;
  while(s.perfil.idade<40){const j=agir(s,{tipo:'continuar'}),c=j.ofertas.find(o=>o.chamado),l=[...j.ofertas.filter(o=>!o.emprestimo).map(o=>o.clube),...(j.permanencia!==null?[s.clube]:[])],melhor=[...l].sort((x,y)=>f(y)-f(x))[0],q=c?.clube||(j.permanencia!==null&&f(s.clube)>=f(melhor)-4?s.clube:melhor);
   if(c){assert.ok(s.perfil.idade>=32);assert.ok(legadoTorcidas(s.temporadas,{posicao:s.perfil.posicao}).find(x=>x.nome===c.clube).pontos>=70);assert.equal(j.ofertas.filter(o=>o.clube===c.clube).length,1);assert.ok(!['Reserva','Pouco utilizado','Base'].includes(c.status));chamou.push(s.ano);}
   const o=j.janela==='dilema'&&(j.dilema.opcoes.find(o=>o.clubes.includes(q))||j.dilema.opcoes[0]);
   s=agir(s,o?{tipo:'dilema',opcao:o.id,clube:o.clubes.includes(q)?q:o.clubes[0]}:j.janela==='emprestimo'?{tipo:'emprestimo',clube:j.ofertas[0].clube}:{tipo:'clube-e-simular',clube:q});
   assert.equal(s.chamado,undefined);if(c&&s.clube===c.clube)assert.equal(s.temporadas.at(-1).volta,true);
  }
  const v=s.temporadas.filter(t=>t.volta).length;assert.ok(v<=1);voltas+=v;
 }
 assert.ok(voltas>=4,'voltas '+voltas);
});
