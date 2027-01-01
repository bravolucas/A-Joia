import {test,expect} from '@playwright/test';
import {instalarSave} from './helpers/save-browser.mjs';
import {criarJogador,VERSAO_RAPIDO} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,prepararElencoTecnico} from '../src/treinador/tecnico.js';
import {SAVE_TREINADOR} from '../src/simulacao/chavesCarreira.js';
const URL='http://127.0.0.1:4173/A-Joia/';
// F10.3: o "voltar" do celular volta à área anterior em vez de sair do jogo.
for(const width of [390,1366])test('F10.3: voltar do navegador entre áreas em '+width+'px',async({page})=>{
 test.setTimeout(90000);
 const base=criarJogador({nome:'Auditoria Voltar',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'F10-VOLTAR'});
 let c=iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
 const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);c=prepararElencoTecnico(c);
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.setViewportSize({width,height:900});await page.goto(URL);
 await instalarSave(page,{v:VERSAO_RAPIDO,etapa:'tecnico',c},SAVE_TREINADOR);await page.reload();
 await page.getByRole('button',{name:/Continuar.*Auditoria Voltar|Modo Treinador.*Auditoria Voltar/}).click();
 const nav=page.getByRole('navigation',{name:'Áreas do treinador'}),area=n=>nav.getByRole('button',{name:n,exact:true});
 const titulo=n=>page.locator('.ct-manager .ctm-page-heading h1').filter({hasText:n});
 await expect(area('Elenco')).toBeVisible();
 const inicio=await page.evaluate(()=>history.length);
 await area('Elenco').click();await expect(titulo('Elenco')).toBeVisible();
 await area('Carreira').click();await expect(titulo('Carreira')).toBeVisible();
 await page.goBack();await expect(titulo('Elenco')).toBeVisible();
 // Com o Arquivo Vivo aberto, voltar fecha a janela e continua no Elenco.
 await page.getByRole('navigation',{name:'Seções do elenco'}).getByRole('button',{name:'Vestiário',exact:true}).click();
 await page.getByRole('region',{name:'Expectativas do elenco'}).locator('.sch-lista article').first().getByRole('button').first().click();
 const arquivo=page.getByRole('dialog',{name:'História do futebol'});await expect(arquivo).toBeVisible();
 await page.goBack();await expect(arquivo).toHaveCount(0);await expect(titulo('Elenco')).toBeVisible();
 await page.goBack();await expect(page.locator('.ct-board')).toBeVisible();
 // Pelo menu, voltar à visão geral desfaz as entradas: não sobra "voltar" morto.
 await area('Elenco').click();await area('Carreira').click();await area('Visão geral').click();
 await expect(page.locator('.ct-board')).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>history.state?.joiaNivel)).toBe(0);
 expect(await page.evaluate(()=>history.length)).toBeLessThanOrEqual(inicio+2);
 expect(erros).toEqual([]);
});
