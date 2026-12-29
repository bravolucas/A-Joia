import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import { test, expect } from '@playwright/test';
import { criarJogador, aposentar, jogarTemporada, aplicarMomento } from '../src/jogador/rapido.js';
import { iniciarCarreiraTecnico } from '../src/treinador/tecnico.js';
import { avancarCalendarioJogador, concluirEventoJogador, proximoCompromissoJogador } from '../src/jogador/copasJogador.js';
test.setTimeout(120000);
test.beforeEach(async({page})=>{await page.addInitScript(()=>localStorage.setItem('a-joia:pular-sorteios','1'));});

function carreira(){
 const jogador=aposentar({...criarJogador({nome:'Treinador do calendário',nac:'BRA',posicao:'ATA',personalidade:'equilibrado',origem:'base',pe:'destro',numero:10,ritmo:'equilibrado',codigo:'CALENDARIO-TECNICO'}),idade:40});
 const c=iniciarCarreiraTecnico(jogador);
 c.tecnico={...c.tecnico,propostasCoerentesVersao:3,clube:'Flamengo',pais:'Brasil',liga:'brasileirao',reputacao:90,diretoria:95,torcida:85,clubeInicialEscolhido:true};
 return c;
}
const salvo=page=>lerSave(page,'ajoia_rapido_v1').then(s=>s.c);
async function esperar(page){await page.locator('.ct-simulating').waitFor({state:'detached',timeout:20000});}
async function minimizarLiga(page){
 const d=page.getByRole('dialog',{name:/Liga em jogo ·/});
 if(await d.count())await d.getByRole('button',{name:'Fechar janela'}).click();
}
async function conferirPreJogoLiga(liga){
 await expect(liga).toBeVisible();
 await expect(liga.locator('.cce-opcoes button')).toHaveCount(3);
 await expect(liga.locator('.liga-forca')).toHaveCount(2);
 for(const f of await liga.locator('.liga-forca').all())await expect(f).toHaveText(/Força\s+\d+/);
 await expect(liga.locator('.cce-revelacao')).toHaveCount(0);
}
function conferirProbabilidades(jogo){
 const p=jogo.probabilidades;expect(p).toBeDefined();
 expect(p.vitoria+p.empate+p.derrota).toBeCloseTo(1,10);
 expect(Object.values(p).every(x=>x>=0&&x<=1)).toBe(true);
 expect(Number.isFinite(jogo.forcaCasa)&&Number.isFinite(jogo.forcaFora)).toBe(true);
}


