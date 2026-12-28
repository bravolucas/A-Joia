import {test,expect} from '@playwright/test';
import {clubeDe} from '../src/jogador/rapido.js';
import {lerSave} from './helpers/save-browser.mjs';
for(const width of [320,390,1440])test(`Signature primeiro clube: propostas e contrato em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(process.env.AJOIA_TEST_URL||'http://127.0.0.1:4173/A-Joia/');
 await page.getByRole('button',{name:/Começar carreira/}).click();
 await page.getByRole('textbox',{name:'Nome do atleta'}).fill('Lucas Bravo');
 await page.getByRole('button',{name:'Avançar →'}).click();await page.getByRole('button',{name:'Avançar →'}).click();
 await page.getByRole('button',{name:'ATA — Centroavante'}).click();await page.getByRole('button',{name:'Avançar →'}).click();
 await page.getByRole('button',{name:'Abrir pacote de origem'}).click();await page.locator('.cc-carta').first().click();
 await page.getByRole('button',{name:'Abrir pacote de perfil'}).click();await page.locator('.cc-carta').first().click();
 const tela=page.locator('.pc-signature'),cards=tela.locator('.pc-proposta');
 await expect(tela.getByRole('heading',{name:'Propostas recebidas'})).toBeVisible();
 await expect(cards).toHaveCount(3);
 for(const card of await cards.all()){
   const nome=await card.locator('h2').textContent();
   await expect(card.locator('.pc-forca strong')).toHaveText(String(clubeDe(nome).forca));
   await expect(card.getByRole('button',{name:'Assinar com o '+nome})).toBeEnabled();
   await expect(card.locator('.pc-escudo')).toBeVisible();
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 const nome=await cards.first().locator('h2').textContent();
 await page.emulateMedia({reducedMotion:'no-preference'});
 await cards.first().getByRole('button',{name:'Assinar com o '+nome}).click();
 await expect(tela.locator('.pc-cinema')).toBeVisible();
 await expect(tela.locator('.pc-documento')).toContainText(nome);
 await expect(tela.locator('.pc-documento')).toContainText('Lucas Bravo');
 await expect(tela.locator('.pc-camisa')).toBeVisible();
 const limites=await tela.locator('.pc-cinema').evaluate(el=>({altura:el.getBoundingClientRect().bottom,botao:el.querySelector('.pc-pular').getBoundingClientRect().bottom}));expect(limites.botao).toBeLessThanOrEqual(limites.altura);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole('button',{name:'Entrar no clube →'}).click();
 await expect(tela).toHaveCount(0);
 const save=await lerSave(page,'ajoia_rapido_v1');expect(save.c.clubeNome).toBe(nome);expect(save.c.flags.baseEscolhida).toBe(true);
});
