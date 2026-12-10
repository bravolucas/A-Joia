import {test,expect} from '@playwright/test';
import {instalarSave} from './helpers/save-browser.mjs';
import {criarJogador} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnico,consultarVagasTecnico,candidatarTecnico} from '../src/treinador/tecnico.js';
const URL='http://127.0.0.1:4173/A-Joia/';
const clubes=['Real Madrid','Barcelona','Liverpool','Santos','Palmeiras','Corinthians','Flamengo','Avaí','Milan'];
function fixture(){
 let c=criarJogador({nome:'Candidato Auditoria',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'equilibrado',codigo:'candidatura-livre'});
 c.aposentado=true;c.idade=42;c.ano=2030;c=iniciarCarreiraTecnico(c);
 const postos=Object.fromEntries(clubes.map(nome=>[nome,{tecnicoId:null,desde:2030,motivoVaga:'fim-contrato'}]));
 c.tecnico={...c.tecnico,modalidade:'historia',motorTecnicoVersao:2,ano:2030,idade:42,fase:'resultado',clube:null,desempregado:true,demitido:false,clubeInicialEscolhido:true,reputacao:10,propostas:[],propostasCoerentesVersao:4,mercadoTecnicosIA:{versao:1,sequencia:1,ultimoAno:2029,postos,tecnicos:{},eventos:[]},candidaturasTecnico:[]};
 return c;
}
for(const width of [390,1366])test('candidaturas livres na central real, incluindo recusa e persistência — '+width,async({page})=>{
 test.setTimeout(120000);
 await page.setViewportSize({width,height:900});
 await page.emulateMedia({reducedMotion:'reduce'});
 const c=fixture(),vagas=consultarVagasTecnico(c.tecnico);
 expect(vagas.length).toBeGreaterThan(5);
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(URL);await instalarSave(page,{v:1,etapa:'tecnico',c});await page.reload();
 await page.getByRole('button',{name:/Continuar · Candidato Auditoria/}).click();
 await page.getByRole('button',{name:/Buscar oportunidades no mercado/}).click();
 const central=page.getByRole('region',{name:'Mercado de treinadores'});
 await expect(central).toBeVisible();
 let esperado=c;
 for(const v of vagas.slice(0,7)){
  const card=central.locator('.cti-grid article').filter({has:page.getByRole('heading',{name:v.nome,exact:true})});
  await expect(card).toHaveCount(1);
  const enviar=card.getByRole('button',{name:'Enviar candidatura',exact:true});
  await expect(enviar).toBeEnabled();esperado=candidatarTecnico(esperado,v.nome);
  const resposta=esperado.tecnico.candidaturasTecnico.at(-1);await enviar.click();
  if(resposta.aceito)await expect(card.getByRole('button',{name:'Negociar proposta'})).toBeEnabled();
  else await expect(card.getByRole('button',{name:'Candidatura recusada'})).toBeDisabled();
 }
 await expect(central).toContainText('7 candidaturas enviadas');
 await expect(central).toContainText('sem limite geral');
 expect(esperado.tecnico.candidaturasTecnico.some(x=>!x.aceito)).toBe(true);
 // O estado deve permanecer após fechar e reabrir a central.
 await page.reload();await page.getByRole('button',{name:/Continuar · Candidato Auditoria/}).click();
 await page.getByRole('button',{name:/Buscar oportunidades no mercado/}).click();
 await expect(page.getByRole('region',{name:'Mercado de treinadores'})).toContainText('7 candidaturas enviadas');
 expect(erros).toEqual([]);
});