for(const width of [390,1366])test(`calendário da temporada: jogar, pular, ir para um dia e fim em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});
 await page.goto('http://127.0.0.1:4173/A-Joia/');
 await instalarSave(page,{v:1,etapa:'tecnico',c:carreira()},'ajoia_rapido_v1');
 await page.reload();
 await page.getByRole('button',{name:/Continuar · Treinador do calendário/}).click();
 await page.getByText('Opções avançadas da temporada',{exact:true}).click();
 await page.getByRole('button',{name:'Acompanhar temporada partida a partida',exact:true}).click();
 const cal=page.getByRole('region',{name:'Calendário da temporada'});
 await expect(cal).toBeVisible();await esperar(page);
 expect((await salvo(page)).tecnico.fase).toBe('calendario');
 const largura=await page.evaluate(()=>document.documentElement.scrollWidth);expect(largura).toBeLessThanOrEqual(width);
 await page.screenshot({path:`/tmp/calendario-tecnico-${width}.png`,fullPage:true});

 // Pular continua disponível apenas no calendário secundário.
 await minimizarLiga(page);
 await cal.getByRole('button',{name:/Pular próxima partida|Avançar a rodada/}).click();await esperar(page);
 expect((await salvo(page)).tecnico.calendarioRecentes.length).toBe(1);

 // Ir para um dia mais à frente: simula sem paradas e volta no dia escolhido.
 await minimizarLiga(page);
 const dias=cal.getByRole('button',{name:/^Simular até /});
 await dias.nth(4).click();await esperar(page);
 const meio=await salvo(page);expect(meio.tecnico.fase).toBe('calendario');expect(meio.tecnico.calendarioRecentes.length).toBeGreaterThan(2);

 // Jogar com estratégia na liga (ou abrir a copa, quando ela vem antes).
 for(let i=0;i<6;i++){
  const liga=page.getByRole('dialog',{name:/Liga em jogo ·/});
  const retomar=cal.getByRole('button',{name:'Retomar partida',exact:true});
  if(await liga.count()||await retomar.count()){
   await page.route('https://commons.wikimedia.org/**',route=>route.abort());
   if(!(await liga.count()))await retomar.click();
   await conferirPreJogoLiga(liga);
   await expect(liga.locator('.liga-emblema')).toHaveAttribute('data-emblema',/^(erro|pronto)$/);
   await expect(liga.locator('.liga-emblema > img, .liga-emblema > .vf-cup-stage')).toBeVisible();
   const antes=await salvo(page);
   await liga.getByRole('button',{name:/Buscar a vitória/}).click();await esperar(page);
   await expect(liga.getByRole('status')).toBeVisible();
   await expect(liga.getByLabel('Desempenho da equipe')).toBeVisible();
   const depois=await salvo(page),pendente=depois.tecnico.resultadoLigaPendente;
   expect(pendente.resultado.estrategia).toBe('atacar');conferirProbabilidades(pendente.resultado);
   await expect(liga.locator('.cce-revelacao:visible')).toContainText('vitória');
   expect(depois.tecnico.temporadaPausada.indice).toBe(antes.tecnico.temporadaPausada.indice+1);
   await page.reload();await page.getByRole('button',{name:/Continuar · Treinador do calendário/}).click();
   await expect(liga.getByRole('status')).toBeVisible();
   expect((await salvo(page)).tecnico.resultadoLigaPendente).toEqual(pendente);
   await liga.getByRole('button',{name:/Continuar temporada/}).click();await esperar(page);
   await expect.poll(async()=>(await salvo(page)).tecnico.resultadoLigaPendente).toBeUndefined();
   await minimizarLiga(page);
   break;
  }
  await cal.getByRole('button',{name:/Jogar e escolher a estratégia|Ver resultado e continuar/}).click();
  const copa=page.getByRole('dialog',{name:/Copa em jogo ·/});await expect(copa).toBeVisible();
  const seguir=copa.getByRole('button',{name:/Continuar campanha|Concluir campanha|Ir para jogo de volta/});
  if(!(await seguir.count()))await copa.locator('.cce-opcoes button').first().click();
  await copa.getByRole('button',{name:/Continuar campanha|Concluir campanha|Ir para jogo de volta/}).click();
  await expect(copa).toHaveCount(0);
 }
 await page.screenshot({path:`/tmp/calendario-tecnico-meio-${width}.png`,fullPage:true});

 await minimizarLiga(page);
 await cal.getByRole('button',{name:/Simular até o fim da temporada/}).click();await esperar(page);
 await expect.poll(async()=>(await salvo(page)).tecnico.temporadas.length).toBe(1);
 const fim=await salvo(page);expect(fim.tecnico.fase).toBe('resultado');expect(fim.tecnico.temporadas[0].jogos).toBe(38);
});

for(const width of [390,1366])test(`calendário do jogador: liga rodada a rodada entre as copas em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 const c=criarJogador({nome:'Atleta do calendário',nac:'BRA',posicao:'ATA',personalidade:'ascensao',origem:'base',pe:'destro',numero:9,codigo:'CAL-ATLETA-UI'});c.clubeNome='Flamengo';c.flags.baseEscolhida=true;c.desafioAno=c.ano;
 await page.goto('http://127.0.0.1:4173/A-Joia/');
 await instalarSave(page,{v:1,etapa:'evento',c,auto:false},'ajoia_rapido_v1');await page.reload();
 await page.getByRole('button',{name:/Continuar · Atleta do calendário/}).click();await page.locator('.tp-carta').first().click();await page.locator('.tps-jogar').click();
 const cal=page.getByRole('region',{name:'Calendário da temporada'});
 for(let i=0;i<40;i++){
  await page.waitForTimeout(500);const d=page.getByRole('dialog');
  if(await page.getByRole('dialog',{name:/Liga em jogo ·/}).count())break;
  if(await d.count()){const seguir=d.getByRole('button',{name:/Continuar campanha|Concluir campanha|Ir para jogo de volta|Continuar temporada/});if(await seguir.count())await seguir.click();else if(await d.locator('.cce-opcoes button').count())await d.locator('.cce-opcoes button').first().click();else await d.getByRole('button',{name:'Fechar janela'}).click();continue;}
  if(await cal.getByRole('button',{name:'Retomar partida',exact:true}).count()){await cal.getByRole('button',{name:'Retomar partida',exact:true}).click();break;}
  await cal.getByRole('button',{name:/Pular próxima partida/}).click();
 }
 const liga=page.getByRole('dialog',{name:/Liga em jogo ·/});await conferirPreJogoLiga(liga);
 const antes=(await lerSave(page,'ajoia_rapido_v1')).card;
 await liga.getByRole('button',{name:/Buscar a vitória/}).click();
 await expect.poll(async()=>(await lerSave(page,'ajoia_rapido_v1')).card.ligaPropria.indice).toBe(antes.ligaPropria.indice+1);
 const depois=(await lerSave(page,'ajoia_rapido_v1')).card;expect(depois.calendarioRecentes[0].estrategia).toBe('atacar');
 await expect(liga.getByRole('status')).toBeVisible();
 await expect(liga.getByLabel('Sua participação na partida')).toBeVisible();
 const mini=liga.getByRole('region',{name:'Classificação atual da liga'});
 await expect(mini).toBeVisible();
 // Match broadcast hierarchy: the score and individual performance come
 // before the timeline, and the standings never interrupt the match report.
 const ordem=await liga.locator('.liga-corpo').evaluate(el=>{
  const seletores=['.liga-placar-topo','.liga-participacao','.resumo-partida','.liga-mini-tabela'];
  const nos=seletores.map(s=>el.querySelector(s));
  return nos.every(Boolean)&&nos.slice(1).every((n,i)=>!!(nos[i].compareDocumentPosition(n)&Node.DOCUMENT_POSITION_FOLLOWING));
 });
 expect(ordem).toBe(true);
 await expect(mini.locator('.liga-mini-ranking')).not.toHaveCount(0);
 await expect(mini.getByRole('columnheader')).toHaveCount(4);
 await expect(mini.locator('.liga-mini-linha[data-meu="true"]')).toHaveCount(1);
 const conferirCelulas=async()=>mini.locator('.liga-mini-grade').evaluate(el=>{
  const cells=[...el.querySelectorAll('.liga-mini-num, .liga-mini-cabecalho > [role="columnheader"]:not(:nth-child(2))')];
  const problemas=cells.flatMap(c=>{
   const r=document.createRange();r.selectNodeContents(c);
   const rects=[...r.getClientRects()].filter(x=>x.width>0&&x.height>0);
   const box=r.getBoundingClientRect(),limite=c.getBoundingClientRect(),estilo=getComputedStyle(c);
   // Browsers may report multiple text/font rectangles on ONE line, e.g. 10º.
   // Reject real vertical wrapping and horizontal overflow, not fragment count.
   const linhaUnica=rects.length>0&&Math.max(...rects.map(x=>x.top))<Math.min(...rects.map(x=>x.bottom));
   const cabe=box.left>=limite.left-1&&box.right<=limite.right+1&&box.top>=limite.top-1&&box.bottom<=limite.bottom+1;
   return estilo.whiteSpace==='nowrap'&&linhaUnica&&cabe?[]:[{texto:c.textContent,nowrap:estilo.whiteSpace,linhaUnica,cabe,largura:limite.width,textoLargura:box.width,fragmentos:rects.length}];
  });
  return {problemas,semOverflow:el.scrollWidth<=el.clientWidth+1};
 });
 const grade=await conferirCelulas();
 expect(grade.problemas).toEqual([]);expect(grade.semOverflow).toBe(true);
 const expandir=mini.locator('.liga-tabela-expandir');
 if(await expandir.count()){
  const quantidade=await mini.locator('[role="rowgroup"] > [role="row"]').count();
  await expandir.click();await expect(expandir).toHaveAttribute('aria-expanded','true');
  expect(await mini.locator('[role="rowgroup"] > [role="row"]').count()).toBeGreaterThan(quantidade);
  await expect(mini.getByRole('columnheader')).toHaveCount(10);
  const expandida=await conferirCelulas();expect(expandida.problemas).toEqual([]);expect(expandida.semOverflow).toBe(true);
  const leitura=await mini.locator('.liga-mini-scroll').evaluate(el=>({largura:el.clientWidth,conteudo:el.scrollWidth}));
  if(width===390)expect(leitura.conteudo).toBeGreaterThan(leitura.largura);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await expandir.click();await expect(expandir).toHaveAttribute('aria-expanded','false');
 }


 expect(depois.calendarioRecentes[0].lances).toBeDefined();
 const partida=depois.calendarioRecentes[0],cronologia=partida.lances.cronologia;
 conferirProbabilidades(partida);await expect(liga.locator('.cce-revelacao:visible')).toContainText('vitória');
 expect(cronologia.filter(e=>e.tipo==='gol'&&e.lado==='casa')).toHaveLength(partida.golsCasa);
 expect(cronologia.filter(e=>e.tipo==='gol'&&e.lado==='fora')).toHaveLength(partida.golsFora);
 const resumo=liga.getByLabel('Resumo da partida');
 await expect(resumo).toHaveAttribute('data-cronologia','completa');
 await expect(resumo.locator('[data-evento="gol"]')).toHaveCount(partida.golsCasa+partida.golsFora);
 const antesReload=await resumo.locator('.resumo-partida-lista').innerText();
 const pendente=(await lerSave(page,'ajoia_rapido_v1')).resultadoLiga;expect(pendente).toEqual(depois.calendarioRecentes[0]);
 await page.reload();await page.getByRole('button',{name:/Continuar · Atleta do calendário/}).click();
 await expect(liga.getByRole('status')).toBeVisible();
 expect((await lerSave(page,'ajoia_rapido_v1')).card.ligaPropria.indice).toBe(antes.ligaPropria.indice+1);
 await expect(resumo.locator('.resumo-partida-lista')).toHaveText(antesReload);
 await page.screenshot({path:`/tmp/partida-liga-${width}.png`});
 await liga.getByRole('button',{name:/Continuar temporada/}).click();await expect.poll(async()=>(await lerSave(page,'ajoia_rapido_v1')).resultadoLiga).toBeUndefined();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:`/tmp/calendario-jogador-${width}.png`,fullPage:true});
 expect(erros).toEqual([]);
});

