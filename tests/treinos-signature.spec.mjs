import {test,expect} from '@playwright/test';
import {criarJogador,opcoesPretemporada,textoCarta,ganhosDaCarta,efeitosDaCarta} from '../src/jogador/rapido.js';
import {impactoCartaOvr,nomeAtributo} from '../src/jogador/detalheOvr.js';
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
 await el.screenshot({path:'/mnt/data/'+nome+'.png',animations:'disabled'});
}
for(const [width,height] of [[1440,1000],[390,844],[320,640]])test('treino Signature responsivo e efeitos preservados '+width,async({page})=>{
 const c=jogador(width===320?'GOL':'ATA');await abrir(page,c,width,height);
 const painel=page.getByLabel('Treinos da pré-temporada');const cartas=painel.locator('.tp-carta');
 await expect(cartas).toHaveCount(3);
 if(process.env.TRAIN_BEFORE){if(width!==320)await capturar(page,painel,'A_JOIA_treino_antes_'+width);return;}
 await expect(painel).toHaveClass(/tp-signature/);
 const antes=await lerSave(page);
 const opcoes=opcoesPretemporada(c);
 const previa=painel.getByRole('article',{name:'Prévia do plano selecionado'});
 for(const [i,k] of opcoes.entries()){
  await expect(cartas.nth(i).locator('h3')).toHaveText(textoCarta(k,c.posicao).nome);
  await cartas.nth(i).click();
  await expect(cartas.nth(i)).toHaveAttribute('aria-pressed','true');
  await expect(previa.locator('h3')).toHaveText(textoCarta(k,c.posicao).nome);
  const impacto=impactoCartaOvr(c,k);
  const maior=Object.entries(impacto.aplicados).filter(([,valor])=>valor!==0).sort((a,b)=>b[1]-a[1])[0];
  const resumo=maior?nomeAtributo(maior[0],c.posicao)+" "+(maior[1]>0?"+":"")+maior[1].toLocaleString("pt-BR"):"Sem ganho direto";
  await expect(cartas.nth(i)).toHaveAccessibleDescription(resumo);
  for(const attr of Object.keys(ganhosDaCarta(k,c.posicao))){
   const linha=previa.locator('.tps-atributo').filter({hasText:nomeAtributo(attr,c.posicao)});
   const n=impacto.aplicados[attr]||0;
   await expect(linha.locator('strong')).toHaveText(n>0?'+'+n:String(n));
   await expect(linha).toContainText(c.attrs[attr]+' → '+(c.attrs[attr]+n));
  }
  for(const e of efeitosDaCarta(k,c.posicao))await expect(previa.locator('.tp-efeitos')).toContainText(e);
  expect((await lerSave(page)).c).toEqual(antes.c);
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(await painel.evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
 if(process.env.TRAIN_CAPTURE&&width!==320){
  await cartas.first().click();
  await page.mouse.move(0,0);
  await capturar(page,painel,'A_JOIA_preparacao_nova_'+width);
  if(width===390){
   await painel.evaluate(e=>window.scrollBy({top:e.getBoundingClientRect().top-184,behavior:'instant'}));
   await page.screenshot({path:'/mnt/data/A_JOIA_preparacao_mobile_inicio.png',animations:'disabled'});
   await previa.evaluate(e=>window.scrollBy({top:e.getBoundingClientRect().top-184,behavior:'instant'}));
   await page.screenshot({path:'/mnt/data/A_JOIA_preparacao_mobile_detalhe.png',animations:'disabled'});
  }
  if(width===1440){
   await cartas.nth(1).click();
   await capturar(page,painel,'A_JOIA_preparacao_alternativa_1440');
   await painel.evaluate(e=>window.scrollBy({top:e.getBoundingClientRect().top-184,behavior:'instant'}));
   await page.screenshot({path:'/mnt/data/A_JOIA_preparacao_contexto_1440.png',animations:'disabled'});
  }
 }
 await cartas.last().focus();await expect(cartas.last()).toBeFocused();
 expect((await lerSave(page)).c).toEqual(antes.c);
 await cartas.last().click();
 expect((await lerSave(page)).c).toEqual(antes.c);
 await painel.getByRole('button',{name:'Confirmar treino e jogar'}).click();
 const s=await lerSave(page),treino=s.card?.pretemporada||s.c.temporadas?.at(-1)?.pretemporada;
 expect(treino.nome).toBe(textoCarta(opcoes.at(-1),c.posicao).nome);expect(s.c.lojaAnoEmCurso).toBe(c.ano);
});
test('troca única reseta a comparação sem escolher o treino',async({page})=>{
 const c=jogador();await abrir(page,c,1440,1000);
 const painel=page.getByLabel('Treinos da pré-temporada'),cartas=painel.locator('.tp-carta');
 await cartas.last().click();
 const antes=await lerSave(page);
 const troca=painel.getByRole('button',{name:/Trocar opções/});
 await troca.click();
 await expect(painel.getByRole('button',{name:'Troca utilizada'})).toBeDisabled();
 await expect(cartas.first()).toHaveAttribute('aria-pressed','true');
 const depois=await lerSave(page);
 expect(depois.c.pretemporada).toEqual(antes.c.pretemporada);
 expect(depois.c.pretemporadaTroca.ano).toBe(c.ano);
 expect(depois.c.pretemporadaTroca.rodada).toBe(1);
 expect(depois.c.attrs).toEqual(antes.c.attrs);
});
