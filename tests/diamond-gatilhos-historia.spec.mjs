import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {criarJogador,VERSAO_RAPIDO,iniciarNegociacao,gerarColetiva,jogarTemporada,fecharTemporada} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,prepararElencoTecnico,iniciarCalendarioTecnico,avancarCalendarioTecnico,proximoCompromissoTecnico} from '../src/treinador/tecnico.js';
import {diaMedicoHistoria} from '../src/treinador/departamentoMedicoHistoria.js';
import {SAVE_TREINADOR} from '../src/simulacao/chavesCarreira.js';
const URL=process.env.AJOIA_TEST_URL||'http://127.0.0.1:4173/A-Joia/';
test.setTimeout(90000);
function jogador(){const c=criarJogador({nome:'Diamond Gatilhos',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',codigo:'DX-GATILHOS'});c.flags.baseEscolhida=true;c.clubeNome='Flamengo';c.desafioAno=c.ano;return c;}
function treinador(){
 const b=jogador();let c=iniciarCarreiraTecnicoDireta({...b,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);return prepararElencoTecnico(c);
}
async function abrir(page,save,tecnico=false){
 await page.goto(URL);await instalarSave(page,{v:VERSAO_RAPIDO,auto:false,...save},tecnico?SAVE_TREINADOR:'ajoia_rapido_v1');await page.reload();
 await (tecnico?page.locator('.menu-modo[data-modo="treinador"] button.menu-modo-entrada'):page.getByRole('button',{name:/Continuar · Diamond Gatilhos/})).click();
 await expect(page.locator('html')).toHaveAttribute('data-diamond-preview','1');
}
async function foto(page,id,width,info,locator=page.locator('[data-cenario-id="'+id+'"] img')){
 await expect(locator).toBeVisible();await locator.scrollIntoViewIfNeeded();
 await expect.poll(()=>locator.evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);
 expect(await locator.evaluate(i=>i.currentSrc)).toContain(id+'-'+(width===390?768:1280));
 await locator.screenshot({path:info.outputPath(id+'.png')});
}
async function fundo(page,loc,id,width,info){
 await expect(loc).toBeVisible();await loc.scrollIntoViewIfNeeded();
 const url=await loc.evaluate(e=>getComputedStyle(e).backgroundImage);
 expect(url).toContain(id+'-'+(width===390?768:1280));
 const src=url.match(/url\("?([^"\)]+)"?\)/)?.[1];
 expect(await page.evaluate(async src=>{const i=new Image();i.src=src;await i.decode();return i.naturalWidth;},src)).toBe(width===390?768:1280);
 await loc.screenshot({path:info.outputPath(id+'.png')});
}
function monitor(page,width){const erros=[];page.on('pageerror',e=>erros.push(e.message));return {erros,conferir:async()=>{expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);expect(erros).toEqual([]);}};}
for(const width of [390,1366]){
 test('clube e mercado: R05 R06 R08 R23 R30 R33 R36 em '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});const m=monitor(page,width);await abrir(page,{etapa:'tecnico',c:treinador()},true);
  const nav=page.getByRole('navigation',{name:'Áreas do treinador'});
  await foto(page,'r33-chegada-estadio',width,info);
  await nav.getByRole('button',{name:'Clube',exact:true}).click();
  await fundo(page,page.getByRole('region',{name:'Imprensa e torcida'}).locator('.cl-foto'),'r05-sala-imprensa',width,info);
  const clube=page.getByRole('navigation',{name:'Áreas do clube'});
  await clube.getByRole('button',{name:'Comissão'}).click();await foto(page,'r36-comissao-tecnica',width,info);
  await clube.getByRole('button',{name:'Base'}).click();await foto(page,'r23-categorias-base',width,info);
  await nav.getByRole('button',{name:'Transferências',exact:true}).click();
  const areas=page.getByRole('navigation',{name:'Áreas de recrutamento'});
  await areas.getByRole('button',{name:/^Planejar/}).click();await page.getByRole('navigation',{name:'Planejar',exact:true}).getByRole('button',{name:'Olheiros'}).click();
  await foto(page,'r08-scouting',width,info,page.locator('.dx-scouting-cenario img'));
  await areas.getByRole('button',{name:'Contratar',exact:true}).click();
  await page.getByRole('button',{name:/^Analisar /}).first().click();
  await page.getByRole('button',{name:'Fazer proposta',exact:true}).click();
  await foto(page,'r06-negociacao-contratual',width,info,page.locator('.dx-negociacao-cenario img'));
  await nav.getByRole('button',{name:'Elenco',exact:true}).click();await page.getByRole('navigation',{name:'Seções do elenco'}).getByRole('button',{name:'Jogadores',exact:true}).click();
  await page.getByRole('button',{name:/^Renovar/}).first().click();
  await foto(page,'r30-renovacao-contrato',width,info);
  await m.conferir();
 });
 test('jogador: contrato, renovação, coletiva e premiação em '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});const m=monitor(page,width);const c=jogador();
  await abrir(page,{etapa:'negociacao',c,neg:iniciarNegociacao(c,{clube:'Santos'})});
  await fundo(page,page.locator('[data-cenario-id="r06-negociacao-contratual"]'),'r06-negociacao-contratual',width,info);
  const neg=iniciarNegociacao(c,{clube:c.clubeNome,tipo:'renovacao'});
  await abrir(page,{etapa:'negociacao',c,neg});
  await fundo(page,page.locator('[data-cenario-id="r30-renovacao-contrato"]'),'r30-renovacao-contrato',width,info);
  expect((await lerSave(page)).neg).toEqual(neg);
  const r=jogarTemporada(c),f=fecharTemporada(r.c,r.card);
  await abrir(page,{etapa:'coletiva',c:f.c,card:f.card,ultimo:f.card,coletiva:gerarColetiva(f.c,f.card)});
  await foto(page,'r05-sala-imprensa',width,info);
  const premio={...f.card,titulos:[],bola:{...f.card.bola,pos:1,top:[{nome:f.c.nome}]}};
  await abrir(page,{etapa:'fechamento',c:f.c,card:premio});
  await foto(page,'r40-premiacao-individual',width,info);
  await abrir(page,{etapa:'fechamento',c:f.c,card:{...premio,bola:{...premio.bola,pos:2}}});
  await expect(page.locator('.ft-modal')).toBeVisible();
  await expect(page.locator('[data-cenario-id="r40-premiacao-individual"]')).toHaveCount(0);
  await m.conferir();
 });
 test('estados técnicos: apresentação, reunião, rivalidade, despedida em '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});const m=monitor(page,width);const c=treinador(),t=c.tecnico;
  const novo={...c,tecnico:{...t,temporadas:[{ano:t.ano-1,clube:'Santos',liga:'brasileirao',posicao:8,titulosConquistados:[],torneios:[]}],contratacoesHistoria:[{tipoEquipe:'clube',clube:t.clube,ano:t.ano}]}};
  await abrir(page,{etapa:'tecnico',c:novo},true);await foto(page,'r24-apresentacao-treinador',width,info);
  await expect(page.locator('[data-cenario-id="r33-chegada-estadio"]')).toHaveCount(0);
  await abrir(page,{etapa:'tecnico',c:{...c,tecnico:{...t,reuniaoPendente:true}}},true);
  await foto(page,'r34-reuniao-diretoria',width,info);
  const temporada={ano:t.ano-1,clube:t.clube,liga:t.liga,posicao:1,pontos:80,vitorias:25,empates:5,derrotas:8,objetivo:'Evitar rebaixamento',cumpriuObjetivo:true,titulosConquistados:['Copa do Brasil'],torneios:[]};
  await abrir(page,{etapa:'tecnico',c:{...c,tecnico:{...t,fase:'resultado',temporadas:[temporada]}}},true);
  await foto(page,'r27-conquista-titulo',width,info);
  await abrir(page,{etapa:'tecnico',c:{...c,tecnico:{...t,fase:'resultado',temporadas:[{...temporada,demitido:true,posicao:18,titulosConquistados:[],cumpriuObjetivo:false}]}}},true);
  await foto(page,'r38-demissao',width,info);
  await abrir(page,{etapa:'tecnico',c:{...c,tecnico:{...t,fase:'parada',paradaPendente:{chave:'dx-rival',tipo:'rival',rodada:12,posicao:3,forca:70,forcaAdv:76,casa:true,minha:{nome:t.clube},rival:{nome:'Rival QA',clube:'Santos',v:0,e:0,d:0}}}}},true);
  await foto(page,'r41-rivalidade',width,info);
  await abrir(page,{etapa:'tecnico',c:{...c,tecnico:{...t,aposentado:true,aposentadoria:{idade:70}}}},true);
  const museu=page.getByRole('button',{name:'Fechar museu pessoal'});if(await museu.isVisible())await museu.click();
  await foto(page,'r39-despedida-treinador',width,info);await m.conferir();
 });
}

