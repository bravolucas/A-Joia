import {test,expect} from '@playwright/test';
import {criarJogador,opcoesPretemporada,textoCarta,ganhosDaCarta,efeitosDaCarta} from '../src/jogador/rapido.js';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
const base='http://127.0.0.1:4173/A-Joia/';
test.setTimeout(90000);
function jogador(posicao='ATA'){
 const c=criarJogador({nome:'Lucas Bravo',nac:'BRA',posicao,personalidade:'ascensao',origem:'base',pe:'destro',numero:9,ritmo:'normal',codigo:'TREINO-SIG'});
 c.flags.baseEscolhida=true;c.clubeNome='Santos';c.primeiroClube='Santos';c.desafioAno=c.ano;
 c.contrato={clube:'Santos',anos:3,restantes:3,salario:1000,multa:30000};return c;
}
async function abrir(page,c,width,height){
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(base);await instalarSave(page,{v:1,etapa:'evento',c,auto:false});await page.reload();
 await page.getByRole('button',{name:/Continuar · Lucas Bravo/}).click();
 await page.locator('.tp-carta').first().waitFor();
}
async function capturar(page,el,nome){
 await el.scrollIntoViewIfNeeded();
 await el.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode().catch(()=>{}))));
 await el.locator('svg image').evaluateAll(imgs=>Promise.all(imgs.map(async im=>{const i=new Image();i.src=im.href.baseVal;await i.decode().catch(()=>{});})));
 await page.screenshot({path:'/mnt/data/'+nome+'.png',animations:'disabled'});
}
for(const [width,height] of [[1440,1000],[390,844],[320,640]])test('treino Signature responsivo e efeitos preservados '+width,async({page})=>{
 const c=jogador(width===320?'GOL':'ATA');await abrir(page,c,width,height);
 const painel=page.getByLabel('Treinos da pré-temporada');const cartas=painel.locator('.tp-carta');
 await expect(cartas).toHaveCount(3);
 if(process.env.TRAIN_BEFORE){if(width!==320)await capturar(page,painel,'A_JOIA_treino_antes_'+width);return;}
 await expect(painel).toHaveClass(/tp-signature/);
 const antes=await lerSave(page);
 const opcoes=opcoesPretemporada(c);
 for(const [i,k] of opcoes.entries()){
  await expect(cartas.nth(i).locator('h3')).toHaveText(textoCarta(k,c.posicao).nome);
  const ganhos=ganhosDaCarta(k,c.posicao);
  for(const n of Object.values(ganhos))await expect(cartas.nth(i).locator('.tp-ganhos')).toContainText(n>0?'+'+n:String(n));
  for(const e of efeitosDaCarta(k,c.posicao))await expect(cartas.nth(i).locator('.tp-efeitos')).toContainText(e);
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(await painel.evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
 if(process.env.TRAIN_CAPTURE&&width!==320){
  await capturar(page,painel,'A_JOIA_treino_signature_'+width);
  if(width===390){
   await painel.evaluate(e=>window.scrollBy({top:e.getBoundingClientRect().top-184,behavior:'instant'}));
   await page.screenshot({path:'/mnt/data/A_JOIA_treino_mobile_cabecalho.png',animations:'disabled'});
  }
 }
 await cartas.first().focus();await expect(cartas.first()).toBeFocused();
 expect((await lerSave(page)).c).toEqual(antes.c);
 await cartas.first().click();
 const s=await lerSave(page),treino=s.card?.pretemporada||s.c.temporadas?.at(-1)?.pretemporada;
 expect(treino.nome).toBe(textoCarta(opcoes[0],c.posicao).nome);expect(s.c.lojaAnoEmCurso).toBe(c.ano);
});
