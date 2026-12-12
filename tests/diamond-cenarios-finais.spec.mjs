import {test,expect} from '@playwright/test';
import {instalarSave} from './helpers/save-browser.mjs';
import {criarJogador,VERSAO_RAPIDO} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,prepararElencoTecnico} from '../src/treinador/tecnico.js';
import {SAVE_TREINADOR} from '../src/simulacao/chavesCarreira.js';
const URL='http://127.0.0.1:4173/A-Joia/';
for(const width of [390,1366])test('pesquisa mundial do Manager em '+width+'px',async({page},info)=>{
 test.setTimeout(150000);
 const nome='Pesquisa Mundial',base=criarJogador({nome,nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'MERCADO-PESQUISA'});
 let c=iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
 const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);c=prepararElencoTecnico(c);
 const p=c.mundo.jogadores.find(p=>!p.aposentado&&!p.voce&&p.clubeNome&&p.clubeNome!==c.tecnico.clube&&p.nome&&p.posicao);
 expect(p).toBeTruthy();
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.setViewportSize({width,height:900});await page.goto(URL+'?visualDiamond=1');
 await instalarSave(page,{v:VERSAO_RAPIDO,etapa:'tecnico',c},SAVE_TREINADOR);await page.reload();
 await page.getByRole('button',{name:/Continuar.*Pesquisa Mundial|Modo Treinador.*Pesquisa Mundial/}).click();
 await page.getByRole('navigation',{name:'Áreas do treinador'}).getByRole('button',{name:'Transferências',exact:true}).click();
 const rh=page.getByRole('navigation',{name:'Áreas de recrutamento'}),sch=page.getByRole('region',{name:'Scouting e pesquisa de jogadores'});
 await expect(rh.getByRole('button',{name:/^Pesquisar jogadores\b/})).toHaveAttribute('aria-pressed','true');
 await expect(sch).toBeVisible();
 const busca=sch.getByRole('searchbox',{name:'Atleta ou clube'});
 await busca.fill(p.nome);
 const tabela=sch.getByRole('region',{name:'Resultados da pesquisa mundial'}),linha=tabela.locator('tr[data-atleta="'+p.id+'"]');
 await expect(linha).toHaveCount(1);await expect(linha).toContainText(p.clubeNome);
 await rh.getByRole('button',{name:/^Planejamento\b/}).click();
 await rh.getByRole('button',{name:/^Pesquisar jogadores\b/}).click();
 await expect(busca).toHaveValue(p.nome);
 await linha.getByText('Ações',{exact:true}).click();
 await expect(linha.getByRole('button',{name:'Consultar contratação',exact:true})).toBeVisible();
 await linha.getByRole('button',{name:'Consultar contratação',exact:true}).click();
 await expect(sch.getByRole('region',{name:'Negociação de contratação'})).toBeVisible();
 const conferir=async(seletor,id)=>{
  const foto=page.locator(seletor);await foto.scrollIntoViewIfNeeded();
  await expect(foto).toBeVisible();
  await expect.poll(()=>foto.evaluate(img=>img.complete&&img.naturalWidth>0?img.currentSrc:'')).toContain(id+'-'+(width===390?'768':'1280')+'-');
  await foto.screenshot({path:info.outputPath(id+'-'+width+'.png')});
 };
 await conferir('.dx-negociacao-cenario img','r06-negociacao-contratual');

 await sch.getByRole('button',{name:'Fechar negociação',exact:true}).click();
 await expect(busca).toHaveValue(p.nome);
 await sch.getByRole('button',{name:'Limpar pesquisa',exact:true}).click();await expect(busca).toHaveValue('');
 await expect(tabela.locator('tbody tr')).toHaveCount(30);
 const nomeCelula=tabela.locator('tbody tr').first().locator('td').first();
 const dimensoes=await nomeCelula.boundingBox();expect(dimensoes.width).toBeGreaterThanOrEqual(width===390?139:159);
 expect(await nomeCelula.getByRole('button').first().evaluate(el=>el.getBoundingClientRect().width)).toBeGreaterThan(48);

 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
 await page.screenshot({path:'test-results/mercado-pesquisa-'+width+'.png',fullPage:true});

 await sch.getByText('Olheiros, missões e empréstimos do clube',{exact:true}).click();
 await conferir('.dx-scouting-cenario img','r08-scouting');
 await page.getByRole('navigation',{name:'Áreas do treinador'}).getByRole('button',{name:'Clube',exact:true}).click();
 await conferir('.dx-academia-cenario img','r03-centro-treinamento');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
 expect(erros).toEqual([]);
});
