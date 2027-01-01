import {test,expect} from '@playwright/test';
import {clubeDe,criarJogador} from '../src/jogador/rapido.js';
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
 const tela=page.locator('.pc-signature'),cards=tela.locator('.pc-envelope');
 await expect(tela.getByRole('heading',{name:'Três portas abertas.'})).toBeVisible();
 await expect(cards).toHaveCount(3);
 const nomes=await cards.locator('.pc-envelope-nome').allTextContents();
 const antes=await lerSave(page,'ajoia_rapido_v1');expect(antes.c.flags.baseEscolhida).not.toBe(true);
 for(const [i,card] of (await cards.all()).entries()){
   const nome=nomes[i];
   await expect(card.locator('.pc-envelope-lacre')).toBeVisible();
   await card.click();
   const proposta=page.getByRole('dialog',{name:'Proposta do '+nome});
   await expect(proposta).toBeVisible();
   // O save lido traz só o resumo do mundo: a mesma ficha e o mesmo código recriam as forças desta carreira, sempre sem casas decimais na tela.
   criarJogador({...antes.c,pe:'destro'});await expect(proposta.locator('.pc-forca strong')).toHaveText(String(Math.round(clubeDe(nome).forca)));
   await expect(proposta.getByRole('button',{name:'Assinar com o '+nome})).toBeEnabled();
   if(i===1)await page.keyboard.press('Escape');else await proposta.getByRole('button',{name:'Voltar à mesa'}).click();
   await expect(proposta).toHaveCount(0);await expect(card).toBeFocused();
   expect(await cards.locator('.pc-envelope-nome').allTextContents()).toEqual(nomes);
   await expect(tela.locator('.pc-cinema')).toHaveCount(0);
 }
 const depois=await lerSave(page,'ajoia_rapido_v1');expect(depois.c.flags.baseEscolhida).not.toBe(true);expect(depois.c.clubeNome).toBe(antes.c.clubeNome);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 const nome=nomes[0];
 await page.emulateMedia({reducedMotion:width===320?'reduce':'no-preference'});
 await cards.first().click();await expect(cards.first()).toHaveClass(/pc-envelope-abrindo/);
 const confirmacao=page.getByRole('dialog',{name:'Proposta do '+nome});await expect(confirmacao).toBeVisible();
 await confirmacao.getByRole('button',{name:'Assinar com o '+nome}).click();
 await expect(tela.locator('.pc-cinema')).toBeVisible();
 await expect(tela.locator('.pc-documento')).toContainText(nome);
 await expect(tela.locator('.pc-documento')).toContainText('Lucas Bravo');
 await expect(tela.locator('.pc-camisa')).toBeVisible();
 await expect(tela.locator('.pc-assinatura-nome')).toHaveText('Lucas Bravo');
 await expect(tela.locator('.pc-cinema-clube-texto strong')).toHaveText(nome);
 await expect(tela.locator('.pc-doc-dados')).toContainText(antes.evento.opcoes.find(op=>op.oferta?.clube===nome).oferta.ligaNome);
 const foto=await tela.locator('.pc-cinema-foto').evaluate(el=>getComputedStyle(el).backgroundImage);
 expect(foto).toContain('assinatura-signature');
 const arquivo=foto.match(/url\(["']?([^"')]+)["']?\)/)?.[1];expect(arquivo).toBeTruthy();
 expect(await page.evaluate(async src=>(await fetch(src)).ok,arquivo)).toBe(true);
 const limites=await tela.locator('.pc-cinema').evaluate(el=>({altura:el.getBoundingClientRect().bottom,botao:el.querySelector('.pc-pular').getBoundingClientRect().bottom}));expect(limites.botao).toBeLessThanOrEqual(limites.altura);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 if(width===320){await page.waitForTimeout(850);await expect(tela).toBeVisible();} 
 if(width===1440){await expect(tela.locator('.pc-carimbo')).toBeVisible();await expect(tela).toHaveCount(0,{timeout:7000});}else await page.getByRole('button',{name:'Entrar no clube →'}).click();
 await expect(tela).toHaveCount(0);
 const save=await lerSave(page,'ajoia_rapido_v1');expect(save.c.clubeNome).toBe(nome);expect(save.c.flags.baseEscolhida).toBe(true);
 await page.reload();await page.getByRole('button',{name:/Continuar · Lucas/}).click();await expect(tela).toHaveCount(0);
});
