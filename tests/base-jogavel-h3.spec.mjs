import {test,expect} from '@playwright/test';
import {lerSave} from './helpers/save-browser.mjs';
test.setTimeout(90000);
const URL_JOGO=process.env.AJOIA_TEST_URL||'http://127.0.0.1:4173/A-Joia/';
async function criar(page,base){
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(URL_JOGO);
 await page.getByRole('button',{name:/Começar carreira/}).click();
 await page.getByRole('textbox',{name:'Nome do atleta'}).fill('Frei');
 await page.getByRole('textbox',{name:'Número favorito'}).fill('9');
 const avancar=page.getByRole('button',{name:'Avançar →'});
 await avancar.click();await page.getByRole('button',{name:'↻ Sortear país'}).click();await avancar.click();
 await page.getByRole('button',{name:'ATA — Centroavante',exact:true}).click();await avancar.click();
 await page.getByRole('button',{name:'Abrir pacote de origem'}).click();await page.locator('.cc-carta').first().click();
 await page.getByRole('button',{name:'Abrir pacote de perfil'}).click();
 const opcao=page.getByRole('group',{name:/Começar pela base/});await expect(opcao).toBeVisible();
 if(base)await opcao.getByRole('button',{name:base}).click();
 await page.locator('.cc-carta').first().click();await expect(page.locator('.cc')).toHaveCount(0);
}
for(const width of [390,1366])test(`base jogável: avaliações, amistosos com decisão e propostas em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:844});await criar(page,'Finalização');
 const base=page.getByRole('region',{name:'Avaliações da base'});await expect(base).toContainText('etapa 1 de 3');
 for(const nome of ['Finalização','Físico','Drible']){const b=base.getByRole('button',{name:new RegExp('^'+nome)});await b.click();if(nome!=='Drible')await expect(b).toContainText('Nota');}
 await expect(base).toContainText('Amistoso 1 de 3');
 await base.getByRole('button',{name:/Partir para cima/}).click();
 await expect(base).toContainText('Amistoso 2 de 3');
 const antes=await base.locator('.base-h3-jogos li').allTextContents();
 await expect.poll(async()=>(await lerSave(page,'ajoia_rapido_v1'))?.c?.formacaoH3?.amistosos?.length).toBe(1);
 await page.reload();await page.getByRole('button',{name:/Continuar · Frei/}).click();
 await expect(base.locator('.base-h3-jogos li')).toHaveText(antes);
 await base.getByRole('button',{name:/Dominar e proteger/}).click();
 await base.getByRole('button',{name:/Decidir sozinho/}).click();
 await expect(base).toContainText('Os clubes responderam');await expect(base.getByRole('article',{name:'Relatório do observador'})).toBeVisible();
 await expect(base.locator('.base-h3-clubes li')).toHaveCount(3);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 if(process.env.CAPTURA)await page.screenshot({path:`${process.env.CAPTURA}/base-${width}.png`,fullPage:true,animations:'disabled'});
 await expect(page.locator('.pc-envelope')).toHaveCount(3);
 const clube=await page.locator('.pc-envelope-nome').first().textContent();await page.locator('.pc-envelope').first().click();
 await page.getByRole('dialog',{name:'Proposta do '+clube}).getByRole('button',{name:'Assinar com o '+clube}).click();
 await Promise.any([page.getByRole('button',{name:'Entrar no clube →'}).click({timeout:3000}),expect(page.locator('.pc')).toHaveCount(0,{timeout:8000})]);
 await expect(base).toHaveCount(0);
 await expect.poll(async()=>(await lerSave(page,'ajoia_rapido_v1'))?.c?.clubeNome).toBe(clube);
});
test('início direto continua sem a etapa da base',async({page})=>{
 await page.setViewportSize({width:390,height:844});await criar(page,null);
 await expect(page.locator('.pc-envelope')).toHaveCount(3);await expect(page.getByRole('region',{name:'Avaliações da base'})).toHaveCount(0);
});