test('Real Madrid: save legado com 38 resultados permite finalizar e recarregar sem duplicação',async({page})=>{
 test.setTimeout(180000);
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 const atleta=criarJogador({nome:'Real Madrid encerramento',nac:'BRA',posicao:'ATA',personalidade:'ascensao',origem:'base',pe:'destro',numero:9,codigo:'CAL-REAL-RECUPERACAO'});
 atleta.clubeNome='Real Madrid';atleta.flags.baseEscolhida=true;atleta.desafioAno=atleta.ano;
 const r=jogarTemporada(atleta,{copasInterativas:true});let card=r.card;
 for(let i=0;i<80&&proximoCompromissoJogador(card);i++){
  const p=proximoCompromissoJogador(card);
  if(p.tipo==='momento')card=concluirEventoJogador(aplicarMomento(card,true));
  else if(p.tipo==='selecao')card=concluirEventoJogador({...card,copa:{...card.copa,fim:true}});
  else card=avancarCalendarioJogador(card,{modo:'ate',data:Infinity});
 }
 expect(card.ligaPropria.concluida).toBe(true);
 expect(card.calendarioCopas).toBeNull();
 const tabela=card.classificacoesMundo.espanha.classificacao;
 expect(tabela.find(t=>t.nome==='Real Madrid').jogos).toBe(38);
 // Reproduz o estado legado que deixava o atleta sem ação disponível.
 card={...card,ligaPropria:{...card.ligaPropria,indice:37,concluida:false}};
 delete card.calendarioLigasExternas;
 await page.goto('http://127.0.0.1:4173/A-Joia/');
 await instalarSave(page,{v:1,etapa:'calendarioLiga',c:r.c,card,auto:false},'ajoia_rapido_v1');
 await page.reload();
 await page.getByRole('button',{name:/Continuar · Real Madrid encerramento/}).click();
 // A retomada atual fecha automaticamente se todas as 38 rodadas já foram gravadas.
 await expect.poll(async()=>(await lerSave(page,'ajoia_rapido_v1')).c.temporadas.length,{timeout:90000}).toBe(1);
 const fim=await lerSave(page,'ajoia_rapido_v1');
 expect(fim.c.ano).toBe(r.c.ano+1);
 expect(fim.c.temporadas[0].clube).toBe('Real Madrid');
 expect(fim.card.posLiga).toBe(tabela.findIndex(t=>t.nome==='Real Madrid')+1);
 await page.reload();
 await page.getByRole('button',{name:/Continuar · Real Madrid encerramento/}).click();
 expect((await lerSave(page,'ajoia_rapido_v1')).c.temporadas.length).toBe(1);
 expect(erros).toEqual([]);
});
