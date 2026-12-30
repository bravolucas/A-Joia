import {test,expect} from '@playwright/test';
import {criarJogador,sortearEvento} from '../src/jogador/rapido.js';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
const base='http://127.0.0.1:4173/A-Joia/';
test.setTimeout(90000);
function jogador(){
 const c=criarJogador({nome:'Lucas Bravo',nac:'BRA',posicao:'ATA',personalidade:'ascensao',origem:'base',pe:'destro',numero:9,ritmo:'normal',codigo:'CENTRAL-SIG'});
 c.flags.baseEscolhida=true;c.clubeNome='Santos';c.primeiroClube='Santos';c.desafioAno=c.ano;
 c.contrato={clube:'Santos',anos:3,restantes:3,salario:1000,multa:30000};return c;
}
async function abrir(page,c,extras={}){
 await page.goto(base);await instalarSave(page,{v:1,etapa:'evento',c,auto:false,...extras});
 await page.reload();await page.getByRole('button',{name:/Continuar · Lucas Bravo/}).click();
 await page.locator('.rp-proximo-passo').waitFor();
}
for(const [width,height] of [[1440,1000],[390,844],[320,640]])test(`central responsiva e atalhos preservam save ${width}`,async({page})=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await abrir(page,jogador());
 if(process.env.CENTRAL_BEFORE){await page.screenshot({path:`/mnt/data/A_JOIA_central_antes_${width}.png`});return;}
 const hero=page.getByLabel('Central da carreira');await expect(hero).toContainText('Lucas Bravo');
 await expect(hero).toContainText('Santos');await expect(hero).toContainText('Escolher treino');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 const decisao=await page.locator('.rp-proxima').boundingBox(),trajetoria=await page.locator('#csg-trajetoria').boundingBox();
 if(width<768)expect(decisao.y).toBeLessThan(trajetoria.y);else expect(decisao.width).toBeGreaterThan(trajetoria.width);
 const antes=await lerSave(page);
 if(process.env.CENTRAL_CAPTURE&&width!==320)await page.screenshot({path:`/mnt/data/A_JOIA_central_signature_${width}.png`});
 await hero.getByRole('button',{name:'Ver opções',exact:true}).click();
 await expect(page.locator('#csg-proximo-passo')).toBeFocused();
 await expect(page.locator('.rp-proxima')).toContainText('Prepare sua temporada');
 const nav=hero.getByRole('navigation',{name:'Atalhos da carreira'});
 const slot=hero.locator('.csg-nav-slot');
 await page.evaluate(()=>window.scrollBy(0,180));
 await expect(slot).toHaveAttribute('data-docked','true');
 await expect(nav).toHaveCSS('position','fixed');
 const pos=await nav.evaluate(e=>{const r=e.getBoundingClientRect(),hud=document.querySelector('.rp-jogador>header').getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,hud:hud.bottom,largura:innerWidth,altura:innerHeight,semOverflow:e.scrollWidth<=e.clientWidth+1};});
 expect(pos.left).toBeGreaterThanOrEqual(0);expect(pos.right).toBeLessThanOrEqual(width+1);expect(pos.semOverflow).toBe(true);
 if(width>=768)expect(Math.abs(pos.top-pos.hud)).toBeLessThanOrEqual(2);else expect(pos.altura-pos.bottom).toBeLessThanOrEqual(25);
 if(process.env.DOCK_CAPTURE&&width!==320)await page.screenshot({path:`/mnt/data/A_JOIA_menu_fixo_${width}.png`,animations:'disabled'});
 await nav.getByRole('button',{name:'Caixa de entrada'}).click();
 await expect(page.getByRole('dialog',{name:'Caixa de entrada'})).toBeVisible();
 await page.keyboard.press('Escape');await expect(nav.getByRole('button',{name:'Caixa de entrada'})).toBeFocused();
 await expect(slot).toHaveAttribute('data-docked','true');
 await hero.getByRole('button',{name:'Meu jogador',exact:true}).click();
 await expect(page.getByRole('dialog').first()).toBeVisible();await page.keyboard.press('Escape');
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 await expect(slot).toHaveAttribute('data-docked','false');
 await expect(nav).not.toHaveCSS('position','fixed');
 const depois=await lerSave(page);expect(depois.c).toEqual(antes.c);expect(depois.etapa).toBe(antes.etapa);
});
test('decisão existente aparece na central e permanece pendente ao navegar',async({page})=>{
 const c=jogador();c.idade=30;c.ano=2040;c.desafioAno=c.ano;c.flags.impasseAno=c.ano;for(const k of Object.keys(c.attrs)){c.attrs[k]=76;c.potencial[k]=90;}c.temporadas=[2038,2039].map(ano=>({ano,clube:'Santos',jogos:30,titulos:[],nota:7,gols:10,assist:5,ovr:76,ovrDepois:76,idade:28,ligaId:'brasileirao',ligaNome:'Brasileirão',posLiga:5}));const evento=sortearEvento(c,{somente:'propostas'});expect(evento).toBeTruthy();await abrir(page,c,{evento});
 const hero=page.getByLabel('Central da carreira');await expect(hero).toContainText('Decisão pendente');
 const antes=await lerSave(page);await hero.getByRole('button',{name:'Ver opções',exact:true}).click();
 await expect(page.locator('#csg-proximo-passo')).toBeFocused();await expect(page.locator('.rp-evento')).toBeVisible();
 const depois=await lerSave(page);expect(depois.evento).toEqual(antes.evento);
});