for(const width of [390,1366]) test('partida real: médico, intervalo, túnel e tática em '+width,async({page},info)=>{
 await page.setViewportSize({width,height:900});const m=monitor(page,width);
 let c=iniciarCalendarioTecnico(treinador(),null,()=>.4),p=proximoCompromissoTecnico(c.tecnico);
 for(let i=0;i<80&&p?.tipo!=='liga';i++){c=avancarCalendarioTecnico(c,{modo:'pular'},()=>.4);p=proximoCompromissoTecnico(c.tecnico);}
 expect(p?.tipo).toBe('liga');
 const t=c.tecnico,dia=diaMedicoHistoria(t.ano,p.data),j=t.gestao.elenco[0];
 t.medicoHistoria={versao:1,dia:dia-2,ativos:[{id:String(j.mundoId??j.id),nome:j.nome,clube:t.clube,gravidade:'leve',inicio:dia-8,retorno:dia-1,partidaId:'dx-retorno'}]};
 await abrir(page,{etapa:'tecnico',c},true);
 const modal=page.getByRole('dialog',{name:/Liga em jogo/});
 if(await modal.isVisible())await modal.getByRole('button',{name:'Fechar janela'}).click();
 const medico=page.getByRole('region',{name:'Departamento médico'});
 await fundo(page,medico.locator('header'),'r12-departamento-medico',width,info);
 await foto(page,'r35-recuperacao-indoor',width,info);
 await foto(page,'r37-observacao-treino',width,info);
 if(!await modal.isVisible())await page.getByRole('button',{name:'Retomar partida'}).click({timeout:10000});
 await expect(modal).toBeVisible();
 const acao=modal.getByRole('button',{name:/Comandar partida/});await acao.click({timeout:10000});
 await foto(page,'r32-tunel',width,info);
 const piloto=modal.getByRole('checkbox',{name:/Ativar posse/});await expect(piloto).toBeVisible();await piloto.click({timeout:10000});await expect(piloto).toBeChecked({timeout:10000});
 await foto(page,'r20-reuniao-tatica',width,info);
 for(const minuto of [15,30,45])await modal.getByRole('button',{name:new RegExp('Simular até '+minuto)}).click({timeout:10000});
 await foto(page,'r31-vestiario-intervalo',width,info);
 await expect(page.locator('[data-cenario-id="r32-tunel"]')).toHaveCount(0);
 const salvo=await lerSave(page,SAVE_TREINADOR);expect(salvo.c.tecnico.partidaManualHistoria.sessao.estado.ate).toBe(45);
 await modal.getByRole('button',{name:/Simular até 60/}).click();
 await expect(page.locator('[data-cenario-id="r31-vestiario-intervalo"]')).toHaveCount(0);
 await m.conferir();
});

