import {test,expect} from '@playwright/test';
import {lerSave} from './helpers/save-browser.mjs';
const url=process.env.AJOIA_TEST_URL||'http://127.0.0.1:4173/A-Joia/';
for(const width of [320,390,1440])test(`Vestiário Signature: primeiro armário e objetos em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(url);
 await page.getByRole('button',{name:/Começar carreira/}).click();
 await page.getByRole('textbox',{name:'Nome do atleta'}).fill('Lucas Bravo');
 await page.getByRole('button',{name:/^Canhoto/}).click();
 await page.getByRole('button',{name:'Avançar →'}).click();await page.getByRole('button',{name:'Avançar →'}).click();
 await page.getByRole('button',{name:'ATA — Centroavante'}).click();await page.getByRole('button',{name:'Avançar →'}).click();
 await page.getByRole('button',{name:'Abrir pacote de origem'}).click();await page.locator('.cc-carta').first().click();
 await page.getByRole('button',{name:'Abrir pacote de perfil'}).click();await page.locator('.cc-carta').first().click();
 const card=page.locator('.pc-envelope').first(),nome=await card.locator('.pc-envelope-nome').textContent();
 await card.click();await page.getByRole('button',{name:'Assinar com o '+nome}).click();
 await page.getByRole('button',{name:'Entrar no clube →'}).click();
 const escolha=page.getByRole('dialog',{name:/Sua camisa/});await expect(escolha).toBeVisible();
 const botao=escolha.getByRole('button',{name:/^Escolher camisa /}).first(),numero=Number(await botao.textContent());
 expect(numero).toBeGreaterThan(0);await botao.click();
 const plano=page.getByRole('dialog',{name:/Seu espaço/});await expect(plano).toBeVisible();
 await plano.getByRole('button',{name:/Conquistar a titularidade/}).click();
 const cena=page.getByRole('dialog',{name:'Primeiro dia no clube'});await expect(cena).toBeVisible();
 await expect(cena.getByRole('img',{name:`Camisa ${numero} de Lucas Bravo no ${nome}`})).toBeVisible();
 await expect(cena.locator('.vs-camisa feDisplacementMap')).toHaveCount(1);
 await expect(cena.locator('.vs-placa')).toContainText('BRAVO');await expect(cena.locator('.vs-placa')).toContainText(String(numero));
 await expect.poll(()=>cena.locator('.vs-foto').evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
 const antes=await lerSave(page);expect(antes.c.camisas.clubes[nome].numero).toBe(numero);expect(antes.c.jornada.espacoClubes[nome].plano).toBe('competir');
 const detalhes=cena.locator('.vs-consulta');
 for(const [id,esperado] of [['camisa',nome],['prancheta','Conquistar a titularidade'],['chuteiras','Canhoto'],['celular',antes.c.jornada.mentor.nome],['bolsa','Primeiro contrato']]){
  const alvo=cena.getByRole('button',{name:'Examinar '+id,exact:true});
  if(width<760)await cena.getByRole('navigation',{name:'Objetos do vestiário'}).getByRole('button',{name:new RegExp('^'+id+'$','i')}).click();else await alvo.click();
  await expect(alvo).toHaveAttribute('aria-pressed','true');await expect(detalhes).toContainText(esperado);
  await cena.getByRole('button',{name:'Fechar detalhes'}).click();await expect(alvo).toHaveAttribute('aria-pressed','false');
 }
 const depois=await lerSave(page);expect(depois.c.camisas).toEqual(antes.c.camisas);expect(depois.c.jornada).toEqual(antes.c.jornada);
 expect(await cena.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 if(width===320){await cena.getByRole('button',{name:/Pular apresentação/}).click();}
 else if(width===390){await cena.getByRole('navigation',{name:'Objetos do vestiário'}).getByRole('button',{name:'Camisa'}).click();await page.keyboard.press('Escape');await expect(cena).toBeVisible();await page.keyboard.press('Escape');}
 else await cena.getByRole('button',{name:/Entrar na temporada/}).click();
 await expect(cena).toHaveCount(0);
 await page.reload();await page.getByRole('button',{name:/Continuar · Lucas/}).click();await expect(cena).toHaveCount(0);
 expect((await lerSave(page)).c.numero).toBe(numero);
});
