import {test,expect} from '@playwright/test';
import {criarJogador} from '../src/jogador/rapido.js';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
const base='http://127.0.0.1:4173/A-Joia/';
test.setTimeout(90000);
function jogador(){
 const c=criarJogador({nome:'Atleta Teste',nac:'BRA',posicao:'ATA',personalidade:'ascensao',origem:'base',pe:'destro',numero:9,ritmo:'normal',codigo:'MERCADO-SIG'});
 c.idade=22;c.flags.baseEscolhida=true;c.clubeNome='Santos';c.primeiroClube='Santos';c.desafioAno=c.ano;
 c.contrato={clube:'Santos',anos:3,restantes:3,salario:1000,multa:30000};return c;
}
async function abrir(page,c,extras={}){
 await page.goto(base);await instalarSave(page,{v:1,etapa:'evento',c,auto:false,...extras});
 await page.reload();await page.getByRole('button',{name:/Continuar · Atleta Teste/}).click();
}
for(const [width,height] of [[1440,1000],[390,844],[320,640]])test('Mercado da História '+width,async({page})=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await abrir(page,jogador());
 const mercado=page.locator('.csg-central .jr-mercado-aba');
 await mercado.locator(':scope > summary').click();
 const antes=await lerSave(page);
 await mercado.getByLabel('Buscar clube').fill('Palmeiras');
 await mercado.getByRole('button',{name:'Analisar Palmeiras',exact:true}).click();
 await expect(mercado.locator('.me-alvo-nome')).toContainText('Palmeiras');
 // A análise aparece junto do clube tocado, não no fim da lista.
 await expect(mercado.locator('.me-clube.me-selecionado + .me-detalhe')).toBeVisible();
 await mercado.evaluate(el=>window.scrollBy(0,el.getBoundingClientRect().top-(innerWidth>800?250:190)));
 await page.mouse.move(0,0);await page.evaluate(()=>document.fonts.ready);
 if(process.env.FOTO&&width!==320)await page.screenshot({path:'/mnt/data/Mercado-'+process.env.FOTO+'-'+width+'.png'});
 expect(await mercado.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 expect((await lerSave(page)).c).toEqual(antes.c);
});
test('negociar uma oferta não assina o contrato',async({page})=>{
 const clube='Palmeiras';
 await abrir(page,jogador(),{evento:{id:'propostas',titulo:'Propostas',texto:'Proposta de teste',opcoes:[{id:'ir:'+clube,label:'Negociar com o '+clube,oferta:{clube},negociar:{clube,tipo:'transferencia'}}]}});
 const oferta=page.locator('[data-oferta-signature]');
 await expect(oferta).toContainText('Assinar contrato');
 // Tocar no cartão só lê a proposta; assinar exige o botão.
 await oferta.locator('h3').click();
 expect((await lerSave(page)).c.clubeNome).toBe('Santos');
 await expect(page.getByRole('dialog')).toHaveCount(0);
 await oferta.getByRole('button',{name:'Negociar com o Palmeiras'}).click();
 await expect.poll(async()=>(await lerSave(page)).etapa).toBe('negociacao');
 await expect(page.locator("[data-mesa-signature]")).toContainText("Paciência da diretoria");
 if(process.env.FOTO)await page.screenshot({path:"/mnt/data/Negociacao-"+process.env.FOTO+".png"});
 expect((await lerSave(page)).c.clubeNome).toBe('Santos');
});
