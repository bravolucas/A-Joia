import {instalarSave,lerSave} from './helpers/save-browser.mjs';
// Full-world fixtures include thousands of players and IndexedDB hydration.
test.setTimeout(90000);
import {test,expect} from '@playwright/test';
import {criarJogador} from '../src/jogador/rapido.js';
const url=process.env.AJOIA_TEST_URL||'http://127.0.0.1:4173/A-Joia/';
for(const width of [320,390,1366])test(`diamante: identidade e entrada em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:844});const erros=[];page.on('pageerror',e=>erros.push(e.message));await page.goto(url);
 await expect(page.locator('html')).toHaveAttribute('data-visual','diamante');
 await expect(page.getByRole('heading',{name:'Modo História'})).toBeVisible();
 await expect.poll(()=>page.locator('.menu-foto').evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
 await page.screenshot({path:`test-results/diamante-inicio-${width}.png`,fullPage:true});
 await page.getByRole('button',{name:'Começar carreira'}).click();await expect(page.locator('.cc')).toBeVisible();expect(erros).toEqual([]);
});
test('toque abre o Express no celular',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const page=await context.newPage();await page.goto(url);
 await page.getByRole('button',{name:/Modo Express/}).tap();
 await expect(page.getByRole('heading',{name:'Crie seu atleta'})).toBeVisible();
 await context.close();
});
test('movimento reduzido mantém os efeitos do estádio estáticos',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(url);
 await expect(page.getByRole('heading',{name:'Modo História'})).toBeVisible();
 await expect(page.locator('.menu-luz')).toHaveCSS('animation-name','none');
 await page.getByRole('button',{name:'Começar carreira'}).click();await expect(page.locator('.cc')).toBeVisible();
});
test('revelação da carreira preserva save e campos durante atualização visual',async({page})=>{
 const c=criarJogador({nome:'Diamante da Bola',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',codigo:'DIAMANTE-V1'});c.flags.baseEscolhida=true;c.desafioAno=c.ano;
 await page.goto(url);await instalarSave(page,((c)=>({v:1,etapa:'evento',c,auto:false}))(c),"ajoia_rapido_v1");await page.reload();await page.getByRole('button',{name:/Continuar · Diamante/}).click();await expect(page.getByRole('main')).toBeVisible();await expect.poll(()=>page.getByRole('main').evaluate(e=>getComputedStyle(e).opacity)).toBe('1');const treino=page.getByRole('region',{name:'Treinos da pré-temporada'});await expect(treino).toBeVisible();await expect(treino.locator('.tp-carta')).toHaveCount(3);/* o primeiro cartão nasce selecionado e é creme no Atlas; o azul vale para os demais */for(const painel of [treino,treino.locator('.tp-carta').nth(1)]){const rgb=await painel.evaluate(e=>getComputedStyle(e).backgroundColor.match(/[\d.]+/g).map(Number));expect(rgb[2]).toBeGreaterThan(rgb[1]);}expect(await lerSave(page,"ajoia_rapido_v1").then(salvo=>(salvo.c.codigo))).toBe('DIAMANTE-V1');await page.reload();await page.getByRole('button',{name:/Continuar · Diamante/}).click();expect(await lerSave(page,"ajoia_rapido_v1").then(salvo=>(salvo.c.nome))).toBe('Diamante da Bola');
});
test('movimento reduzido preserva o marcador essencial do treino e permite concluir',async({page})=>{
 const {normalizarSave}=await import('../src/completo/save.js');const {CLUBES}=await import('../src/dados/data.js');const {gerarMundoJogadores}=await import('../src/comum/lib.js');
 const s=normalizarSave({versao:1,nome:'Treino de Diamante',posicao:'ATA',nacionalidade:'BRA',personalidade:'ascensao',pernaDominante:'destro',temporadas:[],mundo:gerarMundoJogadores(),aba:'carreira',carreira:{posicao:'ATA',clube:CLUBES.find(c=>c.nome==='Santos'),attrs:{velocidade:75,finalizacao:75,passe:75,drible:75,defesa:65,fisico:75,fintas:3,pernaRuim:3},idade:24,picoOvr:75,contrato:{salario:1000,multa:5000,anos:3,restantes:2}}});
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(url);await instalarSave(page,((s)=>(s))(s),"ajoia_save_auto");await page.reload();await page.getByRole('button',{name:/Modo Carreira completo/}).click();await page.getByRole('button',{name:/Continuar carreira/}).click();await page.getByRole('button',{name:/Corpo/,exact:false}).first().click();await page.getByRole('button',{name:/Treino tático —/}).click();const marcador=page.locator('.joia-timing-marker');await expect(marcador).toBeVisible();await expect(marcador).toHaveCSS('animation-duration','0.9s');await expect(marcador).toHaveCSS('animation-iteration-count','infinite');const x=(await marcador.boundingBox()).x;await expect.poll(async()=>Math.abs((await marcador.boundingBox()).x-x)).toBeGreaterThan(10);await page.getByRole('button',{name:'Sincronizar',exact:true}).click();await expect(marcador).toHaveCount(0);
});
