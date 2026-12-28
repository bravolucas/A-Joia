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
 await expect(markers).toHaveCount(15);await expect(avancar).toBeDisabled();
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
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await avancar.click();
 await expect(tela).toHaveCount(0);
 await expect(page.locator('.cc-signature')).toHaveCount(0);
 await page.getByRole('button',{name:'← Voltar'}).click();
 await expect(tela.getByRole('button',{name:'GOL — Goleiro'})).toHaveAttribute('aria-pressed','true');
});
