import {test,expect} from '@playwright/test';
import {instalarSave} from './helpers/save-browser.mjs';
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
function salvarAposTroca(){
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
    card=abrirJanelaH8(c,card);const o=card.janelaH8.ofertas.find(x=>x.imediata!==false);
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
