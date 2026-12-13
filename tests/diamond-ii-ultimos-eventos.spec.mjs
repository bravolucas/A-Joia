import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {criarJogador,VERSAO_RAPIDO} from '../src/jogador/rapido.js';
import * as T from '../src/treinador/tecnico.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {SAVE_TREINADOR} from '../src/simulacao/chavesCarreira.js';
import {codificarAtributosHistoria,GRUPOS_ATRIBUTOS_HISTORIA} from '../src/simulacao/perfilAtletaHistoria.js';
const URL='http://127.0.0.1:4173/A-Joia/?visualDiamond=1';
const nome='Diamond Eventos';
function carreira(fraca=false){
 const base=criarJogador({nome,nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'DIAMOND-EVENTOS'});
 let c=T.iniciarCarreiraTecnico({...base,idade:40,aposentado:true,legado:{pontos:500},temporadas:[]});
 c.tecnico={...c.tecnico,clube:'Real Madrid',pais:'Espanha',liga:'espanha',clubeInicialEscolhido:true,elenco:85,diretoria:95,torcida:80,modoTreinadorRapido:true,opcoesInicio:[]};
 c=T.iniciarCalendarioTecnico(c,null,()=>.4);
 const posicoes=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','MEI','ATA','ATA','ATA','MC','ZAG','GOL'];
 const clubes=['Real Madrid',...new Set(c.tecnico.temporadaPausada.calendario.map(p=>p.nome).filter(Boolean))].filter((n,i,a)=>a.indexOf(n)===i);
 const atributos=Object.fromEntries(Object.values(GRUPOS_ATRIBUTOS_HISTORIA).flat().map(k=>[k,75]));
 const pacote=codificarAtributosHistoria(atributos);
 const pacoteFraco=codificarAtributosHistoria(Object.fromEntries(Object.keys(atributos).map(k=>[k,35])));
 return {...c,mundo:{temporada:1,elencosCompletos:true,jogadores:clubes.flatMap((clube,indice)=>posicoes.map((posicao,i)=>({id:indice*100+i+1,nome:'Atleta '+indice+'-'+i,clubeNome:clube,liga:'espanha',posicao,ovr:fraca&&clube==='Real Madrid'?35:75,idade:25,potencial:80,carreira:{},atributosHistoria:fraca&&clube==='Real Madrid'?pacoteFraco:pacote})))},tecnico:{...c.tecnico,motorTecnicoVersao:2,modalidade:'historia'}};
}
function proximaLiga(c,manual=false){
 for(let i=0;i<80;i++){
  const p=T.proximoCompromissoTecnico(c.tecnico);
  if(p?.tipo==='liga'&&!p.adversario?.folga&&(!manual||T.prepararSessaoLigaHistoria(c,p)?.sessao.estado.adversarioConfirmadoHistoria))return c;
  if(!p)break;
  c=T.avancarCalendarioTecnico(c,{modo:'pular'},()=>.4);
 }
 throw Error('Não foi possível preparar uma rodada de liga válida');
}
const salvo=async page=>(await lerSave(page,SAVE_TREINADOR)).c.tecnico;
async function abrir(page,c,width){
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(URL);await instalarSave(page,{v:VERSAO_RAPIDO,etapa:'tecnico',c},SAVE_TREINADOR);await page.reload();
 await retomar(page);await expect(page.locator('html')).toHaveAttribute('data-diamond-preview','1');
}
async function retomar(page){await page.getByRole('button',{name:/Continuar.*Diamond Eventos|Modo Treinador.*Diamond Eventos/}).click()}
async function capturar(page,info,width,id,container){
 const img=container.locator('[data-cenario-id="'+id+'"] img');
 await img.scrollIntoViewIfNeeded();await expect(img).toBeVisible();
 await expect.poll(()=>img.evaluate(i=>i.complete&&i.naturalWidth>0?i.currentSrc:'')).toContain(id+'-'+(width===390?'768':'1280')+'-');
 await img.evaluate(async i=>{await i.decode();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
 await page.screenshot({path:info.outputPath(id+'-'+width+'.png'),animations:'disabled'});
}
for(const width of [390,1366]){
 test('R20 — sessão manual real, piloto e save '+width,async({page},info)=>{
  test.setTimeout(180000);const erros=[];page.on('pageerror',e=>erros.push(e.message));
  let c=proximaLiga(carreira(),true);
  const inicial=T.prepararSessaoLigaHistoria(c);expect(inicial?.sessao.estado.adversarioConfirmadoHistoria).toBeTruthy();
  c=T.avancarCalendarioTecnico(c,{modo:'iniciarManualHistoria',chave:inicial.chave});
  expect(c.tecnico.partidaManualHistoria).toBeTruthy();
  await abrir(page,c,width);
  const painel=page.getByRole('region',{name:'Comando da partida História'});await expect(painel).toBeVisible();
  const piloto=painel.getByRole('checkbox',{name:/Ativar posse/});await piloto.click();
  await expect(piloto).toBeChecked({timeout:15000});
  await expect.poll(async()=>!!(await salvo(page)).partidaManualHistoria?.sessao.estado.pilotoPosseF3).toBe(true);
  const editor=painel.getByRole('region',{name:'Editor tático experimental'});
  await capturar(page,info,width,'r20-reuniao-tatica',editor);
  await editor.locator('select').filter({has:page.locator('option[value="posse"]')}).selectOption('posse');
  await editor.getByRole('button',{name:'Aplicar plano'}).click();
  await expect.poll(async()=>(await salvo(page)).partidaManualHistoria?.sessao.estado.planosTaticosF4?.pro?.estilo).toBe('posse');
  const indice=(await salvo(page)).temporadaPausada.indice;
  await painel.getByRole('button',{name:/Simular até 15/}).click();
  await expect.poll(async()=>(await salvo(page)).partidaManualHistoria?.sessao.estado.ate).toBe(15);
  expect((await salvo(page)).temporadaPausada.indice).toBe(indice);
  await page.reload();await retomar(page);await expect(painel).toBeVisible();
  expect((await salvo(page)).partidaManualHistoria.sessao.estado.ate).toBe(15);expect(erros).toEqual([]);
 });
 test('R26 — derrota produzida pelo motor e retomada '+width,async({page},info)=>{
  test.setTimeout(180000);const erros=[];page.on('pageerror',e=>erros.push(e.message));
  let c=proximaLiga(carreira(true)),pendente;
  const rng=geradorTecnico('diamond-ii-derrota-reprodutivel');
  for(let i=0;i<24;i++){
   const n=T.avancarCalendarioTecnico(c,{modo:'jogar',estrategia:'atacar',apresentarResultado:true},rng);
   pendente=n.tecnico.resultadoLigaPendente;
   expect(pendente).toBeTruthy();
   if(pendente.resultado.resultado==='D'){c=n;break}
   console.log('Rodada',i,pendente.resultado.resultado,pendente.resultado.golsCasa,pendente.resultado.golsFora);
   c=proximaLiga(T.avancarCalendarioTecnico(n,{modo:'confirmarResultadoLiga'}));
  }
  expect(c.tecnico.resultadoLigaPendente?.resultado.resultado).toBe('D');
  await abrir(page,c,width);
  const liga=page.getByRole('dialog',{name:/Liga em jogo ·/});
  await capturar(page,info,width,'r26-derrota-eliminacao',liga);
  const antes=await salvo(page);
  await page.reload();await retomar(page);await expect(liga.getByLabel('Placar final')).toBeVisible();
  expect((await salvo(page)).resultadoLigaPendente).toEqual(antes.resultadoLigaPendente);
  await liga.getByRole('button',{name:/Continuar temporada/}).click();
  await expect.poll(async()=>(await salvo(page)).resultadoLigaPendente).toBeUndefined();
  expect((await salvo(page)).temporadaPausada.indice).toBe(antes.temporadaPausada.indice);expect(erros).toEqual([]);
 });
 test('R27 — título previamente registrado, troféu dinâmico e continuidade '+width,async({page},info)=>{
  test.setTimeout(120000);const erros=[];page.on('pageerror',e=>erros.push(e.message));
  const base=criarJogador({nome,nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'DIAMOND-TITULO'});
  let c=T.iniciarCarreiraTecnico({...base,idade:40,aposentado:true,legado:{pontos:500},temporadas:[]});
  const ano=c.tecnico.ano;
  const temporada={ano,clube:'Confiança',liga:'serieB',posicao:3,pontos:66,vitorias:19,empates:9,derrotas:10,objetivo:'Evitar rebaixamento',cumpriuObjetivo:true,titulosConquistados:['Copa do Brasil'],torneios:[{nome:'Copa do Brasil',tipo:'copa',campeao:'Confiança',faseUsuario:'Campeão',fases:[],jogosUsuario:[]}]};
  c={...c,idade:41,tecnico:{...c.tecnico,clube:'Confiança',pais:'Brasil',liga:'serieB',clubeInicialEscolhido:true,motorTecnicoVersao:2,modalidade:'historia',fase:'resultado',ano:ano+1,temporadas:[temporada],titulos:1,propostas:[],opcoesInicio:[],finaisPendentes:[],copasEmJogo:null,temporadaPausada:null}};
  await abrir(page,c,width);
  const pop=page.getByRole('dialog',{name:'Título conquistado',exact:true});
  await expect(pop).toContainText('Copa do Brasil');await expect(pop).toContainText('Confiança');
  await expect(pop.locator('.ct-champion-cup [data-origem-taca]')).toBeVisible();
  await capturar(page,info,width,'r27-conquista-titulo',pop);
  const antes=await salvo(page);await pop.getByRole('button',{name:'Continuar carreira'}).click();await expect(pop).toHaveCount(0);
  const depois=await salvo(page);expect(depois.temporadas).toEqual(antes.temporadas);expect(depois.titulos).toBe(1);expect(erros).toEqual([]);
 });
}
