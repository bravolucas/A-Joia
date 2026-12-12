import { test, expect } from '@playwright/test';
import { instalarSave } from './helpers/save-browser.mjs';
import { criarJogador, VERSAO_RAPIDO } from '../src/jogador/rapido.js';
import { iniciarCarreiraTecnicoDireta, iniciarNoClubeIdolo, prepararElencoTecnico } from '../src/treinador/tecnico.js';
import { SAVE_TREINADOR } from '../src/simulacao/chavesCarreira.js';
const URL = process.env.AJOIA_PREVIEW_URL || 'http://127.0.0.1:4173/A-Joia/';
for (const width of [390, 1366]) {
  test('Diamond: cenários internos instalados em ' + width, async ({ page }, info) => {
    test.setTimeout(180000);
    const base = criarJogador({ nome:'Auditoria Diamond Interna', nac:'BRA', posicao:'MC', ritmo:'intenso', codigo:'DIAMOND-INTERNO' });
    let c = iniciarCarreiraTecnicoDireta({...base, idade:40, paisInicioTecnico:'Brasil', clubeNome:null, primeiroClube:null, torcida:{}, jornada:undefined, rival:null}, 'equilibrado');
    c = {...c, tecnico:{...c.tecnico, motorTecnicoVersao:2}};
    const o = c.tecnico.opcoesInicio?.[0];
    if (o) c = iniciarNoClubeIdolo(c,o.clube);
    c = prepararElencoTecnico(c);
    expect(c.tecnico.modalidade).toBe('historia');
    expect(c.mundo?.academiasV2?.[c.tecnico.clube]).toBeTruthy();
    const atleta = c.mundo.jogadores.find(p => !p.aposentado && !p.voce && p.clubeNome && p.clubeNome!==c.tecnico.clube && p.nome && p.posicao);
    expect(atleta).toBeTruthy();
    const erros=[];
    page.on('pageerror', e => erros.push(e.message));
    await page.setViewportSize({width,height:900});
    await page.goto(URL+'?visualDiamond=1');
    await instalarSave(page,{v:VERSAO_RAPIDO,etapa:'tecnico',c},SAVE_TREINADOR);
    await page.reload();
    await page.getByRole('button',{name:/Continuar.*Auditoria Diamond Interna|Modo Treinador.*Auditoria Diamond Interna/}).click();
    const nav=page.getByRole('navigation',{name:'Áreas do treinador'});
    await expect(nav).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-diamond-preview','1');
    const variante=width===390?'768':'1280';
    async function registrar(seletor,id) {
      const img=page.locator(seletor);
      await expect(img).toHaveCount(1);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toBeVisible();
      await expect.poll(()=>img.evaluate(i=>i.complete && i.naturalWidth>0 ? i.currentSrc : '')).toContain(id+'-'+variante+'-');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
      await page.evaluate(()=>document.fonts.ready);
      await img.evaluate(async el=>{await el.decode();await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});
      await page.screenshot({path:info.outputPath(id+'-'+width+'-contexto.png'),animations:'disabled'});
      await img.screenshot({path:info.outputPath(id+'-'+width+'-imagem.png'),animations:'disabled'});
    }
    await nav.getByRole('button',{name:'Visão geral',exact:true}).click();
    await registrar('.ctm-hero-image','r01-escritorio-treinador');
    await nav.getByRole('button',{name:'Clube',exact:true}).click();
    await expect(page.getByRole('region',{name:'Categoria de base'})).toBeVisible();
    await registrar('.dx-academia-cenario img','r03-centro-treinamento');
    await nav.getByRole('button',{name:'Transferências',exact:true}).click();
    const sch=page.getByRole('region',{name:'Scouting e pesquisa de jogadores'});
    await expect(sch).toBeVisible();
    await sch.getByRole('searchbox',{name:'Atleta ou clube'}).fill(atleta.nome);
    const linha=sch.locator('tr[data-atleta="'+atleta.id+'"]');
    await expect(linha).toHaveCount(1);
    await linha.getByText('Ações',{exact:true}).click();
    await linha.getByRole('button',{name:'Consultar contratação',exact:true}).click();
    await expect(sch.getByRole('region',{name:'Negociação de contratação'})).toBeVisible();
    await registrar('.dx-negociacao-cenario img','r06-negociacao-contratual');
    await sch.getByRole('button',{name:'Fechar negociação',exact:true}).click();
    await sch.getByText('Olheiros, missões e empréstimos do clube',{exact:true}).click();
    await registrar('.dx-scouting-cenario img','r08-scouting');
    expect(erros).toEqual([]);
  });
}

for(const width of [390,1366]) test('Diamond: abertura sem download antecipado dos cenários '+width,async({browser})=>{
  test.setTimeout(60000);
  for(const sufixo of ['', '?visualDiamond=1']){
    const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'});
    try{
      const page=await context.newPage();
      const pedidos=[];
      page.on('request',req=>{if(/\/r(?:0[1-9]|1[01])-[^/]+\.webp(?:\?|$)/.test(new globalThis.URL(req.url()).pathname))pedidos.push(req.url());});
      await page.goto(URL+sufixo);
      await expect(page.locator('.menu-grade')).toBeVisible({timeout:30000});
      await page.waitForLoadState('networkidle');
      expect(pedidos).toEqual([]);
      if(sufixo)await expect(page.locator('html')).toHaveAttribute('data-diamond-preview','1');
      else await expect(page.locator('html')).not.toHaveAttribute('data-diamond-preview','1');
    }finally{await context.close();}
  }
});
