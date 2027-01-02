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

const mercado=page=>page.getByRole('region',{name:'Contratar'}),modo=(page,name)=>page.getByRole('navigation',{name:'Como procurar'}).getByRole('button',{name}).click();
const scouting=async page=>(await lerSave(page)).c.tecnico.scoutingHistoria;
const semCorte=async(page,area)=>{
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),area).toBe(true);
 const pequenos=await page.locator('.rh *').evaluateAll(l=>l.filter(e=>e.getClientRects().length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.textContent.slice(0,30)));
 expect(pequenos,area).toEqual([]);
};

for(const width of [320,390,768,1366])test(`mercado: procurar, ficha e negociação em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:844});const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await abrir(page,carreira());const antes=await lerSave(page),m=mercado(page),ficha=m.getByRole('region',{name:'Atleta em análise'}),celular=width<=900;
 // Navegar por reforços, times e jogadores não muda o save.
 await expect(m.locator('.mk-cartao').first()).toBeVisible();await semCorte(page,'reforços');
 await modo(page,'Times');await m.getByRole('group',{name:'Ligas'}).getByRole('button',{name:/Premier League/}).click();
 await m.getByRole('group',{name:/^Times · Premier League/}).getByRole('button').nth(2).click();const elencoTime=m.getByRole('region',{name:/^Elenco do /});await expect(elencoTime).toBeVisible();
 await elencoTime.getByRole('button',{name:'Ataque',exact:true}).click();await elencoTime.getByRole('button',{name:/^Analisar /}).first().click();await expect(ficha).toBeVisible();
 await ficha.getByRole('button',{name:'Fechar ficha'}).click();await expect(elencoTime).toBeVisible();if(celular)await elencoTime.getByRole('button',{name:'Fechar elenco'}).click();await semCorte(page,'times');
 await modo(page,'Jogadores');
 // No computador a ficha já vem aberta; no celular ela espera o toque.
 if(celular)await expect(ficha).toBeHidden();else await expect(ficha).toBeVisible();
 const cartao=m.locator('.mk-cartao').nth(3),nome=await cartao.locator('strong').innerText(),id=await cartao.getAttribute('data-atleta');
 await cartao.click();await expect(ficha.getByRole('heading',{name:nome})).toBeVisible();
 if(celular){const q=await ficha.boundingBox();expect(Math.round(q.width)).toBe(width);await expect(ficha).toBeFocused();
  // A folha para acima do menu de baixo, que continua tocável.
  if(width<=650){const n=await page.getByRole('navigation',{name:'Áreas do treinador'}).boundingBox();expect(q.y+q.height).toBeLessThanOrEqual(n.y+12);}}
 expect(await lerSave(page)).toEqual(antes);
 // Relatório e observação gravam de verdade, uma vez só.
 await ficha.getByRole('button',{name:'Pedir relatório · 1 crédito'}).click();await expect(ficha.getByRole('button',{name:'Aprofundar relatório · 2 créditos'})).toBeVisible();
 await ficha.getByRole('button',{name:'Observar',exact:true}).click();await expect(ficha.getByRole('button',{name:'Deixar de observar'})).toBeVisible();
 await expect.poll(async()=>(await scouting(page))?.observados).toEqual([id]);
 const s=await scouting(page);expect(s.gastos).toBe(1);expect(s.relatorios.map(r=>r.id)).toEqual([id]);
 const elenco=(await lerSave(page)).c.tecnico.gestao;
 // Abrir a negociação não envia proposta nem mexe no caixa.
 await ficha.getByRole('button',{name:'Fazer proposta'}).click();const mesa=m.getByRole('region',{name:'Negociação de contratação'});await expect(mesa).toBeVisible();await semCorte(page,'negociação');
 await mesa.getByRole('button',{name:'Fechar negociação'}).click();expect((await lerSave(page)).c.tecnico.gestao).toEqual(elenco);
 if(celular){await ficha.press('Escape');await expect(ficha).toBeHidden();}
 await modo(page,/^Observados/);await expect(m.locator('.mk-cartao')).toHaveCount(1);
 const areas=page.getByRole('navigation',{name:'Áreas de recrutamento'});
 for(const [area,partes] of [['Vender e renovar',['Ofertas','Renovar','Meu elenco']],['Planejar',['Elenco','Olheiros','Empréstimos']],['Histórico',[]]]){
  await areas.getByRole('button',{name:new RegExp('^'+area)}).click();await semCorte(page,area);
  for(const parte of partes){await page.getByRole('navigation',{name:area,exact:true}).getByRole('button',{name:new RegExp('^'+parte)}).click();await semCorte(page,area+' · '+parte);}
 }
 for(const b of await areas.getByRole('button').all()){await b.scrollIntoViewIfNeeded();await expect(b).toBeInViewport({ratio:0.99});}
 expect((await lerSave(page)).c.tecnico.gestao).toEqual(elenco);expect(erros).toEqual([]);
});
test('proposta recusada mostra a resposta e o ajuste; aceita, fecha a contratação',async({page})=>{
 await page.setViewportSize({width:1366,height:844});const c=carreira();await abrir(page,c);const m=mercado(page),mesa=m.getByRole('region',{name:'Negociação de contratação'});
 const alvo=c.mundo.jogadores.filter(j=>!j.aposentado&&!j.voce&&j.clubeNome&&j.clubeNome!=='Flamengo'&&!j.emprestimo).map(j=>({j,q:consultarCompraScoutingHistoria(c,String(j.mundoId??j.id))})).slice(0,4000).find(({q})=>q?.status==='negociavel'&&q.piso>2&&q.piso<=q.saldo&&(q.salarioExigido??q.salario)<=q.espacoSalarial&&!q.agenteLivre);
 expect(alvo).toBeTruthy();const id=String(alvo.j.mundoId??alvo.j.id),noElenco=async()=>(await lerSave(page)).c.tecnico.gestao.elenco.some(x=>String(x.mundoId)===id);
 const busca=m.getByRole('searchbox',{name:'Jogador, time ou liga'});await busca.fill(alvo.j.nome);await busca.press('Enter');await m.locator(`[data-atleta="${id}"]`).click();
 await m.getByRole('button',{name:'Fazer proposta'}).click();const valor=mesa.getByLabel('Proposta de transferência (€ mil)');await valor.fill('1');
 await mesa.getByRole('button',{name:'Enviar proposta'}).click();await expect(mesa.getByRole('status')).toBeVisible();expect(await noElenco()).toBe(false);
 await mesa.getByRole('button',{name:'Ajustar proposta à exigência do clube'}).click();await expect(valor).toHaveValue(String(alvo.q.piso));
 await mesa.getByRole('button',{name:'Enviar proposta'}).click();
 const agente=mesa.getByRole('button',{name:'Ajustar salário à exigência do agente'});await expect(mesa.and(m.locator(':not(:has(.mk-resposta))')).or(m.locator('.mk-aviso')).or(agente).first()).toBeVisible();
 await page.waitForTimeout(500);if(await agente.count()){await agente.click();await mesa.getByRole('button',{name:'Enviar proposta'}).click();}
 await expect(mesa).toHaveCount(0);await expect(m.locator('.mk-aviso')).toBeVisible();await expect.poll(noElenco).toBe(true);
});
test('planejar leva aos contratos e renovar assina uma única vez',async({page})=>{
 await page.setViewportSize({width:1366,height:844});await abrir(page,carreira());const areas=page.getByRole('navigation',{name:'Áreas de recrutamento'});
 const planejar=areas.getByRole('button',{name:/^Planejar/}),plano=page.getByRole('region',{name:'Planejamento de elenco'});await planejar.click();
 // O campo mostra só quem fica no ano escolhido; quem sai vai para a lista ao lado.
 const anos=plano.getByRole('group',{name:'Ano'}).getByRole('button'),saidas=plano.getByRole('region',{name:'Quem pode sair'}).getByRole('button'),campo=plano.getByRole('list',{name:/^Time no campo/}).getByRole('button');await expect(anos).toHaveCount(3);
 await anos.nth(0).click();await expect(saidas).toHaveCount(0);await expect(campo).toHaveCount(11);await anos.nth(1).click();const saem=await saidas.count();expect(saem).toBeGreaterThan(0);
 for(const nome of await saidas.locator('strong').allTextContents())await expect(campo.and(plano.getByRole('button',{name:nome+', '}))).toHaveCount(0);
 await anos.nth(2).click();expect(await saidas.count()).toBeGreaterThanOrEqual(saem);await anos.nth(1).click();
 await plano.getByRole('button',{name:/^Volante:/}).click();await plano.getByRole('button',{name:'Procurar volante'}).click();
 await expect(page.getByRole('region',{name:'Opções para Volante'})).toBeVisible();await planejar.click();
 await saidas.last().click();const botao=plano.getByRole('button',{name:/^Renovar com /}).first(),nome=(await botao.getAttribute('aria-label')).replace('Renovar com ','');await botao.click();
 await expect(page.getByRole('article',{name:'Renovação de '+nome})).toBeVisible();await expect(areas.getByRole('button',{name:/^Vender/})).toHaveAttribute('aria-pressed','true');
 const contratos=page.getByRole('region',{name:'Contratos a renovar'}),lista=contratos.getByRole('list',{name:'Contratos perto do fim'}).getByRole('button');const total=await lista.count();expect(total).toBeGreaterThan(0);
 // Escolhe o primeiro contrato cujo aumento cabe no caixa e no limite de salários.
 const renovar=contratos.getByRole('button',{name:'Renovar contrato'});let achou=false;for(let i=0;i<total&&!achou;i++){await lista.nth(i).click();achou=await renovar.isEnabled();}
 expect(achou).toBe(true);await renovar.click();await expect(lista).toHaveCount(total-1);
 await expect.poll(async()=>(await lerSave(page)).c.tecnico.gestao.movimentos.filter(m=>m.tipo==='renovacao').length).toBe(1);
});
test('meu elenco: pôr à venda, ir para a renovação e rescindir',async({page})=>{
 await page.setViewportSize({width:1366,height:844});await abrir(page,carreira());const areas=page.getByRole('navigation',{name:'Áreas de recrutamento'}),partes=page.getByRole('navigation',{name:'Vender e renovar',exact:true}),elenco=page.getByRole('region',{name:'Meu elenco'});
 const gestao=async()=>(await lerSave(page)).c.tecnico.gestao,cartas=elenco.locator('[data-atleta]');
 await areas.getByRole('button',{name:/^Vender/}).click();await partes.getByRole('button',{name:'Meu elenco'}).click();
 const antes=await gestao();await expect(cartas).toHaveCount(antes.elenco.length);
 const id=await cartas.nth(1).getAttribute('data-atleta');await cartas.nth(1).click();await elenco.getByRole('button',{name:'Pôr à venda'}).click();
 await expect(elenco.getByRole('button',{name:'Tirar da venda'})).toBeVisible();await expect.poll(async()=>(await gestao()).listaTransferencia?.map(String)).toEqual([id]);
 // Renovar abre o contrato do mesmo jogador, sem assinar nada.
 const vence=antes.elenco.find(j=>!j.emprestimo&&j.contrato===1);await elenco.locator(`[data-atleta="${vence.mundoId}"]`).click();await elenco.getByRole('button',{name:'Renovar',exact:true}).click();
 await expect(page.getByRole('article',{name:'Renovação de '+vence.nome})).toBeVisible();
 // Rescindir mostra o custo antes e só libera quem cabe no caixa, uma vez.
 await partes.getByRole('button',{name:'Meu elenco'}).click();const barato=antes.elenco.filter(j=>!j.emprestimo).sort((a,b)=>a.salario*a.contrato-b.salario*b.contrato)[0];await elenco.locator(`[data-atleta="${barato.mundoId}"]`).click();
 await elenco.getByRole('button',{name:'Rescindir',exact:true}).click();expect((await gestao()).elenco.length).toBe(antes.elenco.length);
 await elenco.getByRole('button',{name:/^Pagar e liberar/}).click();await expect(cartas).toHaveCount(antes.elenco.length-1);
 await expect.poll(async()=>(await gestao()).elenco.some(j=>j.mundoId===barato.mundoId)).toBe(false);expect((await gestao()).saldo).toBeLessThan(antes.saldo);
});
