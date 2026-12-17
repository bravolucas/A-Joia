import {test,expect} from '@playwright/test';
import {existsSync} from 'node:fs';
import {POSES_OBRIGATORIAS} from '../src/comum/identidadesCinematicas.js';
const modelos=Array.from({length:10},(_,i)=>'modelo-'+String(i+1).padStart(2,'0'));
const completo=m=>POSES_OBRIGATORIAS.every(p=>existsSync(new URL('../arte/jornada/personagens/identidades/'+m+'/'+p+'.webp',import.meta.url)));
const url='http://127.0.0.1:4173/A-Joia/';
for(const width of [320,390,1366])test('galeria completa de dez atletas em '+width+'px',async({page})=>{
 test.setTimeout(120000);
 const esperados=modelos.filter(completo);
 if(process.env.AJOIA_EXIGIR_DEZ_MODELOS==='1')expect(esperados).toEqual(modelos);
 test.skip(!esperados.length,'Sem pacote de identidades integrado');
 await page.setViewportSize({width,height:850});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(url);await page.getByRole('button',{name:/Modo Express/}).click();
 await page.getByText('Personalizar aparência',{exact:true}).click();
 const grupo=page.getByRole('group',{name:'Galeria de identidades'});
 const select=page.getByLabel('Identidade do atleta');
 const preview=page.locator('.retrato-aparencia-completo');
 await expect(grupo.locator('button[data-identidade]')).toHaveCount(esperados.length+1);
 const fotos=new Set();
 for(const modelo of ['a',...esperados]){
  const botao=grupo.locator('button[data-identidade="'+modelo+'"]');
  await botao.click();await expect(botao).toHaveAttribute('aria-pressed','true');
  await expect(select).toHaveValue(modelo);await expect(preview).toHaveAttribute('data-modelo',modelo);
  const img=botao.locator('img');
  await expect.poll(()=>img.evaluate(el=>el.complete&&el.naturalWidth===720&&el.naturalHeight===768)).toBe(true);
  const src=await img.getAttribute('src');expect(src).toBeTruthy();expect(fotos.has(src)).toBe(false);fotos.add(src);
 }
 if(esperados.length===10){
  await select.selectOption('modelo-08');
  await page.getByLabel('Cor do cabelo').selectOption('ruivo');
  await expect(preview).toHaveAttribute('data-cabelo','ruivo');
  await expect(preview).toHaveAttribute('data-cabelo-status','adaptado',{timeout:15000});
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(erros).toEqual([]);
});
