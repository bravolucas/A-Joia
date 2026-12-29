import {instalarSave,lerSave,aguardarSave} from './helpers/save-browser.mjs';
// Full-world fixtures include thousands of players and IndexedDB hydration.
test.setTimeout(90000);
import{test,expect}from'@playwright/test';
import{criarJogador,jogarTemporada,fecharTemporada,aplicarMomento}from'../src/jogador/rapido.js';
const base='http://127.0.0.1:4173/A-Joia/';
function atleta(){const c=criarJogador({nome:'Lucas Campeão',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',pe:'destro',numero:9,ritmo:'normal',codigo:'FESTA-COPA'});c.ano=2027;c.idade=20;c.clubeNome='Santos';c.primeiroClube='Santos';c.flags.baseEscolhida=true;c.desafioAno=c.ano;for(const a of Object.keys(c.attrs))c.attrs[a]=67;return c;}
function final(){const r=jogarTemporada(atleta());r.card.copa=null;r.card.selecao=null;r.card.titulos=[];r.card.copaNac={nome:'Copa do Brasil',fase:'Final'};r.card.pendente={tipo:'copa',nome:'Copa do Brasil',titulo:'Final da Copa do Brasil',mini:'penalti',texto:'O título está na sua cobrança',ordem:1,total:1,adversario:{tipo:'clube',nome:'Flamengo'}};r.card.filaMomentos=[];return r;}
async function abrir(page,estado){await page.goto(base);await instalarSave(page,((s)=>({v:1,...s}))(estado),"ajoia_rapido_v1");await page.reload();await page.getByRole('button',{name:/Continuar · Lucas Campeão/}).click();await aguardarSave(page);if(['fechamento','festa','bolaOuro'].includes(estado.etapa))await expect(page.getByRole('dialog',{name:/Resultado da temporada|Fim da temporada/}).first()).toBeVisible({timeout:30000});for(let i=0;i<12;i++){const intro=page.getByRole('dialog',{name:/Resultado da temporada/});if(!await intro.count())break;await intro.getByRole('button',{name:/Próximo resultado|Ver resumo da temporada/}).click();await aguardarSave(page);}}
for(const width of [1440,390,320])test('Balanço Signature '+width,async({page})=>{
 const height=width===320?568:900;
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 const r=final(),f=fecharTemporada(r.c,aplicarMomento(r.card,true));
 if(width===320)f.card.titulos=[];
 await abrir(page,{etapa:'fechamento',...f});
 const d=page.getByRole('dialog',{name:'Fim da temporada 2027'});
 await expect(d).toBeVisible();await page.evaluate(()=>document.fonts.ready);
 await page.mouse.move(0,0);
 if(process.env.FOTO&&width!==320)await page.screenshot({path:'/mnt/data/Balanco-'+process.env.FOTO+'-'+width+'.png',animations:'disabled'});
 await expect(d.getByRole("region",{name:"Resumo da temporada"})).toContainText("Assistências");
 await expect(d.locator(".ft-numeros")).toHaveCount(1);
 const btn=d.getByRole('button',{name:/Continuar carreira/});
 await expect(btn).toBeInViewport({ratio:0.99});
 expect(await d.locator('.ft-corpo').evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBeTruthy();
 expect((await lerSave(page)).etapa).toBe('fechamento');
 await btn.click();await expect(d).toHaveCount(0);
 await expect.poll(async()=>(await lerSave(page)).c.ano).toBe(2028);
});
