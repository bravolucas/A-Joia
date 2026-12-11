import {test,expect} from '@playwright/test';
const base=process.env.AJOIA_PREVIEW_URL||'http://127.0.0.1:4173';
for(const width of [390,1366]){
 test('Diamond: menu real, opt-in e viewport '+width,async({page},info)=>{
  const erros=[];page.on('pageerror',e=>erros.push(e.message));
  await page.setViewportSize({width,height:width===390?844:900});
  await page.goto(base+'/?visualDiamond=1');
  await expect(page.locator('.menu-grade')).toBeVisible({timeout:30000});
  await expect(page.locator('html')).toHaveAttribute('data-diamond-preview','1');
  await expect(page.locator('html')).toHaveAttribute('data-visual','diamante');
  for(const modo of ['express','treinador']){
   const card=page.locator('.menu-modo[data-modo="'+modo+'"] button.menu-modo-entrada');
   await expect(card).toBeVisible();
   const b=await card.boundingBox();expect(b.height).toBeGreaterThanOrEqual(44);
  }
  await page.evaluate(()=>document.fonts.ready);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
  await page.screenshot({path:info.outputPath('diamond-'+width+'.png'),fullPage:true,animations:'disabled'});
  await page.goto(base+'/');
  await expect(page.locator('.menu-grade')).toBeVisible();
  await expect(page.locator('html')).not.toHaveAttribute('data-diamond-preview','1');
  await page.screenshot({path:info.outputPath('original-'+width+'.png'),fullPage:true,animations:'disabled'});
  expect(erros).toEqual([]);
 });
}
