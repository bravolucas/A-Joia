import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {criarJogador} from '../src/jogador/rapido.js';
const url='http://127.0.0.1:4173/A-Joia/';
function jogador(){
 const c=criarJogador({nome:'Auditoria H16',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',codigo:'H16-BROWSER'});
 c.museuId='audit-h16-browser';c.clubeNome='Ponte Preta';c.primeiroClube='Ponte Preta';c.flags.baseEscolhida=true;c.desafioAno=c.ano;
 return c;
}
for(const width of [360,390,768,1024,1366,1920])test(`H16 central, navegação e save legado em ${width}px`,async({page},info)=>{
 test.setTimeout(120000);
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(url+'?historia2=preview');
 await instalarSave(page,{v:1,etapa:'evento',c:jogador(),auto:false});
 await page.reload();await page.getByRole('button',{name:/Continuar · Auditoria H16/}).click();
 const central=page.getByRole('region',{name:'Central do jogador História 2.0'});
 await expect(central).toBeVisible();
 const antes=await lerSave(page);
 for(const nome of ['Visão geral','Agenda','Mensagens','Diário','Imprensa','Relações','Seleção','Finanças','Histórico']){
  const abaCentral=central.getByRole('navigation',{name:'Áreas da central'}).getByRole('button',{name:nome,exact:nome!=='Mensagens'});
  await abaCentral.click();
  await expect(abaCentral).toHaveAttribute('aria-pressed','true');
  const largura=await central.evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth}));expect(largura.scroll).toBeLessThanOrEqual(largura.client+2);
  await central.screenshot({path:info.outputPath('central-'+nome.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s/g,'-')+'.png')});
 }
 const depois=await lerSave(page);expect(depois.c.museuId).toBe(antes.c.museuId);expect(depois.c.temporadas).toEqual(antes.c.temporadas);
 expect(depois.c.historia2).toBeUndefined();expect(erros).toEqual([]);
 await page.goto(url);await page.getByRole('button',{name:/Continuar · Auditoria H16/}).click();
 await expect(central).toHaveCount(0);
 expect((await lerSave(page)).c.museuId).toBe(antes.c.museuId);
});

