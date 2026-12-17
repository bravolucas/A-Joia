import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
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
 await expect(page.getByRole('heading',{name:'Resumo da temporada'})).toBeVisible();
 await expect(page.locator('.ex-campanha').filter({hasText:titulo})).toContainText('Campeão');
 await expect(page.getByRole('list',{name:'Troféus conquistados'}).getByRole('button',{name:new RegExp(titulo)})).toBeVisible();
 await page.getByRole('button',{name:'Títulos',exact:true}).click();
 const galeria=page.locator('.ex-conquistas').filter({has:page.getByRole('heading',{name:'Conquistas como treinador'})});
 await expect(galeria.locator('.ex-vitrine li').filter({hasText:titulo})).toHaveCount(1);
 await page.getByRole('button',{name:'Histórico',exact:true}).click();
 await expect(page.getByRole('region',{name:'Histórico como treinador'})).toContainText(titulo+' · Campeão');
 await page.reload();await page.getByRole('button',{name:/Modo Express.*Técnico Estadual/i}).click();
 await expect(page.locator('.ex-campanha').filter({hasText:titulo})).toContainText('Campeão');
 const save=await lerSave(page,SAVE_EXPRESS_ANUAL);
 expect(save.temporadas).toEqual(fim.temporadas);expect(save.tecnicoExpress.temporadas[0].titulos).toEqual(fim.tecnicoExpress.temporadas[0].titulos);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);expect(erros).toEqual([]);
});
