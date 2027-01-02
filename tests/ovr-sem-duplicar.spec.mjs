import {test,expect} from '@playwright/test';
import {criarJogador,desafiosDaTemporada,ovrDe} from '../src/jogador/rapido.js';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
test.setTimeout(90000);

for(const width of [390,1366])test(`desafio que muda o OVR mantém um só cartão no topo em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:844});
 const c=criarJogador({nome:'Ovr Unico',nac:'BRA',posicao:'ATA',personalidade:'equilibrado',origem:'base',pe:'destro',numero:10,ritmo:'normal',codigo:'OVR-UNICO'});
 c.flags.baseEscolhida=true;c.clubeNome='Santos';c.ano=2027;
 await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,{v:1,etapa:'evento',c},'ajoia_rapido_v1');
 await page.reload();await page.getByRole('button',{name:/Continuar · Ovr Unico/}).click();
 await expect(page.locator('.cp-ovr')).toHaveCount(1,{timeout:20000});
 const desafio=page.getByRole('region',{name:'Desafio da temporada 2027'});
 await desafio.getByRole('button',{name:`Escolher ${desafiosDaTemporada(c)[0].nome}`,exact:true}).click();
 await expect(desafio.getByRole('status')).toBeVisible();
 await page.getByRole('button',{name:'Continuar para o treino'}).click();
 await expect(page.getByRole('region',{name:'Treinos da pré-temporada'})).toBeVisible();
 const depois=ovrDe((await lerSave(page,'ajoia_rapido_v1')).c);expect(depois).not.toBe(ovrDe(c));
 await expect(page.locator('.cp-ovr')).toHaveCount(1);
 await expect(page.locator('.cp-ovr')).toHaveAccessibleName(`Overall ${depois}. Ver o que compõe seu OVR`);
});
