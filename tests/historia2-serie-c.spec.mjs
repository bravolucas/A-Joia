import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {criarJogador,jogarTemporada,abrirJanelaH8,decidirJanelaH8,aplicarMomento,resolverCopaAuto,ovrDe} from '../src/jogador/rapido.js';
import {avancarCalendarioJogador,proximoCompromissoJogador,concluirEventoJogador} from '../src/jogador/copasJogador.js';
import {ANO_INICIO} from '../src/dados/data.js';
import {DIVISOES_BRASIL_2027} from '../src/dados/temporadaInicial2027.js';
import {regulamentoSerieC} from '../src/simulacao/serieC.js';
import {iniciarLivroH6} from '../src/jogador/historia2/participacao.js';
import {iniciarCicloH} from '../src/jogador/historia2/cicloTemporada.js';
import {prepararEscalacaoH} from '../src/jogador/historia2/escalacaoLiga.js';
import {iniciarEvolucaoH4} from '../src/jogador/historia2/evolucaoEfetiva.js';
import {iniciarSaudeH7} from '../src/jogador/historia2/saudeLiga.js';

const url=process.env.AJOIA_TEST_URL||'http://127.0.0.1:4173/A-Joia/';
const FLAGS={versao:1,ativo:true,registros:[],motorLiga:1,motorEvolucao:1,motorSaude:1,motorEstatisticas:1,motorProducao:1,motorProducaoAtiva:1,motorNotas:1,motorPosicional:1,motorCopasAutomaticas:1,motorPlayoffs:1,motorProrrogacao:1,motorMercado:1};
const prepararCard=(a,k)=>iniciarSaudeH7(a,iniciarEvolucaoH4(a,prepararEscalacaoH(a,iniciarCicloH(a,iniciarLivroH6(a,k,{optIn:true})),ovrDe(a))));

/** Temporada real na Série C, pausada antes da rodada pedida (depois da primeira fase: quadrangular). */
const PRIMEIRA_FASE=regulamentoSerieC(ANO_INICIO).rodadas,fixtures={};
function salvarNaRodada(rodada){
 if(fixtures[rodada])return fixtures[rodada];
 const clube=DIVISOES_BRASIL_2027.serieC[0];
 let c=criarJogador({nome:'Atleta C',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',codigo:'SC-NAV',simulacaoLiga:'jogo-a-jogo',ritmo:'normal'}),card;
 c.museuId='serie-c-nav';c.clubeNome=clube;c.primeiroClube=clube;c.flags.baseEscolhida=true;c.historia2={...FLAGS};
 ({c,card}=jogarTemporada(c,{copasInterativas:true,prepararCard}));
 card.calendarioLigasExternas.equipes=card.calendarioLigasExternas.equipes.map(x=>x.nome===clube?{...x,elenco:99,ataque:99,defesa:99}:x);
 for(let i=0;i<900;i++){
  const p=proximoCompromissoJogador(card);
  if(p.tipo==='liga'&&p.rodada===rodada)return fixtures[rodada]={v:1,etapa:'calendario',c,card,ultimo:null,auto:false};
  if(p.tipo==='momento')card=concluirEventoJogador(aplicarMomento(card,true));
  else if(p.tipo==='selecao')card=concluirEventoJogador(resolverCopaAuto(c,card));
  else if(p.tipo==='janela')({c,card}=decidirJanelaH8(c,abrirJanelaH8(c,card),{acao:'recusar'}));
  else card=avancarCalendarioJogador(card,{modo:'pular'});
 }
 throw Error('A temporada não chegou à rodada '+rodada);
}

for(const width of [360,1366])test(`Série C: da primeira fase ao quadrangular em ${width}px`,async({page},info)=>{
 test.setTimeout(180000);
 const estado=structuredClone(salvarNaRodada(PRIMEIRA_FASE));
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(url);await instalarSave(page,estado);await page.reload();
 await page.getByRole('button',{name:/Continuar · Atleta C/}).click();
 const partida=page.getByRole('dialog');
 await expect(partida).toContainText(`Rodada ${PRIMEIRA_FASE} de ${PRIMEIRA_FASE}`);
 await page.screenshot({path:info.outputPath(`serie-c-ultima-rodada-${width}.png`),animations:'disabled'});
 await partida.getByRole('button',{name:/Manter o plano/}).click();
 await expect(partida).toContainText('APÓS A RODADA');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 const salvo=await lerSave(page);
 expect(salvo.card.ligaPropria.rodadas).toHaveLength(PRIMEIRA_FASE+6);
 // Recarregar mantém os mesmos adversários e a próxima partida é do quadrangular.
 await page.reload();await page.getByRole('button',{name:/Continuar · Atleta C/}).click();
 expect((await lerSave(page)).card.ligaPropria.rodadas).toEqual(salvo.card.ligaPropria.rodadas);
 expect(erros).toEqual([]);
});

for(const width of [360,1366])test(`Série C: partida e classificação do quadrangular em ${width}px`,async({page},info)=>{
 test.setTimeout(180000);
 const estado=structuredClone(salvarNaRodada(PRIMEIRA_FASE+2));
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(url);await instalarSave(page,estado);await page.reload();
 await page.getByRole('button',{name:/Continuar · Atleta C/}).click();
 const partida=page.getByRole('dialog');
 await expect(partida).toContainText('Quadrangular de acesso · jogo 2 de 6');
 await expect(partida).not.toContainText('de 6 de');
 await page.screenshot({path:info.outputPath(`quadrangular-pre-${width}.png`),animations:'disabled'});
 await partida.getByRole('button',{name:/Manter o plano/}).click();
 const tabela=partida.getByRole('region',{name:'Classificação atual da liga'});
 await expect(tabela).toContainText('2/6');
 await tabela.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath(`quadrangular-tabela-${width}.png`),animations:'disabled'});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await partida.getByRole('button',{name:/Continuar temporada/}).click();
 await expect(page.getByLabel('Calendário da temporada')).toContainText('Quadrangular de acesso');
 expect(erros).toEqual([]);
});
