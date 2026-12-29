import {test,expect} from '@playwright/test';
import {criarJogador,jogarTemporada,aplicarMomento} from '../src/jogador/rapido.js';
import {instalarSave,lerSave,aguardarSave} from './helpers/save-browser.mjs';

test.setTimeout(120000);
function atleta(){
  const c=criarJogador({nome:'Lucas Bravo',nac:'BRA',posicao:'MD',personalidade:'ascensao',origem:'base',pe:'destro',numero:8,ritmo:'normal',codigo:'UI-GRUPOS'});
  c.idade=25;c.ano=2030;c.desafioAno=c.ano;c.flags.baseEscolhida=true;
  for(const a of Object.keys(c.attrs)){c.attrs[a]=93;c.potencial[a]=96;}
  return c;
}
async function abrir(page,estado){
  await page.goto('http://127.0.0.1:4173/A-Joia/');
  await instalarSave(page,{v:1,auto:false,...estado});
  await page.reload();
  await page.getByRole('button',{name:/Continuar · Lucas Bravo/}).click();
}

for(const [width,height] of [[1366,768],[390,844],[320,568]])test('Camisa e filtros da seleção '+width,async({page})=>{
  await page.setViewportSize({width,height});
  await page.emulateMedia({reducedMotion:width===1366?'no-preference':'reduce'});
  const r=jogarTemporada(atleta());
  while(r.card.pendente)r.card=aplicarMomento(r.card,true);
  await abrir(page,{etapa:'copa',...r});
  async function conferir(d,nome){
    await expect(d).toBeVisible();
    await expect(d).toHaveAttribute('data-jornada','signature');
    await expect(d).toHaveCSS('animation-name',width===1366?'jrSignatureEntrada':'none');
    await page.evaluate(()=>document.fonts.ready);
    await d.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
    expect(await d.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
    if(width!==320&&process.env.CAPTURA)await page.screenshot({path:'/mnt/data/'+nome+'-'+process.env.CAPTURA+'-'+width+'.png',animations:'disabled'});
  }
  const camisa=page.getByRole('dialog',{name:/Sua camisa/});

  const opcao=camisa.getByRole('button',{name:/Escolher camisa /}).first();
  const numero=Number(await opcao.innerText());
  const anterior=(await lerSave(page)).c.numeroSelecao;
  const outra=camisa.locator('.car-numeros button').last();
  await outra.hover();
  await expect(camisa.locator('svg.vf-camisa text').last()).toHaveText(await outra.innerText());
  await page.mouse.move(0,0);
  await opcao.focus();
  await expect(camisa.locator('svg.vf-camisa text').last()).toHaveText(String(numero));
  expect((await lerSave(page)).c.numeroSelecao).toBe(anterior);
  await conferir(camisa,'Camisa');
  await opcao.press('Enter');
  await aguardarSave(page);
  const elenco=page.getByRole('button',{name:/Elenco e estatísticas da Copa/});
  await elenco.click();
  const d=page.getByRole('dialog',{name:'Elenco da seleção'});
  await conferir(d,'Elenco');
  await expect(d.getByRole('row')).toHaveCount(27);
  await d.getByRole('button',{name:'GOL',exact:true}).click();
  await expect(d.getByRole('row')).toHaveCount(4);
  await d.getByRole('button',{name:'Amistosos',exact:true}).click();
  await expect(d.getByRole('table')).toHaveAccessibleName('Amistosos pela seleção');
  await page.keyboard.press('Escape');
  await expect(elenco).toBeFocused();
  expect((await lerSave(page)).c.numeroSelecao).toBe(numero);
});

test('Janelas de desenvolvimento e álbum fecham sem alterar o jogador',async({page})=>{
  await page.setViewportSize({width:360,height:720});
  const c=atleta();
  c.primeiroClube=c.clubeNome='Santos';
  await abrir(page,{etapa:'evento',c});
  await page.locator('.jr-painel>details>summary').first().click();
  for(const [aba,opcao] of [['Desenvolvimento','Assinatura técnica'],['Legado','Meu álbum'],['Legado','Marcas em Copas']]){
    await page.getByRole('tab',{name:aba,exact:true}).click();
    const botao=page.getByRole('button',{name:opcao,exact:true});
    await botao.click();
    const d=page.locator('dialog[data-jornada=signature]');
    await expect(d).toBeVisible();
    expect(await d.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
    await d.getByRole('button',{name:'Fechar jornada'}).click();
    await expect(botao).toBeFocused();
  }
  expect((await lerSave(page)).c.attrs).toEqual(c.attrs);
});
