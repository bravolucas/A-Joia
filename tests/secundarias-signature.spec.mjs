import {instalarSave,lerSave} from './helpers/save-browser.mjs';
// Full-world fixtures include thousands of players and IndexedDB hydration.
test.setTimeout(90000);
import{test,expect}from'@playwright/test';
import{criarJogador,opcoesDeTraco,gerarColetiva}from'../src/jogador/rapido.js';
const base='http://127.0.0.1:4173/A-Joia/';
function jogador(){const c=criarJogador({nome:'Lucas Bravo',nac:'BRA',posicao:'MD',personalidade:'ascensao',origem:'base',pe:'destro',numero:8,ritmo:'normal',codigo:'TELAS-LEGADAS'});c.flags.baseEscolhida=true;c.idade=19;c.ano=2030;c.desafioAno=c.ano;return c;}
async function abrir(page,s){await page.goto(base);await instalarSave(page,((s)=>({v:1,auto:false,...s}))(s),"ajoia_rapido_v1");await page.reload();await page.getByRole('button',{name:s.etapa==='fim'?/Rever legado · Lucas Bravo/:/Continuar · Lucas Bravo/}).click();if(s.etapa==='fim')await page.getByRole('button',{name:'Fechar museu pessoal',exact:true}).click();}
for(const width of [1440,390,320]){
 const height=width===320?568:900;
 async function preparar(page){
  await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
  const c=jogador();c.clubeNome='Santos';c.primeiroClube='Santos';return c;
 }
 async function conferir(page,nome){
  await page.evaluate(()=>document.fonts.ready);await page.mouse.move(0,0);
  if(process.env.FOTO&&width!==320)await page.screenshot({path:'/mnt/data/'+nome+'-'+process.env.FOTO+'-'+width+'.png',fullPage:true,animations:'disabled'});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 test('Traços '+width,async({page})=>{
  const c=await preparar(page),opcoes=opcoesDeTraco(c);
  await abrir(page,{etapa:'traco',c,opcoesTraco:opcoes.map(o=>o.id)});
  const escolhas=page.locator('.rp-tracos>button');await expect(escolhas).toHaveCount(opcoes.length);
  await conferir(page,'Tracos');await escolhas.first().click();
  await expect.poll(async()=>(await lerSave(page)).c.tracos).toContain(opcoes[0].id);
 });
 test('Coletiva '+width,async({page})=>{
  const c=await preparar(page),card={ano:c.ano,clube:c.clubeNome,titulos:[{tipo:'copa',nome:'Copa do Brasil'}],jogos:32,nota:7.5};
  const coletiva=gerarColetiva(c,card);
  await abrir(page,{etapa:'coletiva',c,card,ultimo:card,coletiva});
  const painel=page.locator('.fluxo-coletiva');
  await expect(painel.getByText('Não dar entrevista')).toBeVisible();
  await conferir(page,'Imprensa');await painel.locator('.rp-opcao').first().click();
  await expect(painel.getByRole('button',{name:'Continuar',exact:true})).toBeInViewport({ratio:.99});
  await expect(painel).toContainText(coletiva.opcoes[0].fala);
  await conferir(page,'Resposta');
  await expect.poll(async()=>(await lerSave(page)).resposta?.fala).toBe(coletiva.opcoes[0].fala);
 });
}
