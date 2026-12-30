import {test,expect} from '@playwright/test';
import {criarJogador,jogarTemporada} from '../src/jogador/rapido.js';
import {proximoCompromissoJogador} from '../src/jogador/copasJogador.js';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';

for(const width of [390,1440])test('Agenda Atlas só apresenta duelos confirmados '+width,async({page})=>{
 await page.setViewportSize({width,height:900});
 await page.emulateMedia({reducedMotion:'reduce'});
 const c=criarJogador({nome:'Teste Atlas',nac:'BRA',posicao:'ATA',personalidade:'ascensao',origem:'base',pe:'destro',numero:9,ritmo:'normal',simulacaoLiga:'jogo-a-jogo',codigo:'SIG-CAL'});
 c.clubeNome='Santos';c.flags.baseEscolhida=true;c.desafioAno=c.ano;
 await page.goto('http://127.0.0.1:4173/A-Joia/?historia2=preview');
 const central=page.getByRole('region',{name:'Central do jogador História 2.0'});
 async function agenda(save){
  await instalarSave(page,{v:1,auto:false,...save});
  await page.reload();
  await page.getByRole('button',{name:/Continuar · Teste Atlas/}).click();
  if(save.card)await page.getByRole('button',{name:'Fechar janela',exact:true}).click();
  await central.getByRole('button',{name:'Agenda',exact:true}).click();
 }
 await agenda({etapa:'evento',c});
 await expect(central.locator('.atlas-agenda')).toContainText('Não há próximo compromisso');
 await expect(central.locator('.atlas-duelo')).toHaveCount(0);
 const temporada=jogarTemporada(c,{copasInterativas:true});
 const {card}=temporada;
 delete card.estadualEmJogo;delete card.calendarioCopas;
 const proximo=proximoCompromissoJogador(card);
 await page.goto('http://127.0.0.1:4173/A-Joia/?historia2=preview');
 await agenda({etapa:'calendario',c:temporada.c||c,card});
 const duelo=central.locator('.atlas-duelo');
 await expect(duelo).toContainText('Santos');
 await expect(duelo).toContainText(proximo.adversario);
 expect(await duelo.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 expect((await lerSave(page)).card.ligaPropria.indice).toBe(card.ligaPropria.indice);
 if(process.env.ATLAS_CAPTURE)await central.screenshot({path:'/mnt/data/Atlas-Agenda-'+width+'.png'});
});
