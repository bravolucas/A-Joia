import {instalarSave,lerSave} from './helpers/save-browser.mjs';
// Full-world fixtures include thousands of players and IndexedDB hydration.
test.setTimeout(90000);
import {test,expect} from '@playwright/test';
// Paradas da temporada e finais decididas na tela (ritmo normal/intenso).
async function concluirMomentos(page) {
  for (let i = 0; i < 80; i++) {
    await page.locator('.ct-simulating').waitFor({state:'detached',timeout:10000});
    await page.waitForTimeout(80);
    const calendario=page.getByRole('region',{name:'Calendário da temporada'});
    if(await calendario.count()){await calendario.getByRole('button',{name:/Simular até o fim da temporada/}).click();continue;}
    const copa=page.getByRole('dialog',{name:/Copa em jogo ·/});
    if(await copa.count()){const seguir=copa.getByRole('button',{name:/Continuar campanha|Concluir campanha/});if(await seguir.count())await seguir.click();else await copa.locator('.cce-opcoes button').first().click();continue;}
    const final = page.getByRole('dialog', { name: /^Final · / });
    if (await final.count()) { await final.locator('.ct-decisions button').first().click(); continue; }
    const resultado = page.getByRole('dialog', { name: 'Resultado da final' });
    if (await resultado.count()) { const agora = resultado.getByRole('button', { name: 'Ver agora' }); if (await agora.count()) await agora.click(); await resultado.getByRole('button', { name: /^Continuar/ }).click(); continue; }
    const parada = page.getByRole('heading', { name: /Parada na rodada|Reunião de emergência|Clássico contra/ });
    if (await parada.count()) { await page.locator('.ct-actions .ct-decisions button:enabled').first().click(); await page.locator('.ct-simulating').waitFor({ state: 'detached', timeout: 10000 }); continue; }
    if (i >= 2) return;
  }
}
import {criarJogador,aposentar} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnico,forcaClubeTecnico} from '../src/treinador/tecnico.js';
// O sorteio animado das copas tem teste próprio (sorteio-copas.spec); aqui as decisões vêm direto.
test.beforeEach(async({page})=>{await page.addInitScript(()=>localStorage.setItem('a-joia:pular-sorteios','1'));});
for(const width of [390,1366])test(`loja: confirmação, saldo e salário sem duplicação em ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:900});
  const c=iniciarCarreiraTecnico(aposentar({...criarJogador({nome:'Treinador da loja',nac:'BRA',posicao:'ATA',personalidade:'equilibrado',origem:'base',pe:'destro',numero:10,ritmo:'intenso',codigo:'ECONOMIA'}),idade:40}));
  c.ritmo='intenso';c.tecnico={...c.tecnico,clubeInicialEscolhido:true,elenco:70,salario:100,carteiraTecnico:{saldo:3000,pagamentos:[],compras:[]}};
  const abrir=async()=>{await page.reload();await page.getByRole('button',{name:/Continuar · Treinador da loja/}).click();};
  const salvo=()=>lerSave(page,"ajoia_rapido_v1").then(salvo=>(salvo.c));
  await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,((c)=>({v:1,etapa:'tecnico',c}))(c),"ajoia_rapido_v1");await abrir();
  await page.getByRole('button',{name:'Abrir loja do treinador'}).click();
  const forcaAntesDaCompra=forcaClubeTecnico((await salvo()).tecnico);
  const loja=page.getByRole('dialog',{name:'Loja do treinador'});
  const item=loja.locator('article').filter({hasText:'Preparação especial'});
  await item.getByRole('button',{name:'Ver melhoria'}).click();await loja.getByRole('button',{name:'Cancelar',exact:true}).click();
  expect((await salvo()).tecnico.carteiraTecnico.saldo).toBe(3000);
  await item.getByRole('button',{name:'Ver melhoria'}).click();await loja.getByRole('button',{name:'Confirmar compra'}).click();
  await expect(loja.getByRole('status')).toContainText('compra concluída');
  expect((await salvo()).tecnico.carteiraTecnico.saldo).toBe(2700);
  await expect(item.getByRole('button')).toBeDisabled();
  await abrir();await page.getByRole('button',{name:'Abrir loja do treinador'}).click();
  await expect(loja).toContainText('Força extra nesta temporada');expect((await salvo()).tecnico.carteiraTecnico.compras).toHaveLength(1);
  await loja.getByRole('button',{name:'Fechar janela'}).click();
  await page.getByText('Opções avançadas da temporada',{exact:true}).click();
  await page.getByRole('button',{name:'Preparar equipe (opcional)',exact:true}).click();
  const decisao=page.getByRole('dialog',{name:'Decisão de pré-temporada'});await expect(decisao).toContainText('ESCOLHA 1 DE 1');await expect(decisao.locator('.ct-quick-baseline')).toContainText(`Força do time: ${Math.round(forcaAntesDaCompra+3)}`);await expect(decisao.locator('.ct-quick-baseline')).toContainText('Inclui +3 da loja');
  await decisao.locator('.ct-decisions button:enabled').first().click();
  await concluirMomentos(page);
  await expect.poll(async()=>(await salvo()).tecnico.fase).toBe('resultado');
  const fim=await salvo();const bonus=fim.tecnico.carteiraTecnico.pagamentos.filter(p=>p.bonus).reduce((n,p)=>n+p.valor,0);expect(fim.tecnico.carteiraTecnico.saldo).toBe(3900+bonus);expect(fim.tecnico.carteiraTecnico.pagamentos.filter(p=>!p.bonus)).toHaveLength(1);
  await abrir();expect((await salvo()).tecnico.carteiraTecnico.saldo).toBe(3900+bonus);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
