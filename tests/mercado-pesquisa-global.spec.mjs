import {test,expect} from '@playwright/test';
import {instalarSave} from './helpers/save-browser.mjs';
import {criarJogador,VERSAO_RAPIDO} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,prepararElencoTecnico} from '../src/treinador/tecnico.js';
import {SAVE_TREINADOR} from '../src/simulacao/chavesCarreira.js';
const URL='http://127.0.0.1:4173/A-Joia/';
for(const width of [390,1366])test('pesquisa mundial do Manager em '+width+'px',async({page})=>{
 test.setTimeout(150000);
 const nome='Pesquisa Mundial',base=criarJogador({nome,nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'MERCADO-PESQUISA'});
 let c=iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
 const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);c=prepararElencoTecnico(c);
 const p=c.mundo.jogadores.find(p=>!p.aposentado&&!p.voce&&p.clubeNome&&p.clubeNome!==c.tecnico.clube&&p.nome&&p.posicao);
 expect(p).toBeTruthy();
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.setViewportSize({width,height:900});await page.goto(URL);
 await instalarSave(page,{v:VERSAO_RAPIDO,etapa:'tecnico',c},SAVE_TREINADOR);await page.reload();
 await page.getByRole('button',{name:/Continuar.*Pesquisa Mundial|Modo Treinador.*Pesquisa Mundial/}).click();
 await page.getByRole('navigation',{name:'Áreas do treinador'}).getByRole('button',{name:'Transferências',exact:true}).click();
 const rh=page.getByRole('navigation',{name:'Áreas de recrutamento'}),m=page.getByRole('region',{name:'Contratar'});
 await expect(rh.getByRole('button',{name:'Contratar',exact:true})).toHaveAttribute('aria-pressed','true');
 const busca=m.getByRole('searchbox',{name:'Jogador, time ou liga'});
 await busca.fill(p.nome);await busca.press('Enter');
 const resultados=m.getByRole('region',{name:'Resultados da pesquisa'}),cartao=resultados.locator('[data-atleta="'+p.id+'"]'),filtro=resultados.getByRole('button',{name:new RegExp(p.nome)}).and(resultados.locator('.mk-etiquetas button'));
 await expect(cartao).toHaveCount(1);await expect(cartao).toContainText(p.clubeNome);await expect(filtro).toBeVisible();
 // Sair da área e voltar não apaga a pesquisa.
 await rh.getByRole('button',{name:/^Planejar\b/}).click();await expect(m).toBeHidden();
 await rh.getByRole('button',{name:'Contratar',exact:true}).click();await expect(filtro).toBeVisible();
 await cartao.click();
 const ficha=m.getByRole('region',{name:'Atleta em análise'});await expect(ficha).toContainText(p.nome);
 await ficha.getByRole('button',{name:'Fazer proposta',exact:true}).click();
 const mesa=m.getByRole('region',{name:'Negociação de contratação'});await expect(mesa).toBeVisible();
 await mesa.getByRole('button',{name:'Fechar negociação',exact:true}).click();await expect(mesa).toHaveCount(0);
 if(width<=900)await ficha.getByRole('button',{name:'Fechar ficha'}).click();
 await expect(filtro).toBeVisible();
 await resultados.getByRole('button',{name:'Limpar tudo'}).click();await expect(filtro).toHaveCount(0);
 await expect(resultados.locator('.mk-cartao')).toHaveCount(20);
 const nomeCartao=resultados.locator('.mk-cartao strong').first();expect((await nomeCartao.boundingBox()).width).toBeGreaterThan(60);
 // A sugestão do time abre o elenco dele, sem passar pela lista de ligas.
 await busca.fill(p.clubeNome);await m.getByRole('group',{name:'Sugestões'}).getByRole('button',{name:/Ver elenco/}).first().click();
 await expect(m.getByRole('region',{name:/^Elenco do /})).toBeVisible();

 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
 await page.screenshot({path:'test-results/mercado-pesquisa-'+width+'.png',fullPage:true});
 expect(erros).toEqual([]);
});
