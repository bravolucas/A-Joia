import {test,expect} from '@playwright/test';
import {dispensarCelebracaoExpress} from './helpers/celebracao-express.mjs';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {CLUBES,LIGAS,POSICOES,NACIONALIDADES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
const url='http://127.0.0.1:4173/A-Joia/';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2026,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
const agir=(s,a)=>avancarCarreiraExpress(s,a,cat);
const entrar=page=>page.getByRole('button',{name:/Modo Express.*Atleta Contextual/}).click();
const semRolagem=page=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
async function abrir(page,estado,width){
 await page.setViewportSize({width,height:900});await page.goto(url);await instalarSave(page,estado,SAVE_EXPRESS_ANUAL);await page.reload();await entrar(page);
}
function criar(posicao){
 const base=criarCarreiraExpress({codigo:'browser-contextual-'+posicao,nome:'Atleta Contextual',nac:'BRA',posicao},cat);
 return agir(base,{tipo:'clube',clube:base.ofertas[0].clube});
}
// Avança pelo motor até a janela pedida: o navegador começa direto no caso.
function ate(janela){
 for(let k=0;k<60;k++){
  let s=criarCarreiraExpress({codigo:'janela-'+k,nome:'Atleta Contextual',nac:'BRA',posicao:'ATA',fluxoDireto:true,experiencia:3},cat);
  s=agir(s,{tipo:'clube-e-simular',clube:s.ofertas[2].clube});
  while(s.perfil.idade<39){
   const j=agir(s,{tipo:'continuar'});if(j.janela===janela&&(janela!=='dilema'||j.dilema.opcoes[0].resultados.length>1))return {s,j};
   s=agir(s,j.janela==='dilema'?{tipo:'dilema',opcao:j.dilema.opcoes[0].id}:j.janela==='emprestimo'?{tipo:'emprestimo',clube:j.ofertas[0].clube}:{tipo:'clube-e-simular',clube:(j.ofertas.find(o=>!o.emprestimo)||{clube:s.clube}).clube});
  }
 }
 throw Error('Sem cenário para '+janela);
}
for(const width of [320,390,1366])for(const posicao of ['ATA','GOL'])test('Express retoma save na decisão anterior '+posicao+' '+width+'px',async({page})=>{
 const estado=criar(posicao),erros=[];page.on('pageerror',e=>erros.push(e.message));
 await abrir(page,estado,width);
 const simular=page.getByRole('button',{name:'Simular temporada no '+estado.clube});
 await expect(simular).toBeVisible();expect(await semRolagem(page)).toBe(true);
 await simular.click();await dispensarCelebracaoExpress(page);
 expect((await lerSave(page,SAVE_EXPRESS_ANUAL)).temporadas).toHaveLength(1);
 await page.reload();await entrar(page);
 const decisao=page.getByRole('region',{name:'Decisão da temporada'});
 await expect(decisao).toBeVisible();
 await expect(page.getByRole('table',{name:'Temporadas por clubes'})).toContainText(estado.clube);
 await expect(page.getByRole('button',{name:'Cartas',exact:true})).toHaveCount(0);
 if(await decisao.locator('.pa-opcao').count())await decisao.locator('.pa-opcao').first().click();
 await decisao.locator('.pa-carta:not([disabled])').first().click();await dispensarCelebracaoExpress(page);
 expect((await lerSave(page,SAVE_EXPRESS_ANUAL)).temporadas).toHaveLength(2);
 expect(await semRolagem(page)).toBe(true);expect(erros).toEqual([]);
});
for(const width of [390,1440]){
 test('dilema mostra a chance antes, o resultado depois e salva a escolha '+width+'px',async({page})=>{
  const {s,j}=ate('dilema');await abrir(page,s,width);
  const o=j.dilema.opcoes[0],carta=page.locator('.pa-opcao').filter({hasText:o.nome}),clube=o.clubes.at(-1);
  await expect(page.getByRole('heading',{name:j.dilema.titulo})).toBeVisible();
  for(const r of o.resultados)await expect(carta).toContainText(Math.round(r.p*100)+'%');
  // A janela de clubes, com o atual, está na mesma tela e só abre depois da resposta.
  await expect(page.locator('.pa-carta')).toHaveCount(j.ofertas.length+1);await expect(page.locator('.pa-carta').filter({hasText:'Ficar no'})).toHaveCount(1);
  await expect(page.locator('.pa-carta:not([disabled])')).toHaveCount(0);
  await carta.click();await expect(page.locator('.pa-carta:not([disabled])')).toHaveCount(o.clubes.length);
  if(width===1440)expect(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+12)).toBe(true);
  await page.locator('.pa-carta').filter({has:page.getByText(clube,{exact:true})}).click();
  const esperado=agir({...s,experiencia:3},{tipo:'dilema',opcao:o.id,clube}).temporadas.at(-1).dilema;
  await expect(carta.locator('.pa-resultado[data-sorteado=true]')).toContainText(esperado.texto);
  await dispensarCelebracaoExpress(page);
  expect((await lerSave(page,SAVE_EXPRESS_ANUAL)).temporadas.at(-1).dilema).toEqual(esperado);
 });
 test('jovem recusa o empréstimo, briga por vaga e vê o resultado '+width+'px',async({page})=>{
  const {s}=ate('emprestimo');await abrir(page,s,width);
  await expect(page.locator('.pa-carta')).toHaveCount(3);
  await page.locator('.pa-carta').filter({hasText:'Brigar por vaga no'}).click();await dispensarCelebracaoExpress(page);
  await expect.poll(async()=>(await lerSave(page,SAVE_EXPRESS_ANUAL)).temporadas.length).toBe(s.temporadas.length+1);
  const u=(await lerSave(page,SAVE_EXPRESS_ANUAL)).temporadas.at(-1);
  expect(u.clube).toBe(s.clube);expect(u.situacao.id).toBe('briga-por-vaga');
  await page.getByRole('button',{name:'Ver temporada '+u.ano+' no '+u.clube}).click();
  await expect(page.locator('.pa-detalhe-dilema').filter({hasText:'Brigar por vaga'})).toContainText(u.situacao.nome);
 });
 test('empréstimo marca o ano na linha do tempo e volta com escolha '+width+'px',async({page})=>{
  const {s,j}=ate('emprestimo');await abrir(page,s,width);
  await expect(page.getByRole('heading',{name:'Hora de jogar'})).toBeVisible();
  await page.locator('.pa-carta').first().click();await dispensarCelebracaoExpress(page);
  const salvo=await lerSave(page,SAVE_EXPRESS_ANUAL);
  expect(salvo.temporadas.at(-1).emprestimo).toBe(s.clube);expect(salvo.clube).toBe(j.ofertas[0].clube);
  await expect(page.locator('.pa-seta')).toHaveCount(1);
  await expect(page.getByRole('heading',{name:'Fim do empréstimo'})).toBeVisible();
 });
}
test('no computador a carreira cabe numa tela, sem rolar',async({page})=>{
 const {s}=ate('mercado');await abrir(page,s,1440);
 expect(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight)).toBe(true);
});
for(const width of [320,390,1366])test('Express histórico integral e seleção separados '+width+'px',async({page})=>{
 const base=criar('ATA');
 const temporadas=Array.from({length:8},(_,i)=>({ano:2026+i,idade:16+i,clube:base.clube,ovrAntes:60+i,ovrDepois:61+i,jogos:40,gols:10,assist:5,nota:7,papel:'Titular',titulos:[],campanhas:[]}));
 temporadas[4]={...temporadas[4],jogos:45,gols:13,assist:7,selecao:{nome:'Copa do Mundo',convocado:true},porCompeticao:[{nome:'Liga',jogos:40,gols:10,assist:5},{nome:'Copa do Mundo',jogos:5,gols:3,assist:2}],campanhas:[{nome:'Copa do Mundo',tipo:'selecao',resultado:'Campeão'}],titulos:[{nome:'Copa do Mundo',tipo:'selecao'}]};
 await abrir(page,{...base,ano:2034,perfil:{...base.perfil,idade:24,ovr:68},temporadas},width);
 const tabela=page.getByRole('table',{name:'Temporadas por clubes'});
 await expect(tabela.locator('.pa-ano')).toHaveCount(8);await expect(tabela.locator('tbody tr')).toHaveCount(24);
 await expect(tabela.locator('.pa-ano').nth(4)).toContainText('40');
 await expect(tabela.locator('tfoot')).toContainText('532');
 await expect(tabela.locator('tfoot').getByRole('img',{name:'Copa do Mundo'})).toBeVisible();
 await page.getByRole('button',{name:/Ver temporada 2030/}).click();
 await expect(page.getByRole('region',{name:'Temporada 2030'})).toContainText('Campeão');
 expect(await semRolagem(page)).toBe(true);
});

