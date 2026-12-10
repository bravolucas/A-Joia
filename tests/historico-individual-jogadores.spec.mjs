import {test, expect} from '@playwright/test';
import {instalarSave} from './helpers/save-browser.mjs';
import {criarJogador} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnico} from '../src/treinador/tecnico.js';
import {prepararGestaoTecnico} from '../src/treinador/mercadoTecnico.js';

const url='http://127.0.0.1:4173/A-Joia/';
test.setTimeout(90000);

for (const width of [390, 1366]) test(`histórico individual no elenco: temporadas, prêmios e transferências em ${width}px`, async ({page}) => {
  await page.setViewportSize({width,height:900});
  await page.emulateMedia({reducedMotion:'reduce'});
  let c=criarJogador({nome:'Histórico Vivo',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'equilibrado',codigo:'HISTORICO-UI'});
  c.aposentado=true;c.idade=42;c.ano=2030;c=iniciarCarreiraTecnico(c);
  c.tecnico={...c.tecnico,clube:'Avaí',liga:'serieB',elenco:65,clubeInicialEscolhido:true};
  c=prepararGestaoTecnico(c);
  const atleta=c.tecnico.gestao.elenco[0],id=atleta.mundoId??atleta.id;
  const dados={
    historicoTemporadas:[[1,2029,'Avaí','serieB',21,64,68,31,7,3,7.45]],
    premiacoesIndividuais:[[1,2029,'bola-de-ouro','Avaí']],
    titulosConquistados:[[1,2029,'liga','Brasileirão Série B','Avaí']],
    movimentos:[{tipo:'transferencia',ano:2029,temporada:1,de:'Figueirense',para:'Avaí',valor:null}],
  };
  c.mundo.jogadores=c.mundo.jogadores.map(j=>String(j.id)===String(id)?{...j,...dados}:j);
  c.tecnico.gestao.elenco=c.tecnico.gestao.elenco.map(j=>String(j.mundoId??j.id)===String(id)?{...j,...dados}:j);
  const erros=[];page.on('pageerror',e=>erros.push(e.message));
  await page.goto(url);
  await instalarSave(page,{v:1,etapa:'tecnico',c});
  await page.reload();
  await page.getByRole('button',{name:/Continuar · Histórico Vivo/}).click();
  await page.getByRole('button',{name:'Elenco e contratos →',exact:true}).click();
  const painel=page.getByRole('region',{name:'Elenco e contratos',exact:true});
  const linha=painel.locator(`tr[data-atleta="${id}"]`);
  await expect(linha).toHaveCount(1);
  await linha.getByRole('button',{name:`Ver histórico de ${atleta.nome}`,exact:true}).click();
  const historico=page.getByRole('dialog',{name:`Histórico de ${atleta.nome}`,exact:true});
  await expect(historico).toBeVisible();
  await expect(historico.getByRole('region',{name:`Temporadas de ${atleta.nome}`})).toContainText('2029');
  await expect(historico.getByRole('region',{name:`Temporadas de ${atleta.nome}`})).toContainText('7.45');
  await expect(historico).toContainText('Bola de Ouro');
  await expect(historico).toContainText('Brasileirão Série B');
  const imagemTitulo=historico.getByRole('img',{name:'Imagem de Brasileirão Série B'});
  const imagemPremio=historico.getByRole('img',{name:'Imagem de Bola de Ouro'});
  await expect(imagemTitulo).toBeVisible();await expect(imagemPremio).toBeVisible();
  await expect.poll(()=>imagemTitulo.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
  await expect.poll(()=>imagemPremio.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
  await expect(historico).toContainText('Títulos conquistados');
  await expect(historico).toContainText('Figueirense');
  await expect(historico).toContainText('Transferência');
  await page.keyboard.press('Escape');
  await expect(historico).toHaveCount(0);
  await expect(painel).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(erros).toEqual([]);
});

import {compactarLances,chaveLances} from '../src/simulacao/lancesMundo.js';
for(const width of [390,1366])test('Manager: títulos antigos recuperados na ficha e no elenco em '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 let c=criarJogador({nome:'Manager Legado',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'equilibrado',codigo:'TIT-UI-LEGADO'});
 c.aposentado=true;c.idade=42;c.ano=2030;c=iniciarCarreiraTecnico(c);
 c.tecnico={...c.tecnico,clube:'Avaí',liga:'serieB',elenco:65,clubeInicialEscolhido:true};
 c=prepararGestaoTecnico(c);
 const atleta=c.tecnico.gestao.elenco[0],id=String(atleta.mundoId??atleta.id);
 const nome='Brasileirão Série B',jogo={casa:'Avaí',fora:'Figueirense',golsCasa:1,golsFora:0,rodada:1};
 const universo={versao:1,desde:2029,anos:[2029],clubes:{},atletas:{[id]:{id,nome:atleta.nome,posicao:atleta.posicao||'ATA',clube:'Avaí',historico:[[2029,'Avaí',1,0,0,null,null,[],null,0,[[nome,1,0,0]]]],conquistas:[]}},edicoes:[{ano:2029,nome,tipo:'liga',campeao:'Avaí',jogos:[jogo],lancesAtletas:compactarLances([[chaveLances(jogo),[{ids:[id],gols:[]},{ids:[],gols:[]}]]])}]};
 const posicao=atleta.posicao||'ATA',secundaria=posicao==='LE'?'LD':'LE';
 c.mundo.jogadores=c.mundo.jogadores.map(p=>String(p.id)===id?{...p,posicao,posicoesSecundarias:[{posicao:secundaria,apto:true},secundaria]}:p);
 c.universo=universo;c.tecnico.universo=universo;
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(url);await instalarSave(page,{v:1,etapa:'tecnico',c});
 await page.reload();await page.getByRole('button',{name:/Continuar · Manager Legado/}).click();
 await page.getByRole('button',{name:'Elenco e contratos →',exact:true}).click();
 const painel=page.getByRole('region',{name:'Elenco e contratos',exact:true});
 const linha=painel.locator('tr[data-atleta="'+id+'"]');
 await linha.getByRole('button',{name:'Ver histórico de '+atleta.nome,exact:true}).click();
 const historico=page.getByRole('dialog',{name:'Histórico de '+atleta.nome,exact:true});
 await expect(historico).toContainText('Títulos conquistados · 1');
 await expect(historico).toContainText(nome);await expect(historico).toContainText('2029');
 await expect(historico.getByRole('img',{name:'Imagem de '+nome})).toBeVisible();
 await page.keyboard.press('Escape');
 await linha.getByRole('button',{name:atleta.nome,exact:true}).click();
 const ficha=page.getByRole('article',{name:'Ficha de '+atleta.nome});
 await expect(ficha).toBeVisible();
 await expect(ficha.locator('.fj-pos.is-secundaria').filter({hasText:secundaria})).toHaveCount(1);
 await ficha.getByRole('navigation',{name:'Seções do jogador'}).getByRole('button',{name:'Troféus',exact:true}).click();
 const trofeu=ficha.locator('.fj-trofeus li').filter({hasText:nome});
 await expect(trofeu).toHaveCount(1);
 await expect(trofeu).toContainText('2029');
 expect(erros).toEqual([]);
});
