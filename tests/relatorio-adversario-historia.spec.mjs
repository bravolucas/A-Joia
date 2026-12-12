import {instalarSave} from './helpers/save-browser.mjs';
import {test,expect} from '@playwright/test';
import {criarJogador} from '../src/jogador/rapido.js';
import * as T from '../src/treinador/tecnico.js';
import {janelaIntermediariaAtivaHistoria} from '../src/treinador/janelaRecrutamentoHistoria.js';
test.setTimeout(240000);
// Carreira História V2 real até o meio da temporada, parada antes de um jogo de liga.
let pronto=null;
function carreira(){
 if(pronto)return structuredClone(pronto);
 const base=criarJogador({nome:'Relatorio Rival',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'RELATORIO-RIVAL'});
 let c=T.iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
 const o=c.tecnico.opcoesInicio?.[0];if(o)c=T.iniciarNoClubeIdolo(c,o.clube);
 c=T.prepararElencoTecnico(c);c=T.iniciarCalendarioTecnico(c,null,()=>.4);
 const fechar=()=>{while(janelaIntermediariaAtivaHistoria(c.tecnico))c=T.avancarCalendarioTecnico(c,{modo:'fecharJanelaIntermediariaHistoria',pausarMercadoHistoria:true},()=>.4);};
 let ligas=0;
 for(let i=0;i<120&&c.tecnico.fase==='calendario';i++){
  fechar();
  const p=T.proximoCompromissoTecnico(c.tecnico);if(!p)break;
  if(p.tipo==='liga'&&!p.adversario?.folga&&ligas>=6)break;
  if(p.tipo==='copa'||p.tipo==='marco')c=T.resolverCopaEscolhaTecnico(c,p.chave,p.decisao?(p.decisao.penaltis?'canto':'controlar'):'continuar');
  else if(p.tipo==='liga'&&!p.adversario?.folga){c=T.avancarCalendarioTecnico(c,{modo:'jogar',estrategia:'manter',pausarMercadoHistoria:true},()=>.4);ligas++;}
  else c=T.avancarCalendarioTecnico(c,{modo:'pular',pausarMercadoHistoria:true},()=>.4);
  if(c.tecnico.resultadoLigaPendente)c=T.avancarCalendarioTecnico(c,{modo:'confirmarResultadoLiga'},()=>.4);
 }
 fechar();
 pronto={v:1,etapa:'tecnico',c};return structuredClone(pronto);
}
for(const width of [390,1366])test(`F7.6: relatório do adversário no pré-jogo de liga em ${width}px`,async({page})=>{
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.setViewportSize({width,height:900});
 await page.addInitScript(()=>localStorage.setItem('a-joia:pular-sorteios','1'));
 await page.goto('http://127.0.0.1:4173/A-Joia/');
 const save=carreira();
 expect(T.proximoCompromissoTecnico(save.c.tecnico)?.tipo).toBe('liga');
 await instalarSave(page,save,'ajoia_rapido_v1');
 await page.reload();
 await page.getByRole('button',{name:/Continuar · Relatorio Rival/}).click();
 const liga=page.getByRole('dialog',{name:/Liga em jogo ·/});
 const retomar=page.getByRole('button',{name:'Retomar partida',exact:true}).first();
 await expect(liga.or(retomar).first()).toBeVisible({timeout:60000});
 if(!(await liga.isVisible()))await retomar.click();
 await expect(liga).toBeVisible({timeout:30000});
 const rel=liga.getByTestId('relatorio-adversario');
 await expect(rel).toBeVisible();
 await rel.locator('summary').click();
 await expect(rel).toContainText('Últimos jogos:');
 await expect(rel).toContainText(/lugar, \d+ pts em \d+ jogos/);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(erros).toEqual([]);
});
