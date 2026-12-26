import {test,expect} from '@playwright/test';
import {dispensarCelebracaoExpress} from './helpers/celebracao-express.mjs';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {CLUBES,LIGAS,POSICOES,NACIONALIDADES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
const url='http://127.0.0.1:4173/A-Joia/';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2026,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
const agir=(s,a)=>avancarCarreiraExpress(s,a,cat);
const entrar=page=>page.getByRole('button',{name:/Modo Express.*Atleta Contextual/}).click();
const semRolagem=page=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
async function abrir(page,estado,width){
 await page.setViewportSize({width,height:900});await page.goto(url);await instalarSave(page,estado,SAVE_EXPRESS_ANUAL);await page.reload();await entrar(page);
}
function criar(posicao){
 const base=criarCarreiraExpress({codigo:'browser-contextual-'+posicao,nome:'Atleta Contextual',nac:'BRA',posicao},cat);
 return agir(base,{tipo:'clube',clube:base.ofertas[0].clube});
}
// Avança pelo motor até a janela pedida: o navegador começa direto no caso.
function ate(janela){
 for(let k=0;k<60;k++){
  let s=criarCarreiraExpress({codigo:'janela-'+k,nome:'Atleta Contextual',nac:'BRA',posicao:'ATA',fluxoDireto:true,experiencia:3},cat);
  s=agir(s,{tipo:'clube-e-simular',clube:s.ofertas[2].clube});
  while(s.perfil.idade<39){
   const j=agir(s,{tipo:'continuar'});if(j.janela===janela&&(janela!=='dilema'||j.dilema.opcoes[0].resultados.length>1))return {s,j};
   s=agir(s,j.janela==='dilema'?{tipo:'dilema',opcao:j.dilema.opcoes[0].id}:j.janela==='emprestimo'?{tipo:'emprestimo',clube:j.ofertas[0].clube}:{tipo:'clube-e-simular',clube:(j.ofertas.find(o=>!o.emprestimo)||{clube:s.clube}).clube});
  }
 }
 throw Error('Sem cenário para '+janela);
}
for(const width of [320,390,1366])for(const posicao of ['ATA','GOL'])test('Express retoma save na decisão anterior '+posicao+' '+width+'px',async({page})=>{
 const estado=criar(posicao),erros=[];page.on('pageerror',e=>erros.push(e.message));
 await abrir(page,estado,width);
 const simular=page.getByRole('button',{name:'Simular temporada no '+estado.clube});
 await expect(simular).toBeVisible();expect(await semRolagem(page)).toBe(true);
 await simular.click();await dispensarCelebracaoExpress(page);
 expect((await lerSave(page,SAVE_EXPRESS_ANUAL)).temporadas).toHaveLength(1);
 await page.reload();await entrar(page);
 const decisao=page.getByRole('region',{name:'Decisão da temporada'});
 await expect(decisao).toBeVisible();
 await expect(page.getByRole('table',{name:'Temporadas por clubes'})).toContainText(estado.clube);
 await page.getByRole('button',{name:'Cartas',exact:true}).click();
 await expect(page.getByRole('region',{name:'Coleção de cartas'})).toBeVisible();
 await page.getByRole('button',{name:'Carreira',exact:true}).click();
 await decisao.locator('.pa-carta').first().click();await dispensarCelebracaoExpress(page);
 expect((await lerSave(page,SAVE_EXPRESS_ANUAL)).temporadas).toHaveLength(2);
 expect(await semRolagem(page)).toBe(true);expect(erros).toEqual([]);
});
for(const width of [390,1440]){
 test('dilema mostra a chance antes, o resultado depois e salva a escolha '+width+'px',async({page})=>{
  const {s,j}=ate('dilema');await abrir(page,s,width);
  const o=j.dilema.opcoes[0],carta=page.locator('.pa-carta').filter({hasText:o.nome});
  await expect(page.getByRole('heading',{name:j.dilema.titulo})).toBeVisible();
  for(const r of o.resultados)await expect(carta).toContainText(Math.round(r.p*100)+'%');
  await carta.click();
  const esperado=agir({...s,experiencia:3},{tipo:'dilema',opcao:o.id}).temporadas.at(-1).dilema;
  await expect(carta.locator('.pa-resultado[data-sorteado=true]')).toContainText(esperado.texto);
  await dispensarCelebracaoExpress(page);
  expect((await lerSave(page,SAVE_EXPRESS_ANUAL)).temporadas.at(-1).dilema).toEqual(esperado);
 });
 test('empréstimo marca o ano na linha do tempo e volta com escolha '+width+'px',async({page})=>{
  const {s,j}=ate('emprestimo');await abrir(page,s,width);
  await expect(page.getByRole('heading',{name:'Hora de jogar'})).toBeVisible();
  await page.locator('.pa-carta').first().click();await dispensarCelebracaoExpress(page);
  const salvo=await lerSave(page,SAVE_EXPRESS_ANUAL);
  expect(salvo.temporadas.at(-1).emprestimo).toBe(s.clube);expect(salvo.clube).toBe(j.ofertas[0].clube);
  await expect(page.locator('.pa-seta')).toHaveCount(1);
  await expect(page.getByRole('heading',{name:'Fim do empréstimo'})).toBeVisible();
 });
}
test('no computador a carreira cabe numa tela, sem rolar',async({page})=>{
 const {s}=ate('mercado');await abrir(page,s,1440);
 expect(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight)).toBe(true);
});
for(const width of [320,390,1366])test('Express histórico integral e seleção separados '+width+'px',async({page})=>{
 const base=criar('ATA');
 const temporadas=Array.from({length:8},(_,i)=>({ano:2026+i,idade:16+i,clube:base.clube,ovrAntes:60+i,ovrDepois:61+i,jogos:40,gols:10,assist:5,nota:7,papel:'Titular',titulos:[],campanhas:[]}));
 temporadas[4]={...temporadas[4],jogos:45,gols:13,assist:7,selecao:{nome:'Copa do Mundo',convocado:true},porCompeticao:[{nome:'Liga',jogos:40,gols:10,assist:5},{nome:'Copa do Mundo',jogos:5,gols:3,assist:2}],campanhas:[{nome:'Copa do Mundo',tipo:'selecao',resultado:'Campeão'}],titulos:[{nome:'Copa do Mundo',tipo:'selecao'}]};
 await abrir(page,{...base,ano:2034,perfil:{...base.perfil,idade:24,ovr:68},temporadas},width);
 const tabela=page.getByRole('table',{name:'Temporadas por clubes'});
 await expect(tabela.locator('.pa-ano')).toHaveCount(8);await expect(tabela.locator('tbody tr')).toHaveCount(24);
 await expect(tabela.locator('.pa-ano').nth(4)).toContainText('40');
 await expect(tabela.locator('tfoot')).toContainText('532');
 await expect(tabela.locator('tfoot').getByRole('img',{name:'Copa do Mundo'})).toBeVisible();
 await page.getByRole('button',{name:/Ver temporada 2030/}).click();
 await expect(page.getByRole('region',{name:'Temporada 2030'})).toContainText('Campeão');
 expect(await semRolagem(page)).toBe(true);
});
