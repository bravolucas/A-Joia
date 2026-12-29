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
for(const width of [1440,390,320])test('Minha história '+width,async({page})=>{
 await page.setViewportSize({width,height:width===320?640:900});
 await page.emulateMedia({reducedMotion:'reduce'});
 const c=jogador();
 if(width!==320)c.lista=['Brasileirão','Copa do Brasil','Brasileirão','Libertadores'].map((nome,i)=>({nome,tipo:['liga','copa','liga','continental'][i],ano:2029+i,clube:'Santos'}));
 c.marcos=[{ano:2029,titulo:'Estreia pelo Santos',texto:'Primeira partida como titular.',icone:'⚽'}];
 await page.goto(base);await instalarSave(page,{v:1,etapa:'evento',c,auto:false});await page.reload();
 await page.getByRole('button',{name:/Continuar · Lucas Bravo/}).click();
 await page.locator('.csg-nav').getByText('Conquistas').click();
 const fechar=page.getByRole('button',{name:'Fechar',exact:true}).last();
 await expect(fechar).toBeVisible();await page.evaluate(()=>document.fonts.ready);
 await page.mouse.move(0,0);
 if(process.env.FOTO&&width!==320)await page.screenshot({path:'/mnt/data/Estante-'+process.env.FOTO+'-'+width+'.png',animations:'disabled'});
 if(process.env.FOTO==='antes')return;
 const d=page.locator('.est-sig');
 await expect(d).toContainText('Estreia pelo Santos');
 await expect(d.locator('.grid>div')).toHaveCount(width===320?0:3);
 expect(await d.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBeTruthy();
 await fechar.click();await expect(d).toHaveCount(0);
 expect((await lerSave(page)).c.lista).toEqual(c.lista);
});
