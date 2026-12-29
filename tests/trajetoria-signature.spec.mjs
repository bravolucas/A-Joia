import {test,expect} from '@playwright/test';
import {criarJogador} from '../src/jogador/rapido.js';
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
for(const width of [1440,390,320])test('Trajetória '+width,async({page})=>{
 await page.setViewportSize({width,height:width===1440?1200:900});
 await page.emulateMedia({reducedMotion:'reduce'});
 const c=jogador();
 c.temporadas.unshift(...[2027,2028].map((ano,i)=>({...c.temporadas[0],ano,idade:17+i,clube:'Ponte Preta',ovr:59+i*3,ovrDepois:62+i*3,jogos:18+i,gols:4+i})));
 c.totais.jogos+=37;c.totais.gols+=9;c.totais.assist+=10;
 await page.goto(base);await instalarSave(page,{v:1,etapa:'evento',c,auto:false});await page.reload();
 await page.getByRole('button',{name:/Continuar · Lucas Bravo/}).click();
 await page.locator('.csg-nav').getByText('Trajetória').click();
 const d=page.locator('#csg-trajetoria .rp-historico');
 await expect(d.locator('.rp-historico-linha')).toHaveCount(4);
 await d.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
 await page.evaluate(()=>document.fonts.ready);
 if(process.env.FOTO&&width!==320)await d.screenshot({path:'/mnt/data/Trajetoria-'+process.env.FOTO+'-'+width+'.png',animations:'disabled'});
 if(process.env.FOTO==='original')return;
 await expect(d.locator(".traj-curva")).toContainText("62 → 74");
 await expect(d.locator('.rp-historico-atual')).toContainText('2031');
 await d.getByRole('button',{name:/5 temporadas/}).click();
 await expect(d.locator('.rp-historico-linha')).toHaveCount(5);
 expect(await d.evaluate(e=>[e,...e.querySelectorAll('.grid')].every(x=>x.scrollWidth<=x.clientWidth+1))).toBeTruthy();
 await d.getByRole('button',{name:/mostrar só/i}).click();
 await expect(d.locator('.rp-historico-linha')).toHaveCount(4);
 expect((await lerSave(page)).c.temporadas).toEqual(c.temporadas);
});
