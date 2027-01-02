import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {criarJogador,VERSAO_RAPIDO} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,prepararElencoTecnico,iniciarCalendarioTecnico} from '../src/treinador/tecnico.js';
import {SAVE_TREINADOR} from '../src/simulacao/chavesCarreira.js';
test.setTimeout(90000);
function carreira({calendario=false,comissao=[]}={}){
 const base=criarJogador({nome:'Clube Gelo',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'CLUBE-GELO'});
 let c=iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);c=prepararElencoTecnico(c);
 const t=c.tecnico;t.gestao={...t.gestao,saldo:100000,tetoSalarial:100000,comissao:comissao.map(([id,nome])=>({id,profissionalId:'p-'+id,atletaId:'a-'+id,nome,ano:t.ano,salario:5,custo:60}))};
 t.mercadoTecnicosIA={...t.mercadoTecnicosIA,candidatosComissaoHistoria:[['q1','Olga Olheira','olheiro'],['q2','Beto Auxiliar','auxiliar']].map(([id,nome,cargo])=>({id,atletaId:id,nome,cargo,idade:45,reputacao:40,anoEntrada:t.ano}))};
 return calendario?iniciarCalendarioTecnico(c):c;
}
async function abrir(page,c,width){
 const erros=[];page.on('pageerror',e=>erros.push(e.message));await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.addInitScript(()=>localStorage.setItem('a-joia:pular-sorteios','1'));
 await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,{v:VERSAO_RAPIDO,etapa:'tecnico',c},SAVE_TREINADOR);await page.reload();
 await page.getByRole('button',{name:/Continuar.*Clube Gelo|Modo Treinador.*Clube Gelo/}).click();const nav=page.getByRole('navigation',{name:'Áreas do treinador'});await expect(nav).toBeVisible();await page.waitForTimeout(1500);
 const f=page.getByRole('button',{name:'Fechar janela',exact:true});for(let k=0;k<4&&await f.count();k++){await f.last().click();await page.waitForTimeout(250);}
 await nav.getByRole('button',{name:'Clube',exact:true}).click();
 const areas=page.getByRole('navigation',{name:'Áreas do clube'});return {erros,ir:nome=>areas.getByRole('button',{name:nome,exact:true}).click(),tecnico:async()=>(await lerSave(page,SAVE_TREINADOR)).c.tecnico};
}
const semEstouro=page=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
for(const width of [320,1366])test(`clube: as cinco áreas abrem sem estouro em ${width}px`,async({page})=>{
 const {ir,erros}=await abrir(page,carreira(),width);
 await expect(page.getByRole('region',{name:'Imprensa e torcida'})).toBeVisible();expect(await semEstouro(page)).toBe(true);
 for(const [aba,regiao] of [['Treino','Departamento médico'],['Comissão','Comissão técnica nominal'],['Base','Categoria de base'],['Finanças','Finanças do clube']]){await ir(aba);await expect(page.getByRole('heading',{level:1,name:aba})).toBeVisible();if(aba!=='Base'||await page.getByRole('region',{name:regiao}).count())await expect(page.getByRole('region',{name:regiao})).toBeVisible();expect(await semEstouro(page),aba).toBe(true);}
 expect(erros).toEqual([]);
});
for(const width of [390,1366])test(`comissão: cargo vago leva ao mercado do cargo e a contratação fica salva em ${width}px`,async({page})=>{
 const {ir,erros,tecnico}=await abrir(page,carreira({comissao:[['preparador','Paulo Preparador']]}),width);await ir('Comissão');
 const painel=page.getByRole('region',{name:'Comissão técnica nominal'});
 await painel.getByRole('button',{name:/Olheiro da base/}).click();await painel.getByRole('button',{name:'Procurar profissional'}).click();
 const lista=painel.getByRole('listitem');await expect(lista).toHaveCount(1);await lista.getByRole('button',{name:/Olga Olheira/}).click();
 await painel.getByRole('article',{name:'Olga Olheira'}).getByRole('button',{name:'Contratar',exact:true}).click();
 await expect.poll(async()=>(await tecnico()).gestao.comissao.map(p=>p.nome).sort(),{timeout:30000}).toEqual(['Olga Olheira','Paulo Preparador']);
 expect(erros).toEqual([]);
});
test('treino: escolher a intensidade e passar a decisão ao preparador ficam salvos',async({page})=>{
 const {ir,erros,tecnico}=await abrir(page,carreira({calendario:true,comissao:[['preparador','Paulo Preparador']]}),390);await ir('Treino');
 const planos=page.getByRole('region',{name:'Intensidade do treino'}),intenso=planos.getByRole('button',{name:/^Intenso/});
 await intenso.click();await expect(intenso).toHaveAttribute('aria-pressed','true');
 const quem=page.getByRole('group',{name:'Quem decide o treino'});await expect(quem.getByRole('button',{name:'Você'})).toHaveAttribute('aria-pressed','true');
 await quem.getByRole('button',{name:'Paulo Preparador'}).click();await expect(quem.getByRole('button',{name:'Paulo Preparador'})).toHaveAttribute('aria-pressed','true');
 const antes=JSON.stringify(await tecnico());await quem.getByRole('button',{name:'Você'}).click();await expect(quem.getByRole('button',{name:'Você'})).toHaveAttribute('aria-pressed','true');
 await expect.poll(async()=>JSON.stringify(await tecnico())!==antes,{timeout:30000}).toBe(true);expect(erros).toEqual([]);
});