test('a nota brilha em azul ao subir, vermelho ao cair e fica amarela sem brilho ao manter',async({page})=>{
 const vistos=new Set();
 for(let k=0;k<12&&vistos.size<3;k++){
  let s=criarCarreiraExpress({codigo:'nota-'+k,nome:'Atleta Contextual',nac:'BRA',posicao:'ATA',fluxoDireto:true,experiencia:3},cat);s=agir(s,{tipo:'clube-e-simular',clube:s.ofertas[2].clube});
  while(s.perfil.idade<39&&vistos.size<3){
   const j=agir(s,{tipo:'continuar'}),a=j.janela==='dilema'?{tipo:'dilema',opcao:j.dilema.opcoes[0].id}:j.janela==='emprestimo'?{tipo:'emprestimo',clube:j.ofertas[0].clube}:{tipo:'clube-e-simular',clube:(j.ofertas.find(o=>!o.emprestimo)||{clube:s.clube}).clube},n=agir(s,a);
   const d=n.perfil.ovr-s.perfil.ovr,rumo=d>0?'subiu':d<0?'caiu':'manteve';
   if(['mercado','fim'].includes(j.janela)&&!vistos.has(rumo)){
    vistos.add(rumo);await abrir(page,s,1440);await page.locator('.pa-carta').first().click();
    const gema=page.locator('.pa-gema');await expect(gema).toHaveAttribute('data-rumo',rumo,{timeout:4000});
    const luz=page.locator('.pa-gema-luz');rumo==='manteve'?await expect(luz).toBeHidden():await expect(luz).toBeVisible();
    rumo==='manteve'?await expect(page.locator('.pa-gema-faisca')).toHaveCount(0):await expect(page.locator('.pa-gema-faisca').first()).toBeAttached();await expect(page.locator('.pa-gema-racha')).toHaveCount(rumo==='caiu'?1:0);
    await dispensarCelebracaoExpress(page);await expect(gema).not.toHaveAttribute('data-rumo',/.*/,{timeout:5000});await expect(page.locator('.pa-topo .pa-ovr-grande strong')).toHaveText(String(n.perfil.ovr));
   }
   s=n;
  }
 }
 expect([...vistos].sort()).toEqual(['caiu','manteve','subiu']);
});
test('legado mostra cada clube com a visão da torcida, no jogo e no resumo final',async({page})=>{
 let s=criarCarreiraExpress({codigo:'legado-tela',nome:'Atleta Contextual',nac:'BRA',posicao:'ATA',fluxoDireto:true,experiencia:3},cat);s=agir(s,{tipo:'clube-e-simular',clube:s.ofertas[2].clube});
 const passo=()=>{const j=agir(s,{tipo:'continuar'});s=agir(s,j.janela==='dilema'?{tipo:'dilema',opcao:j.dilema.opcoes[0].id}:j.janela==='emprestimo'?{tipo:'emprestimo',clube:j.ofertas[0].clube}:{tipo:'clube-e-simular',clube:(j.ofertas.find(o=>!o.emprestimo)||{clube:s.clube}).clube});};
 while(s.perfil.idade<27)passo();
 await abrir(page,s,1440);const caixa=page.getByRole('complementary',{name:'Legado nas torcidas'}),n=new Set(s.temporadas.map(t=>t.clube)).size;
 await expect(caixa.locator('li')).toHaveCount(n);await expect(caixa.locator('li').first()).toHaveAttribute('data-atual','true');for(const t of await caixa.locator('li strong').allTextContents())expect(t.length).toBeGreaterThan(3);
 while(s.perfil.idade<40)passo();s=agir(s,{tipo:'continuar'});
 await abrir(page,s,1440);await expect(page.locator('.pa-mosaico article')).toHaveCount(new Set(s.temporadas.map(t=>t.clube)).size);
 await expect(page.locator('.pa-mosaico article .pa-status')).toHaveCount(new Set(s.temporadas.map(t=>t.clube)).size);
});
test('criação: camisa da seleção, sem segundo atacante e meias laterais abaixo do meia',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto(url);await page.getByRole('button',{name:/Modo Express/}).first().click();
 await expect(page.locator('.ex-mini-campo button')).toHaveCount(12);await expect(page.locator("[data-posicao=SA]")).toHaveCount(0);
 const y=async p=>(await page.locator(`[data-posicao=${p}]`).boundingBox()).y;expect(await y('ME')).toBeGreaterThan(await y('MEI')+8);expect(await y('MD')).toBe(await y('ME'));expect(await y('ME')).toBeLessThan(await y('MC'));
 await page.locator('[data-posicao=GOL]').click();await expect(page.locator('[data-posicao=GOL]')).toHaveAttribute('aria-pressed','true');await expect(page.locator('input[name=posicao]')).toHaveValue('GOL');await expect(page.locator('.ex-posicao-escolhida')).toHaveText('Goleiro Auge aos 32 anos');
 const centro=async()=>{const m=await page.locator('.ex-campo-marcador').evaluate(l=>['x1','y1','x2','y2'].map(a=>+l.getAttribute(a))),b=await page.locator('[data-posicao=GOL]').evaluate(e=>[e.offsetLeft+23,e.offsetTop+23]);return Math.max(...m.map((v,i)=>Math.abs(v-b[i%2])));};await expect.poll(centro).toBeLessThan(2);
 const cor=()=>page.locator('.pa-camisa g path').first().getAttribute('fill'),bra=await cor();await page.locator('select[name=nac]').selectOption('FRA');expect(await cor()).not.toBe(bra);
});

