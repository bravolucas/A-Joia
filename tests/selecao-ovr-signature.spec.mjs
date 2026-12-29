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
for(const width of [1366,390,320]){
  for(const tela of ['OVR','Selecao'])test(tela+' na carreira '+width,async({page})=>{
    await page.setViewportSize({width,height:width===320?568:width===390?844:768});
    await page.emulateMedia({reducedMotion:'reduce'});
    const c=atleta();
    if(tela==='OVR'){
      c.clubeNome=c.primeiroClube='Santos';
      await abrir(page,{etapa:'evento',c});
      await page.locator('header [aria-label^="Overall "]').click();
      await expect(page.getByTestId('painel-ovr')).toBeVisible();
    }else{
      const r=jogarTemporada(c);
      while(r.card.pendente)r.card=aplicarMomento(r.card,true);
      await abrir(page,{etapa:'copa',...r});
      const camisa=page.getByRole('dialog',{name:/Sua camisa/});
      await camisa.getByRole('button',{name:/Escolher camisa /}).first().click();
      await aguardarSave(page);
      await expect(page.getByRole('button',{name:/Jogar para o time:/})).toBeVisible();
      await page.evaluate(()=>window.scrollTo(0,0));
    }
    await page.evaluate(()=>document.fonts.ready);
    await page.mouse.move(0,0);
    if(process.env.CAPTURA&&width!==320)await page.screenshot({path:'/mnt/data/'+tela+'-'+process.env.CAPTURA+'-'+width+'.png',animations:'disabled'});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    if(tela==='OVR'){
      const painel=page.getByTestId('painel-ovr');
      expect(await painel.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
      await expect(painel.getByRole('progressbar')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(painel).toHaveCount(0);
      expect((await lerSave(page)).c.attrs).toEqual(c.attrs);
    }else{
      await page.locator('.copa-grupo>summary').click();
      await expect(page.getByRole('table',{name:'Classificação do grupo da Copa'})).toBeVisible();
      await page.getByRole('button',{name:/Jogar para o time:/}).click();
      await expect(page.getByRole('dialog',{name:'Copa do Mundo 2030',exact:true})).toBeVisible();
    }
  });
}

test('Taça de seleção em save anterior ao fechamento',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  const c=atleta(),card={ano:c.ano,clube:'Santos',bola:{pos:8},titulos:[{tipo:'copaMundo',nome:'Copa do Mundo',primeiro:true}]};
  await abrir(page,{etapa:'festa',c,card});
  await expect(page.getByText('CAMPEÃO!',{exact:true})).toBeVisible();
  const fim=page.getByRole('button',{name:'Ver a temporada'});
  await expect(fim).toBeInViewport();
  expect((await lerSave(page)).card.titulos).toEqual(card.titulos);
});
