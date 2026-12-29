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
for(const width of [1440,390,320])test('Patrimônio '+width,async({page})=>{
 await page.setViewportSize({width,height:width===320?640:900});
 await page.emulateMedia({reducedMotion:'reduce'});
 const c=jogador();c.patrimonio=10000;await abrir(page,c);
 await page.locator('.csg-central .lj-atalho').click();
 const loja=page.locator('.lj');
 await loja.getByRole('button',{name:'Estilo de vida',exact:true}).click();
 await page.evaluate(()=>document.fonts.ready);
 await page.mouse.move(0,0);
 await expect(loja.locator(".vs-saldo").first()).toContainText("Saldo após a compra");
 if(process.env.FOTO&&width!==320)await page.screenshot({path:'/mnt/data/Vida-'+process.env.FOTO+'-'+width+'.png'});
 expect((await lerSave(page)).c.patrimonio).toBe(10000);
 await loja.getByRole('button',{name:'UPs temporários',exact:true}).click();
 await loja.locator('.lj-grid').getByRole('button',{name:/Comprar UP de finalização por/}).click();
 await expect.poll(async()=>(await lerSave(page)).c.patrimonio).toBeLessThan(10000);
 await page.keyboard.press('Escape');await expect(loja).toHaveCount(0);
});
