import {test,expect} from '@playwright/test';
const url='http://127.0.0.1:4173/A-Joia/';
for(const [tipo,alvo] of [['css',/ModoExpressAnual-.*\.css/],['js',/ModoExpressAnual-.*\.js/]])test(`página antiga após publicação (${tipo}): avisa e atualiza sem perder dados`,async({page})=>{
 await page.goto(url);await page.evaluate(()=>localStorage.setItem('zz_prova','guardado'));
 await page.route(alvo,r=>r.fulfill({status:404,body:'nao existe'}));
 await page.getByRole('button',{name:/Modo Express/}).first().click();
 await expect(page.getByRole('heading',{name:'Saiu uma versão nova do jogo'})).toBeVisible();await expect(page.getByText(/O jogo travou/)).toHaveCount(0);
 await page.unroute(alvo);await page.getByRole('button',{name:'Atualizar e continuar'}).click();
 await page.getByRole('button',{name:/Modo Express/}).first().click();await expect(page.locator('.pa-criacao')).toBeVisible();
 expect(await page.evaluate(()=>localStorage.getItem('zz_prova'))).toBe('guardado');
});
