import {test,expect} from '@playwright/test';
import {criarJogador} from '../src/jogador/rapido.js';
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
for(const [width,height,pos] of [[1440,900,1],[390,844,1],[320,568,2],[844,390,3]])test('Premiações '+width,async({page})=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 const c=jogador(), top=[{nome:'Rafael Lima',clube:'Barcelona'},{nome:'André Alves',clube:'Real Madrid'}];
 top.splice(pos-1,0,{nome:c.nome,clube:c.clubeNome,voce:true});
 const card={...c.temporadas.at(-1),titulos:[{tipo:'copa',nome:'Copa do Brasil'}],bola:{pos,top},totalLiga:20};
 c.lista=card.titulos.map(t=>({...t,ano:card.ano,clube:card.clube}));
 await page.goto(base);await instalarSave(page,{v:1,etapa:'fechamento',auto:false,c,card});await page.reload();
 await page.getByRole('button',{name:/Continuar · Lucas Bravo/}).click();
 const d=page.locator('dialog.ft-signature');
 await expect(d.locator('.ft-resultado-titulo')).toContainText('Copa do Brasil');
 async function foto(nome){
  await d.evaluate(async e=>{await document.fonts.ready;await Promise.all([...e.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})))});
  await page.mouse.move(0,0);
  await expect(d.locator('footer button')).toBeInViewport({ratio:0.99});
  if(process.env.FOTO&&pos===1)await page.screenshot({path:'/mnt/data/'+nome+'-'+process.env.FOTO+'-'+width+'.png',animations:'disabled'});
 }
 await foto('Taca');
 await d.locator('footer button').click();
 await expect(d.locator('.cb-cinema-informacao strong')).toHaveText(pos+'º LUGAR');
 await foto('Gala');
 expect(await d.locator(".cb-bola").evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBeTruthy();
 await expect(d.locator(".cb-ranking .cb-eu")).toContainText(c.nome);
 await expect(d.locator('.cb-ranking li')).toHaveCount(3);
 await d.locator('.cb-rever').click();
 await expect(d.locator('.cb-cinema-confetes i')).toHaveCount(pos===1?22:0);
 await d.locator('footer button').click();
 await expect(d.getByRole('region',{name:'Resumo da temporada'})).toBeVisible();
 expect((await lerSave(page)).c.lista).toEqual(c.lista);
});
