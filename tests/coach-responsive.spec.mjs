import {instalarSave} from './helpers/save-browser.mjs';
// Full-world fixtures include thousands of players and IndexedDB hydration.
test.setTimeout(90000);
import { test, expect } from '@playwright/test';
import { criarJogador, aposentar } from '../src/jogador/rapido.js';
import { iniciarCarreiraTecnico } from '../src/treinador/tecnico.js';

const cenarios = [
  {
    id: 'acesso',
    ano: 2043,
    clube: 'Confiança',
    liga: 'serieB',
    temporada: {
      posicao: 2,
      pontos: 65,
      vitorias: 19,
      empates: 8,
      derrotas: 11,
      acesso: { de: 'serieB', para: 'brasileirao' },
    },
    dialogo: 'Acesso de divisão',
    titulo: 'ACESSO!',
  },
  {
    id: 'titulo',
    ano: 2043,
    clube: 'Confiança',
    liga: 'serieB',
    temporada: {
      posicao: 1,
      pontos: 72,
      vitorias: 22,
      empates: 6,
      derrotas: 10,
      campeao: true,
      titulosConquistados: ['Copa do Brasil'],
    },
    dialogo: 'Título conquistado',
    titulo: 'CAMPEÃO!',
  },
  {
    id: 'rebaixamento',
    ano: 2043,
    clube: 'Confiança',
    liga: 'brasileirao',
    temporada: {
      posicao: 18,
      pontos: 34,
      vitorias: 8,
      empates: 10,
      derrotas: 20,
      rebaixado: { de: 'brasileirao', para: 'serieB' },
    },
    dialogo: 'Rebaixamento',
    titulo: 'REBAIXADO',
  },
];

function criarSave(cenario) {
  let c = criarJogador({
    nome: 'Teste responsivo técnico',
    nac: 'BRA',
    posicao: 'ATA',
    personalidade: 'equilibrado',
    origem: 'base',
    pe: 'destro',
    numero: 10,
    ritmo: 'normal',
    codigo: `QA-${cenario.id}`,
  });
  c = aposentar({ ...c, idade: 40 });
  c = iniciarCarreiraTecnico(c);
  const partida = {
    ano: c.tecnico.ano,
    clube: c.tecnico.clube,
    liga: c.tecnico.liga,
    objetivo: 'Evitar rebaixamento',
    cumpriuObjetivo: true,
    ...cenario.temporada,
  };
  c.tecnico = {
    ...c.tecnico,
    ano: c.tecnico.ano + 1,
    clube: cenario.clube,
    liga: cenario.liga,
    clubeInicialEscolhido: true,
    fase: 'resultado',
    temporadas: [partida],
    propostas: [],
    rebaixado: undefined,
    desempregado: false,
    demitido: false,
  };
  return { v: 1, etapa: 'tecnico', c };
}

