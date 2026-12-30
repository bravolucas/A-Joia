import {test,expect} from '@playwright/test';
import {instalarSave} from './helpers/save-browser.mjs';
import {SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
import {CLUBES_EXPRESS,LIGAS_EXPRESS} from '../src/jogador/express/catalogoExpress.js';
import {NACIONALIDADES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {criarTreinadorExpress} from '../src/jogador/express/carreira.js';
const cat={clubes:CLUBES_EXPRESS,ligas:LIGAS_EXPRESS,posicoes:[],anoInicio:2026,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
test('técnico sem propostas estuda um ano e volta a escolher clube',async({page})=>{
 const e=criarTreinadorExpress({codigo:'estudo-tela',nome:'Técnico Teste',nac:'BRA'},cat),estado={...e,tecnicoExpress:{...e.tecnicoExpress,reputacao:25,demitido:true,desempregado:true,origem:'express-jogador',ofertas:[],ofertasSelecao:[]}};
 await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,estado,SAVE_EXPRESS_ANUAL);await page.reload();
 await page.getByRole('button',{name:/Técnico Teste/i}).first().click();
 await expect(page.getByRole('heading',{name:'Nenhuma proposta'})).toBeVisible();
 await page.locator('.pa-carta-clube').filter({hasText:'Estudar'}).click();
 await expect(page.getByRole('heading',{name:'De volta ao mercado'})).toBeVisible({timeout:15000});
 await expect(page.locator('.pa-carta-clube').filter({hasText:'Treinar o'}).nth(1)).toBeVisible();
 await expect(page.getByText('Ano de estudo',{exact:true})).toBeVisible();
});
