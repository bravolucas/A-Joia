import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {criarJogador,VERSAO_RAPIDO} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,prepararElencoTecnico,iniciarCalendarioTecnico} from '../src/treinador/tecnico.js';
import {SAVE_TREINADOR} from '../src/simulacao/chavesCarreira.js';
test.setTimeout(90000);
function carreira(calendario=true){
 const base=criarJogador({nome:'Agenda Gelo',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'AGENDA-GELO'});
 let c=iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);c=prepararElencoTecnico(c);
 return calendario?iniciarCalendarioTecnico(c):c;
}
async function abrir(page,c,width){
 const erros=[];page.on('pageerror',e=>erros.push(e.message));await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.addInitScript(()=>localStorage.setItem('a-joia:pular-sorteios','1'));
 await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,{v:VERSAO_RAPIDO,etapa:'tecnico',c},SAVE_TREINADOR);await page.reload();
 await page.getByRole('button',{name:/Continuar.*Agenda Gelo|Modo Treinador.*Agenda Gelo/}).click();const nav=page.getByRole('navigation',{name:'Áreas do treinador'});await expect(nav).toBeVisible();await page.waitForTimeout(1500);
 const f=page.getByRole('button',{name:'Fechar janela',exact:true});for(let k=0;k<4&&await f.count();k++){await f.last().click();await page.waitForTimeout(250);}
 await nav.getByRole('button',{name:'Calendário',exact:true}).click();await expect(page.getByRole('heading',{level:1,name:'Calendário'})).toBeVisible();
 return {erros,ir:(nome,opcoes)=>page.getByRole('navigation',{name:'Áreas do calendário'}).getByRole('button',{name:nome,exact:true}).click(opcoes),salvo:()=>lerSave(page,SAVE_TREINADOR)};
}
const semEstouro=page=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
for(const width of [320,1366])test(`calendário: mês, temporada, resultados e mundo consultam sem alterar o save em ${width}px`,async({page})=>{
 const {erros,ir,salvo}=await abrir(page,carreira(),width),antes=await salvo();
 const painel=page.getByRole('complementary',{name:'Jogo selecionado'}),dias=page.locator('.cx-mes button');
 await expect(painel).toBeVisible();await expect(dias.first()).toBeVisible();await expect(dias.first().locator('.joia-escudo')).toHaveCount(1);
 const futuro=page.locator('.cx-mes button:not([data-proximo])').first();await futuro.click();await expect(futuro).toHaveAttribute('aria-pressed','true');
 await expect(painel.getByRole('button',{name:'Simular até este dia'})).toBeVisible();expect(await semEstouro(page)).toBe(true);
 await page.getByRole('button',{name:'Temporada inteira',exact:true}).click();await expect(page.locator('.cx-linha').nth(3).locator('.joia-escudo')).toHaveCount(1);
 const cores=await page.locator('.cx-linha').evaluateAll(l=>l.map(e=>getComputedStyle(e).borderLeftColor));expect(cores.length).toBeGreaterThan(10);expect(new Set(cores).size,'estadual e liga têm cores diferentes').toBeGreaterThan(1);
 expect(await semEstouro(page)).toBe(true);
 await ir('Resultados');expect(await semEstouro(page)).toBe(true);await ir('Pelo mundo');await expect(page.getByRole('region',{name:'Próximas rodadas'})).toBeVisible();expect(await semEstouro(page)).toBe(true);
 expect(await salvo()).toEqual(antes);
 await page.getByRole('region',{name:'Próximas rodadas'}).locator('.ajoia-entity-link').first().click();await expect(page.getByRole('dialog').first()).toBeVisible();
 expect(erros).toEqual([]);
});
test('calendário: simular até um dia avança a temporada e registra os resultados',async({page})=>{
 const {erros,ir}=await abrir(page,carreira(),1366);await page.getByRole('button',{name:'Temporada inteira',exact:true}).click();
 await page.getByRole('button',{name:/^Simular até/}).nth(1).click();
 await expect.poll(async()=>{const f=page.getByRole('button',{name:'Fechar janela',exact:true});if(await f.count())await f.last().click({timeout:1500}).catch(()=>{});await ir('Resultados',{timeout:1500}).catch(()=>{});return page.locator('.cx-resultados .cx-jogo').count();},{timeout:45000}).toBeGreaterThan(0);
 await expect(page.locator('.cx-jogo .joia-escudo').first()).toBeVisible();expect(erros).toEqual([]);
});
test('a partida usa a cor e a taça da competição',async({page})=>{
 const {erros}=await abrir(page,carreira(),390);await page.getByRole('complementary',{name:'Jogo selecionado'}).getByRole('button',{name:/Retomar partida|Continuar a competição/}).click();
 const jogo=page.locator('.jogo-tema');await expect(jogo).toBeVisible();await expect(jogo.locator('.cce-topo h2 .ajoia-entity-link')).toBeVisible();
 const [borda,cor]=await jogo.locator('.cce-corpo').evaluate(e=>{const s=getComputedStyle(e),d=document.createElement('i');d.style.color=s.getPropertyValue('--cce-cor');document.body.append(d);const c=getComputedStyle(d).color;d.remove();return [s.borderTopColor,c];});expect(borda).toBe(cor);
 expect(erros).toEqual([]);
});
test('pré-temporada: o calendário abre mesmo sem jogos marcados',async({page})=>{
 const {erros,ir}=await abrir(page,carreira(false),390);await expect(page.getByRole('heading',{name:'A temporada ainda não começou'})).toBeVisible();await ir('Pelo mundo');await ir('Resultados');expect(await semEstouro(page)).toBe(true);expect(erros).toEqual([]);
});
