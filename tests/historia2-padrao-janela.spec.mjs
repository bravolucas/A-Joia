import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {simularCarreiraAutomatica,ovrDe} from '../src/jogador/rapido.js';
import {iniciarLivroH6} from '../src/jogador/historia2/participacao.js';
import {iniciarCicloH} from '../src/jogador/historia2/cicloTemporada.js';
import {prepararEscalacaoH} from '../src/jogador/historia2/escalacaoLiga.js';
import {iniciarEvolucaoH4} from '../src/jogador/historia2/evolucaoEfetiva.js';
import {iniciarSaudeH7} from '../src/jogador/historia2/saudeLiga.js';

// H16: motor História 2.0 como padrão em carreira nova e janela H8 jogada no navegador,
// com o save gravado e relido do IndexedDB real.
const url=process.env.AJOIA_TEST_URL||'http://127.0.0.1:4173/A-Joia/';
const FLAGS={versao:1,ativo:true,registros:[],motorLiga:1,motorEvolucao:1,motorSaude:1,motorEstatisticas:1,motorProducao:1,motorProducaoAtiva:1,motorNotas:1,motorPosicional:1,motorCopasAutomaticas:1,motorPlayoffs:1,motorProrrogacao:1,motorMercado:1};
const prepararCard=(a,k)=>iniciarSaudeH7(a,iniciarEvolucaoH4(a,prepararEscalacaoH(a,iniciarCicloH(a,iniciarLivroH6(a,k,{optIn:true})),ovrDe(a))));

async function criarPelaTela(page,nome){
 await page.getByRole('button',{name:/Começar carreira/}).click();
 await page.getByRole('textbox',{name:'Nome do atleta'}).fill(nome);await page.getByRole('textbox',{name:'Número favorito'}).fill('9');
 await page.getByRole('button',{name:'Avançar →'}).click();await page.getByRole('button',{name:'Avançar →'}).click();
 await page.getByRole('button',{name:'ATA — Centroavante',exact:true}).click();await page.getByRole('button',{name:'Avançar →'}).click();
 await page.getByRole('button',{name:'Abrir pacote de origem'}).click();await page.locator('.cc-carta').first().click();await page.getByRole('button',{name:'Abrir pacote de perfil'}).click();await page.locator('.cc-carta').first().click();
 await expect(page.locator('.cc')).toHaveCount(0);
}

test('carreira nova da História nasce no motor 2.0; ?historia2=legado mantém o fluxo antigo',async({page})=>{
 test.setTimeout(120000);
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(url);await criarPelaTela(page,'Padrao');
 const novo=await lerSave(page);
 expect(novo.c.historia2?.ativo).toBe(true);expect(novo.c.historia2?.motorMercado).toBe(1);expect(novo.c.historia2?.motorLiga).toBe(1);
 await page.evaluate(async()=>{localStorage.clear();await new Promise(ok=>{const r=indexedDB.deleteDatabase('ajoia-carreiras');r.onsuccess=r.onerror=r.onblocked=()=>ok();});});
 await page.goto(url+'?historia2=legado');await criarPelaTela(page,'Legado');
 const legado=await lerSave(page);
 expect(legado.c.historia2).toBeUndefined();
 expect(erros).toEqual([]);
});

// Carreira real do motor ativo, pausada na janela de julho (mesmo código da auditoria H8).
let fixture=null;
function salvarNaJanela(){
 if(fixture)return fixture;
 try{
  simularCarreiraAutomatica({nome:'Janela Browser',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',ritmo:'normal',codigo:'H8-T1',pe:'destro',numero:9,simulacaoLiga:'jogo-a-jogo'},undefined,undefined,{
   motorAtivo:FLAGS,prepararCard,janelaH8:(a,k)=>{throw Object.assign(Error('janela'),{estado:{v:1,etapa:'janelaH8',c:a,card:k,ultimo:null,auto:false}});}
  });
 }catch(e){if(!e.estado)throw e;fixture=e.estado;}
 if(!fixture)throw Error('A carreira de teste não chegou a uma janela.');
 return fixture;
}

for(const width of [360,390,768,1024,1366,1920])test(`janela H8 no navegador e reabertura do IndexedDB em ${width}px`,async({page},info)=>{
 test.setTimeout(240000);
 const estado=structuredClone(salvarNaJanela());
 const ofertas=estado.card.janelaH8.ofertas;expect(ofertas.length).toBeGreaterThan(0);
 const imediata=ofertas.find(o=>o.modo==='imediata');
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(url);await instalarSave(page,estado);await page.reload();
 await page.getByRole('button',{name:/Continuar · Janela Browser/}).click();
 const janela=page.getByRole('region',{name:'Propostas no meio da temporada'});
 await expect(janela).toBeVisible();
 for(const o of ofertas)await expect(janela).toContainText(o.clube);
 await expect(janela).toContainText('Papel prometido');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.screenshot({path:info.outputPath(`janela-h8-${width}.png`),fullPage:true,animations:'disabled'});
 if(width!==390&&width!==1366){expect(erros).toEqual([]);return;}
 // Fluxo completo em duas larguras: decide, grava, recarrega e confere a persistência.
 const alvo=imediata||ofertas[0];
 await janela.getByRole('button',{name:imediata?'Aceitar e mudar agora':'Assinar acordo'}).first().click();
 await expect(janela).toHaveCount(0);
 const salvo=await lerSave(page);
 expect(salvo.card.janelaH8.decisao.clube).toBe(alvo.clube);
 if(imediata){expect(salvo.c.clubeNome).toBe(alvo.clube);expect(salvo.card.trechosH8?.length).toBe(1);expect(salvo.c.contrato.papel).toBe(alvo.papel);}
 else expect(salvo.c.transferenciaAcordadaH8?.clube).toBe(alvo.clube);
 await page.reload();await page.getByRole('button',{name:/Continuar · Janela Browser/}).click();
 await expect(page.getByRole('region',{name:'Propostas no meio da temporada'})).toHaveCount(0);
 const relido=await lerSave(page);
 expect(relido.c.clubeNome).toBe(salvo.c.clubeNome);expect(relido.card.janelaH8.decisao).toEqual(salvo.card.janelaH8.decisao);
 await page.screenshot({path:info.outputPath(`depois-janela-${width}.png`),fullPage:false,animations:'disabled'});
 expect(erros).toEqual([]);
});
