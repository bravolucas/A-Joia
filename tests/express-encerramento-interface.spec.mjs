import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
import {dispensarCelebracaoExpress} from './helpers/celebracao-express.mjs';
import {POSICOES,NACIONALIDADES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {CLUBES_EXPRESS,LIGAS_EXPRESS} from '../src/jogador/express/catalogoExpress.js';
import {criarCarreiraExpress,criarTreinadorExpress,avancarCarreiraExpress,propostaTecnicoExpress} from '../src/jogador/express/carreira.js';
const url='http://127.0.0.1:4173/A-Joia/';
const nomes=['Flamengo','Flamengo','Santos','Palmeiras'];
const temporada=i=>({ano:2026+i,idade:16+i,clube:nomes[i%nomes.length],ligaId:'brasileirao',ligaNome:'Brasileirão',posLiga:i%4?5:1,ovrAntes:60,ovrDepois:i===12?88:62+i%20,jogos:40,gols:10,assist:5,nota:7.1,papel:'Titular',titulos:i%4===0?[{tipo:'liga',nome:'Brasileirão'}]:[],premios:i===12?[{tipo:'premio',nome:'Bola de Ouro'}]:[],campanhas:[]});
const estado={versao:1,etapa:'resumo',ano:2050,clube:'Palmeiras',fluxoDireto:true,experiencia:3,perfil:{codigo:'fim-painel',nome:'Atleta do Mosaico',nac:'BRA',posicao:'ATA',numero:9,idade:40,ovr:70,pico:88,potencial:90},temporadas:Array.from({length:24},(_,i)=>temporada(i)),totais:{jogos:960,gols:240,assist:120},ofertas:[],transferencias:[],divisoes:{}};
for(const width of [320,390,1366])test('fim da carreira: mosaico por clube com as taças de cada um '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:850});const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(url);await instalarSave(page,estado,SAVE_EXPRESS_ANUAL);await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Atleta do Mosaico/}).click();
 // Aos 40 a carreira segue sozinha para o banco, com o histórico de jogador ao lado.
 await expect(page.getByRole('heading',{name:'Primeiro time no banco'})).toBeVisible();
 await expect(page.getByRole('table',{name:'Carreira por idade'}).locator('.pa-ano')).toHaveCount(24);
 await page.getByRole('button',{name:'Ver resumo como jogador'}).click();
 const final=page.getByRole('region',{name:'Resumo da carreira'});
 await expect(final.locator('.pa-mosaico article')).toHaveCount(3);
 const fla=final.getByRole('article',{name:'Flamengo'});
 await expect(fla).toContainText('480');await expect(fla.getByRole('img',{name:'Brasileirão, 6 vezes'})).toBeVisible();
 await expect(final.getByRole('article',{name:'Santos'}).locator('.pa-pilha')).toHaveCount(0);
 await expect(final.locator('.pa-final-premios').getByRole('img',{name:'Bola de Ouro'})).toBeVisible();
 await expect(final.locator('.pa-final-atleta .pa-ovr-grande strong')).toHaveText('88');
 await expect.poll(async()=>(await lerSave(page,SAVE_EXPRESS_ANUAL)).etapa).toBe('tecnico');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
 await page.getByRole('button',{name:'Voltar ao banco'}).click();
 await expect(page.getByRole('heading',{name:'Primeiro time no banco'})).toBeVisible();
 expect(erros).toEqual([]);
});

const cat={clubes:CLUBES_EXPRESS,ligas:LIGAS_EXPRESS,posicoes:POSICOES,anoInicio:2027,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
const agir=(s,a)=>avancarCarreiraExpress(s,a,cat);
async function veterano(page,pronto){
 for(let k=0;k<20;k++){
  let s=criarCarreiraExpress({codigo:'banco-tela-'+k,nome:'Atleta do Mosaico',nac:'BRA',posicao:'ATA',fluxoDireto:true,experiencia:3},cat);s=agir(s,{tipo:'clube-e-simular',clube:s.ofertas[2].clube});
  s={...s,perfil:{...s.perfil,idade:38,ovr:70},temporadas:s.temporadas.map(t=>({...t,idade:37}))};
  if(!pronto(s))continue;
  await page.goto(url);await instalarSave(page,s,SAVE_EXPRESS_ANUAL);await page.reload();await page.getByRole('button',{name:/Modo Express.*Atleta do Mosaico/}).click();return s;
 }
 throw Error('Sem veterano na amostra.');
}
for(const width of [390,1440])test('convite para o banco aparece entre os clubes e já joga a primeira temporada '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:900});const erros=[];page.on('pageerror',e=>erros.push(e.message));page.on('dialog',d=>d.accept());
 const s=await veterano(page,s=>propostaTecnicoExpress(s,cat)&&agir(s,{tipo:'continuar'}).janela==='mercado'),o=propostaTecnicoExpress(s,cat);
 await page.locator('.pa-carta').filter({hasText:'Virar técnico do'}).click();await dispensarCelebracaoExpress(page);
 await expect(page.getByRole('table',{name:'Carreira por idade'}).locator('.pa-ano')).toHaveCount(2);
 const save=await lerSave(page,SAVE_EXPRESS_ANUAL);expect(save.etapa).toBe('tecnico');expect(save.temporadas).toHaveLength(1);expect(save.tecnicoExpress.temporadas[0].clube).toBe(o.clube);
 await page.getByRole('button',{name:new RegExp('Ver temporada '+s.temporadas[0].ano)}).click();await expect(page.getByRole('region',{name:'Temporada '+s.temporadas[0].ano})).toContainText('nota');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);expect(erros).toEqual([]);
});
test('técnico de seleção vê a Copa do Mundo no convite, na festa e no histórico',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 let s=criarTreinadorExpress({codigo:'copa-tela',nome:'Atleta do Mosaico',nac:'BRA'},cat);
 s={...s,ano:2030,tecnicoExpress:{...s.tecnicoExpress,anoInicio:2030,ofertasSelecao:[{nac:'BRA',nome:'Brasil'}]}};
 await page.goto(url);await instalarSave(page,s,SAVE_EXPRESS_ANUAL);await page.reload();await page.getByRole('button',{name:/Modo Express.*Atleta do Mosaico/}).click();
 const carta=page.locator('.pa-carta').filter({hasText:'Assumir a seleção'});await expect(carta).toContainText('Copa do Mundo');await carta.click();
 await expect(page.locator('.pa-festa')).toContainText('Copa do Mundo',{timeout:15000});await dispensarCelebracaoExpress(page);
 await expect(page.locator('.pa-ano small')).toContainText('Copa do Mundo');
 await page.getByRole('button',{name:'Ver temporada 2030 no Brasil'}).click();await expect(page.locator('.pa-detalhe li').first()).toContainText(/Copa do Mundo\d+ jogos/);
});
test('a tela troca de cor ao escolher outro clube',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});
 let s=await veterano(page,s=>agir(s,{tipo:'continuar'}).janela==='mercado');
 const raiz=page.locator('.ex-painel-anual'),cores=()=>raiz.evaluate(e=>e.getAttribute('style'));
 await expect(raiz).toHaveAttribute('data-clube','true');const antes=await cores();
 const novo=agir(s,{tipo:'continuar'}).ofertas.find(o=>!o.emprestimo&&o.clube!==s.clube).clube;
 await page.locator('.pa-carta').filter({hasText:novo}).first().click();await dispensarCelebracaoExpress(page);
 expect((await lerSave(page,SAVE_EXPRESS_ANUAL)).clube).toBe(novo);expect(await cores()).not.toBe(antes);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
});
