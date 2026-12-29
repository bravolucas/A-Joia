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
for(const width of [1440,390,320])test('Propostas de julho '+width,async({page})=>{
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 const c=jogador();
 c.historia2={versao:1,ativo:true,registros:[],motorLiga:1,motorEstatisticas:1,motorMercado:1};
 const ofertas=['Flamengo','Benfica'].map((clube,i)=>({
  clube,ligaNome:i?'Liga Portugal':'Brasileirão',forca:82,modo:i?'fim-temporada':'imediata',
  situacao:'aberta',salario:1800+i*500,luvas:400,valor:14000,anos:3,multa:40000,
  papel:i?'rotacao':'titular',papelMaximo:'titular'
 }));
 const card={ano:c.ano,clube:'Santos',ovr:74,calendarioCopas:{pausa:{tipo:'janelaH8'}},janelaH8:{versao:1,ano:c.ano,data:7,ofertas,decisao:null}};
 await abrir(page,c,{etapa:'janelaH8',card});
 const painel=page.locator('section[aria-labelledby="janela-h8-titulo"]');
 await expect(painel.locator('li')).toHaveCount(2);
 await page.evaluate(()=>document.fonts.ready);
 if(process.env.JANELA_FOTO&&width!==320)await page.screenshot({path:'/mnt/data/Janela-'+process.env.JANELA_FOTO+'-'+width+'.png',fullPage:true,animations:'disabled'});
 expect(await painel.evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBeTruthy();
 await painel.getByRole('button',{name:/Pedir salário maior/}).first().click();
 await expect.poll(async()=>(await lerSave(page)).card.janelaH8.ofertas[0].negociada).toBe('salario');
 const salvo=await lerSave(page);
 expect(salvo.c.clubeNome).toBe('Santos');
 expect(salvo.card.janelaH8.decisao).toBeNull();
 expect(salvo.card.janelaH8.ofertas[1]).toEqual(ofertas[1]);
});
