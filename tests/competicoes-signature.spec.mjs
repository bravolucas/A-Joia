import {test,expect} from '@playwright/test';
import {criarJogador,jogarTemporada} from '../src/jogador/rapido.js';
import {avancarCalendarioJogador} from '../src/jogador/copasJogador.js';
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

for(const [width,height] of [[1366,768],[390,844],[320,640]])test('Painel de competições mostra tabela, chave e jogos '+width,async({page})=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 const c=criarJogador({nome:'Atleta Teste',nac:'BRA',posicao:'ATA',personalidade:'ascensao',origem:'base',pe:'destro',numero:9,ritmo:'normal',simulacaoLiga:'jogo-a-jogo',codigo:'SIG-CAL'});
 c.clubeNome='Flamengo';c.idade=22;c.ano=2027;c.desafioAno=c.ano;c.flags.baseEscolhida=true;
 const t=jogarTemporada(c,{copasInterativas:true}),card=avancarCalendarioJogador(t.card,{modo:'ate',data:10.5});
 await page.addInitScript(()=>localStorage.setItem('a-joia:pular-sorteios','1'));
 await page.goto('http://127.0.0.1:4173/A-Joia/');
 await instalarSave(page,{v:1,etapa:'calendario',c:t.c||c,card,auto:false});
 await page.reload();await page.getByRole('button',{name:/Continuar · Atleta Teste/}).click();
 const fechar=page.getByRole('button',{name:'Fechar janela'}).first();
 await expect(fechar).toBeVisible();await fechar.click();
 const antes=JSON.stringify((await lerSave(page)).card);
 const painel=page.getByRole('region',{name:'Competições da temporada'});
 await expect(painel.locator('.cal-tabela')).toBeVisible();
 await painel.getByRole('button',{name:/Libertadores/}).click();
 const chave=painel.getByRole('group',{name:'Mata-mata · Libertadores'});
 await expect(chave.locator('li[data-eu]:visible').last()).toContainText('Flamengo');
 if(width<700){await painel.getByRole('button',{name:'Oitavas'}).click();await expect(chave.locator('li:visible')).toHaveCount(8);}
 else await expect(chave.locator('li:visible')).toHaveCount(15);
 await painel.getByRole('button',{name:'Grupos',exact:true}).click();
 await expect(painel.getByRole('table')).toHaveCount(8);
 await painel.getByRole('button',{name:'Jogos do time'}).click();
 await expect(painel.locator('.pc-jogos')).toContainText('Agregado');
 await painel.getByRole('button',{name:'Números'}).click();
 await expect(painel.getByRole('heading',{name:'Flamengo'})).toBeVisible();
 await painel.getByRole('button',{name:'Campeões',exact:true}).click();
 await expect(painel.locator('.pc-campeoes li').first()).toContainText('2026');
 await painel.getByRole('button',{name:/^Brasileirão/}).first().click();
 await expect(painel.locator('.pc-legenda')).toContainText('Rebaixamento');
 await painel.getByRole('button',{name:'Jogos do time'}).click();
 await expect(painel.locator('.pc-jogos li').first()).toContainText('ª rodada');
 const filtro=page.getByRole('group',{name:'Filtrar calendário por competição'});
 await filtro.getByRole('button',{name:'Libertadores'}).click();
 await expect(page.getByRole('region',{name:'Últimos resultados'})).not.toContainText('Brasileirão');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(JSON.stringify((await lerSave(page)).card)).toBe(antes);
});
