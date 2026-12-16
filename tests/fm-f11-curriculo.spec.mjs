import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {criarJogador,VERSAO_RAPIDO} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,prepararElencoTecnico} from '../src/treinador/tecnico.js';
import {SAVE_TREINADOR} from '../src/simulacao/chavesCarreira.js';
const URL='http://127.0.0.1:4173/A-Joia/';
for(const width of [390,1366])test('F11: currículo, mercados e formação em '+width+'px',async({page},info)=>{
 test.setTimeout(150000);
 const nome='Auditoria Curriculo',base=criarJogador({nome,nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'F11-CURRICULO'});
 let c=iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
 const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);c=prepararElencoTecnico(c);
 const t=c.tecnico,ano=t.ano;
 // Fixture de apresentação: registros válidos e explícitos, não resultados de
 // uma carreira efetivamente jogada. A homologação não altera a carreira real.
 const temporadas=[
  {ano:ano-3,clube:'Santos',liga:'serieB',jogos:20,vitorias:10,empates:5,derrotas:5,posicao:1,acesso:{de:'serieB',para:'brasileirao'},titulosConquistados:['Brasileirão Série B']},
  {ano:ano-2,clube:'Santos',liga:'brasileirao',jogos:38,vitorias:10,empates:8,derrotas:20,posicao:18,rebaixado:{de:'brasileirao',para:'serieB'}},
  {ano:ano-1,clube:'Portugal',tipoEquipe:'selecao',selecaoNome:'Portugal',liga:'selecao:UEFA',competicao:'Eliminatórias da Copa',jogos:5,vitorias:3,empates:1,derrotas:1}
 ];
 const compras=[{id:'licenca',ano:ano-3,clube:'Santos',preco:30,forca:0},{id:'mentoria',ano:ano-2,clube:'Santos',preco:45,forca:0}];
 c={...c,tecnico:{...t,temporadas,carteiraTecnico:{saldo:0,pagamentos:[],...t.carteiraTecnico,compras},anoSabatico:[{ano:ano-4,escolha:'curso',nome:'Curso'}]}};
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.setViewportSize({width,height:900});await page.goto(URL);
 await instalarSave(page,{v:VERSAO_RAPIDO,etapa:'tecnico',c},SAVE_TREINADOR);await page.reload();
 const curriculo=page.getByRole('region',{name:'Currículo profissional'});
 async function entrar(){
  await page.getByRole('button',{name:/Continuar.*Auditoria Curriculo|Modo Treinador.*Auditoria Curriculo/}).click();
  await expect(page.getByRole('navigation',{name:'Áreas do treinador'}),'A central precisa abrir sem erro de renderização').toBeVisible({timeout:30000});
  await page.getByRole('navigation',{name:'Áreas do treinador'}).getByRole('button',{name:'Carreira',exact:true}).click();
  await expect(curriculo).toBeVisible({timeout:30000});
 }
 async function verificar(){
  await curriculo.getByText('Campanhas por temporada · 3',{exact:true}).click();
  const tabela=curriculo.getByRole('table',{name:'Desempenho por equipe e ano'});
  await expect(tabela.locator('tbody tr')).toHaveCount(3);
  const acesso=tabela.getByRole('row').filter({hasText:String(ano-3)});
  await expect(acesso).toContainText('58%');await expect(acesso).toContainText('Acesso');await expect(acesso).toContainText('Brasileirão Série B');
  await expect(tabela.getByRole('row').filter({hasText:String(ano-2)})).toContainText('Rebaixamento');
  await expect(tabela.getByRole('row').filter({hasText:'Portugal'})).toContainText('Eliminatórias da Copa');
  await curriculo.getByText('Experiência por mercado · 2',{exact:true}).click();
  const mercados=curriculo.getByRole('table',{name:'Mercados identificados nas campanhas'});
  await expect(mercados.locator('tbody tr')).toHaveCount(2);await expect(mercados).toContainText('Brasil');await expect(mercados).toContainText('Portugal');
  await curriculo.getByText('Formação registrada · 3',{exact:true}).click();
  await expect(curriculo).toContainText('Curso de treinador');await expect(curriculo).toContainText('Mentoria');await expect(curriculo).toContainText('Curso durante desemprego');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 }
 await entrar();await verificar();await curriculo.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('f11-curriculo-'+width+'.png'),fullPage:true});
 const dados=async()=>{const s=await lerSave(page,SAVE_TREINADOR);const t=s?.c?.tecnico;return {campanhas:t?.temporadas?.map(x=>[x.ano,x.clube,x.jogos]),compras:t?.carteiraTecnico?.compras?.map(x=>[x.ano,x.id]),sabatico:t?.anoSabatico?.map(x=>[x.ano,x.escolha])};};
 const esperado={campanhas:temporadas.map(x=>[x.ano,x.clube,x.jogos]),compras:compras.map(x=>[x.ano,x.id]),sabatico:[[ano-4,'curso']]};
 await expect.poll(dados,{timeout:30000}).toEqual(esperado);
 await page.reload();await entrar();await verificar();expect(await dados()).toEqual(esperado);expect(erros).toEqual([]);
});