// Fixture sintético: verifica a apresentação e persistência, não simula uma temporada.
function jogadorComHistoricoPosicional(){
 const c=jogador(),ano=c.ano-1,clube=c.clubeNome;
 c.historia2={versao:1,ativo:true,registros:[],motorLiga:1,motorEvolucao:1,motorSaude:1,motorEstatisticas:1,motorProducao:1,motorProducaoAtiva:1,motorNotas:1,motorPosicional:1,motorCopasAutomaticas:1,motorPlayoffs:1,motorProrrogacao:1};
 const posicional={versao:1,origem:'simulacao-posicional-v1',simulado:{passesTentados:40,passesCertos:32,desarmes:2,interceptacoes:1},goleiro:null};
 const ficha={jogou:true,titular:true,minutos:90,gols:1,assistencias:0,nota:7.5,origemNota:'participacao-h6-v1',posicional};
 const partida={id:JSON.stringify([ano,'liga','fixture']),competicao:'liga',casa:clube,fora:'Santos',golsCasa:2,golsFora:0,duracao:90,ficha};
 c.temporadas=[{ano,clube,posicao:c.posicao,idade:c.idade-1,ovr:60,ovrDepois:62,nota:7.5,jogos:1,gols:1,assist:0,minutos:90,titulos:[],ligaNome:'Liga de teste',porCompeticao:[{nome:'Liga de teste',origem:'fichas-h6',jogos:1,gols:1,assist:0,minutos:90}],
 livroH6:{versao:1,atletaId:c.museuId,ano,clube,perfilProducao:{versao:1,modo:'ativo',posicional:1,atletaId:c.museuId,ano,clube,posicao:c.posicao,finalizacao:60,passe:60,drible:60,defesa:40},partidas:[partida]},
 conciliacaoEstatisticasH6:{versao:1,aplicado:true,aplicavel:true,partidas:1,problemas:[],totais:{jogos:1,gols:1,assist:0,minutos:90}}}];
 c.transferencias=[{ano,de:'Santos',para:clube,valor:12000,tipo:'venda',anos:3}];
 c.movimentosTemporarios=[{ano,de:clube,para:'Santos',tipo:'emprestimo',anos:1}];
 return c;
}
for(const width of [360,390,768,1024,1366,1920])test(`H16 histórico posicional ativo em ${width}px`,async({page},info)=>{
 test.setTimeout(120000);
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(url+'?historia2=engine');
 await instalarSave(page,{v:1,etapa:'evento',c:jogadorComHistoricoPosicional(),auto:false});
 await page.reload();
 await page.getByRole('button',{name:/Continuar · Auditoria H16/}).click();
 const central=page.getByRole('region',{name:'Central do jogador História 2.0'});
 await expect(central).toBeVisible();
 const antes=await lerSave(page);
 const conferir=async()=>{
  await central.getByRole('button',{name:'Histórico',exact:true}).click();
  await expect(central.getByRole('heading',{name:'Estatísticas posicionais da carreira',exact:true})).toBeVisible();
  const carreira=central.locator('article').filter({has:page.getByRole('heading',{name:'Estatísticas posicionais da carreira',exact:true})});
  await expect(carreira).toHaveCount(1);
  const acerto=carreira.locator(':scope > dl > div').filter({has:page.getByText('Acerto de passes',{exact:true})});
  await expect(acerto.locator('dd')).toHaveText('80%');
  await expect(acerto.locator('dd')).toBeVisible();
  const historico=central.locator('article').filter({has:page.getByRole('heading',{name:'Histórico de jogador',exact:true})});
  await historico.locator('details > summary').first().click();
  await historico.getByText('Estatísticas posicionais',{exact:true}).click();
  await expect(historico.getByRole('heading',{name:'Estatísticas posicionais da temporada',exact:true})).toBeVisible();
  await expect(historico.getByText('Ações simuladas com cobertura conciliada da temporada.',{exact:false})).toBeVisible();
  await expect(central.getByRole('heading',{name:'Transferências registradas',exact:true})).toBeVisible();
  await expect(central.getByText('Maior taxa registrada',{exact:true})).toBeVisible();
  await expect(central.getByRole('heading',{name:'Empréstimos e retornos',exact:true})).toBeVisible();
  await expect(central.getByText('Empréstimo registrado',{exact:true})).toBeVisible();
  const tamanho=await central.evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth}));expect(tamanho.scroll).toBeLessThanOrEqual(tamanho.client+2);
 };
 await conferir();
 await central.screenshot({path:info.outputPath('historico-posicional.png')});
 await page.reload();await page.getByRole('button',{name:/Continuar · Auditoria H16/}).click();await conferir();
 const depois=await lerSave(page);
 expect(depois.c.museuId).toBe(antes.c.museuId);
 expect(depois.c.transferencias).toEqual(antes.c.transferencias);
 expect(depois.c.movimentosTemporarios).toEqual(antes.c.movimentosTemporarios);
 expect(depois.c.historia2).toEqual(antes.c.historia2);
 expect(depois.c.temporadas).toEqual(antes.c.temporadas);
 expect(erros).toEqual([]);
});

for(const width of [390,1047,1366])test(`carreira normal não mostra termos de desenvolvimento e o painel acompanha a Central em ${width}px`,async({page})=>{
 test.setTimeout(60000);
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});await page.goto(url);
 await instalarSave(page,{v:1,etapa:'evento',c:jogadorComHistoricoPosicional(),auto:false});
 await page.reload();await page.getByRole('button',{name:/Continuar · Auditoria H16/}).click();
 const central=page.getByRole('region',{name:'Central do jogador História 2.0'});
 await expect(central.getByRole('heading',{name:'Detalhes da carreira'})).toBeVisible();
 await expect(central).not.toContainText('PRÓXIMA AÇÃO');
 for(const aba of await central.getByRole('navigation',{name:'Áreas da central'}).getByRole('button').all()){
  await aba.click();
  expect((await central.innerText()).match(/pr[ée]via h|piloto|engine|diagnóstico|auditoria de|auditoria da|experimental|\bH\d{1,2}\b/i)?.[0]).toBeUndefined();
 }
 const caixa=l=>l.evaluate(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.right)];});
 const topo=await caixa(page.locator('.csg-nav-slot')),painel=await caixa(central);
 expect(Math.abs(topo[0]-painel[0])).toBeLessThanOrEqual(2);expect(Math.abs(topo[1]-painel[1])).toBeLessThanOrEqual(2);
 if(process.env.CAPTURA){await central.getByRole('button',{name:'Visão geral'}).click();await page.screenshot({path:`${process.env.CAPTURA}/painel-${width}.png`,fullPage:true,animations:'disabled'});}
});
