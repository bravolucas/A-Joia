import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {criarJogador,aposentar} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnico,iniciarCalendarioTecnico,prepararElencoTecnico} from '../src/treinador/tecnico.js';
import {consultarCompraScoutingHistoria} from '../src/treinador/mercadoTecnico.js';
test.setTimeout(90000);
function carreira(){
 const c=iniciarCarreiraTecnico(aposentar({...criarJogador({nome:'Mercado Gelo',nac:'BRA',posicao:'ATA',personalidade:'equilibrado',origem:'base',pe:'destro',numero:9,ritmo:'equilibrado',codigo:'MERCADO-GELO'}),idade:40}));
 Object.assign(c.tecnico,{modalidade:'historia',motorTecnicoVersao:2,propostasCoerentesVersao:4,clube:'Flamengo',pais:'Brasil',liga:'brasileirao',reputacao:80,diretoria:80,torcida:75,clubeInicialEscolhido:true,opcoesInicio:[]});
 return prepararElencoTecnico(c);
}
async function abrir(page,c){
 await page.emulateMedia({reducedMotion:'reduce'});await page.addInitScript(()=>localStorage.setItem('a-joia:pular-sorteios','1'));
 await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,{v:1,etapa:'tecnico',c});await page.reload();
 await page.getByRole('button',{name:/Continuar · Mercado Gelo/}).click();const nav=page.getByRole('navigation',{name:'Áreas do treinador'});await expect(nav).toBeVisible();await page.waitForTimeout(900);
 const f=page.getByRole('button',{name:'Fechar janela',exact:true});for(let k=0;k<4&&await f.count();k++){await f.last().click();await page.waitForTimeout(250);}
 await nav.getByRole('button',{name:'Transferências',exact:true}).click();
}

const mercado=page=>page.getByRole('region',{name:'Scouting e pesquisa de jogadores'});
const scouting=async page=>(await lerSave(page)).c.tecnico.scoutingHistoria;

for(const width of [320,390,768,1366])test(`mercado: pesquisa, ficha e negociação em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:844});const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await abrir(page,carreira());const antes=await lerSave(page),m=mercado(page),ficha=m.getByRole('region',{name:'Atleta em análise'});
 const celular=width<=900;
 // No computador a ficha já vem aberta; no celular ela espera o toque.
 if(celular)await expect(ficha).toBeHidden();else await expect(ficha).toBeVisible();
 const linha=m.locator('tr[data-atleta]').nth(3),nome=await linha.locator('strong').innerText(),id=await linha.getAttribute('data-atleta');
 await linha.locator('td').nth(1).click();await expect(ficha.getByRole('heading',{name:nome})).toBeVisible();
 if(celular){const q=await ficha.boundingBox();expect(Math.round(q.y+q.height)).toBe(844);expect(Math.round(q.width)).toBe(width);await expect(ficha).toBeFocused();}
 expect(await lerSave(page)).toEqual(antes);
 // Relatório e observação gravam de verdade, uma vez só.
 await ficha.getByRole('button',{name:'Pedir relatório · 1 crédito'}).click();await expect(ficha.getByText('Não avaliado')).toHaveCount(1);
 await ficha.getByRole('button',{name:'Observar',exact:true}).click();await expect(ficha.getByRole('button',{name:'Deixar de observar'})).toBeVisible();
 await expect.poll(async()=>(await scouting(page))?.observados).toEqual([id]);
 const s=await scouting(page);expect(s.gastos).toBe(1);expect(s.relatorios.map(r=>r.id)).toEqual([id]);
 const elenco=(await lerSave(page)).c.tecnico.gestao;
 // Consultar não envia proposta nem mexe no caixa.
 await ficha.getByRole('button',{name:'Consultar contratação'}).click();await expect(ficha.getByRole('region',{name:'Negociação de contratação'})).toBeVisible();
 await ficha.getByRole('button',{name:'Fechar negociação'}).click();expect((await lerSave(page)).c.tecnico.gestao).toEqual(elenco);
 if(celular){await page.keyboard.press('Escape');await expect(ficha).toBeHidden();}
 await m.getByRole('button',{name:'Lista de observação',exact:true}).click();await expect(m.locator('tr[data-atleta]')).toHaveCount(1);
 const areas=page.getByRole('navigation',{name:'Áreas de recrutamento'});
 for(const area of ['Pesquisar jogadores','Empréstimos da base','Planejamento','Elenco e ofertas','Transferências realizadas']){
  await areas.getByRole('button',{name:new RegExp('^'+area)}).click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),area).toBe(true);
  const pequenos=await page.locator('.rh *').evaluateAll(l=>l.filter(e=>e.getClientRects().length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.textContent.slice(0,30)));
  expect(pequenos,area).toEqual([]);
 }
 for(const b of await areas.getByRole('button').all()){await b.scrollIntoViewIfNeeded();await expect(b).toBeInViewport({ratio:0.99});}
 expect(erros).toEqual([]);
});
test('avisos levam ao planejamento e proposta recusada mantém a negociação aberta',async({page})=>{
 await page.setViewportSize({width:1366,height:844});const c=carreira();await abrir(page,c);const m=mercado(page),ficha=m.getByRole('region',{name:'Atleta em análise'});
 const alvo=c.mundo.jogadores.filter(j=>!j.aposentado&&!j.voce&&j.clubeNome&&j.clubeNome!=='Flamengo'&&!j.emprestimo).map(j=>({j,q:consultarCompraScoutingHistoria(c,String(j.mundoId??j.id))})).slice(0,4000).find(({q})=>q?.status==='negociavel'&&q.piso>2&&!q.agenteLivre);
 expect(alvo).toBeTruthy();
 await m.getByRole('searchbox',{name:'Atleta ou clube'}).fill(alvo.j.nome);await m.locator(`tr[data-atleta="${alvo.j.mundoId??alvo.j.id}"]`).getByRole('button',{name:/^Analisar /}).click();
 await ficha.getByRole('button',{name:'Consultar contratação'}).click();await ficha.getByLabel('Proposta de transferência (€ mil)').fill('1');
 await ficha.getByRole('button',{name:'Enviar proposta e confirmar contratação'}).click();await expect(ficha.getByRole('status')).toBeVisible();
 await expect(ficha.getByRole('region',{name:'Negociação de contratação'})).toBeVisible();
 expect((await lerSave(page)).c.tecnico.gestao.elenco.some(x=>x.nome===alvo.j.nome&&String(x.mundoId)===String(alvo.j.mundoId))).toBe(false);
 await ficha.getByRole('button',{name:'Ajustar proposta à exigência do clube'}).click();await expect(ficha.getByLabel('Proposta de transferência (€ mil)')).not.toHaveValue('1');
 await page.getByRole('region',{name:'Avisos do planejamento'}).getByRole('button',{name:'Ver planejamento'}).click();
 await expect(page.getByRole('region',{name:'Projeção de contratos'})).toBeVisible();await expect(page.getByRole('region',{name:'Planejamento de elenco'})).toBeVisible();
});
