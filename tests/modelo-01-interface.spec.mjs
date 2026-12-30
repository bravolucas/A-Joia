import {test,expect} from '@playwright/test';
import {existsSync} from 'node:fs';
import {POSES_OBRIGATORIAS} from '../src/comum/identidadesCinematicas.js';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
import {CHAVE_PREVIA_CARTAS} from '../src/jogador/express/cartasVisiveis.js';
const url='http://127.0.0.1:4173/A-Joia/';
// As cartas estão escondidas no jogo; aqui a prévia fica ligada para continuar testando a coleção.
test.beforeEach(({page})=>page.addInitScript(k=>localStorage.setItem(k,'1'),CHAVE_PREVIA_CARTAS));
const arquivos=POSES_OBRIGATORIAS.filter(p=>existsSync(new URL('../arte/jornada/personagens/identidades/modelo-01/'+p+'.webp',import.meta.url)));
test('seletor só disponibiliza modelo 01 após pacote completo',async({page})=>{
 await page.goto(url);
 await page.getByRole('button',{name:/Modo Express/}).click();
 await page.getByText('Personalizar aparência',{exact:true}).click();
 const opcao=page.locator('select[aria-label="Identidade do atleta"] option[value="modelo-01"]');
 await expect(opcao).toHaveCount(arquivos.length===POSES_OBRIGATORIAS.length?1:0);
});
for(const width of [390,1366])test('modelo 01 mantém identidade no Express e no Hall em '+width+'px',async({page})=>{
 test.skip(arquivos.length===0,'Arquivos WebP reais ainda não incorporados.');
 expect(arquivos).toHaveLength(POSES_OBRIGATORIAS.length);
 await page.setViewportSize({width,height:850});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 const estado={versao:1,etapa:'decisao',ano:2031,perfil:{codigo:'modelo-01-teste',nome:'Atleta Modelo Um',nac:'BRA',posicao:'ATA',idade:21,ovr:88,potencial:95,aparencia:{modelo:'modelo-01',tom:'original'}},clube:'Flamengo',ofertas:[],divisoes:{},transferencias:[],totais:{jogos:42,gols:32,assist:10},temporadas:[{ano:2030,idade:20,clube:'Flamengo',ovrAntes:85,ovrDepois:88,jogos:42,gols:32,assist:10,titulos:[{tipo:'continental',nome:'Libertadores'}],premios:[{tipo:'premio',nome:'Bola de Ouro'}]}]};
 await page.goto(url);await instalarSave(page,estado,SAVE_EXPRESS_ANUAL);await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Atleta Modelo Um/}).click();
 await page.getByRole('button',{name:'Cartas',exact:true}).click();
 const retrato=page.locator('.cx-colecao .cx-retrato');
 async function conferir(pose){
  await expect(retrato).toHaveAttribute('data-modelo','modelo-01');
  await expect(retrato).toHaveAttribute('data-pose',pose);
  await expect(retrato).toHaveAttribute('data-enquadramento','busto');
  const src=await retrato.locator('svg image').first().getAttribute('href');
  expect(src).toBeTruthy();
  expect(await page.evaluate(async s=>{const img=new Image();img.src=s;try{await img.decode();return [img.naturalWidth,img.naturalHeight]}catch{return []}},src)).toEqual([720,768]);
 }
 await page.getByLabel('Retrato da carta atual').selectOption('arquivo:jogador-neutro');await conferir('arquivo:jogador-neutro');
 await expect(retrato).toHaveAttribute('data-uniforme-status','adaptado');
 await page.locator('.cx-album summary').click();
 await page.locator('.cx-mini').filter({hasText:'Bola de Ouro'}).click();await conferir('gala');
 await expect(retrato).toHaveAttribute('data-uniforme-status','original');
 await page.getByLabel('Retrato da carta selecionada').selectOption('arquivo:gala-aplausos');await conferir('arquivo:gala-aplausos');
 await expect.poll(async()=> (await lerSave(page,SAVE_EXPRESS_ANUAL)).visuaisCartas?.['bola:2030']?.pose).toBe('arquivo:gala-aplausos');
 await page.reload();await page.getByRole('button',{name:/Modo Express.*Atleta Modelo Um/}).click();
 await page.getByRole('button',{name:'Cartas',exact:true}).click();await conferir('arquivo:jogador-neutro');
 await page.getByRole('button',{name:'Voltar ao menu'}).click();
 await page.getByRole('button',{name:'Hall da Fama'}).click();
 await expect(page.locator('.cx-hall-vitrine .cx-carta .cx-retrato')).toHaveAttribute('data-modelo','modelo-01');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
 expect(erros).toEqual([]);
});

for(const width of [320,390,1366])test('galeria visual permite comparar e selecionar identidades em '+width+'px',async({page})=>{
 test.skip(arquivos.length!==POSES_OBRIGATORIAS.length,'Pacote completo necessário');
 await page.setViewportSize({width,height:850});
 await page.goto(url);
 await page.getByRole('button',{name:/Modo Express/}).click();
 await page.getByText('Personalizar aparência',{exact:true}).click();
 const galeria=page.getByRole('group',{name:'Galeria de identidades'});
 const original=galeria.locator('button[data-identidade="a"]'),novo=galeria.locator('button[data-identidade="modelo-01"]');
 await expect(original).toBeVisible();await expect(novo).toBeVisible();
 const select=page.getByLabel('Identidade do atleta');
 const preview=page.locator('.retrato-aparencia-completo');
 await novo.click();await expect(novo).toHaveAttribute('aria-pressed','true');await expect(original).toHaveAttribute('aria-pressed','false');
 await expect(select).toHaveValue('modelo-01');await expect(preview).toHaveAttribute('data-modelo','modelo-01');
 await expect.poll(()=>novo.locator('img').evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
 await select.selectOption('a');await expect(original).toHaveAttribute('aria-pressed','true');await expect(novo).toHaveAttribute('aria-pressed','false');await expect(preview).toHaveAttribute('data-modelo','a');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
});
