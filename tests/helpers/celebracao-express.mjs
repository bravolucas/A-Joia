import {expect} from '@playwright/test';
/** Espera a temporada terminar de ser mostrada; se houver festa, clica para pular. */
export async function dispensarCelebracaoExpress(page){
 const livre=page.locator('.pa-moldura[aria-busy="false"]'),festa=page.locator('.pa-festa,.pa-cena,.pa-transf');
 await expect.poll(async()=>{if(await festa.count())await festa.first().click({timeout:1000}).catch(()=>{});return livre.count();},{timeout:30000}).toBe(1);
 await expect(festa).toHaveCount(0);
}
