import {instalarSave,lerSave} from './helpers/save-browser.mjs';
// Full-world fixtures include thousands of players and IndexedDB hydration.
test.setTimeout(90000);
import {test,expect} from '@playwright/test';
import {criarJogador,jogarTemporada} from '../src/jogador/rapido.js';

async function abrir(page,mini){
  const c=criarJogador({nome:'Arena Visual',nac:'BRA',posicao:['defesa','reflexo'].includes(mini)?'GOL':'ATA',personalidade:'ascensao',origem:'base',pe:'destro',numero:9,ritmo:'normal',codigo:`ARENA-${mini}`});
  const {card}=jogarTemporada(c);
  card.pendente={tipo:'copa',nome:'Copa do Brasil',mini,titulo:'A decisão está nos seus pés',texto:'Final',ordem:1,total:1};card.filaMomentos=[];
  await page.goto('http://127.0.0.1:4173/A-Joia/');
  await instalarSave(page,((s)=>(s))({v:1,etapa:'momento',c,card}),"ajoia_rapido_v1");
  await page.reload();await page.getByRole('button',{name:/Continuar · Arena Visual/}).click();
}
for(const [width,height] of [[1440,900],[390,844],[320,568]])test('Arena Signature '+width,async({page})=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await abrir(page,'penalti');
 const d=page.locator('.arena-signature .dj-painel');
 const op=d.locator('.dj-escolhas button');
 await expect(op).toHaveCount(3);
 await expect(d.locator('.dj-faixas')).toBeVisible();
 await expect(op.last()).toBeInViewport({ratio:.99});
 await page.evaluate(()=>document.fonts.ready);
 if(width!==320&&process.env.ARENA_FOTO)await page.screenshot({path:'/mnt/data/Arena-escolha-'+width+'.png',animations:'disabled'});
 await page.evaluate(()=>{Math.random=()=>0;});
 await op.first().click();await expect(d.locator('.dj-continuar')).toBeInViewport({ratio:.99});
 const salvo=(await lerSave(page)).card.pendente;
 expect(salvo.decisaoJogo.acertou).toBe(true);
 await page.reload();await page.getByRole('button',{name:/Continuar · Arena Visual/}).click();
 await expect(d.getByRole('status')).toBeVisible();
 expect((await lerSave(page)).card.pendente).toEqual(salvo);
});
