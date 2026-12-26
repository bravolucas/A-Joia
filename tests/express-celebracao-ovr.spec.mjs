import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {CLUBES,LIGAS,POSICOES,NACIONALIDADES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {dispensarCelebracaoExpress} from './helpers/celebracao-express.mjs';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2026,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
const url='http://127.0.0.1:4173/A-Joia/';
const criar=(codigo)=>criarCarreiraExpress({codigo,nome:'Atleta Celebração',nac:'ARG',posicao:'LD',fluxoDireto:true,experiencia:3,numero:23},cat);
const abrir=page=>page.getByRole('button',{name:/Modo Express.*Atleta Celebração/}).click();
async function iniciar(page,inicial,clube){
 await page.goto(url);await instalarSave(page,inicial,SAVE_EXPRESS_ANUAL);await page.reload();await abrir(page);
 await page.locator('.ex-oferta').filter({hasText:clube}).first().click();
}
const inicial=criar('validacao-independente-v3-2'),clube=inicial.ofertas[2].clube;
const campeao=avancarCarreiraExpress(inicial,{tipo:'clube-e-simular',clube},cat).temporadas.at(-1);
for(const width of [320,390,1366])test('festa mostra todas as taças, some sozinha e não volta ao recarregar '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:width===320?568:850});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 expect(campeao.titulos.length).toBeGreaterThanOrEqual(2);
 await iniciar(page,inicial,clube);
 const festa=page.locator('.pa-festa');
 await expect(festa).toBeVisible();await expect(festa).toContainText('CAMPEÃO!');
 for(const t of campeao.titulos)await expect(festa).toContainText(t.nome);
 await expect(festa.locator('.pa-festa-item')).toHaveCount(campeao.titulos.length+campeao.premios.length);
 await expect(festa).toHaveCount(0,{timeout:6000});
 for(const t of campeao.titulos)await expect(page.locator('.pa-lado .pa-vitrine').getByRole('img',{name:t.nome})).toBeVisible();
 expect((await lerSave(page,SAVE_EXPRESS_ANUAL)).temporadas).toHaveLength(1);
 await page.reload();await abrir(page);
 await expect(page.getByRole('region',{name:'Decisão da temporada'})).toBeVisible();await expect(festa).toHaveCount(0);
 expect(erros).toEqual([]);
});
test('clicar na festa pula direto para a próxima decisão',async({page})=>{
 await iniciar(page,inicial,clube);const festa=page.locator('.pa-festa');await expect(festa).toBeVisible();
 await festa.click();await expect(festa).toHaveCount(0,{timeout:700});
 await expect(page.locator('.pa-carta:not([disabled])').first()).toBeVisible();
});
test('taças repetidas ficam empilhadas, com número, e se abrem no foco',async({page})=>{
 const card=(i,titulos)=>({...campeao,ano:2026+i,idade:16+i,titulos,premios:[],campanhas:[]});
 const liga={tipo:'liga',nome:'Brasileirão'},copa={tipo:'copa',nome:'Copa do Brasil'};
 const s={...avancarCarreiraExpress(inicial,{tipo:'clube-e-simular',clube},cat)};
 s.temporadas=[card(0,[liga]),card(1,[liga,copa]),card(2,[liga]),card(3,[])];s.ano=2030;s.perfil={...s.perfil,idade:20};
 await page.setViewportSize({width:1366,height:850});await page.goto(url);await instalarSave(page,s,SAVE_EXPRESS_ANUAL);await page.reload();await abrir(page);
 const pilha=page.locator('.pa-lado').getByRole('img',{name:'Brasileirão, 3 vezes'});
 await expect(pilha.locator('.pa-pilha-item')).toHaveCount(3);await expect(pilha.locator('.pa-pilha-numero')).toHaveText('3');
 const antes=(await pilha.boundingBox()).width;await pilha.focus();
 await expect.poll(async()=>(await pilha.boundingBox()).width).toBeGreaterThan(antes+30);
 await expect(page.locator('.pa-lado').getByRole('img',{name:'Copa do Brasil',exact:true}).locator('.pa-pilha-numero')).toHaveCount(0);
});
test('movimento reduzido mantém o fluxo e o OVR final',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:390,height:850});
 await iniciar(page,inicial,clube);await dispensarCelebracaoExpress(page);
 await expect(page.locator('.pa-topo .pa-ovr-grande strong')).toHaveText(String(campeao.ovrDepois));
});