for (const width of [390, 1366]) {
  for (const cenario of cenarios) {
    test(`pop-up de ${cenario.id} no treinador em ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 640 });
      const erros = [];
      page.on('pageerror', erro => erros.push(erro.message));
      await page.goto('http://127.0.0.1:4173/A-Joia/');
      await instalarSave(page,((save)=>(save))(criarSave(cenario)),"ajoia_rapido_v1");
      await page.reload();

      await expect(page.getByRole('button', { name: /Continuar · Teste responsivo técnico/ })).toBeVisible();
      await page.getByRole('button', { name: /Continuar · Teste responsivo técnico/ }).click();
      await expect(page.getByRole('dialog', { name: cenario.dialogo })).toBeVisible();
      await expect(page.getByRole('heading', { name: cenario.titulo })).toBeVisible();
      if (cenario.id === 'titulo') await expect(page.locator('[role="dialog"] img[src*="copa-do-brasil"]')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
      const seguir = page.getByRole('dialog', {name:cenario.dialogo}).getByRole('button',{name:/Continuar carreira|Próximo troféu/});
      const limites = await seguir.boundingBox();
      expect(limites.y + limites.height).toBeLessThanOrEqual(640);
      expect(erros).toEqual([]);
      await page.screenshot({ path: `test-results/treinador-${cenario.id}-${width}.png`, fullPage: true });
    });
  }
}

test('campanhas de copa exibem grupos e todas as partidas do mata-mata', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const save = criarSave({
    id: 'copas',
    clube: 'Confiança',
    liga: 'serieB',
    temporada: {
      posicao: 8,
      pontos: 50,
      vitorias: 14,
      empates: 8,
      derrotas: 16,
      torneios: [{
        nome: 'Copa Libertadores',
        tipo: 'continental',
        faseUsuario: 'Semifinal',
        jogosUsuario: [{ fase: 'Fase de grupos · Grupo A', casa: 'Confiança', fora: 'River Plate', golsCasa: 2, golsFora: 1 }],
        grupos: [{
          grupo: 'A',
          classificacao: [
            { nome: 'Confiança', pontos: 13, golsPro: 12, golsContra: 4, vitorias: 4 },
            { nome: 'River Plate', pontos: 10, golsPro: 9, golsContra: 6, vitorias: 3 }
          ],
          jogos: [{ fase: 'Fase de grupos · Grupo A', casa: 'Confiança', fora: 'River Plate', golsCasa: 2, golsFora: 1 }]
        }],
        fases: [{
          fase: 'Semifinal',
          rodada: 3,
          jogos: [{ fase: 'Semifinal', rodada: 3, casa: 'Confiança', fora: 'Boca Juniors', golsCasa: 3, golsFora: 2,
            agregado: true, vencedor: 'Confiança', partidas: [
              { etapa: 'Ida', casa: 'Confiança', fora: 'Boca Juniors', golsCasa: 3, golsFora: 0, vencedor: 'Confiança' },
              { etapa: 'Volta', casa: 'Boca Juniors', fora: 'Confiança', golsCasa: 2, golsFora: 0, vencedor: 'Boca Juniors' }
            ] }]
        }, {
          fase: 'Final', rodada: 4,
          jogos: [{ casa: 'Confiança', fora: 'River Plate', golsCasa: 2, golsFora: 1,
            campoNeutro: true, vencedor: 'Confiança',
            prorrogacao: { placar90: { golsCasa: 1, golsFora: 1 }, golsCasa: 1, golsFora: 0 } }]
        }]
      }]
    }
  });
  await page.goto('http://127.0.0.1:4173/A-Joia/');
  await instalarSave(page,((value)=>(value))(save),"ajoia_rapido_v1");
  await page.reload();
  await page.getByRole('button', { name: /Continuar · Teste responsivo técnico/ }).click();
  const historico=page.getByRole('region',{name:'Trajetória como treinador'});
  await historico.getByRole('button', { name: /^Temporada / }).first().click();
  await historico.locator('summary').filter({ hasText: 'Copa Libertadores' }).click();
  await expect(historico.getByText('Grupo A · tabela e partidas')).toBeVisible();
  await historico.getByText('Grupo A · tabela e partidas').click();
  await expect(historico.getByText('River Plate', { exact: true }).first()).toBeVisible();
  await historico.locator('summary').filter({ hasText: 'Semifinal' }).last().click();
  await expect(historico.getByText('Boca Juniors', { exact: true }).first()).toBeVisible();
  await expect(historico.getByText('Ida', { exact: true })).toBeVisible();
  await expect(historico.getByText('Volta', { exact: true })).toBeVisible();
  await expect(historico.getByText('Classificado: Confiança', { exact: true })).toBeVisible();
  await historico.locator('summary').filter({ hasText: /^Final$/ }).click();
  await expect(historico.getByText('Campo neutro', { exact: true })).toBeVisible();
  await expect(historico.getByText('Após prorrogação · 90 min: 1–1', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});

test('popup de título usa a imagem da taça ligada ao nome da competição', async ({ page }) => {
  const save = criarSave({
    id: 'taça-continental',
    clube: 'Confiança',
    liga: 'serieB',
    temporada: {
      posicao: 8,
      pontos: 50,
      vitorias: 14,
      empates: 8,
      derrotas: 16,
      titulosConquistados: ['UEFA Champions League']
    }
  });
  await page.goto('http://127.0.0.1:4173/A-Joia/');
  await instalarSave(page,((value)=>(value))(save),"ajoia_rapido_v1");
  await page.reload();
  await page.getByRole('button', { name: /Continuar · Teste responsivo técnico/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Título conquistado' });
  await expect(dialog.locator('img[src*="champions-league"]')).toBeVisible();
});
