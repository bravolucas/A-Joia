import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {criarJogador} from '../src/jogador/rapido.js';
const url=process.env.AJOIA_TEST_URL||'http://127.0.0.1:4173/A-Joia/';
for(const width of [390,1366])test(`H13 rotina pessoal e movimentos em ${width}px, com recarga`,async({page})=>{
 test.setTimeout(90000);
 const c=criarJogador({nome:'Vida H13',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',codigo:'H13-VIDA'});
 Object.assign(c,{museuId:'h13-vida',clubeNome:'Ponte Preta',primeiroClube:'Ponte Preta',desafioAno:c.ano,patrimonio:700,contrato:{clube:'Ponte Preta',salario:1000,anos:3,restantes:3,bonusGol:0,multa:5000},
  livroH13:[{ano:c.ano,texto:'Casa para os pais',valor:-300,saldo:700}],historia2:{versao:1,ativo:true,registros:[],motorLiga:1}});
 c.flags.baseEscolhida=true;
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.goto(url);
 await instalarSave(page,{v:1,etapa:'evento',c,auto:false});await page.reload();
 const abrir=async()=>{await page.getByRole('button',{name:/Continuar · Vida H13/}).click();await page.getByRole('navigation',{name:'Áreas da central'}).getByRole('button',{name:'Finanças',exact:true}).click();};
 await abrir();
 const vida=page.getByRole('article',{name:'Vida pessoal'}),mov=page.getByRole('article',{name:'Movimentos'});
 await expect(mov).toContainText('Casa para os pais');await expect(mov).toContainText('−€ 300.000');
 const familia=vida.getByRole('listitem').filter({hasText:'Família por perto'});
 await expect(familia).toContainText('€ 80.000 por temporada');await familia.getByRole('button').click();
 await expect(familia.getByRole('button',{name:'Rotina atual'})).toBeDisabled();
 await expect.poll(async()=>(await lerSave(page)).c.vidaH13?.id).toBe('familia');
 expect((await lerSave(page)).c.patrimonio).toBe(700);
 await page.reload();await abrir();await expect(familia.getByRole('button',{name:'Rotina atual'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 if(process.env.CAPTURA)await page.getByRole('region',{name:/Central do jogador/}).first().screenshot({path:`${process.env.CAPTURA}/vida-${width}.png`,animations:'disabled'});
 expect(erros).toEqual([]);
});
