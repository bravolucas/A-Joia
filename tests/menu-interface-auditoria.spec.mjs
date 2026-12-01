import {test,expect} from '@playwright/test';
for(const width of [320,390,1366])test(`menu inicial: ritmo acessível e navegação sem overflow em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:850});
 await page.emulateMedia({reducedMotion:'reduce'});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto('http://127.0.0.1:4173/A-Joia/');
 const grupo=page.getByRole('radiogroup',{name:'Escolha o seu ritmo'});
 const radios=grupo.getByRole('radio');
 await expect(radios).toHaveCount(3);
 await expect(radios.nth(1)).toHaveAttribute('aria-checked','true');
 await radios.nth(1).focus();
 await page.keyboard.press('ArrowDown');
 await expect(radios.nth(2)).toBeFocused();
 await expect(radios.nth(2)).toHaveAttribute('aria-checked','true');
 await page.keyboard.press('ArrowDown');
 await expect(radios.first()).toBeFocused();
 await expect(radios.first()).toHaveAttribute('aria-checked','true');
 await page.keyboard.press('End');
 await expect(radios.last()).toBeFocused();
 await page.keyboard.press('Home');
 await expect(radios.first()).toBeFocused();
 await expect(grupo.locator('[role="radio"][tabindex="0"]')).toHaveCount(1);
 await page.keyboard.press('Tab');
 await expect(page.getByRole('button',{name:'Começar carreira'})).toBeFocused();
 const destinos=page.locator('.inicio-destino');
 await expect(destinos).toHaveCount(3);
 for(const destino of await destinos.all()){
  await expect(destino).toBeVisible();
  expect((await destino.boundingBox()).height).toBeGreaterThanOrEqual(76);
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 expect(erros).toEqual([]);
});