const contexto=process.env.AJOIA_DIAMOND_CONTEXTO_URL||'http://127.0.0.1:5173/tests/fixtures/diamond-contexto.html';
for(const width of [390,1366]) test('componentes de apresentação e transmissão em '+width,async({page},info)=>{
 await page.setViewportSize({width,height:900});const m=monitor(page,width);
 for(const [liga,id] of [['serieC','r09-estadio-menor'],['brasileirao','r10-estadio-grande'],['holanda','r04-vestiario-prejogo']]){
  await page.goto(contexto+'?liga='+liga+'&modo=treinador');
  await fundo(page,page.locator('.liga-duelo'),id,width,info);
 }
 await page.goto(contexto+'?resultado=D');await foto(page,'r26-derrota-eliminacao',width,info);
 await expect(page.locator('.liga-duelo')).toHaveCount(0);
 await page.goto(contexto+'?resultado=V');await expect(page.getByRole('status')).toBeVisible();
 await expect(page.locator('[data-cenario-id="r26-derrota-eliminacao"]')).toHaveCount(0);
 for(const [cena,id] of [['imprensa','r07-apresentacao-contratacao'],['noite','r11-estadio-noite'],['ct','r03-centro-treinamento'],['estadio','r10-estadio-grande']]){
  await page.goto(contexto+'?cena='+cena);
  await foto(page,id,width,info,page.locator('.dx-apresentacao-cenario img'));
  await expect(page.locator('.ao-identidade-clube .ao-camisa-personalizada')).toBeVisible();
  await expect(page.locator('.ao-escudo-palco')).toBeVisible();
 }
 await page.goto(contexto+'?cena=noite&tema=classico');
 await expect(page.getByRole('dialog')).toBeVisible();
 await expect(page.locator('.dx-apresentacao-cenario')).toHaveCount(0);
 await m.conferir();
});
