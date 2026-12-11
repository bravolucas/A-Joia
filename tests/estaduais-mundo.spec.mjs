import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {criarJogador,jogarTemporada,fecharTemporada,aplicarMomento,resolverCopaAuto} from '../src/jogador/rapido.js';
import {ESTADUAIS} from '../src/dados/data.js';
import {corrigirNacionalidadesReais} from '../src/dados/corrigirNacionalidadeAtletasReais.js';
test.setTimeout(90000);
const url='http://127.0.0.1:4173/A-Joia/';
let pronto;
function fixture(){
 if(pronto)return structuredClone(pronto);
 const c=criarJogador({nome:'Estaduais Vivos',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'equilibrado',codigo:'ESTADOS-UI'});
 c.clubeNome='Arsenal';c.flags.baseEscolhida=true;
 let r=jogarTemporada(c);while(r.card.pendente)r.card=aplicarMomento(r.card,true);r.card=resolverCopaAuto(r.c,r.card);
 const f=fecharTemporada(r.c,r.card);f.c.desafioAno=f.c.ano;
 // Save já no formato atual: a migração de nacionalidades (#263) roda ao carregar
 // e seria gravada no próximo salvamento, mascarando o que este teste verifica
 // (abrir o histórico não altera o universo).
 pronto={v:1,etapa:'evento',c:corrigirNacionalidadesReais(f.c),auto:false};return structuredClone(pronto);
}
for(const width of [390,1366])test(`estaduais com histórico real e calendário externo salvo, jogando na Inglaterra em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});const erros=[];page.on('pageerror',e=>erros.push(e.message));
 const save=fixture(),edicoes=save.c.universo.edicoes.filter(e=>e.tipo==='estadual');expect(edicoes.length).toBe(27);
 await page.goto(url);await expect(page.getByRole('button',{name:/Modo Carreira completo/})).toBeVisible();await instalarSave(page,save);await page.reload();await page.getByRole('button',{name:/Continuar · Estaduais Vivos/}).click();
 const antes=await lerSave(page);await page.getByRole('button',{name:'Ver história do Arsenal',exact:true}).click();
 const d=page.getByRole('dialog',{name:'História do futebol'});await d.getByRole('button',{name:'Competições',exact:true}).click();await d.getByLabel('Competição do histórico').selectOption(ESTADUAIS.SP);
 const atual=edicoes.find(e=>e.nome===ESTADUAIS.SP);await expect(d.locator('.hf-campeao-atual')).toContainText(atual.campeao);await expect(d.locator('.hf-campeao-atual')).toContainText(String(atual.ano));
 const partidas=d.getByRole('region',{name:'Edições da competição'});await expect(partidas).toBeVisible();
 await expect(partidas.getByRole('button',{name:/TODOS OS JOGOS/})).toHaveAttribute('aria-expanded','false');
 await expect(partidas.locator('.mv-jogos > li')).toHaveCount(0);
 await partidas.getByRole('button',{name:/TODOS OS JOGOS/}).click();
 await expect(partidas.getByRole('region',{name:'Partida por partida'}).locator('.mv-jogos > li').first()).toBeVisible();
 const historico=d.locator('.hf-historico-competicao');await historico.locator('summary').click();await expect(historico.getByRole('list',{name:'Campeões estaduais anteriores à carreira'})).toContainText('1902');await expect(historico).toContainText('2024');await expect(historico).toContainText('Palmeiras');
 const corinthians=d.locator('.hf-ranking-campeoes li').filter({has:page.getByRole('button',{name:'Corinthians',exact:true})});await expect(corinthians).toContainText('30 na base');
 await d.locator('.hf-ranking-campeoes').getByRole('button',{name:'Santos',exact:true}).click();
 const galeria=d.getByRole('region',{name:'Galeria do Santos'}),taca=galeria.locator('.hf-taca').filter({has:page.getByRole('button',{name:ESTADUAIS.SP,exact:true})});
 await expect(taca).toContainText('22 no acervo inicial');await expect(taca.locator('strong').first()).toHaveText(`${22+(atual.campeao==='Santos'?1:0)}×`);
 await taca.locator('summary').click();await expect(taca).toContainText('1935');await expect(taca).toContainText('2016');await expect(galeria.locator('.hf-primeiros').filter({hasText:'Primeira Campeonato Paulista'})).toHaveCount(0);
 await page.screenshot({path:`test-results/estadual-historico-${width}.png`,animations:'disabled'});
 await taca.getByRole('button',{name:ESTADUAIS.SP,exact:true}).click();await d.getByLabel('Competição do histórico').selectOption(ESTADUAIS.RR);
 const roraima=edicoes.find(e=>e.nome===ESTADUAIS.RR);await expect(d.locator('.hf-campeao-atual')).toContainText(roraima.campeao);await expect(d.getByRole('region',{name:'Edições da competição'})).toContainText(String(roraima.ano));
 await expect(partidas.getByRole('button',{name:/TODOS OS JOGOS/})).toHaveAttribute('aria-expanded','false');
 await partidas.getByRole('button',{name:/TODOS OS JOGOS/}).click();
 await expect(partidas.locator('.mv-jogos > li').first()).toBeVisible();
 await page.screenshot({path:`test-results/estadual-mundo-${width}.png`,animations:'disabled'});expect(await d.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
 await d.getByRole('button',{name:'Voltar ao jogo',exact:true}).click();const depois=await lerSave(page);expect(depois.c.universo).toEqual(antes.c.universo);
 await page.reload();await page.getByRole('button',{name:/Continuar · Estaduais Vivos/}).click();await page.getByRole('button',{name:'Ver história do Arsenal',exact:true}).click();await d.getByRole('button',{name:'Competições',exact:true}).click();await d.getByLabel('Competição do histórico').selectOption(ESTADUAIS.RR);await expect(d.locator('.hf-campeao-atual')).toContainText(roraima.campeao);expect(erros).toEqual([]);
});
