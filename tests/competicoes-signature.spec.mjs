import {test,expect} from '@playwright/test';
import {criarJogador,jogarTemporada} from '../src/jogador/rapido.js';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
for(const [width,height] of [[1440,1000],[390,844],[320,640]])test('Calendário da História '+width,async({page})=>{
 await page.setViewportSize({width,height});
 await page.emulateMedia({reducedMotion:'reduce'});
 const c=criarJogador({nome:'Atleta Teste',nac:'BRA',posicao:'ATA',personalidade:'ascensao',origem:'base',pe:'destro',numero:9,ritmo:'normal',simulacaoLiga:'jogo-a-jogo',codigo:'SIG-CAL'});
 c.clubeNome='Santos';c.flags.baseEscolhida=true;c.desafioAno=c.ano;
 const temporada=jogarTemporada(c,{copasInterativas:true});
 await page.addInitScript(()=>localStorage.setItem("a-joia:pular-sorteios","1"));
 // O estadual precede a liga. Injeta uma classificação de teste para exercitar os dois painéis.
 const card=temporada.card,liga=card.ligaPropria.liga;
 const classificacao=['Flamengo','Palmeiras','Bahia','Botafogo','Fluminense','Cruzeiro','Corinthians','Santos','São Paulo','Vasco da Gama','Grêmio','Internacional','Atlético-MG','Mirassol','Fortaleza','Ceará','Vitória','Sport','Juventude','Bragantino'].map((nome,i)=>({nome,posicao:i+1,jogos:12,pontos:29-i,saldoGols:10-i}));
 const ligas=card.calendarioLigasExternas.ligas;
 ligas[liga]={...ligas[liga],classificacao};
 await page.goto('http://127.0.0.1:4173/A-Joia/');
 await instalarSave(page,{v:1,etapa:'estadual',c:temporada.c||c,card:temporada.card,auto:false});
 await page.reload();await page.getByRole('button',{name:/Continuar · Atleta Teste/}).click();
 const cal=page.getByRole('region',{name:'Calendário da temporada'});
 await expect(cal).toBeVisible();
 const copa=page.locator(".sig-copa .cce-confronto");
 await expect(copa).toBeVisible();await expect(copa).toContainText("Santos");
 if(process.env.CAL_FOTO&&width!==320)await page.screenshot({path:"/mnt/data/Copa-"+width+".png"});
 const fechar=page.getByRole('button',{name:'Fechar janela'});
 if(await fechar.count())await fechar.first().click();
 await page.evaluate(()=>document.fonts.ready);
 if(process.env.CAL_FOTO&&width!==320)await page.screenshot({path:'/mnt/data/Competicoes-'+process.env.CAL_FOTO+'-'+width+'.png'});
 await expect(page.locator(".sig-agenda .cal-proximo")).toBeVisible();
 const antes=await lerSave(page);
 // A faixa troca o confronto em destaque sem avançar a temporada.
 const datas=cal.locator('.cal-faixa button');
 await datas.nth(1).click();await expect(datas.nth(1)).toHaveAttribute('aria-pressed','true');
 await expect(cal.getByLabel('Jogo selecionado')).toContainText('Simular até este dia');
 await cal.getByRole('button',{name:'Voltar ao próximo jogo'}).click();
 await expect(cal.getByLabel('Próximo compromisso')).toBeVisible();
 const expandir=cal.locator(".sig-expandir");
 await expandir.click();await expect(expandir).toHaveAttribute("aria-expanded","true");
 expect(await cal.locator(".cal-tabela tbody tr").count()).toBeGreaterThan(7);
 if(process.env.CAL_FOTO&&width!==320){
  await cal.locator(".cal-tabela").evaluate(el=>window.scrollBy(0,el.getBoundingClientRect().top-165));
  await page.screenshot({path:"/mnt/data/Liga-"+width+".png"});
 }
 await expandir.click();
 await cal.locator('.cal-mais').click();
 await expect(cal.locator('.cal-mais')).toHaveText('Mostrar menos');
 expect(await cal.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 expect((await lerSave(page)).card.ligaPropria.indice).toBe(antes.card.ligaPropria.indice);
});
