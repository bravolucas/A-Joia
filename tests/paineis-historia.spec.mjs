import {test,expect} from '@playwright/test';
import {build} from 'esbuild';
import {resolve} from 'node:path';
let js,css;
test.beforeAll(async()=>{
 const out=await build({entryPoints:[resolve('tests/fixtures/paineis-historia.jsx')],bundle:true,write:false,platform:'browser',format:'iife',outdir:'out-auditoria-paineis',logLevel:'silent'});
 js=out.outputFiles.find(f=>f.path.endsWith('.js'))?.text;
 css=out.outputFiles.find(f=>f.path.endsWith('.css'))?.text;
 if(!js||!css)throw Error('Bundle ou estilos indisponíveis');
});
const html='<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;background:#101b30;color:#edf5ff;font:16px system-ui,sans-serif}main{max-width:1000px;margin:0 auto;padding:12px}nav{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}button,select{font:inherit}button{cursor:pointer}button:disabled{cursor:default}.ct-primary{padding:12px;background:#2865a7;border:1px solid #77a8e2;border-radius:8px;color:white}select{max-width:100%}</style></head><body><div id="root"></div></body></html>';
async function semOverflow(page,region){
 await expect(region).toBeVisible();
 const d=await region.evaluate(e=>({panel:e.scrollWidth-e.clientWidth,doc:document.documentElement.scrollWidth-innerWidth}));
 expect(d.panel).toBeLessThanOrEqual(1);expect(d.doc).toBeLessThanOrEqual(1);
}
for(const width of [320,390,1366]){
 test('painéis reais de História — '+width+'px',async({page},testInfo)=>{
  await page.setViewportSize({width,height:width>500?900:844});
  const erros=[];page.on('pageerror',e=>erros.push(e.message));
  await page.setContent(html);
  await page.addStyleTag({content:css});await page.addScriptTag({content:js});
  const partida=page.getByRole('region',{name:'Comando da partida História'});
  await semOverflow(page,partida);
  await expect(partida.getByText(/0′ \/ 90′/)).toBeVisible();
  await partida.getByRole('button',{name:'Atacar',exact:true}).click();
  await expect(partida.getByRole('button',{name:'Atacar',exact:true})).toHaveAttribute('aria-pressed','true');
  await partida.getByLabel('Retirar').selectOption('9');
  await partida.getByLabel('Colocar').selectOption('r0');
  await partida.getByRole('button',{name:'Confirmar substituição'}).click();
  await partida.getByRole('button',{name:/Simular até 15/}).click();
  await expect(partida.getByText(/15′ \/ 90′/)).toBeVisible();
  await expect(partida.locator('.hpm-duas li').filter({hasText:'Atacante reserva'})).toBeVisible();
  await expect(partida.locator('.hpm-duas li').filter({hasText:'Atacante titular'})).toHaveCount(0);
  const antes=await partida.locator('.hpm-placar strong').innerText();
  await page.getByRole('button',{name:'Serializar sessão de teste'}).click();
  await expect(partida.locator('.hpm-placar strong')).toHaveText(antes);
  await semOverflow(page,partida);
  await page.screenshot({path:testInfo.outputPath('partida-'+width+'.png'),fullPage:true});
  await page.getByRole('button',{name:'Médico',exact:true}).click();
  const medico=page.getByRole('region',{name:'Departamento médico'});
  await semOverflow(page,medico);
  await expect(medico.getByText('1 desfalque',{exact:true})).toBeVisible();
  await expect(medico.getByText('Retorno gradual ao ritmo')).toBeVisible();
  await medico.getByLabel('Intensidade do treinamento').selectOption('intenso');
  await expect(medico.getByText(/Maior prontidão tática temporária/)).toBeVisible();
  await page.screenshot({path:testInfo.outputPath('medico-'+width+'.png'),fullPage:true});
  await page.getByRole('button',{name:'Pênaltis',exact:true}).click();
  const ordem=page.getByRole('region',{name:'Ordem dos cobradores'});
  await semOverflow(page,ordem);
  const primeiro=await ordem.locator('li strong').first().innerText(),segundo=await ordem.locator('li strong').nth(1).innerText();
  await expect(ordem.getByRole('button',{name:'Subir '+primeiro,exact:true})).toBeDisabled();
  await ordem.getByRole('button',{name:'Subir '+segundo,exact:true}).click();
  await expect(ordem.locator('li strong').first()).toHaveText(segundo);
  await page.screenshot({path:testInfo.outputPath('ordem-'+width+'.png'),fullPage:true});
  await ordem.getByRole('button',{name:/Confirmar ordem e simular/}).click();
  const resultado=page.getByRole('region',{name:'Resultado individual dos pênaltis'});
  await semOverflow(page,resultado);
  await expect(resultado.getByText(/venceu a disputa/)).toBeVisible();
  expect(await resultado.locator('[data-resultado]').count()).toBeGreaterThan(0);
  await page.screenshot({path:testInfo.outputPath('penaltis-'+width+'.png'),fullPage:true});
  expect(erros).toEqual([]);
 });
}
