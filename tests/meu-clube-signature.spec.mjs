import {test,expect} from '@playwright/test';
import {criarJogador} from '../src/jogador/rapido.js';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
const base='http://127.0.0.1:4173/A-Joia/';
test.setTimeout(90000);
for(const [width,height] of [[1440,1000],[390,844],[320,640]])test('Meu clube responsivo e somente leitura '+width,async({page})=>{
 const c=criarJogador({nome:'Lucas Bravo',nac:'BRA',posicao:'ATA',personalidade:'ascensao',origem:'base',pe:'destro',numero:9,ritmo:'normal',codigo:'CLUBE-SIG'});
 c.flags.baseEscolhida=true;c.clubeNome='Santos';c.primeiroClube='Santos';c.desafioAno=c.ano;
 c.contrato={clube:'Santos',anos:3,restantes:3,salario:1000,multa:30000};
 c.temporadas=[{ano:c.ano-1,clube:'Santos',jogos:30,titulos:[],nota:7,gols:10,assist:5,ovr:76,ovrDepois:76,idade:17,ligaId:'brasileirao',ligaNome:'Brasileirão',posLiga:5}];
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(base);await instalarSave(page,{v:1,etapa:'evento',c,auto:false});await page.reload();
 await page.getByRole('button',{name:/Continuar · Lucas Bravo/}).click();await page.locator('.rp-proximo-passo').waitFor();
 const antes=await lerSave(page),atalho=page.getByRole('button',{name:'Meu clube',exact:true});
 await atalho.click();const janela=page.getByRole('dialog',{name:'Meu clube',exact:true});
 await expect(janela).toBeVisible();await expect(janela).toContainText('Santos');await expect(janela).toContainText('5º lugar');
 expect(await janela.evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
 if(process.env.CLUB_CAPTURE&&width!==320)await page.screenshot({path:'/mnt/data/A_JOIA_meu_clube_'+width+'.png'});
 await janela.getByRole('button',{name:'Elenco',exact:true}).click();await expect(janela.getByText('Lucas Bravo',{exact:false})).toBeVisible();
 await janela.getByRole('textbox',{name:'Buscar atleta'}).fill('Lucas Bravo');await expect(janela.locator('.mcs-linha[data-voce=true]')).toHaveCount(1);
 await janela.getByRole('textbox',{name:'Buscar atleta'}).clear();
 if(process.env.CLUB_CAPTURE&&width===1440)await page.screenshot({path:'/mnt/data/A_JOIA_meu_clube_elenco.png'});
 await janela.getByRole('combobox',{name:'Posição'}).selectOption('ATA');await expect(janela.locator('.mcs-linha[data-voce=true]')).toHaveCount(1);
 await janela.getByRole('button',{name:'História',exact:true}).click();await expect(janela.getByText('Galeria de conquistas')).toBeVisible();
 await expect(janela.locator('.mcs-tacas [data-origem-taca]').first()).toBeVisible();
 await expect.poll(()=>janela.locator('.mcs-tacas img').evaluateAll(imgs=>imgs.every(img=>img.complete&&img.naturalWidth>0)),{timeout:15000}).toBe(true);
 await janela.locator('.mcs-tacas img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode().catch(()=>{}))));
 if(process.env.CLUB_CAPTURE&&width===1440)await page.screenshot({path:'/mnt/data/A_JOIA_meu_clube_historia.png'});
 await janela.getByRole('button',{name:'Ver história do Santos'}).click();
 await expect(page.getByRole('dialog',{name:'História do futebol'})).toBeVisible();
 await page.keyboard.press('Escape');await expect(janela).toBeVisible();
 await page.keyboard.press('Escape');await expect(janela).toHaveCount(0);await expect(atalho).toBeFocused();
 expect((await lerSave(page)).c).toEqual(antes.c);
});

for(const width of [1440,390,320])test('Campo Atlas preserva o elenco e a carreira '+width,async({page})=>{
 const c=criarJogador({nome:'Lucas Bravo',nac:'BRA',posicao:'PD',personalidade:'ascensao',origem:'base',pe:'destro',numero:9,ritmo:'normal',codigo:'CLUBE-ATLAS'});
 c.flags.baseEscolhida=true;c.clubeNome='Santos';c.primeiroClube='Santos';c.desafioAno=c.ano;
 c.mundo={jogadores:['GOL','ZAG','LE','LD','VOL','MC','MEI','PE','ATA','PD','ALE'].map((posicao,i)=>({
  id:'atlas'+i,posicao,clubeNome:'Santos',nome:['Caio Silva','Luís Reis','Jonas Lima','Diogo Costa','André Melo','Léo Alves','Renan Santos','Renato Cruz','Marco Luz','Rui Vaz','Alex Gomes'][i],
  idade:19+i,ovr:72+i,posicoesSecundarias:i===7?[{posicao:'PD',apto:true}]:[]
 }))};
 await page.setViewportSize({width,height:width===1440?1000:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(base);await instalarSave(page,{v:1,etapa:'evento',c,auto:false});await page.reload();
 await page.getByRole('button',{name:/Continuar · Lucas Bravo/}).click();
 // A hidratação normaliza saves legados antes da abertura da Central.
 await page.locator('.rp-proximo-passo').waitFor();

 const antes=await lerSave(page);
 await page.getByRole('button',{name:'Meu clube',exact:true}).click();
 const janela=page.getByRole('dialog',{name:'Meu clube',exact:true});
 const aba=nome=>janela.getByRole('button',{name:nome,exact:true});
 await aba('Tática').click();
 await expect(janela.locator('.campo-boneco[aria-pressed=true]')).toHaveText('PD');
 await aba('Elenco').click();
 if(process.env.CLUB_CAPTURE&&width===1440)await page.screenshot({path:'/mnt/data/Atlas-Elenco.png'});
 await janela.getByRole('textbox').fill('Lucas');
 await janela.locator('.mcs-linha[data-voce=true]').click();
 const campo=janela.getByRole('region',{name:'Mapa tático'});
 await expect(campo.locator('.campo-boneco')).toHaveCount(11);
 await expect(campo.locator('.campo-info')).toContainText('Lucas Bravo');
 await expect(campo.locator('.campo-info')).toContainText('Renato Cruz');
 await expect(campo.locator('.campo-info')).toContainText('Secundária');
 const ponta=aba('Ponta direita'),x=(await ponta.boundingBox()).x;
 await page.evaluate(()=>document.fonts.ready);
 if(process.env.CLUB_CAPTURE)await page.screenshot({path:'/mnt/data/Atlas-Campo-'+width+'.png'});
 await aba('Sem bola').click();
 expect((await ponta.boundingBox()).x).toBeLessThan(x);
 await expect(campo).toContainText('Recomponha');
 if(process.env.CLUB_CAPTURE&&width===1440)await page.screenshot({path:'/mnt/data/Atlas-Recomposicao.png'});
 for(const camisa of await campo.locator('.campo-boneco').all()){
  await camisa.click();
  await expect(camisa).toHaveAttribute('aria-pressed','true');
 }
 await aba('Goleiro').click();
 await expect(campo).toContainText('Caio Silva');
 await aba('Lateral esquerdo').click();await aba('ALE').click();
 await expect(campo).toContainText('Alex Gomes');
 expect(await janela.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy();
 await aba('Elenco').click();
 await expect(janela.getByRole('textbox')).toHaveValue('Lucas');
 await janela.getByRole('textbox').fill('Renato');
 await janela.locator('.mcs-linha').click();
 await expect(campo.locator('li[data-destaque=true]')).toContainText('Renato Cruz');
 await page.keyboard.press('Escape');
 expect((await lerSave(page)).c).toEqual(antes.c);
});