test('fim de carreira vira imagem 1080x1350 para baixar',async({page})=>{
 let s=criarCarreiraExpress({codigo:'cartao-tela',nome:'Atleta Contextual',nac:'BRA',posicao:'ATA',fluxoDireto:true,experiencia:3},cat);s=agir(s,{tipo:'clube-e-simular',clube:s.ofertas[2].clube});
 while(s.perfil.idade<40){const j=agir(s,{tipo:'continuar'});s=agir(s,j.janela==='dilema'?{tipo:'dilema',opcao:j.dilema.opcoes[0].id}:j.janela==='emprestimo'?{tipo:'emprestimo',clube:j.ofertas[0].clube}:{tipo:'clube-e-simular',clube:(j.ofertas.find(o=>!o.emprestimo)||{clube:s.clube}).clube});}
 const erros=[];page.on('pageerror',e=>erros.push(e.message));await page.route('**/upload.wikimedia.org/**',r=>r.abort());
 await abrir(page,agir(s,{tipo:'continuar'}),390);await page.getByRole('button',{name:'Compartilhar carreira'}).click();
 const img=page.locator('.pa-cartao img');await expect(img).toBeVisible({timeout:30000});await expect.poll(()=>img.evaluate(i=>[i.naturalWidth,i.naturalHeight])).toEqual([1080,1350]);
 const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('link',{name:'Baixar imagem'}).click()]);expect(d.suggestedFilename()).toBe('a-joia-atleta-contextual.png');
 await page.getByRole('button',{name:'Fechar'}).click();await expect(page.locator('.pa-cartao')).toHaveCount(0);expect(erros).toEqual([]);
});
// Evento raro: procura uma carreira com o grupo pedido e o tom sorteado, e devolve o ano antes da resposta.
function ateRaro(raro,tom){
 for(let k=0;k<200;k++){
  let s=criarCarreiraExpress({codigo:'raro-tela-'+k,nome:'Atleta Contextual',nac:'BRA',posicao:'ATA',fluxoDireto:true,experiencia:3},cat);
  s=agir(s,{tipo:'clube-e-simular',clube:s.ofertas[0].clube});
  while(s.perfil.idade<40){
   const j=agir(s,{tipo:'continuar'}),n=agir(s,j.janela==='dilema'?{tipo:'dilema',opcao:j.dilema.opcoes[0].id}:j.janela==='emprestimo'?{tipo:'emprestimo',clube:j.ofertas[0].clube}:{tipo:'clube-e-simular',clube:(j.ofertas.find(o=>!o.emprestimo)||{clube:s.clube}).clube});
   if(j.dilema?.raro===raro&&n.temporadas.at(-1).dilema.tom===tom)return {s,j};
   s=n;
  }
 }
 throw Error('Sem evento raro '+raro+' '+tom);
}
for(const [raro,tom,width,reduzido] of [['virada','bom',390],['virada','ruim',1280],['despedida','ruim',390],['despedida','bom',390],['virada','bom',1280,true]])test('evento raro '+raro+' '+tom+' gira a carta e para no resultado salvo '+width+'px'+(reduzido?' sem movimento':''),async({page})=>{
 const {s,j}=ateRaro(raro,tom),erros=[];page.on('pageerror',e=>erros.push(e.message));
 if(reduzido)await page.emulateMedia({reducedMotion:'reduce'});
 await abrir(page,s,width);
 const evento=page.locator('.pa-evento[data-raro]'),carta=evento.locator('.pa-sorteio');
 await expect(evento).toContainText(j.dilema.titulo);await expect(carta).toHaveCount(0);
 await evento.locator('.pa-opcao').first().click();await page.locator('.pa-carta:not([disabled])').last().click();
 await expect(carta).toHaveCount(1);await expect(evento).toHaveAttribute('data-desfecho',tom);
 // A face virada para a frente é a do resultado, e o texto cabe nela.
 const face=await carta.evaluate(c=>{const voltas=parseInt(getComputedStyle(c.firstElementChild).getPropertyValue('--pa-voltas'))/180%2,f=c.querySelectorAll('.pa-sorteio-face')[voltas];return {tom:f.dataset.tom,cabe:f.scrollWidth<=f.clientWidth+1&&f.scrollHeight<=f.clientHeight+1};});
 expect(face).toEqual({tom,cabe:true});expect(await semRolagem(page)).toBe(true);
 await expect.poll(async()=>(await lerSave(page,SAVE_EXPRESS_ANUAL)).temporadas.length,{timeout:15000}).toBe(s.temporadas.length+1);
 expect((await lerSave(page,SAVE_EXPRESS_ANUAL)).temporadas.at(-1).dilema.tom).toBe(tom);
 if(raro==='despedida')await expect(page.getByRole('region',{name:'Decisão da temporada'})).toContainText('Você parou aos 40',{timeout:15000});
 // O bônus de um ano fica à vista: na linha da temporada e, na última, também no auge e no Hall.
 const final=await lerSave(page,SAVE_EXPRESS_ANUAL),{ovrAno}=final.temporadas.at(-1).dilema;
 if(ovrAno){
  await expect(page.locator('.pa-ano').filter({has:page.locator('.pa-idade',{hasText:String(s.perfil.idade)})}).locator('.pa-ovr strong').first()).toHaveText(String(ovrAno),{timeout:15000});
  if(raro==='despedida'){
   await page.screenshot({path:test.info().outputPath('despedida-bonus.png')});
   const auge=Math.max(final.perfil.pico,...final.temporadas.map(t=>t.dilema?.ovrAno??t.ovrDepois));
   const {registrarAcervoExpress}=await import('../src/jogador/express/acervo.js'),caixa={getItem:()=>null,setItem(){}};
   const r=registrarAcervoExpress(final,caixa);expect(r.pico).toBe(auge);
  }else await expect(page.locator('.pa-topo .pa-ovr-grande strong')).toHaveText(String(final.perfil.ovr),{timeout:15000});
 }
 expect(erros).toEqual([]);
});
