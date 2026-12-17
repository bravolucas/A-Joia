import {instalarSave} from './helpers/save-browser.mjs';
// Full-world fixtures include thousands of players and IndexedDB hydration.
test.setTimeout(90000);
import {test,expect} from '@playwright/test';
import {criarJogador,jogarTemporada,aposentar} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnico} from '../src/treinador/tecnico.js';
import {criarCampanhaCopa,decisaoCopa,escolherCopa,continuarCopa} from '../src/treinador/copasEscolha.js';
import {escolhasCopa} from '../src/treinador/estrategiasCopas.js';
import {criarAgenda} from '../src/competicoes/calendarioCopas.js';
// O sorteio animado das copas tem teste próprio (sorteio-copas.spec); aqui as decisões vêm direto.
test.beforeEach(async({page})=>{await page.addInitScript(()=>localStorage.setItem('a-joia:pular-sorteios','1'));});
function base(cp){const c=iniciarCarreiraTecnico(aposentar({...criarJogador({nome:'Copa Teste',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',pe:'destro',numero:10,ritmo:'expresso',codigo:'COPA-ESCOLHA'}),idade:40}));c.tecnico={...c.tecnico,clube:cp.usuario,ano:cp.ano+1,fase:'resultado',clubeInicialEscolhido:true,propostasCoerentesVersao:3,elenco:cp.forcaUsuario,temporadas:[{ano:cp.ano,clube:cp.usuario,liga:'brasileirao',posicao:2,pontos:72,vitorias:22,empates:6,derrotas:10,titulosConquistados:[],torneios:[cp]}],copasEmJogo:{ano:cp.ano,clube:cp.usuario,campeonatos:[cp],indice:0}};return c;}
async function abrir(page,c){await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,((c)=>({v:1,etapa:'tecnico',c}))(c),"ajoia_rapido_v1");await page.reload();await page.getByRole('button',{name:/Continuar · Copa Teste/}).click();}

function disputa(venceu,legado=false){
 for(let i=0;i<150;i++){
 const cp=criarCampanhaCopa({nome:'Copa do Brasil',tipo:'copa',usuario:'Santos',forcaUsuario:75,clubes:[{nome:'Santos',forca:75},{nome:'Flamengo',forca:75}],ano:2030,formato:'mata',seed:'ARTE-PENAL-'+i});
 if(legado)delete cp.regrasMataMataVersao;
 const ida=decisaoCopa(cp),parcial=escolherCopa(cp,ida.chave,'controlar');
 let draw=parcial;
 if(legado){if(parcial.resultado.penaltisPendentes)throw Error('Pênaltis não podem ocorrer na ida');const paraVolta=continuarCopa(parcial),volta=decisaoCopa(paraVolta);draw=escolherCopa(paraVolta,volta.chave,'controlar');}
 else if(ida.perna)throw Error('Final atual deve ser jogo único');
 if(!draw.resultado.penaltisPendentes)continue;
 const dp=decisaoCopa(draw),op=escolhasCopa(draw,dp).opcoes[0];if(escolherCopa(draw,dp.chave,op.id).resultado.venceu===venceu)return draw;
 }throw Error('Sem fixture de disputa');
}
for(const modo of ['jogador','treinador'])for(const width of [320,1366])for(const venceu of [true,false])test(`arte de pênaltis ${modo} ${width}px ${venceu?'gol':'defesa'}`,async({page})=>{
 await page.setViewportSize({width,height:width===320?568:768});const reduzir=modo==='treinador'&&width===1366&&!venceu;if(reduzir)await page.emulateMedia({reducedMotion:'reduce'});const erros=[];page.on('pageerror',e=>erros.push(e.message));const cp=disputa(venceu,width===320);
 if(modo==='treinador')await abrir(page,base(cp));
 else{const c=criarJogador({nome:'Copa Teste',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',pe:'destro',numero:9,codigo:'PENAL-ARTE'});c.clubeNome='Santos';const card={...jogarTemporada(c).card,calendarioCopas:criarAgenda([cp],{ano:cp.ano,clube:'Santos'}),titulos:[]};await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,((s)=>(s))({v:1,etapa:'copasClubes',c,card}),"ajoia_rapido_v1");await page.reload();await page.getByRole('button',{name:/Continuar · Copa Teste/}).click();}
 const d=page.getByRole('dialog',{name:'Copa em jogo · Copa do Brasil'});
 if(modo==='jogador'){
  await expect(d.locator('.dp-ordens button')).toHaveCount(5);await d.locator('.dp-ordens button').first().click();
  await expect(d.locator('.dp-gol button')).toHaveCount(6);
  await page.screenshot({path:`test-results/penaltis-novo-escolha-${width}.png`});
  await d.getByRole('button',{name:'Cobrar direita baixo'}).click();
  await expect(d.locator('.dp-goleiro')).toHaveAttribute('data-mergulho',/^(esquerda|meio|direita)_(cima|baixo)$/);
  await expect(d.locator('.dp-campo')).toHaveAttribute('data-desfecho',/^(gol|defesa|fora)$/);
  await expect(d.locator('.dp-painel')).toContainText('Resultado final dos pênaltis');
  await expect(d.locator('.cce-rodape button')).toBeEnabled();
  await page.screenshot({path:`test-results/penaltis-novo-resultado-${width}-${venceu}.png`});
  await page.reload();await page.getByRole('button',{name:/Continuar · Copa Teste/}).click();
  await expect(d.locator('.dp-painel')).toContainText('Resultado final dos pênaltis');expect(erros).toEqual([]);return;
 }
 await expect(d.locator('[data-penalti-cena="preparacao"]')).toBeVisible();await expect(d.locator('.cce-opcoes button')).toHaveCount(3);
 // Mede os dois limites no mesmo quadro, sem misturar posições da animação de entrada.
 const limites=await d.evaluate(el=>({fim:el.querySelector('.cce-opcoes button:last-child').getBoundingClientRect().bottom,corpo:el.querySelector('.cce-corpo').getBoundingClientRect().bottom}));expect(limites.fim).toBeLessThanOrEqual(limites.corpo+1);
 await expect(d.locator('.cce-penalti-quadro image').first()).toHaveAttribute('clip-path',/url\(#/);const href=await d.locator('.cce-penalti-quadro image').first().getAttribute('href');expect(await page.evaluate(src=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im.naturalWidth);im.onerror=reject;im.src=src;}),href)).toBe(1536);
 await page.screenshot({path:`test-results/penaltis-escolha-${modo}-${width}.png`});await d.locator('.cce-opcoes button').first().click();if(!reduzir){await expect(d.locator('.cce-cinematica [data-penalti-cena="cobranca"]')).toBeVisible();await expect(d.locator('.cce-cinematica .cce-revelacao')).toContainText('%');}else await expect(d.locator('.cce-cinematica')).toHaveCount(0);await expect(d.getByRole('status')).toBeVisible();await expect(d.locator(`[data-penalti-cena="${venceu?'gol':'defesa'}"]`)).toBeVisible();await expect(d.locator('.cce-rodape button')).toBeInViewport();await expect(d.locator('.cce-resultado h3')).toBeInViewport();const titulo=await d.locator('.cce-resultado h3').boundingBox(),painel=await d.locator('.cce-corpo').boundingBox();expect(titulo.y+titulo.height).toBeLessThanOrEqual(painel.y+painel.height+1);await page.screenshot({path:`test-results/penaltis-resultado-${modo}-${width}-${venceu}.png`});await page.reload();await page.getByRole('button',{name:/Continuar · Copa Teste/}).click();await expect(d.locator(`[data-penalti-cena="${venceu?'gol':'defesa'}"]`)).toBeVisible();expect(erros).toEqual([]);
});

import {ZONAS_PENALTI,iniciarDisputa,avancarDisputa} from '../src/competicoes/disputaPenaltis.js';
// Gera uma disputa pendente pelas funções reais, até encontrar cada resultado.
// Nenhum placar ou resultado é fabricado; a cobrança ainda é escolhida na UI.
function disputaComDesfecho(zona,resultado){
 const cp=disputa(true),d=decisaoCopa(cp);
 for(let i=0;i<500;i++){
  const p=avancarDisputa(iniciarDisputa({seed:'TRAJETO-'+i,usuario:cp.usuario,adversario:d.adversario,forcaUsuario:d.forcaUsuario,forcaAdv:d.forcaAdv,ordem:1}));
  const b=avancarDisputa(p,zona).batidas.find(x=>x.proprio);
  if(b?.resultado===resultado)return {...cp,resultado:{...cp.resultado,disputaPenaltis:p}};
 }
 throw Error('Não encontrou desfecho '+resultado+' para '+zona);
}
const cenariosTrajetoria=[...([390,1366].flatMap(width=>ZONAS_PENALTI.flatMap(zona=>['gol','defesa'].map(resultado=>({width,zona,resultado,modo:width===390?'reduce':'no-preference'}))))),{width:390,zona:'esquerda_cima',resultado:'gol',modo:'no-preference'},{width:390,zona:'direita_baixo',resultado:'defesa',modo:'no-preference'},{width:1366,zona:'meio_baixo',resultado:'gol',modo:'reduce'},{width:1366,zona:'direita_cima',resultado:'defesa',modo:'reduce'}];
for(const {width,zona,resultado,modo} of cenariosTrajetoria)test('Trajetória real: '+zona+' · '+resultado+' em '+width+'px ('+modo+')',async({page})=>{
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:modo});
 const cp=disputaComDesfecho(zona,resultado);const c=criarJogador({nome:'Copa Teste',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',pe:'destro',numero:9,codigo:'PENAL-TRAJETORIA'});c.clubeNome='Santos';
 const card={...jogarTemporada(c).card,calendarioCopas:criarAgenda([cp],{ano:cp.ano,clube:'Santos'}),titulos:[]};
 await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,{v:1,etapa:'copasClubes',c,card},"ajoia_rapido_v1");await page.reload();await page.getByRole('button',{name:/Continuar · Copa Teste/}).click();
 const d=page.getByRole('dialog',{name:'Copa em jogo · Copa do Brasil'}),campo=d.locator('.dp-campo');
 await expect(campo.locator('.dp-gol button')).toHaveCount(6);
 await campo.getByRole('button',{name:'Cobrar '+zona.replace('_',' ').replace('cima','alto'),exact:true}).click();
 const bola=campo.locator('.dp-bola-animada');await expect(bola).toHaveAttribute('data-zona-chute',zona);
 await expect(campo).toHaveAttribute('data-desfecho',resultado);
 const mergulho=await campo.locator('.dp-goleiro').getAttribute('data-mergulho');expect(mergulho===zona).toBe(resultado==='defesa');
 await expect(campo.locator('.dp-gol button[data-alvo=true]')).toHaveCount(1);
 await expect(d.locator('.dp-painel')).toContainText('Resultado final dos pênaltis');
 if(modo==='reduce')expect(await bola.evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
 const pos=await campo.evaluate(el=>{
  const bola=el.querySelector('.dp-bola-animada circle').getBoundingClientRect(),alvo=el.querySelector('.dp-gol button[data-alvo=true]').getBoundingClientRect(),gol=el.querySelector('.dp-gol').getBoundingClientRect();
  return {x:bola.x+bola.width/2,y:bola.y+bola.height/2,alvo:{x:alvo.x+alvo.width/2,y:alvo.y+alvo.height/2},gol:{left:gol.left,right:gol.right,top:gol.top,bottom:gol.bottom},resultado:el.dataset.desfecho};
 });
 expect(Math.abs(pos.x-pos.alvo.x)).toBeLessThan(2);expect(Math.abs(pos.y-pos.alvo.y)).toBeLessThan(2);
 await campo.screenshot({path:'test-results/penalti-trajetoria-'+zona+'-'+resultado+'-'+width+'-'+modo+'.png'});
});
