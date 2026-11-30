import {instalarSave,lerSave,aguardarSave} from './helpers/save-browser.mjs';
// Full-world fixtures include thousands of players and IndexedDB hydration.
test.setTimeout(90000);
import {escolhasCopa} from '../src/treinador/estrategiasCopas.js';
import {test,expect} from '@playwright/test';
import {criarJogador,jogarTemporada} from '../src/jogador/rapido.js';
import {prepararEstadualJogador} from '../src/jogador/estadualJogador.js';
import {decisaoCopa,escolherCopa} from '../src/treinador/copasEscolha.js';
// O sorteio animado das copas tem teste próprio (sorteio-copas.spec); aqui as decisões vêm direto.
test.beforeEach(async({page})=>{await page.addInitScript(()=>localStorage.setItem('a-joia:pular-sorteios','1'));});
function jogador(clube='Flamengo',ritmo='normal'){const c=criarJogador({nome:'Jogador em campo',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',pe:'destro',numero:9,codigo:'JOGADOR-COPAS',ritmo});c.clubeNome=clube;c.flags.baseEscolhida=true;c.desafioAno=c.ano;return c;}
async function abrir(page,s){await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,((s)=>({v:1,auto:false,...s}))(s),"ajoia_rapido_v1");await page.reload();await page.getByRole('button',{name:/Continuar · Jogador em campo/}).click();}
for(const ritmo of ['normal','expresso','intenso'])for(const width of [320,1366])test(`jogador ${ritmo}: treino, estadual, Brasileiro e Libertadores com tema e escolhas em ${width}px`,async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width,height:width===320?568:768});const erros=[];page.on('pageerror',e=>erros.push(e.message));const c=jogador('Flamengo',ritmo);await abrir(page,{etapa:'evento',c});await page.locator('.tp-carta').first().click();await expect(page.getByRole('dialog',{name:'Copa em jogo · Campeonato Carioca'})).toBeVisible();let liga=false,lib=false;
 for(let i=0;i<90;i++){
  await aguardarSave(page);
  const d=page.getByRole('dialog');if(await page.getByRole('dialog',{name:'Calendário · Brasileirão'}).count())liga=true;
  if(await page.getByRole('dialog',{name:/Liga em jogo ·/}).count())liga=true;
  // Calendário contínuo: rodadas do Brasileirão entre os jogos de copa.
  const hub=page.getByRole('region',{name:'Calendário da temporada'});
  if(!(await d.count())&&await hub.count()){liga=true;await hub.getByRole('button',{name:/Pular próxima partida|Avançar a rodada/}).click();continue;}
  if(await page.getByRole('dialog',{name:'Copa em jogo · Libertadores'}).count()){lib=true;await expect(d.locator('.cce-corpo')).toHaveAttribute('data-tema','libertadores');await expect(d.locator('.cce-topo small')).toContainText('MODO RÁPIDO · JOGADOR');await expect(d.locator('.cce-opcoes button').nth(1)).toBeVisible();await expect(d.locator('.cce-opcoes button')).toHaveCount(3);await page.screenshot({path:`test-results/jogador-libertadores-${ritmo}-${width}.png`});break;}
  const next=d.getByRole('button',{name:/Ir para jogo de volta|Continuar campanha|Concluir campanha|Continuar temporada/});if(await next.count())await next.click();else await d.locator('.cce-opcoes button').first().click();
 }
 expect(liga).toBe(true);expect(lib).toBe(true);const salvo=await lerSave(page,"ajoia_rapido_v1").then(salvo=>(salvo));expect(salvo.c.tecnico).toBeUndefined();expect(salvo.c.temporadas).toHaveLength(0);expect(salvo.c.ano).toBe(c.ano);expect(erros).toEqual([]);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
for(const width of [320,1366])test(`retomar jogador antigo atualiza a agenda e mantém resultado já escolhido em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:768});await page.emulateMedia({reducedMotion:'reduce'});const c=jogador('Mirassol'),r=jogarTemporada(c),card=prepararEstadualJogador(r.c,r.card),d=decisaoCopa(card.estadualEmJogo);card.estadualEmJogo=escolherCopa(card.estadualEmJogo,d.chave,'controlar');await abrir(page,{etapa:'estadual',c:r.c,card});const dialog=page.getByRole('dialog',{name:'Copa em jogo · Campeonato Paulista'});await expect(dialog.getByRole('status')).toBeVisible();const s=await lerSave(page,"ajoia_rapido_v1").then(salvo=>(salvo));expect(s.card.calendarioCopas.migrado).toBe(true);expect(s.card.estadualEmJogo).toEqual(card.estadualEmJogo);expect(s.c.ano).toBe(r.c.ano);await page.reload();await page.getByRole('button',{name:/Continuar · Jogador em campo/}).click();await expect(dialog.getByRole('status')).toBeVisible();expect((await lerSave(page,"ajoia_rapido_v1").then(salvo=>(salvo))).card.estadualEmJogo).toEqual(card.estadualEmJogo);
});
