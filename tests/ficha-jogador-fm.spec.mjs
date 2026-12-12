import {test,expect} from '@playwright/test';
import {criarJogador,jogarTemporada,fecharTemporada,aplicarMomento,resolverCopaAuto} from '../src/jogador/rapido.js';
test.setTimeout(180000);
const url='http://127.0.0.1:4173/A-Joia/';
const CAPTURAS=process.env.FICHA_FM_CAPTURAS||'';
let pronto;
// Três temporadas reais do modo jogador: arquivo do universo com o usuário e os atletas do mundo.
function fixture(){
 if(pronto)return structuredClone(pronto);
 let c=criarJogador({nome:'Ficha Completa',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'equilibrado',codigo:'FICHA-FM-UI'});
 c.clubeNome='Corinthians';c.flags.baseEscolhida=true;
 for(let i=0;i<3;i++){
  let r=jogarTemporada(c);while(r.card.pendente)r.card=aplicarMomento(r.card,true);r.card=resolverCopaAuto(r.c,r.card);
  c=fecharTemporada(r.c,r.card).c;c.desafioAno=c.ano;
 }
 pronto={v:1,etapa:'evento',c,auto:false};return structuredClone(pronto);
}
async function foto(page,el,path){await el.evaluate(e=>e.scrollIntoView({block:'start'}));await page.screenshot({path});}
async function abrirArquivo(page,s){
 await page.evaluate(async save=>{
  const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('ajoia-carreiras',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  await new Promise((resolve,reject)=>{const tx=db.transaction('saves','readwrite');tx.objectStore('saves').put(save,'ajoia_rapido_v1');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
  db.close();localStorage.setItem('ajoia_rapido_v1',JSON.stringify({arquivoMundo:1}));
 },s);
 await page.reload();await page.getByRole('button',{name:/Continuar · Ficha Completa/}).click();
 await page.getByRole('button',{name:'Ver história do Corinthians',exact:true}).click();
 const d=page.getByRole('dialog',{name:'História do futebol'});
 await d.getByRole('button',{name:'Jogadores',exact:true}).click();
 return d;
}
for(const width of [390,1366])test(`ficha FM do jogador: abas, histórico e estatísticas em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));await page.goto(url);
 const s=fixture(),d=await abrirArquivo(page,s);
 // Jogador criado pelo usuário.
 await d.getByLabel('Buscar jogador',{exact:true}).fill('Ficha Completa');await d.locator('.mv-atletas button').first().click();
 const ficha=d.getByRole('article',{name:'Ficha de Ficha Completa'});
 await expect(ficha.locator('.fj-hero')).toContainText('SEU JOGADOR');
 await expect(ficha.locator('.fj-kpis')).toContainText('Jogos');
 if(CAPTURAS)await ficha.screenshot({path:`${CAPTURAS}/usuario-geral-${width}.png`});
 const abas=ficha.getByRole('navigation',{name:'Seções do jogador'});
 await abas.getByRole('button',{name:'Histórico',exact:true}).click();
 const tabela=ficha.locator('.fj-tabela');
 await expect(tabela.locator('tbody tr')).toHaveCount(3);
 await expect(tabela.locator('tfoot')).toContainText('Total');
 for(const ano of [s.c.ano-1,s.c.ano-2,s.c.ano-3])await expect(tabela).toContainText(String(ano));
 if(CAPTURAS)await ficha.screenshot({path:`${CAPTURAS}/usuario-historico-${width}.png`});
 await ficha.getByRole('button',{name:'Por clube'}).click();await expect(ficha.locator('.fj-tabela tbody tr').first()).toBeVisible();
 await ficha.getByRole('button',{name:'Por competição'}).click();
 await abas.getByRole('button',{name:'Estatísticas',exact:true}).click();
 await expect(ficha.getByRole('img',{name:'Jogos e gols por temporada'})).toBeVisible();
 await expect(ficha.getByRole('img',{name:'Evolução do OVR'})).toBeVisible();
 if(CAPTURAS)await ficha.screenshot({path:`${CAPTURAS}/usuario-estatisticas-${width}.png`});
 for(const aba of ['Transferências','Troféus','Seleção','Adversários']){await abas.getByRole('button',{name:aba,exact:true}).click();await expect(abas.getByRole('button',{name:aba,exact:true})).toHaveAttribute('aria-current','page');}
 // Atleta do mundo: o mais goleador da lista.
 if(width<700)await d.getByRole('button',{name:'← Voltar aos resultados'}).click();
 await d.getByLabel('Buscar jogador',{exact:true}).fill('');
 await d.getByLabel('Ordenar jogadores').selectOption('gols');
 const primeiro=d.locator('.mv-atletas button:not(.pj-voce)').first();
 const nome=(await primeiro.locator('strong').innerText()).trim();
 await primeiro.click();
 const outra=d.getByRole('article',{name:`Ficha de ${nome}`});
 await expect(outra.locator('.fj-ovr')).toBeVisible();
 await expect(outra.locator('.fj-cartoes')).toContainText('Valor de mercado');
 if(CAPTURAS)await outra.screenshot({path:`${CAPTURAS}/mundo-geral-${width}.png`});
 await outra.getByRole('navigation',{name:'Seções do jogador'}).getByRole('button',{name:'Histórico',exact:true}).click();
 await expect(outra.locator('.fj-tabela tbody tr').first()).toBeVisible();
 if(CAPTURAS)await outra.screenshot({path:`${CAPTURAS}/mundo-historico-${width}.png`});
 // F14.3: estatísticas do atleta do mundo abrem com a comparação por posição quando há minutos.
 await outra.getByRole('navigation',{name:'Seções do jogador'}).getByRole('button',{name:'Estatísticas',exact:true}).click();
 const por90=outra.getByRole('region',{name:'Métricas por 90 minutos'});
 expect(await por90.count()).toBe(1);await expect(por90.getByTestId('comparacao-posicao').or(por90.getByText(/para comparar|não têm minutos/))).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(erros).toEqual([]);
});
