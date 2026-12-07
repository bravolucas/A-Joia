import {instalarSave,lerSave} from './helpers/save-browser.mjs';
// Full-world fixtures include thousands of players and IndexedDB hydration.
test.setTimeout(90000);
import { test, expect } from '@playwright/test';
import {criarGestaoTecnico,resumoGestaoTecnico} from '../src/treinador/mercadoTecnico.js';
import { criarJogador, aposentar } from '../src/jogador/rapido.js';
import { iniciarCarreiraTecnico, jogarTemporadaExpressaTecnico, calcularOvrTecnico, CLUBES_CONVITES_TECNICO } from '../src/treinador/tecnico.js';
import {regulamentoSerieC} from '../src/simulacao/serieC.js';
// O sorteio animado das copas tem teste próprio (sorteio-copas.spec); aqui as decisões vêm direto.
test.beforeEach(async({page})=>{await page.addInitScript(()=>localStorage.setItem('a-joia:pular-sorteios','1'));});

function carreira() {
  const jogador = aposentar({ ...criarJogador({ nome: 'Treinador de teste', nac: 'BRA', posicao: 'ATA', personalidade: 'equilibrado', origem: 'base', pe: 'destro', numero: 10, ritmo: 'equilibrado', codigo: 'COACH-REMODELACAO' }), idade: 40 });
  const c = iniciarCarreiraTecnico(jogador);
  c.tecnico = { ...c.tecnico, propostasCoerentesVersao:3, clube: 'Confiança', pais: 'Brasil', liga: 'serieB', reputacao: 99, diretoria: 95, torcida: 85,
    opcoesInicio: [{ clube: 'Confiança', afinidade: 85, idolatria: true }, { clube: 'Santos', afinidade: 70 }], clubeInicialEscolhido: false };
  return c;
}
function comResultado() {
  const c = carreira();
  c.tecnico = { ...c.tecnico, clubeInicialEscolhido: true, propostasCoerentesVersao:3, fase: 'resultado', ano: c.tecnico.ano + 1,
    temporadas: [{ ano: c.tecnico.ano, clube: 'Confiança', liga: 'serieB', posicao: 8, pontos: 50, vitorias: 14, empates: 8, derrotas: 16, objetivo: 'Evitar rebaixamento', cumpriuObjetivo: true, titulosConquistados: [] }],
    propostas: [{ ...CLUBES_CONVITES_TECNICO.find(x => x.nome === 'Flamengo'), objetivo: 'Disputar o título',motivo:'Projeto compatível no seu país',coerencia:50 }] };
  c.idade++;
  return c;
}
async function abrir(page, c) {
  await page.goto('http://127.0.0.1:4173/A-Joia/');
  await instalarSave(page,((c)=>({ v: 1, etapa: 'tecnico', c }))(c),"ajoia_rapido_v1");
  await page.reload();
  await page.getByRole('button', { name: /Continuar · Treinador de teste/ }).click();
  await expect(page.getByRole('heading', { name: 'Treinador de teste' })).toBeVisible();
}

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
    if (await resultado.count()) { const agora = resultado.getByRole('button', { name: 'Ver agora' }); if (await agora.count()) await agora.click(); await resultado.getByRole('button', { name: /Continuar/ }).click(); continue; }
    const parada = page.getByRole('heading', { name: /Parada na rodada|Reunião de emergência|Clássico contra/ });
    if (await parada.count()) { await page.locator('.ct-actions .ct-decisions button:enabled').first().click(); await page.locator('.ct-simulating').waitFor({ state: 'detached', timeout: 10000 }); continue; }
    if (i >= 2) return;
  }
}
async function salvo(page) {
  return lerSave(page,"ajoia_rapido_v1").then(salvo=>(salvo.c));
}
async function fecharEventos(page) {
  for (let i = 0; i < 8; i++) {
    const dialog = page.getByRole('dialog');
    if (!(await dialog.count())) break;
    await dialog.getByRole('button', { name: 'Fechar janela' }).click();
  }
}


for(const width of [390,1366])test('placar de prorrogação recupera histórico sem travamento '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:850});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 const c=comResultado(),a=c.tecnico.temporadas[0];
 const jogo={casa:'Confiança',fora:'Santos',golsCasa:3,golsFora:2,vencedor:'Confiança'};
 a.torneios=[{nome:'Copa do Brasil',tipo:'copa',faseUsuario:'Final',jogosUsuario:[],fases:[{fase:'Final',jogos:[
 {...jogo,prorrogacao:{golsCasa:1,golsFora:0}},
 {...jogo,prorrogacao:{placar90:{golsCasa:1,golsFora:1}}},
 {...jogo,prorrogacao:true},
 {...jogo,prorrogacao:{golsCasa:5,golsFora:0}},
 null,
 {...jogo,agregado:true,partidas:[{...jogo,etapa:'Ida'},null,{...jogo,etapa:'Volta',prorrogacao:{golsCasa:1,golsFora:0}}]}
 ]}]}];
 await abrir(page,c);
 await fecharEventos(page);
 const resumo=page.getByRole('region',{name:'Resultados da última temporada'});
 await expect(resumo).toBeVisible();
 const detalhes=resumo.getByText('Ver detalhes da temporada',{exact:true});
 if(await detalhes.count())await detalhes.click();
 const copas=resumo.locator('div.mt-3').filter({has:page.getByRole('heading',{name:'Copas da temporada',exact:true})});
 await expect(copas).toHaveCount(1);
 await copas.locator('summary').filter({hasText:'Copa do Brasil'}).click();
 await copas.locator('summary').filter({hasText:/^Final$/}).click();
 await expect(copas.getByText('Após prorrogação · 90 min: 2–2',{exact:true})).toHaveCount(2);
 await expect(copas.getByText('Após prorrogação · 90 min: 1–1',{exact:true})).toBeVisible();
 await expect(copas.getByText('Após prorrogação',{exact:true})).toHaveCount(2);
 await expect(copas.getByText('Placar indisponível',{exact:true})).toHaveCount(2);
 expect((await salvo(page)).tecnico.temporadas[0].torneios).toEqual(a.torneios);
 await page.reload();
 await page.getByRole('button',{name:/Continuar · Treinador de teste/}).click();
 await expect(resumo).toBeVisible();
 expect(erros).toEqual([]);
});
