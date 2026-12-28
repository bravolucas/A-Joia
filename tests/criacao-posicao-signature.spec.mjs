import {test,expect} from '@playwright/test';
for(const width of [320,390,1440])test(`Signature posição em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(process.env.AJOIA_TEST_URL||'http://127.0.0.1:4173/A-Joia/');
 await page.getByRole('button',{name:/Começar carreira/}).click();
 await page.getByRole('textbox',{name:'Nome do atleta'}).fill('Lucas Bravo');
 await page.getByRole('button',{name:'Avançar →'}).click();
 await page.getByRole('button',{name:'Avançar →'}).click();
 const tela=page.locator('.cc-signature[data-passo="2"]');
 const markers=tela.getByRole('group',{name:'Campo de posições'}).getByRole('button');
 const avancar=tela.getByRole('button',{name:'Avançar →'});
 await expect(tela.getByRole('heading',{name:'Onde você decide o jogo?'})).toBeVisible();
 await expect(markers).toHaveCount(14);await expect(tela.getByRole('button',{name:/SA — Segundo atacante/})).toHaveCount(0);await expect(avancar).toBeDisabled();
 const meia=tela.getByRole('button',{name:'MEI — Meia'});
 await meia.hover();await expect(meia).toHaveAttribute('data-preview','true');
 await expect(tela.getByRole('heading',{name:'Meia',exact:true})).toBeVisible();
 await expect(avancar).toBeDisabled();await expect(meia).toHaveAttribute('aria-pressed','false');
 await page.mouse.move(0,0);await expect(tela.getByRole('heading',{name:'O campo espera por você'})).toBeVisible();
 await meia.click();await expect(meia).toHaveAttribute('aria-pressed','true');
 await tela.getByRole('button',{name:'GOL — Goleiro'}).hover();
 await expect(meia).toHaveAttribute('aria-pressed','true');await expect(tela.getByRole('heading',{name:'Goleiro',exact:true})).toBeVisible();
 await page.mouse.move(0,0);await expect(tela.getByRole('heading',{name:'Meia',exact:true})).toBeVisible();
 for(const marcador of await markers.all()){
   await marcador.click();await expect(marcador).toHaveAttribute('aria-pressed','true');
   await expect(tela.locator('.cc-tatica-marcador[aria-pressed="true"]')).toHaveCount(1);
   await expect(avancar).toBeEnabled();
 }
 await tela.getByRole('button',{name:'ATA — Centroavante'}).click();
 await expect(tela.getByRole('heading',{name:'Centroavante'})).toBeVisible();
 await expect(tela.locator('.cc-tatica-decisao')).toContainText('No pênalti');
 await tela.getByRole('button',{name:'↻ Sortear posição'}).click();
 await expect(tela.getByRole('button',{name:'ATA — Centroavante'})).toHaveAttribute('aria-pressed','false');
 await tela.getByRole('button',{name:'GOL — Goleiro'}).click();
 await expect(tela.locator('.cc-tatica-decisao')).toContainText('Defendendo o gol');
 await expect(tela.locator('.cc-tatica-retrato img')).toHaveAttribute('src',/goleiro-tatico/);
 await expect(tela.getByRole('button',{name:'GOL — Goleiro'}).locator('img')).toHaveAttribute('src',/goleiro-tatico/);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await avancar.click();
 await expect(tela).toHaveCount(0);
 await expect(page.locator('.cc-signature[data-passo="3"]')).toBeVisible();
 await page.getByRole('button',{name:'← Voltar'}).click();
 await expect(tela.getByRole('button',{name:'GOL — Goleiro'})).toHaveAttribute('aria-pressed','true');
});
test('Signature posição: toque confirma sem hover em touchscreen',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{
  const page=await ctx.newPage();await page.goto(process.env.AJOIA_TEST_URL||'http://127.0.0.1:4173/A-Joia/');
  await page.getByRole('button',{name:/Começar carreira/}).tap();await page.getByRole('textbox',{name:'Nome do atleta'}).fill('Lucas Bravo');
  await page.getByRole('button',{name:'Avançar →'}).tap();await page.getByRole('button',{name:'Avançar →'}).tap();
  const tela=page.locator('.cc-signature[data-passo="2"]');
  const goleiro=tela.getByRole('button',{name:'GOL — Goleiro'});
  await goleiro.tap();await expect(goleiro).toHaveAttribute('aria-pressed','true');
  const ata=tela.getByRole('button',{name:'ATA — Centroavante'});
  await ata.tap();await expect(ata).toHaveAttribute('aria-pressed','true');await expect(goleiro).toHaveAttribute('aria-pressed','false');
  await expect(tela.getByRole('heading',{name:'Centroavante'})).toBeVisible();
 }finally{await ctx.close();}
});
