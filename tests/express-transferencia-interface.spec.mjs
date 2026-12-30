import {test,expect} from '@playwright/test';
import {instalarSave} from './helpers/save-browser.mjs';
import {SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
import {CLUBES_EXPRESS,LIGAS_EXPRESS} from '../src/jogador/express/catalogoExpress.js';
import {NACIONALIDADES,POSICOES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
const cat={clubes:CLUBES_EXPRESS,ligas:LIGAS_EXPRESS,posicoes:POSICOES,anoInicio:2026,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
/** Carreira real parada antes de uma janela comum, com proposta e opção de ficar. */
function carreiraNaJanela(){
 let s=criarCarreiraExpress({codigo:'transferencia-tela',nome:'Camisa Teste',nac:'BRA',posicao:'ATA',fluxoDireto:true,experiencia:3},cat);
 s=avancarCarreiraExpress(s,{tipo:'clube-e-simular',clube:s.ofertas[0].clube},cat);
 for(let i=0;i<15;i++){
  const w=avancarCarreiraExpress(s,{tipo:'continuar'},cat);
  if(w.janela==='mercado'&&w.permanencia!==null&&w.ofertas.length>1&&i>1)return {estado:s,janela:w};
  const o=w.dilema?.opcoes[0],acao=o?{tipo:'dilema',opcao:o.id,clube:o.clubes[0]}:{tipo:'clube-e-simular',clube:w.permanencia!==null?w.clube:w.dono||w.ofertas.find(x=>!x.emprestimo)?.clube};
  const p=avancarCarreiraExpress(s,acao,cat);s=p!==s?p:avancarCarreiraExpress(s,{tipo:'emprestimo',clube:w.ofertas.find(x=>x.emprestimo).clube},cat);
 }
 throw Error('nenhuma janela comum');
}
const {estado,janela}=carreiraNaJanela(),destino=janela.ofertas[0].clube;
for(const [nome,viewport] of [['computador',{width:1366,height:768}],['celular',{width:390,height:844}]])test('troca de clube mostra o valor e o salário: '+nome,async({page})=>{
 await page.setViewportSize(viewport);await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,estado,SAVE_EXPRESS_ANUAL);await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Camisa Teste/i}).click();
 const cartas=page.locator('.pa-cartas .ex-oferta');await expect(cartas).toHaveCount(janela.ofertas.length+1);
 await expect(page.locator('.pa-cartas .pa-salario')).toHaveCount(janela.ofertas.length+1);
 for(const t of await page.locator('.pa-salario').allTextContents())expect(t).toMatch(/^€ [\d,.]+ (mil|mi) \/mês$/);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await cartas.filter({hasText:destino}).first().click();
 const faixa=page.locator('.pa-transf');await expect(faixa).toBeVisible();
 await expect(faixa).toHaveAccessibleName(new RegExp(`Transferência: ${estado.clube} para ${destino}, € `));
 await faixa.click();await expect(faixa).toHaveCount(0);
});
test('ficar no clube não abre a transferência',async({page})=>{
 await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,estado,SAVE_EXPRESS_ANUAL);await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Camisa Teste/i}).click();
 await page.evaluate(()=>{window.viu=false;new MutationObserver(()=>{if(document.querySelector('.pa-transf'))window.viu=true;}).observe(document.body,{childList:true,subtree:true});});
 await page.locator('.ex-oferta').filter({hasText:'Ficar no'}).click();
 await expect(page.locator('.pa-nova')).toHaveCount(1,{timeout:15000});expect(await page.evaluate(()=>window.viu)).toBe(false);
});
