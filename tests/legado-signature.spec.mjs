import {test,expect} from '@playwright/test';
import {criarJogador,aposentar} from '../src/jogador/rapido.js';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
const base='http://127.0.0.1:4173/A-Joia/';
test.setTimeout(90000);
function jogador(posicao='ATA'){
 const c=criarJogador({nome:'Lucas Bravo',nac:'BRA',posicao,personalidade:'ascensao',origem:'base',pe:'destro',numero:posicao==='GOL'?1:9,ritmo:'normal',codigo:'PERFIL-SIG'});
 c.flags.baseEscolhida=true;c.clubeNome='Santos';c.primeiroClube='Santos';c.idade=22;c.ano=2032;c.desafioAno=c.ano;
 c.contrato={clube:'Santos',anos:3,restantes:2,salario:1000,multa:30000};c.torcida.Santos=68;c.moral=79;c.fama=34;c.patrimonio=5000;
 Object.assign(c.attrs,{velocidade:78,finalizacao:82,passe:68,drible:75,defesa:48,fisico:72});
 c.temporadas=[2029,2030,2031].map((ano,i)=>({ano,clube:'Santos',jogos:30+i,gols:10+i,assist:5,ovr:65+i*3,ovrDepois:68+i*3,idade:19+i,valor:3000+i*1000,titulos:[],nota:7,ligaId:'brasileirao',ligaNome:'Brasileirão',posLiga:5}));
 c.totais={...c.totais,jogos:93,gols:33,assist:15};c.tracos=['finalizador','maestro'];return c;
}
for(const width of [1440,390,320])test('Galeria final '+width,async({page})=>{
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 const atleta=jogador();atleta.idade=40;
 atleta.lista=[2029,2031].map(ano=>({ano,tipo:'copa',clube:'Santos',nome:'Copa do Brasil'}));
 atleta.titulos.copa=2;
 const c=aposentar(atleta);
 await page.goto(base);await instalarSave(page,{v:1,etapa:'fim',auto:false,c});await page.reload();
 await page.getByRole('button',{name:/Rever legado · Lucas Bravo/}).click();
 await page.getByRole('button',{name:'Fechar museu pessoal',exact:true}).click();
 await expect(page.locator('.cp-topo-fim')).toBeVisible();
 await page.evaluate(async()=>{
  await document.fonts.ready;
  await Promise.all([...document.querySelectorAll('.cp img')].map(i=>{i.loading='eager';return i.decode()}));
 });await page.mouse.move(0,0);
 if(process.env.FOTO&&width!==320)await page.screenshot({path:'/mnt/data/Legado-'+process.env.FOTO+'-'+width+'.png',fullPage:true,animations:'disabled'});
 if(process.env.FOTO==='originalL')return;
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 if(width===1440){
  const download=page.waitForEvent('download',{timeout:15000});
  await page.getByRole('button',{name:/Salvar imagem/}).click();
  const png=await download;
  expect(png.suggestedFilename()).toMatch(/galeria-lucas-bravo.png$/);
  expect(await png.failure()).toBeNull();
 }
 const tecnico=page.getByRole('button',{name:'CONTINUAR COMO TÉCNICO',exact:true});
 await expect(tecnico).toBeVisible();
 if(width===390){
  await tecnico.click();await expect.poll(async()=>(await lerSave(page)).etapa,{timeout:30000}).toBe('tecnico');
 }else{
  await page.getByRole('button',{name:'Ver resumo completo',exact:true}).click();
  await expect(page.locator('.rp-painel').filter({hasText:'Sala de troféus'})).toContainText('2029 · 2031');
  expect((await lerSave(page)).c.lista).toEqual(c.lista);
 }
});
