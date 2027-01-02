import {test,expect} from '@playwright/test';
import {criarJogador,sortearEvento} from '../src/jogador/rapido.js';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
const base='http://127.0.0.1:4173/A-Joia/';
test.setTimeout(90000);
function jogador(){
 const c=criarJogador({nome:'Lucas Bravo',nac:'BRA',posicao:'ATA',personalidade:'ascensao',origem:'base',pe:'destro',numero:9,ritmo:'normal',codigo:'CAIXA-SIG'});
 c.flags.baseEscolhida=true;c.clubeNome='Santos';c.primeiroClube='Santos';c.idade=30;c.ano=2040;c.desafioAno=c.ano;c.flags.impasseAno=c.ano;
 c.contrato={clube:'Santos',anos:3,restantes:3,salario:1000,multa:30000};for(const k of Object.keys(c.attrs)){c.attrs[k]=76;c.potencial[k]=90;}
 c.temporadas=[2038,2039].map(ano=>({ano,clube:'Santos',jogos:30,titulos:[],nota:7,gols:10,assist:5,ovr:76,ovrDepois:76,idade:28,ligaId:'brasileirao',ligaNome:'Brasileirão',posLiga:5}));
 return c;
}
async function abrir(page,c,extras={},query=''){
 await page.goto(base+query);await instalarSave(page,{v:1,etapa:'evento',c,auto:false,...extras});
 await page.reload();await page.getByRole('button',{name:/Continuar · Lucas Bravo/}).click();
 await page.locator('.rp-proximo-passo').waitFor();
}
for(const [width,height] of [[1440,1000],[390,844],[320,640]])test(`caixa de entrada responsiva: decisão, mensagens e persistência ${width}`,async({page})=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 const c=jogador();const evento=sortearEvento(c,{somente:'propostas'});expect(evento).toBeTruthy();
 c.sondagensEmpresario=[{ano:c.ano,clube:'Milan',status:'aguardando',texto:'Contato enviado ao clube.'}];
 const ultimo={ano:2039,jornada:{mensagens:[{de:'Família',texto:'Bom ver você de volta ao campo. A recuperação também faz parte da sua história.'}]}};
 await abrir(page,c,{evento,ultimo});const antes=await lerSave(page);
 const botao=page.getByRole('button',{name:/Caixa de entrada/});await botao.click();
 const dialog=page.getByRole('dialog',{name:'Caixa de entrada'});await expect(dialog).toBeVisible();
 await expect(dialog.getByRole('button',{name:/Comunicados oficiais/})).toHaveAttribute('aria-pressed','true');
 await expect(dialog.locator('.cis-documento')).toContainText(evento.titulo);
 expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 if(process.env.INBOX_CAPTURE&&width!==320){await page.mouse.move(0,0);await page.screenshot({path:`/mnt/data/A_JOIA_caixa_oficial_${width}.png`});}
 await dialog.getByRole('button',{name:/Empresário · Milan/}).click();await expect(dialog.locator('.cis-documento')).toContainText('Contato enviado ao clube.');
 await dialog.getByRole('button',{name:/Mensagens 1/}).click();await expect(dialog.locator('.cis-chat')).toContainText('Família');
 await expect(dialog.locator('.cis-chat')).toContainText('A recuperação também faz parte da sua história.');
 if(process.env.INBOX_CAPTURE&&width!==320){await page.mouse.move(0,0);await page.screenshot({path:`/mnt/data/A_JOIA_caixa_mensagens_${width}.png`});}
 await dialog.getByRole('button',{name:/Comunicados oficiais/}).click();await dialog.getByRole('button',{name:'Ir para decisão'}).click();
 await expect(dialog).toHaveCount(0);await expect(page.locator('#csg-proximo-passo')).toBeFocused();await expect(page.locator('.rp-evento')).toBeVisible();
 const depois=await lerSave(page);expect(depois.evento).toEqual(antes.evento);expect(depois.c).toEqual(antes.c);
});
test('caixa sem registros não cria mensagens, fecha pelo Escape e restaura foco',async({page})=>{
 await abrir(page,jogador());const botao=page.getByRole('button',{name:'Caixa de entrada'});await botao.click();
 const dialog=page.getByRole('dialog',{name:'Caixa de entrada'});await expect(dialog).toContainText('Sem comunicados no momento');
 await dialog.getByRole('button',{name:/Mensagens 0/}).click();await expect(dialog).toContainText('Nenhuma mensagem por enquanto');
 await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(botao).toBeFocused();
});
test('aba Mensagens da História 2.0 usa o mesmo visual',async({page})=>{
 const c=jogador();c.sondagensEmpresario=[{ano:c.ano,clube:'Milan',status:'aguardando',texto:'Contato enviado ao clube.'}];
 await abrir(page,c,{},'?historia2=preview');
 const h2=page.getByLabel('Central do jogador História 2.0');await h2.getByRole('button',{name:/Mensagens/}).click();
 await expect(h2.locator('.cis-app')).toBeVisible();await expect(h2.locator('.cis-documento')).toContainText('Contato enviado ao clube.');
 await expect(h2.locator('.cis-documento')).toHaveCSS('color','rgb(243, 247, 251)');
});
test('desafio da temporada pendente leva da caixa até o desafio',async({page})=>{
 const c=jogador();c.desafioAno=c.ano-1;await abrir(page,c);
 await page.getByRole('button',{name:/Caixa de entrada/}).click();const dialog=page.getByRole('dialog',{name:'Caixa de entrada'});
 await expect(dialog.locator('.cis-documento')).toContainText('Desafio da temporada');
 await dialog.getByRole('button',{name:'Ir para decisão'}).click();await expect(dialog).toHaveCount(0);
 await expect(page.locator('#csg-proximo-passo')).toBeFocused();
});
