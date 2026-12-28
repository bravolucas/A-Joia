import {test,expect} from '@playwright/test';
import {ORIGENS_RAPIDO} from '../src/jogador/rapido.js';
for(const width of [320,390,1440])test(`Signature origem: cartas e sorteio em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{Math.random=()=>0;});
 await page.goto(process.env.AJOIA_TEST_URL||'http://127.0.0.1:4173/A-Joia/');
 await page.getByRole('button',{name:/Começar carreira/}).click();await page.getByRole('textbox',{name:'Nome do atleta'}).fill('Lucas Bravo');
 await page.getByRole('button',{name:'Avançar →'}).click();await page.getByRole('button',{name:'Avançar →'}).click();
 await page.getByRole('button',{name:'ATA — Centroavante'}).click();await page.getByRole('button',{name:'Avançar →'}).click();
 const tela=page.locator('.cc-signature[data-passo="3"]'),cartas=tela.getByRole('group',{name:'Origens disponíveis'}).getByRole('button');
 await expect(tela).toBeVisible();await tela.getByRole("button",{name:"Abrir pacote de origem"}).click();await expect(cartas).toHaveCount(3);
 await expect(tela.getByRole('heading',{name:'Toda joia tem uma origem'})).toBeVisible();
 const conferir=async()=>{
  const nomes=await cartas.locator('h2').allTextContents();expect(new Set(nomes).size).toBe(3);
  for(const card of await cartas.all()){
   const nome=await card.locator('h2').textContent(),dados=ORIGENS_RAPIDO.find(o=>o.nome===nome);
   await expect(card.locator('.cc-origem-desc')).toHaveText(dados.desc);
   await expect(card.locator('.cc-origem-perk')).toContainText(dados.perk);
   const href=await card.locator('svg image').getAttribute('href');expect(await page.evaluate(async x=>(await fetch(x)).ok,href)).toBe(true);
  }
  return nomes;
 };
 const iniciais=await conferir();
 const sortear=tela.getByRole('button',{name:/Novas opções/});
 for(let i=3;i>0;i--){
  await expect(tela.locator('.cc-origem-fichas [data-disponivel="true"]')).toHaveCount(i);
  const antes=await cartas.locator('h2').allTextContents();await sortear.click();const depois=await conferir();
  expect(depois.every(n=>!antes.includes(n))).toBe(true);
  if(i===3)await expect(tela.locator('[data-cena="signature-origem-prodigio"]')).toBeVisible();
 }
 await expect(sortear).toBeDisabled();
 const ultimas=await cartas.locator('h2').allTextContents();expect(ultimas).not.toEqual(iniciais);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await cartas.first().click();await expect(page.getByRole('heading',{name:'Qual é o seu jeito de jogar?'})).toBeVisible();
 await expect(page.locator('.cc-signature[data-passo="4"]')).toBeVisible();await page.getByRole('button',{name:'Abrir pacote de perfil'}).click();await expect(page.locator('.cc-carta')).toHaveCount(3);
 await page.getByRole('button',{name:'← Voltar'}).click();
 expect(await cartas.locator('h2').allTextContents()).toEqual(ultimas);await expect(sortear).toBeDisabled();
 await expect(cartas.first()).toHaveAttribute('aria-pressed','true');
});
