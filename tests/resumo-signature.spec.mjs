import {test,expect} from '@playwright/test';
import {criarJogador,jogarTemporada,fecharTemporada} from '../src/jogador/rapido.js';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';

test.setTimeout(90000);
function temporada(){
  const atleta=criarJogador({nome:'Lucas Bravo',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',pe:'destro',numero:9,ritmo:'normal',codigo:'RESUMO-SIG'});
  atleta.flags.baseEscolhida=true;
  atleta.clubeNome=atleta.primeiroClube='Santos';
  atleta.contrato={clube:'Santos',anos:3,restantes:3,salario:1000,multa:30000};
  const r=jogarTemporada(atleta);
  const {c,card}=fecharTemporada(r.c,r.card);
  c.desafioAno=c.ano;
  return {c,card};
}
async function abrir(page,estado){
  await page.goto('http://127.0.0.1:4173/A-Joia/');
  await instalarSave(page,{v:1,auto:false,...estado});
  await page.reload();
  await page.getByRole('button',{name:/Continuar · Lucas Bravo/}).click();
  await page.evaluate(()=>document.fonts.ready);
}
for(const width of [1366,390,320])test('Última temporada na Central '+width,async({page})=>{
  await page.setViewportSize({width,height:width===320?568:width===390?844:768});
  await page.emulateMedia({reducedMotion:'reduce'});
  const {c,card}=temporada();
  await abrir(page,{etapa:'evento',c,ultimo:card});
  const compacto=page.getByRole('group',{name:'Resumo da temporada '+card.ano});
  await expect(compacto).toBeVisible({timeout:25000});
  await expect(compacto.locator("dd")).toHaveText([String(card.jogos),String(card.gols),String(card.assist),/OVR|[0-9=]/]);
  const detalhes=compacto.getByRole('button',{name:/Toque para ver os detalhes/});
  await detalhes.click();
  const modal=page.getByRole('dialog',{name:'Temporada '+card.ano});
  await expect(modal).toBeVisible();
  await expect(modal).toContainText(card.clube);
  await expect(modal.locator(".rsg-equipe .truncate").first()).toBeVisible();
  expect(await modal.locator(".rsg-equipe .truncate").evaluateAll(rows=>rows.every(e=>e.scrollWidth<=e.clientWidth+1))).toBe(true);
  await page.mouse.move(0,0);
  if(process.env.FOTO&&width!==320)await page.screenshot({path:'/mnt/data/Temporada-'+process.env.FOTO+'-'+width+'.png',animations:'disabled'});
  expect(await modal.locator('.jr-gaveta-corpo').evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(modal).toHaveCount(0);
  await expect(detalhes).toBeFocused();
  expect((await lerSave(page)).c.ano).toBe(c.ano);
});
test('Save antigo abre o resumo e continua a carreira',async({page})=>{
  await page.setViewportSize({width:360,height:720});
  const {c,card}=temporada();
  await abrir(page,{etapa:'resumo',c,card});
  const btn=page.getByRole('button',{name:'Continuar',exact:true});
  await expect(btn).toBeVisible({timeout:25000});
  await btn.click();
  await expect.poll(async()=>(await lerSave(page)).etapa).not.toBe('resumo');
  expect((await lerSave(page)).c.ano).toBe(c.ano);
});
