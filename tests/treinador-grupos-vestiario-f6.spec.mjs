import {test,expect} from '@playwright/test';
import {instalarSave} from './helpers/save-browser.mjs';
import {criarJogador,VERSAO_RAPIDO} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,prepararElencoTecnico} from '../src/treinador/tecnico.js';
import {SAVE_TREINADOR} from '../src/simulacao/chavesCarreira.js';
const URL='http://127.0.0.1:4173/A-Joia/';
// F6.1: o painel diz qual grupo está insatisfeito e quem puxa a insatisfação.
for(const width of [390,1366])test('F6.1: clima dos grupos do vestiário em '+width+'px',async({page},info)=>{
 test.setTimeout(120000);
 const nome='Auditoria Grupos',base=criarJogador({nome,nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'F6-GRUPOS'});
 let c=iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
 const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);c=prepararElencoTecnico(c);
 const t=c.tecnico,p=t.gestao.elenco.find(j=>!j.emprestimo),id=String(p.mundoId??p.id);
 t.convivenciaHistoria={versao:1,clube:t.clube,ano:t.ano,capitao:id,acordos:[{id,papel:'titular',jogos:Array.from({length:8},()=>({minutos:0,duracao:90})),conversa:false}],partidas:[]};
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.setViewportSize({width,height:900});await page.goto(URL);
 await instalarSave(page,{v:VERSAO_RAPIDO,etapa:'tecnico',c},SAVE_TREINADOR);await page.reload();
 await page.getByRole('button',{name:/Continuar.*Auditoria Grupos|Modo Treinador.*Auditoria Grupos/}).click();
 await page.getByRole('navigation',{name:'Áreas do treinador'}).getByRole('button',{name:'Elenco',exact:true}).click();
 await page.getByRole('navigation',{name:'Seções do elenco'}).getByRole('button',{name:'Vestiário',exact:true}).click();
 const grupos=page.getByRole('region',{name:'Expectativas do elenco'}).locator('details').filter({hasText:'Grupos do vestiário'});
 await grupos.getByText('Grupos do vestiário',{exact:true}).click();
 await expect(grupos.getByRole('listitem').filter({hasText:'Capitão'}).first()).toContainText('insatisfeito · '+p.nome);
 await expect(grupos.getByRole('listitem').filter({hasText:'sem avaliação ainda'}).first()).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await grupos.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('f6-grupos-'+width+'.png')});
 expect(erros).toEqual([]);
});
