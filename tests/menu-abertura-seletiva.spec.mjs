import {test,expect} from '@playwright/test';
import {criarJogador,VERSAO_RAPIDO} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,prepararElencoTecnico} from '../src/treinador/tecnico.js';
import {SAVE_HISTORIA,SAVE_TREINADOR} from '../src/simulacao/chavesCarreira.js';
const URL='http://127.0.0.1:4173/A-Joia/';
for(const width of [390,1366])test('menu seletivo abre Manager sem ler o universo História em '+width+'px',async({page})=>{
 test.setTimeout(150000);
 const nome='Manager Seletivo',base=criarJogador({nome,nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'SELETIVO'});
 let c=iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
 const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);c=prepararElencoTecnico(c);
 await page.setViewportSize({width,height:900});await page.goto(URL);
 await page.evaluate(async({H,T,save})=>{
  const db=await new Promise((ok,no)=>{const r=indexedDB.open('ajoia-carreiras',1);r.onupgradeneeded=()=>r.result.createObjectStore('saves');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
  await new Promise((ok,no)=>{const tx=db.transaction('saves','readwrite'),s=tx.objectStore('saves');
   const v=save,u=v.c.tecnico.universo||v.c.universo||{versao:1,anos:[],edicoes:[],atletas:{},clubes:{}};v.c.tecnico.universo={arquivoSeparado:T+'::c.tecnico.universo'};
    s.put(u,T+'::c.tecnico.universo');s.put(v,T);
    s.put({v:1,etapa:'tecnico',c:{nome:'História guardada',tecnico:{universo:{arquivoSeparado:H+'::c.tecnico.universo'}}}},H);
    s.put({versao:1,anos:[2026],edicoes:[],historico:'historia separada'},H+'::c.tecnico.universo');
   tx.oncomplete=ok;tx.onerror=()=>no(tx.error);
  });db.close();localStorage.setItem(H,'{"arquivoMundo":1}');localStorage.setItem(T,'{"arquivoMundo":1}');
 },{H:SAVE_HISTORIA,T:SAVE_TREINADOR,save:{v:VERSAO_RAPIDO,etapa:'tecnico',c}});
 await page.addInitScript(()=>{window.__leituras=[];const get=IDBObjectStore.prototype.get;IDBObjectStore.prototype.get=function(k){window.__leituras.push(String(k));return get.call(this,k);};});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(URL+'?aberturaSeletiva=1');
 await expect(page.getByRole('button',{name:/Continuar.*História guardada/})).toBeVisible();
 await expect(page.getByRole('button',{name:/Continuar.*Manager Seletivo/})).toBeVisible();
 const inicial=await page.evaluate(()=>window.__leituras);expect(inicial.some(k=>k.endsWith('.universo'))).toBe(false);
 await page.getByRole('button',{name:/Continuar.*Manager Seletivo/}).click();
 await expect(page.locator('.ct-manager')).toBeVisible({timeout:30000});
 const abertas=await page.evaluate(()=>window.__leituras);
 expect(abertas).toContain(SAVE_TREINADOR+'::c.tecnico.universo');
 expect(abertas).not.toContain(SAVE_HISTORIA+'::c.tecnico.universo');
 expect(await page.evaluate(k=>localStorage.getItem(k),SAVE_HISTORIA)).toBe('{"arquivoMundo":1}');
 expect(erros).toEqual([]);
});


for(const width of [390,1366])test('Museu seletivo consulta somente a carreira escolhida em '+width+'px',async({page})=>{
 test.setTimeout(120000);
 const H=SAVE_HISTORIA,Q='ajoia_save_1',c=criarJogador({nome:'Museu História',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'MUSEU-H'});
 await page.setViewportSize({width,height:900});await page.goto(URL);
 await page.evaluate(async({H,Q,c})=>{
  const db=await new Promise((ok,no)=>{const r=indexedDB.open('ajoia-carreiras',1);r.onupgradeneeded=()=>r.result.createObjectStore('saves');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
  const u={versao:1,anos:[2026],edicoes:[],atletas:{},clubes:{}};
  await new Promise((ok,no)=>{const tx=db.transaction('saves','readwrite'),s=tx.objectStore('saves');
   s.put({etapa:'inicio',c:{...c,universo:{arquivoSeparado:H+'::c.universo'}}},H);s.put(u,H+'::c.universo');
   s.put({nome:'Museu Completo',carreira:{...c,nome:'Museu Completo',codigo:'MUSEU-Q',universo:{arquivoSeparado:Q+'::carreira.universo'}},temporadas:[]},Q);s.put(u,Q+'::carreira.universo');
   tx.oncomplete=ok;tx.onerror=()=>no(tx.error);
  });db.close();for(const k of [H,Q])localStorage.setItem(k,'{"arquivoMundo":1}');
 },{H,Q,c});
 await page.addInitScript(()=>{window.__leituras=[];const get=IDBObjectStore.prototype.get;IDBObjectStore.prototype.get=function(k){window.__leituras.push(String(k));return get.call(this,k);};});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(URL+'?aberturaSeletiva=1');
 await page.getByRole('button',{name:'Meu museu'}).click();
 await expect(page.getByRole('heading',{name:'Escolha uma carreira'})).toBeVisible();
 expect(await page.evaluate(()=>window.__leituras.filter(k=>k.endsWith('.universo')))).toEqual([]);
 await page.getByRole('button',{name:'Museu História História'}).click();
 // O nome também aparece no cartão da lista: aguardar a tela pessoal aberta.
 await expect(page.getByRole('button',{name:/Escolher outra carreira/})).toBeVisible();
 await expect(page.locator('.mp-owner',{hasText:'Museu História'})).toBeVisible();
 expect(await page.evaluate(()=>window.__leituras.filter(k=>k.endsWith('.universo')))).toEqual([H+'::c.universo']);
 await page.getByRole('button',{name:/Escolher outra carreira/}).click();
 await expect(page.getByRole('heading',{name:'Escolha uma carreira'})).toBeVisible();
 await page.getByRole('button',{name:/Museu Completo.*Completo/}).click();
 await expect(page.getByRole('button',{name:/Escolher outra carreira/})).toBeVisible();
 await expect(page.locator('.mp-owner',{hasText:'Museu Completo'})).toBeVisible();
 expect(await page.evaluate(()=>window.__leituras.filter(k=>k.endsWith('.universo')))).toEqual([H+'::c.universo',Q+'::carreira.universo']);
 expect(erros).toEqual([]);
});
