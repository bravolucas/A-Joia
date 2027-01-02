import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {criarJogador,VERSAO_RAPIDO} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,prepararElencoTecnico} from '../src/treinador/tecnico.js';
import {SAVE_TREINADOR} from '../src/simulacao/chavesCarreira.js';
const URL='http://127.0.0.1:4173/A-Joia/';
for(const width of [390,1366])test('F4.6: editor, escolhas manuais e recarga em '+width+'px',async({page},info)=>{
 test.setTimeout(150000);
 const nome='Auditoria Rotinas',base=criarJogador({nome,nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'F46-ROTINAS'});
 let c=iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
 const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);c=prepararElencoTecnico(c);
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.setViewportSize({width,height:900});await page.goto(URL);
 await instalarSave(page,{v:VERSAO_RAPIDO,etapa:'tecnico',c},SAVE_TREINADOR);await page.reload();
 const editor=page.getByRole('article',{name:'Editor de bolas paradas'});
 const ofensiva=editor.getByLabel('Rotina ofensiva'),defensiva=editor.getByLabel('Rotina defensiva'),cobrador=editor.getByLabel('Cobrador 1',{exact:true});
 async function entrar(){
  await page.getByRole('button',{name:/Continuar.*Auditoria Rotinas|Modo Treinador.*Auditoria Rotinas/}).click();
  await page.getByRole('navigation',{name:'Áreas do treinador'}).getByRole('button',{name:'Clube',exact:true}).click();
  await page.getByRole('navigation',{name:'Áreas do clube'}).getByRole('button',{name:'Comissão'}).click();await page.getByRole('navigation',{name:'Comissão',exact:true}).getByRole('button',{name:'Bolas paradas'}).click();
  await expect(editor).toBeVisible({timeout:30000});
 }
 await entrar();await expect(ofensiva).toBeEnabled();await ofensiva.selectOption('curta');await defensiva.selectOption('zona');
 await expect(cobrador).toBeVisible();
 await expect(cobrador).toBeEnabled();
 await expect.poll(async()=>cobrador.locator('option:not([disabled])').evaluateAll(opts=>opts.filter(o=>o.value).length),{timeout:30000,message:'O editor deve listar atletas elegíveis do elenco real'}).toBeGreaterThan(0);
 const id=await cobrador.locator('option:not([disabled])').evaluateAll(opts=>opts.find(o=>o.value)?.value);expect(id).toBeTruthy();await cobrador.selectOption(id);
 expect(await editor.getByLabel('Alvos ofensivos 1',{exact:true}).locator('option').evaluateAll((opts,id)=>opts.find(o=>o.value===id)?.disabled,id)).toBe(true);
 await editor.getByRole('button',{name:'Salvar rotinas'}).click();
 await expect(editor.getByRole('status')).toHaveText('Rotinas de bolas paradas registradas.');
 const salvo=async()=>{const s=await lerSave(page,SAVE_TREINADOR);return s?.c?.tecnico?.bolasParadasF46;};
 await expect.poll(async()=>{const p=await salvo();return [p?.ofensiva,p?.defensiva,p?.manuais?.cobrador?.[0]];},{timeout:30000}).toEqual(['curta','zona',id]);
 await editor.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('f46-editor-'+width+'.png'),fullPage:true});
 await page.reload();await entrar();await expect(ofensiva).toHaveValue('curta');await expect(defensiva).toHaveValue('zona');await expect(cobrador).toHaveValue(id);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 expect(erros).toEqual([]);
});
