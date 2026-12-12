import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {test,expect} from '@playwright/test';
import {criarJogador,sortearEvento} from '../src/jogador/rapido.js';
import {CLUBES} from '../src/dados/data.js';
const base='http://127.0.0.1:4173/A-Joia/?visualDiamond=1';
function jogador(){const c=criarJogador({nome:'Jornada UI',nac:'BRA',posicao:'ATA',personalidade:'ascensao',origem:'base',pe:'destro',numero:9,ritmo:'normal',codigo:'JORNADA-UI'});c.idade=30;c.ano=2040;c.desafioAno=c.ano;c.flags.baseEscolhida=true;c.clubeNome='Santos';c.primeiroClube='Santos';c.torcida.Santos=85;c.patrimonio=5000;for(const k of Object.keys(c.attrs)){c.attrs[k]=76;c.potencial[k]=90;}c.contrato={clube:'Santos',anos:3,restantes:3,salario:1000,multa:30000};return c;}
async function abrir(page,c,extras={}){await page.goto(base);await instalarSave(page,((s)=>(s))({v:1,etapa:'evento',c,auto:false,...extras}),"ajoia_rapido_v1");await page.reload();await page.getByRole('button',{name:/Continuar · Jornada UI/}).click();}


for(const width of [390,1366])test('Diamond: transferência e apresentação oficial na carreira '+width,async({page},info)=>{
 test.setTimeout(120000);
 await page.setViewportSize({width,height:900});
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.clock.install({time:new Date('2026-11-06T15:00:00Z')});
 await page.clock.pauseAt(new Date('2026-11-06T15:00:00.100Z'));
 const c=jogador();c.flags.impasseAno=c.ano;c.idade=24;c.fama=85;c.ligaAlvo='espanha';c.mod.ofertasExtra=3;
 for(const k of Object.keys(c.attrs)){c.attrs[k]=87;c.potencial[k]=94;}
 c.temporadas=[2038,2039].map((ano,i)=>({ano,clube:'Santos',jogos:35,titulos:[],nota:8,gols:20,assist:8,ovr:87,ovrDepois:87,idade:22+i,ligaId:'brasileirao',ligaNome:'Brasileirão',posLiga:5,idx:i}));
 let evento,op;
 for(let i=0;i<80&&!op;i++){
   c.codigo='DIAMOND-TRANSFERENCIA-'+i;
   evento=sortearEvento(c,{somente:'propostas'});
   op=evento?.opcoes.find(o=>o.negociar&&o.oferta&&CLUBES.find(cl=>cl.nome===o.oferta.clube)?.forca>=84);
 }
 expect(op,'Oferta real de clube com força suficiente para anúncio grande').toBeTruthy();
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await abrir(page,c,{evento});
 await expect(page.locator('html')).toHaveAttribute('data-diamond-preview','1');
 await page.locator('.rp-evento .rp-opcao').filter({hasText:op.oferta.clube}).getByRole('button').first().click();
 const camisa=page.getByRole('dialog',{name:/Sua camisa/});
 await expect(camisa).toBeVisible();await camisa.getByRole('button',{name:/Escolher camisa /}).first().click();
 await page.getByRole('dialog',{name:/Seu espaço/}).getByRole('button',{name:/Conquistar a titularidade/}).click();
 const despedida=page.getByRole('dialog',{name:'Despedida do clube'});
 await expect(despedida).toBeVisible();
 await despedida.getByRole('button',{name:/Seguir para o novo clube/}).click();
 await page.clock.runFor(3200);
 const anuncio=page.getByRole('dialog',{name:'Apresentação no '+op.oferta.clube,exact:true});
 await expect(anuncio).toBeVisible();
 const img=anuncio.locator('.dx-apresentacao-cenario img');
 await expect(img).toBeVisible();
 const variante=width===390?'768':'1280';
 await expect.poll(()=>img.evaluate(i=>i.complete&&i.naturalWidth>0?i.currentSrc:'')).toMatch(new RegExp('r(?:07-apresentacao-contratacao|10-estadio-grande|11-estadio-noite|03-centro-treinamento)-'+variante+'-'));
 await img.evaluate(i=>i.decode());
 await page.clock.runFor(100);
 await page.screenshot({path:info.outputPath('apresentacao-carreira-'+width+'.png'),animations:'disabled'});
 await anuncio.getByRole('button',{name:/Vestir a camisa/}).click();
 const primeiro=page.getByRole('dialog',{name:'Primeiro dia no clube'});
 await expect(primeiro).toContainText(op.oferta.clube);
 await primeiro.getByRole('button',{name:/Entrar na temporada/}).click();
 await expect.poll(async()=> (await lerSave(page,'ajoia_rapido_v1')).c.clubeNome).toBe(op.oferta.clube);
 const salvo=(await lerSave(page,'ajoia_rapido_v1')).c;
 expect(salvo.transferencias).toHaveLength(1);
 expect(erros).toEqual([]);
});