for(const width of [390,1440])test('Atlas alterna o destaque sem avançar o save '+width,async({page})=>{
 await page.setViewportSize({width,height:width===390?844:1000});
 await page.emulateMedia({reducedMotion:'reduce'});
 const c=jogador();
 await abrir(page,c);
 const antes=await lerSave(page);
 const hero=page.getByLabel('Central da carreira');
 await hero.getByRole('button',{name:/Ver atleta/}).click();
 await expect(hero.locator('.atlas-totais')).toContainText('Assistências');
 await expect(hero.locator('.atlas-atleta')).toHaveAttribute('data-pose','drible');
 await hero.getByRole('button',{name:'Abrir ficha'}).click();
 await expect(page.getByRole('dialog').first()).toBeVisible();
 await page.keyboard.press('Escape');
 await hero.getByRole('button',{name:'Central',exact:true}).click();
 await expect(hero).toBeFocused();
 await expect(hero).toContainText('Escolher treino');
 await expect(hero.locator('.atlas-atleta')).toHaveAttribute('data-pose','determinacao');
 expect((await lerSave(page)).c).toEqual(antes.c);
});

for(const width of [320,390,1440])test('Cabeçalho Atlas e atalhos por teclado '+width,async({page})=>{
 await page.setViewportSize({width,height:width===1440?1000:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 const c=jogador();
 await abrir(page,c);
 const antes=await lerSave(page);
 const hud=page.locator('header.atlas-hud');
 await expect(hud.getByRole('button',{name:'Abrir ficha do jogador'})).toHaveText(c.nome);
 await expect(hud.getByRole('button',{name:'Voltar ao menu'})).toBeVisible();
 await expect(hud.getByRole('button',{name:/Estante de troféus/})).toBeVisible();
 await expect(hud.getByRole('progressbar')).toBeVisible();
 await expect(hud.getByRole('button',{name:/Overall/})).toBeVisible();
 expect(await hud.evaluate(el=>el.scrollWidth<=innerWidth)).toBe(true);
 const nav=page.getByRole('navigation',{name:'Atalhos da carreira'});
 const central=nav.getByRole('button',{name:'Central',exact:true});
 await central.focus();
 for(const [tecla,nome] of [['ArrowLeft','Conquistas'],['Home','Central'],['End','Conquistas'],['ArrowRight','Central'],['ArrowRight','Caixa de entrada']]){
  await page.keyboard.press(tecla);
  await expect(nav.getByRole('button',{name:nome})).toBeFocused();
 }
 await page.keyboard.press('Enter');
 await expect(page.getByRole('dialog',{name:'Caixa de entrada'})).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(nav.getByRole('button',{name:'Caixa de entrada'})).toBeFocused();
 expect((await lerSave(page)).c).toEqual(antes.c);
});
