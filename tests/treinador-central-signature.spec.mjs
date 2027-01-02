import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {criarJogador,aposentar} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnico,iniciarCalendarioTecnico,prepararElencoTecnico,proximoCompromissoTecnico,avancarCalendarioTecnico} from '../src/treinador/tecnico.js';
test.setTimeout(90000);
function carreira(historia=true){
 const c=iniciarCarreiraTecnico(aposentar({...criarJogador({nome:'Central Gelo',nac:'BRA',posicao:'ATA',personalidade:'equilibrado',origem:'base',pe:'destro',numero:9,ritmo:'equilibrado',codigo:'TREINADOR-GELO'}),idade:40}));
 Object.assign(c.tecnico,{modalidade:historia?'historia':'rapido',propostasCoerentesVersao:4,clube:'Flamengo',pais:'Brasil',liga:'brasileirao',reputacao:80,diretoria:80,torcida:75,clubeInicialEscolhido:true,opcoesInicio:[]});
 if(historia)c.tecnico.motorTecnicoVersao=2;
 return prepararElencoTecnico(c);
}
function emCampanha(){
 let c=iniciarCalendarioTecnico(carreira());
 for(let i=0;i<60;i++){const p=proximoCompromissoTecnico(c.tecnico);if(!p||p.tipo==='liga'&&p.rodada>=4)break;c=avancarCalendarioTecnico(c,{modo:'pular'});}
 return c;
}
async function abrir(page,c){
 await page.emulateMedia({reducedMotion:'reduce'});await page.addInitScript(()=>localStorage.setItem('a-joia:pular-sorteios','1'));
 await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,{v:1,etapa:'tecnico',c});await page.reload();
 await page.getByRole('button',{name:/Continuar · Central Gelo/}).click();
 await expect(page.getByRole('navigation',{name:'Áreas do treinador'})).toBeVisible();
 const fechar=page.getByRole('button',{name:'Fechar janela',exact:true});await page.waitForTimeout(900);
 for(let k=0;k<4&&await fechar.count();k++){await fechar.last().click();await page.waitForTimeout(250);}
}
const semEstouro=page=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);

for(const width of [320,390,768,1024,1366])test(`central do treinador: próximo jogo antes de tudo e consulta sem alterar o save em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:844});const erros=[];page.on('pageerror',e=>erros.push(e.message));
 const c=emCampanha(),prox=proximoCompromissoTecnico(c.tecnico);await abrir(page,c);const antes=await lerSave(page);
 const palco=page.getByLabel('Próximo compromisso'),passos=page.getByRole('region',{name:'Próximas decisões História'});
 await expect(palco).toContainText(prox.adversario.nome);await expect(palco).toContainText('Flamengo');
 const topo=async x=>(await x.boundingBox()).y;
 expect(await topo(palco)).toBeLessThan(await topo(passos));
 expect(await topo(passos)).toBeLessThan(await topo(page.getByRole('region',{name:'Ficha do treinador'})));
 // O próximo jogo não se repete na lista de pendências.
 await expect(page.getByRole('region',{name:'Pendências da temporada'})).not.toContainText('Próximo compromisso');
 const filtro=page.getByRole('group',{name:'Filtrar calendário por competição'});
 if(await filtro.count()){await filtro.getByRole('button').nth(1).click();await expect(filtro.getByRole('button').nth(1)).toHaveAttribute('aria-pressed','true');}
 await page.getByRole('button',{name:'Ver classificação completa'}).click();
 await expect(page.getByRole('region',{name:'Classificação da liga'}).locator('tbody tr')).toHaveCount(20);
 expect(await semEstouro(page)).toBe(true);
 const miudo=await page.evaluate(()=>[...document.querySelectorAll('.ct-sig .ct-board *')].filter(x=>[...x.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&x.getBoundingClientRect().width&&parseFloat(getComputedStyle(x).fontSize)<11).map(x=>x.textContent.trim().slice(0,30)));
 expect(miudo).toEqual([]);
 const nav=page.getByRole('navigation',{name:'Áreas do treinador'});
 // Ao voltar à Visão geral o navegador restaura a rolagem que ela tinha (F10.3): parte do topo.
 await page.evaluate(()=>scrollTo(0,0));
 for(const nome of ['Elenco','Transferências','Calendário','Competições','Estatísticas','Carreira','Clube','Treinadores','Visão geral']){
  await nav.getByRole('button',{name:nome,exact:true}).click();await expect(nav.getByRole('button',{name:nome,exact:true})).toHaveAttribute('aria-current','page');
  // Transferências, Calendário e Clube têm cabeçalho próprio na História, com as abas.
  const topo=['Transferências','Calendário','Clube'].includes(nome)?'.mk-topo':'.ctm-page-heading',titulo=page.locator(topo+' h1');await expect(titulo).toBeInViewport();
  // Uma grade vazando entre áreas espreme o título e cria colunas fantasmas.
  const larguras=await page.evaluate(topo=>{const m=document.querySelector('.ct-manager-main');return [document.querySelector(topo).getBoundingClientRect().width,m.clientWidth-parseFloat(getComputedStyle(m).paddingLeft)-parseFloat(getComputedStyle(m).paddingRight)];},topo);
  expect(larguras[0],nome).toBeGreaterThan(larguras[1]-2);
  expect(await semEstouro(page),nome).toBe(true);
 }
 expect(await lerSave(page)).toEqual(antes);expect(erros).toEqual([]);
});
test('pré-temporada: escolher e simular vem logo após o clube e a loja continua acessível',async({page})=>{
 await page.setViewportSize({width:390,height:844});await abrir(page,carreira());
 await expect(page.getByRole('button',{name:/Acompanhar temporada partida a partida/})).toBeInViewport();
 await page.getByRole('button',{name:'Abrir loja do treinador'}).click();await expect(page.getByRole('dialog')).toBeVisible();
});
test('o Treinador rápido mantém a tela própria',async({page})=>{
 await abrir(page,carreira(false));await expect(page.locator('.ct-sig')).toHaveCount(0);await expect(page.locator('.ct-annual-heading')).toBeVisible();
});
