import {test,expect} from '@playwright/test';
import {criarJogador,aposentar} from '../src/jogador/rapido.js';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
const base='http://127.0.0.1:4173/A-Joia/';
test.setTimeout(90000);
function jogador(posicao='ATA'){
 const c=criarJogador({nome:'Lucas Bravo',nac:'BRA',posicao,personalidade:'ascensao',origem:'base',pe:'destro',numero:posicao==='GOL'?1:9,ritmo:'normal',codigo:'PERFIL-SIG'});
 c.flags.baseEscolhida=true;c.clubeNome='Santos';c.primeiroClube='Santos';c.idade=22;c.ano=2032;c.desafioAno=c.ano;
 c.contrato={clube:'Santos',anos:3,restantes:2,salario:1000,multa:30000};c.torcida.Santos=68;c.moral=79;c.fama=34;c.patrimonio=5000;
 Object.assign(c.attrs,{velocidade:78,finalizacao:82,passe:68,drible:75,defesa:48,fisico:72});
 c.temporadas=[2029,2030,2031].map((ano,i)=>({ano,clube:'Santos',jogos:30+i,gols:10+i,assist:5,ovr:65+i*3,ovrDepois:68+i*3,idade:19+i,valor:3000+i*1000,titulos:[],nota:7,ligaId:'brasileirao',ligaNome:'Brasileirão',posLiga:5}));
 c.totais={...c.totais,jogos:93,gols:33,assist:15};c.tracos=['finalizador','maestro'];return c;
}
for(const width of [1440,390,320])test('Museu pessoal '+width,async({page})=>{
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 const atleta=jogador();atleta.idade=40;
 atleta.lista=[2029,2031].map(ano=>({ano,tipo:'copa',clube:'Santos',nome:'Copa do Brasil'}));
 atleta.titulos.copa=2;
 const c=aposentar(atleta);
 await page.goto(base);await instalarSave(page,{v:1,etapa:'fim',auto:false,c});await page.reload();
 await page.getByRole('button',{name:/Rever legado · Lucas Bravo/}).click();
 const d=page.locator('.mp-dialog');
 async function foto(el,nome){
  await el.evaluate(async e=>{await document.fonts.ready;await Promise.all([...e.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})));e.scrollTop=0});
  await page.mouse.move(0,0);
  if(process.env.FOTO&&width!==320)await page.screenshot({path:'/mnt/data/'+nome+'-'+process.env.FOTO+'-'+width+'.png',animations:'disabled'});
  if(process.env.FOTO!=='baseM')expect(await el.evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBeTruthy();
 }
 await expect(d.locator('.mp-hall')).toBeVisible();
 await foto(d,'Museu');
 await d.locator('.mp-nav button').filter({hasText:/troféus/i}).click();
 await d.locator('.mp-exhibits button').filter({hasText:'Copa do Brasil'}).first().click();
 const p=page.locator('.mp-detail');await expect(p).toBeVisible();
 await foto(p,'Peca');
 await p.locator('select').selectOption('1');
 await expect(p.locator('.mp-edition')).toContainText('2031');
 await expect(p.locator('.mp-detail-date')).toHaveText('2031');
 await p.locator('.mp-pin').click();await expect(p.locator('.mp-pin')).toHaveAttribute('aria-pressed','true');
 await page.keyboard.press('Escape');await expect(p).toHaveCount(0);
 await d.locator('.mp-back').click();await expect(page.locator('.cp-topo-fim')).toBeVisible();
 expect((await lerSave(page)).c.lista).toEqual(c.lista);
});
