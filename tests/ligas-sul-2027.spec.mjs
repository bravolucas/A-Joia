import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
import {POSICOES} from '../src/dados/data.js';
import {CLUBES_EXPRESS,LIGAS_EXPRESS} from '../src/jogador/express/catalogoExpress.js';
import {criarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {LIGAS_SUL_2027} from '../src/dados/ligasSul2027.js';
for(const [id,{nac,nome,copa}] of Object.entries(LIGAS_SUL_2027)){
 for(const width of [1366,390])test(id+' • escolha, temporada e retorno '+width,async({page})=>{
  await page.setViewportSize({width,height:844});
  const s=criarCarreiraExpress({nome:'Teste Sul',nac,posicao:'ATA',codigo:'sul-'+nac,fluxoDireto:true,experiencia:3},
    {clubes:CLUBES_EXPRESS,ligas:LIGAS_EXPRESS,posicoes:POSICOES,anoInicio:2027});
  await page.goto('http://127.0.0.1:4173/A-Joia/');
  await instalarSave(page,s,SAVE_EXPRESS_ANUAL);
  const abrir=async()=>{await page.reload();await page.getByRole('button',{name:/Modo Express.*Teste Sul/i}).click();};
  await abrir();
  const cards=page.locator('.pa-cartas .ex-oferta');
  await expect(cards).toHaveCount(3);
  await expect(cards.first()).toContainText(nome);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await cards.first().click();
  const ler=()=>lerSave(page,SAVE_EXPRESS_ANUAL);
  await expect.poll(async()=>(await ler()).temporadas.length).toBe(1);
  const temporada=(await ler()).temporadas[0];
  expect(temporada.ligaId).toBe(id);
  expect(temporada.campanhas.some(t=>t.nome===copa)).toBe(true);
  await abrir();
  expect((await ler()).temporadas).toEqual([temporada]);
 });
}
