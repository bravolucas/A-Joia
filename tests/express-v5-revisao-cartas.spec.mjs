import {test,expect} from '@playwright/test';
import {existsSync} from 'node:fs';
import {POSES_OBRIGATORIAS} from '../src/comum/identidadesCinematicas.js';
import {FUNDOS_CARTA} from '../src/jogador/express/cartas.js';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
import {CHAVE_PREVIA_CARTAS} from '../src/jogador/express/cartasVisiveis.js';

const url='http://127.0.0.1:4173/A-Joia/';
// As cartas estão escondidas no jogo; aqui a prévia fica ligada para continuar testando a coleção.
test.beforeEach(({page})=>page.addInitScript(k=>localStorage.setItem(k,'1'),CHAVE_PREVIA_CARTAS));
const modelos=Array.from({length:10},(_,i)=>'modelo-'+String(i+1).padStart(2,'0'));
const completo=m=>POSES_OBRIGATORIAS.every(p=>existsSync(new URL('../arte/jornada/personagens/identidades/'+m+'/'+p+'.webp',import.meta.url)));
const estado=modelo=>({versao:1,etapa:'decisao',ano:2031,perfil:{codigo:'revisao-'+modelo,nome:'Atleta Revisao',nac:'BRA',posicao:'ATA',idade:21,ovr:88,potencial:95,aparencia:{modelo,tom:'original'}},clube:'Flamengo',ofertas:[],divisoes:{},transferencias:[],totais:{jogos:42,gols:32,assist:10},temporadas:[{ano:2030,idade:20,clube:'Flamengo',ovrAntes:85,ovrDepois:88,jogos:42,gols:32,assist:10,titulos:[{tipo:'continental',nome:'Libertadores'}],premios:[{tipo:'premio',nome:'Bola de Ouro'}]}]});

for(const width of [390,1366])for(const modelo of modelos)test('V5: cartas esportiva e formal, identidade '+modelo+' em '+width+'px',async({page},info)=>{
 test.setTimeout(60000);
 if(process.env.AJOIA_EXIGIR_DEZ_MODELOS==='1')expect(completo(modelo)).toBe(true);
 test.skip(!completo(modelo),'Pacote de identidade ainda indisponível');
 await page.setViewportSize({width,height:850});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(url);await instalarSave(page,estado(modelo),SAVE_EXPRESS_ANUAL);await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Atleta Revisao/}).click();
 await page.getByRole('button',{name:'Cartas',exact:true}).click();
 const retrato=page.locator('.cx-colecao .cx-retrato');
 const carta=page.locator('.cx-colecao .cx-carta').filter({has:page.locator('.cx-retrato')}).first();
 async function conferir(pose,uniforme){
  await expect(retrato).toHaveAttribute('data-modelo',modelo);
  await expect(retrato).toHaveAttribute('data-pose',pose);
  await expect(retrato).toHaveAttribute('data-uniforme-status',uniforme,{timeout:15000});
  const src=await retrato.locator('svg image').first().getAttribute('href');
  expect(src).toBeTruthy();
  expect(await page.evaluate(async s=>{const img=new Image();img.src=s;try{await img.decode();return [img.naturalWidth,img.naturalHeight]}catch{return []}},src)).toEqual([720,768]);
 }
 await page.getByLabel('Retrato da carta atual').selectOption('arquivo:jogador-neutro');
 await conferir('arquivo:jogador-neutro','adaptado');
 await info.attach('esportiva-'+modelo,{body:await carta.screenshot({animations:'disabled'}),contentType:'image/png'});
 const fundos=page.getByLabel('Fundo da carta');
 await expect(fundos.locator('option')).toHaveCount(12);
 // Cobertura integral dos fundos nos dois tamanhos, sem repetir 12 vezes por identidade.
 const lista=modelo==='modelo-01'?FUNDOS_CARTA:[FUNDOS_CARTA.at(-1)];
 for(const [id] of lista){
  await fundos.selectOption(id);
  await expect(carta).toHaveAttribute('data-fundo',id||'original');
  await expect.poll(async()=> (await lerSave(page,SAVE_EXPRESS_ANUAL)).visuaisCartas?.atual?.fundo??'').toBe(id);
  if(modelo==='modelo-01')await info.attach('fundo-'+(id||'original'),{body:await carta.screenshot({animations:'disabled'}),contentType:'image/png'});
 }
 await page.locator('.cx-album summary').click();
 await page.locator('.cx-mini').filter({hasText:'Bola de Ouro'}).click();
 await page.getByLabel('Retrato da carta selecionada').selectOption('arquivo:gala-aplausos');
 await conferir('arquivo:gala-aplausos','original');
 await expect(carta).toHaveAttribute('data-formal','sim');
 await info.attach('formal-'+modelo,{body:await carta.screenshot({animations:'disabled'}),contentType:'image/png'});
 await page.reload();await page.getByRole('button',{name:/Modo Express.*Atleta Revisao/}).click();
 await page.getByRole('button',{name:'Cartas',exact:true}).click();
 await conferir('arquivo:jogador-neutro','adaptado');
 await expect(carta).toHaveAttribute('data-fundo','prisma');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(erros).toEqual([]);
});
