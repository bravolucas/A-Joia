import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {criarJogador,aposentar} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnico,iniciarCalendarioTecnico,prepararElencoTecnico} from '../src/treinador/tecnico.js';
import {FORMACOES_POSICIONAIS_TECNICO} from '../src/treinador/escalacaoPosicionalTecnico.js';
test.setTimeout(90000);
function carreira(){
 const c=iniciarCarreiraTecnico(aposentar({...criarJogador({nome:'Elenco Gelo',nac:'BRA',posicao:'ATA',personalidade:'equilibrado',origem:'base',pe:'destro',numero:9,ritmo:'equilibrado',codigo:'ELENCO-GELO'}),idade:40}));
 Object.assign(c.tecnico,{modalidade:'historia',motorTecnicoVersao:2,propostasCoerentesVersao:4,clube:'Flamengo',pais:'Brasil',liga:'brasileirao',reputacao:80,diretoria:80,torcida:75,clubeInicialEscolhido:true,opcoesInicio:[]});
 return prepararElencoTecnico(c);
}
async function abrir(page,c){
 await page.emulateMedia({reducedMotion:'reduce'});await page.addInitScript(()=>localStorage.setItem('a-joia:pular-sorteios','1'));
 await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,{v:1,etapa:'tecnico',c});await page.reload();
 await page.getByRole('button',{name:/Continuar · Elenco Gelo/}).click();const nav=page.getByRole('navigation',{name:'Áreas do treinador'});await expect(nav).toBeVisible();await page.waitForTimeout(900);
 const f=page.getByRole('button',{name:'Fechar janela',exact:true});for(let k=0;k<4&&await f.count();k++){await f.last().click();await page.waitForTimeout(250);}
 await nav.getByRole('button',{name:'Elenco',exact:true}).click();
}
const secao=(page,nome)=>page.getByRole('navigation',{name:'Seções do elenco'}).getByRole('button',{name:nome,exact:true});

for(const width of [320,390,768,1366])test(`elenco: campo, lista, ficha e vestiário sem alterar o save em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:844});const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await abrir(page,iniciarCalendarioTecnico(carreira()));const antes=await lerSave(page);
 const esc=page.getByRole('article',{name:'Escalação provável'}),campo=esc.getByRole('list',{name:'Titulares'});
 for(const [formacao,vagas] of Object.entries(FORMACOES_POSICIONAIS_TECNICO)){
  await esc.getByRole('group',{name:'Formação'}).getByRole('button',{name:formacao,exact:true}).click();
  await expect(esc.getByRole('heading',{name:'Escalação provável · '+formacao})).toBeVisible();
  const siglas=(await campo.locator('small').allTextContents()).map(x=>x.replace(' *',''));expect(siglas).toEqual([...vagas]);
  // Nenhum marcador cobre o outro nem sai do campo.
  const ruim=await campo.evaluate(ol=>{const q=ol.parentElement.getBoundingClientRect(),c=[...ol.querySelectorAll('button')].map(b=>[...b.querySelectorAll('b,span')].map(x=>x.getBoundingClientRect()));const r=[];c.forEach((a,i)=>{if(a.some(x=>x.left<q.left||x.right>q.right||x.top<q.top||x.bottom>q.bottom))r.push('fora '+i);c.slice(i+1).forEach((b,j)=>{if(a.some(x=>b.some(y=>x.left<y.right-1&&y.left<x.right-1&&x.top<y.bottom-1&&y.top<x.bottom-1)))r.push(i+'x'+(i+1+j));});});return r;});
  expect(ruim,formacao).toEqual([]);
 }
 // Com a temporada em andamento a formação é só consulta.
 await esc.getByRole('group',{name:'Formação'}).getByRole('button',{name:'3-5-2',exact:true}).click();
 await expect(esc.getByRole('button',{name:'Usar 3-5-2'})).toBeDisabled();await expect(esc).toContainText('só muda na pré-temporada');
 const reserva=esc.getByRole('region',{name:'Banco provável'}).getByRole('button').nth(1),nome=await reserva.locator('span').textContent();
 await reserva.click();const atleta=esc.getByRole('region',{name:'Atleta selecionado'});await expect(atleta).toContainText(nome);await expect(atleta).toContainText('reserva');
 await atleta.getByRole('button',{name:'Ver atributos e treino'}).click();
 const ficha=page.getByRole('region',{name:'Perfil de desenvolvimento'});await expect(ficha.getByRole('combobox',{name:'Atleta',exact:true}).locator('option:checked')).toContainText(nome);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await secao(page,'Jogadores').click();await expect(page.getByRole('region',{name:'Lista de jogadores'}).locator('tbody tr').first()).toBeVisible();
 await secao(page,'Vestiário').click();const vest=page.getByRole('region',{name:'Expectativas do elenco'}),linhas=vest.locator('.sch-lista>article');
 await expect(linhas).toHaveCount(12);await vest.getByRole('button',{name:/^Mostrar os \d+ atletas$/}).click();expect(await linhas.count()).toBeGreaterThan(12);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.evaluate(()=>scrollTo(0,0));
 for(const b of await page.getByRole('navigation',{name:'Seções do elenco'}).getByRole('button').all())await expect(b).toBeInViewport({ratio:0.99});
 expect(await lerSave(page)).toEqual(antes);expect(erros).toEqual([]);
});
test('pré-temporada: a formação confirmada fica salva e volta ao reabrir',async({page})=>{
 await page.setViewportSize({width:1366,height:844});await abrir(page,carreira());
 const esc=page.getByRole('article',{name:'Escalação provável'});await expect(esc.getByRole('button',{name:'Em uso'})).toBeDisabled();
 await esc.getByRole('button',{name:'4-3-3',exact:true}).click();expect((await lerSave(page)).c.tecnico.formacao).toBeUndefined();
 await esc.getByRole('button',{name:'Usar 4-3-3'}).click();await expect(esc).toContainText('4-3-3 · formação em uso');
 await expect.poll(async()=>(await lerSave(page))?.c.tecnico.formacao).toBe('4-3-3');
 await page.reload();await page.getByRole('button',{name:/Continuar · Elenco Gelo/}).click();await page.waitForTimeout(900);
 const f=page.getByRole('button',{name:'Fechar janela',exact:true});for(let k=0;k<4&&await f.count();k++){await f.last().click();await page.waitForTimeout(250);}
 await page.getByRole('navigation',{name:'Áreas do treinador'}).getByRole('button',{name:'Elenco',exact:true}).click();
 await expect(esc.getByRole('heading',{name:'Escalação provável · 4-3-3'})).toBeVisible();
});
test('avisos da central abrem a parte certa do elenco',async({page})=>{
 await page.setViewportSize({width:1366,height:844});await abrir(page,carreira());
 await page.getByRole('navigation',{name:'Áreas do treinador'}).getByRole('button',{name:'Visão geral',exact:true}).click();
 await page.getByRole('region',{name:'Pendências da temporada'}).getByRole('button',{name:/contrato\(s\) a revisar/}).click();
 await expect(secao(page,'Jogadores')).toHaveAttribute('aria-pressed','true');
});
