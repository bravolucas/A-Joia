import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {dispensarCelebracaoExpress} from './helpers/celebracao-express.mjs';
import {SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
import {CLUBES,LIGAS,NACIONALIDADES,POSICOES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'})),anoInicio:2026};
const agir=(s,a)=>avancarCarreiraExpress(s,a,cat);
function fixture(){
 for(let i=0;i<50;i++){
  const s=criarCarreiraExpress({codigo:'tec-visual-estadual-'+i,nome:'Técnico Estadual',nac:'BRA',posicao:'ATA',fluxoDireto:true},cat);
  const atleta={...s,etapa:'fim',ano:2046,clube:'Palmeiras',perfil:{...s.perfil,idade:40,ovr:80,pico:85},temporadas:[{ano:2045,clube:'Palmeiras',ligaNome:'Brasileirão',ovrAntes:81,ovrDepois:80,jogos:40,gols:12,assist:6,campanhas:[],titulos:[],premios:[]}],totais:{jogos:40,gols:12,assist:6}};
  const t=agir(atleta,{tipo:'iniciar-tecnico'}),mercado=structuredClone(t.tecnicoExpress.mercadoTecnicosIA),p=mercado.postos.Palmeiras;
  if(p.tecnicoId&&mercado.tecnicos[p.tecnicoId])mercado.tecnicos[p.tecnicoId].clube=null;
  mercado.postos.Palmeiras={tecnicoId:null,desde:t.ano,motivoVaga:'fim-contrato'};
  const inicio=agir({...t,tecnicoExpress:{...t.tecnicoExpress,mercadoTecnicosIA:mercado,ofertas:[{clube:'Palmeiras'}]}},{tipo:'clube-tecnico',clube:'Palmeiras'});
  const fim=agir(inicio,{tipo:'simular-tecnico',plano:'equilibrio'}),titulo=fim.tecnicoExpress.temporadas[0].titulos.find(x=>x.tipo==='estadual');
  if(titulo)return {inicio,fim,titulo:titulo.nome};
 }
 throw Error('Nenhum campeão estadual técnico na amostra.');
}
for(const width of [390,1366])test('Técnico Express: estadual no resumo, galeria e histórico após recarga '+width,async({page})=>{
 const {inicio,fim,titulo}=fixture();
 await page.setViewportSize({width,height:850});const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto('http://127.0.0.1:4173/A-Joia/');
 await instalarSave(page,inicio,SAVE_EXPRESS_ANUAL);await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Técnico Estadual/i}).click();
 await page.getByRole('button',{name:/Manter o equilíbrio/}).click();
 await dispensarCelebracaoExpress(page);
 const taca=page.locator('.pa-lado .pa-vitrine').getByRole('img',{name:titulo});
 await expect(taca).toHaveCount(1);
 await page.reload();await page.getByRole('button',{name:/Modo Express.*Técnico Estadual/i}).click();
 await expect(taca).toHaveCount(1);
 await page.getByRole('button',{name:/^Ver temporada/}).click();
 await expect(page.locator('.pa-detalhe li').filter({hasText:titulo})).toContainText('Campeão');
 const save=await lerSave(page,SAVE_EXPRESS_ANUAL);
 expect(save.temporadas).toEqual(fim.temporadas);expect(save.tecnicoExpress.temporadas[0].titulos).toEqual(fim.tecnicoExpress.temporadas[0].titulos);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);expect(erros).toEqual([]);
});

for(const width of [320,390,1440])test('Técnico Express: um toque joga o ano no estilo escolhido '+width,async({page})=>{
 const {fim}=fixture();
 await page.setViewportSize({width,height:900});const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,fim,SAVE_EXPRESS_ANUAL);await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Técnico Estadual/i}).click();
 await page.getByRole('group',{name:'Estilo de jogo'}).getByRole('button',{name:'Ataque'}).click();
 const clube=fim.tecnicoExpress.clube||fim.tecnicoExpress.ofertas[0].clube;
 if(width===1440)expect(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight)).toBe(true);
 await page.locator('.pa-carta').filter({hasText:clube}).click();await dispensarCelebracaoExpress(page);
 const t=(await lerSave(page,SAVE_EXPRESS_ANUAL)).tecnicoExpress;
 expect(t.temporadas).toHaveLength(2);expect(t.temporadas[1].clube).toBe(clube);expect(t.temporadas[1].estilo).toBe('ofensivo');
 await expect(page.getByRole('table',{name:'Temporadas como treinador'}).locator('.pa-ano')).toHaveCount(2);
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Encerrar carreira de treinador'}).click();
 await expect(page.getByRole('region',{name:'Resumo como treinador'})).toBeVisible();
 await page.getByRole('button',{name:'Como jogador'}).click();await expect(page.getByRole('region',{name:'Resumo da carreira'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);expect(erros).toEqual([]);
});
