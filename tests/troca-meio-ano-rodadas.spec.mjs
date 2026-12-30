import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {criarJogador,jogarTemporada,abrirJanelaH8,decidirJanelaH8,aplicarMomento,resolverCopaAuto,ovrDe} from '../src/jogador/rapido.js';
import {avancarCalendarioJogador,proximoCompromissoJogador,concluirEventoJogador} from '../src/jogador/copasJogador.js';
import {iniciarLivroH6} from '../src/jogador/historia2/participacao.js';
import {iniciarCicloH} from '../src/jogador/historia2/cicloTemporada.js';
import {prepararEscalacaoH} from '../src/jogador/historia2/escalacaoLiga.js';
import {iniciarEvolucaoH4} from '../src/jogador/historia2/evolucaoEfetiva.js';
import {iniciarSaudeH7} from '../src/jogador/historia2/saudeLiga.js';

const url=process.env.AJOIA_TEST_URL||'http://127.0.0.1:4173/A-Joia/';
const FLAGS={versao:1,ativo:true,registros:[],motorLiga:1,motorEvolucao:1,motorSaude:1,motorEstatisticas:1,motorProducao:1,motorProducaoAtiva:1,motorNotas:1,motorPosicional:1,motorCopasAutomaticas:1,motorPlayoffs:1,motorProrrogacao:1,motorMercado:1};
const prepararCard=(a,k)=>iniciarSaudeH7(a,iniciarEvolucaoH4(a,prepararEscalacaoH(a,iniciarCicloH(a,iniciarLivroH6(a,k,{optIn:true})),ovrDe(a))));

/** Temporada real em que o atleta aceita a troca imediata, parada no primeiro jogo de liga pelo clube novo. */
function salvarAposTroca({naJanela=false}={}){
 for(let n=0;n<8;n++){
  let c=criarJogador({nome:'Atleta T',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',codigo:'TROCA-'+n,simulacaoLiga:'jogo-a-jogo',ritmo:'normal'}),card;
  c.museuId='troca-'+n;c.clubeNome='Santos';c.primeiroClube='Santos';c.flags.baseEscolhida=true;c.historia2={...FLAGS};
  ({c,card}=jogarTemporada(c,{copasInterativas:true,prepararCard}));
  for(let i=0;i<400;i++){
   const p=proximoCompromissoJogador(card);
   if(!p||p.tipo==='fim')break;
   if(card.ligaPropria.trechoH8&&p.tipo==='liga')return {v:1,etapa:'calendario',c,card,ultimo:null,auto:false};
   if(p.tipo==='momento')card=concluirEventoJogador(aplicarMomento(card,true));
   else if(p.tipo==='selecao')card=concluirEventoJogador(resolverCopaAuto(c,card));
   else if(p.tipo==='janela'){
    card=abrirJanelaH8(c,card);const o=card.janelaH8.ofertas.find(x=>x.modo==='imediata');
    if(naJanela&&o)return {v:1,etapa:'janelaH8',c,card,ultimo:null,auto:false};
    ({c,card}=decidirJanelaH8(c,card,o?{acao:'aceitar',clube:o.clube}:{acao:'recusar'}));
    if(!card.ligaPropria.trechoH8)break;
   }else card=avancarCalendarioJogador(card,{modo:'pular'});
  }
 }
 throw Error('Nenhuma carreira de teste recebeu troca imediata.');
}
test('após a troca no meio do ano a partida mostra o total da liga inteira',async({page},info)=>{
 test.setTimeout(120000);
 const estado=salvarAposTroca(),{rodadas}=estado.card.ligaPropria,ultima=rodadas.at(-1).rodada;
 expect(rodadas.length).toBeLessThan(ultima);
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(url);await instalarSave(page,estado);await page.reload();
 await page.getByRole('button',{name:/Continuar · Atleta T/}).click();
 const partida=page.getByRole('dialog');
 await expect(partida).toContainText(`Rodada ${rodadas[0].rodada} de ${ultima}`);
 await expect(partida.getByRole('region',{name:'Classificação atual da liga'})).toContainText(`/${ultima}`);
 await page.screenshot({path:info.outputPath('troca.png')});
});

test('troca no meio do ano: camisa, confirmação, estreia e resumo separado por clube',async({page},info)=>{
 test.setTimeout(150000);
 const estado=salvarAposTroca({naJanela:true}),alvo=estado.card.janelaH8.ofertas.find(o=>o.modo==='imediata').clube,origem=estado.card.clube;
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.setViewportSize({width:360,height:844});await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(url);await instalarSave(page,estado);await page.reload();
 await page.getByRole('button',{name:/Continuar · Atleta T/}).click();
 await page.locator('li').filter({hasText:alvo}).getByRole('button',{name:'Aceitar e mudar agora'}).click();
 // Sem escolher a camisa e recarregando no meio, a confirmação continua lá.
 await expect(page.locator('.car-numeros')).toBeVisible();
 await lerSave(page);await page.reload();await page.getByRole('button',{name:/Continuar · Atleta T/}).click();
 await page.locator('.car-numeros button').nth(3).click();
 const confirmacao=page.getByRole('region',{name:`Você agora é do ${alvo}`});
 await expect(confirmacao).toContainText(`Você deixa o ${origem}`);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.screenshot({path:info.outputPath('confirmacao.png')});
 const [,jogos,gols,assist]=(await confirmacao.innerText()).match(/com (\d+) jogos, (\d+) gols e (\d+) assist/);
 await confirmacao.getByRole('button',{name:new RegExp(`Jogar pelo ${alvo}`)}).click();
 await expect(page.getByRole('dialog')).toContainText(alvo);
 await page.getByRole('dialog').getByRole('button',{name:/minimizar|fechar/i}).first().click();
 await page.getByRole('button',{name:/Simular até o fim da temporada/}).click();
 const resumo=page.getByRole('button',{name:/Ver resumo/i}),continuar=page.getByRole('button',{name:/Continuar carreira/i});
 for(let i=0;i<8;i++){await expect(page.getByRole('dialog').locator('footer button')).toBeVisible({timeout:60000});if(await continuar.count())break;await page.getByRole('dialog').locator('footer button').click();await page.waitForTimeout(300);}
 expect(await resumo.count()).toBe(0);
 const clubes=page.getByLabel('Seus clubes na temporada');
 await expect(clubes.locator('p').first()).toContainText(`${origem}${jogos} jogos · ${gols} gols · ${assist} assist.`);
 await expect(clubes.locator('p').nth(1)).toContainText(alvo);
 await continuar.click();
 await expect(page.getByText(`veio do ${origem}`).first()).toBeAttached();
 await expect(page.locator('.car-numeros')).toHaveCount(0);
 expect(erros).toEqual([]);
});
