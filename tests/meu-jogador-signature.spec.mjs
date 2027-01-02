import {test,expect} from '@playwright/test';
import {criarJogador,ovrDe,numeroDe} from '../src/jogador/rapido.js';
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
async function abrir(page,c){
 await page.goto(base);await instalarSave(page,{v:1,etapa:'evento',c,auto:false});await page.reload();await page.getByRole('button',{name:/Continuar · Lucas Bravo/}).click();
 const botao=page.getByRole('button',{name:'Abrir ficha do jogador'});await botao.click();return botao;
}
for(const [width,height] of [[1440,1000],[390,844],[320,640]])test(`perfil responsivo preserva dados e atalhos ${width}`,async({page})=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});const c=jogador();const botao=await abrir(page,c);
 const d=page.getByRole('dialog',{name:'Lucas Bravo',exact:true});await expect(d).toBeVisible();
 if(process.env.PERFIL_BEFORE){if(width!==320)await page.screenshot({path:`/mnt/data/A_JOIA_perfil_antes_${width}.png`});return;}
 await expect(d.getByRole('navigation',{name:'Áreas de Meu Jogador'}).getByRole('button',{name:'Perfil'})).toHaveAttribute('aria-current','location');
 const antes=await lerSave(page);await expect(d.locator('.mjs-ovr strong')).toHaveText(String(ovrDe(c)));
 await expect(d.getByLabel('Atributos atuais')).toContainText('Finalização');await expect(d.getByLabel('Atributos atuais')).toContainText('82');
 await expect(d.getByRole('progressbar',{name:'Finalização'})).toHaveAttribute('aria-valuenow','82');
 const tracos=d.getByLabel('Características de carreira');await expect(tracos).toContainText('Finalizador Clínico');await expect(tracos).toContainText('Maestro');await expect(tracos).toContainText('2 adquiridas');await expect(tracos.locator('article')).toHaveCount(2);
 await expect(d.getByLabel('Números da carreira')).toContainText('93');
 await expect(d.locator('.mjs-personagem')).toHaveAttribute('data-pose','neutro');
 await expect.poll(()=>d.locator('.mjs-personagem').getAttribute('data-uniforme-status')).not.toBe('carregando');
 expect(await d.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 if(process.env.PERFIL_CAPTURE&&width!==320){await page.mouse.move(0,0);await page.screenshot({path:`/mnt/data/A_JOIA_meu_jogador_${width}.png`});}
 if(process.env.PERFIL_CAPTURE&&width===1440){await tracos.scrollIntoViewIfNeeded();await page.screenshot({path:'/mnt/data/A_JOIA_meu_jogador_caracteristicas.png'});}
 if(process.env.PERFIL_CAPTURE&&width===390){await d.locator('.mjs-atributos').scrollIntoViewIfNeeded();await page.screenshot({path:'/mnt/data/A_JOIA_meu_jogador_atributos_mobile.png'});}
 await d.getByRole('navigation',{name:'Áreas de Meu Jogador'}).getByRole('button',{name:'Evolução',exact:true}).click();await expect(d.locator('#mjs-evolucao')).toBeFocused();await expect(d.getByText('Foco da temporada',{exact:true})).toBeVisible();
 await expect(d.getByRole('progressbar',{name:'Moral'})).toHaveAttribute('aria-valuenow','79');
 await expect(d.getByRole('progressbar',{name:'Torcida'})).toHaveAttribute('aria-valuenow','68');
 const ult=d.getByLabel('Última temporada',{exact:true});await expect(ult).toContainText('2031');
 const delta=ovrDe(c)-74;await expect(ult.locator('strong').last()).toHaveText(delta>0?'+'+delta:String(delta));
 await expect(d.getByRole('navigation',{name:'Áreas de Meu Jogador'}).getByRole('button',{name:'Evolução',exact:true})).toHaveAttribute('aria-current','location');
 if(process.env.PERFIL_CAPTURE&&width===1440)await page.screenshot({path:'/mnt/data/A_JOIA_meu_jogador_evolucao.png'});
 await d.getByRole('navigation',{name:'Áreas de Meu Jogador'}).getByRole('button',{name:'Carreira',exact:true}).click();await expect(d.locator('#mjs-carreira')).toBeFocused();await expect(d.getByRole('button',{name:/Loja e patrimônio/})).toBeVisible();
 await page.keyboard.press('Escape');await expect(d).toHaveCount(0);await expect(botao).toBeFocused();
 const depois=await lerSave(page);expect(depois.c).toEqual(antes.c);
});
test('goleiro conserva atributos reais e nomenclatura da posição',async({page})=>{
 await abrir(page,jogador('GOL'));const d=page.getByRole('dialog',{name:'Lucas Bravo',exact:true});await expect(d.getByLabel('Atributos atuais')).toContainText('Reflexo');await expect(d.getByLabel('Atributos atuais')).toContainText('Elasticidade');await expect(d.getByLabel('Atributos atuais')).toContainText('Posicionamento');await expect(d.getByLabel('Atributos atuais')).not.toContainText('Finalização');
 await d.getByRole('button',{name:'Detalhar OVR'}).click();await expect(page.getByRole('dialog',{name:'Seu OVR'})).toBeVisible();
});

test('perfil iniciante não inventa características ou histórico',async({page})=>{
 const c=jogador();c.tracos=[];c.temporadas=[];await abrir(page,c);const d=page.getByRole('dialog',{name:'Lucas Bravo',exact:true});
 const antes=await lerSave(page);await expect(d.getByLabel('Características de carreira')).toContainText('Nenhuma característica conquistada');
 expect(await d.getByLabel('Características de carreira').locator('article').count()).toBe(0);
 await d.getByRole('navigation',{name:'Áreas de Meu Jogador'}).getByRole('button',{name:'Evolução',exact:true}).click();
 await expect(d.getByLabel('Última temporada',{exact:true}).locator('strong')).toHaveText(['—','—','—']);
 await page.keyboard.press('Escape');expect((await lerSave(page)).c).toEqual(antes.c);
});

for(const [pos,width] of [['ATA',1440],['GOL',390]])test('Peso dos atributos na ficha Atlas '+pos,async({page})=>{
 await page.setViewportSize({width,height:900});
 await page.emulateMedia({reducedMotion:'reduce'});
 const c=jogador(pos);
 await abrir(page,c);
 const antes=await lerSave(page);
 const {detalharOvr}=await import('../src/jogador/detalheOvr.js');
 const painel=page.getByLabel('Atributos atuais');
 const botoes=painel.locator('.mjs-at-linha');
 for(const [i,a] of detalharOvr(c).atributos.entries()){
  await botoes.nth(i).click();
  await expect(botoes.nth(i)).toHaveAttribute('aria-pressed','true');
  await expect(painel.locator('.mjs-impacto b')).toHaveText(a.nome);
  await expect(painel.locator('.mjs-impacto strong')).toHaveText((100*a.porPonto).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%');
 }
 expect((await lerSave(page)).c).toEqual(antes.c);
});

test('estúdio animado preserva identidade, permite 12 poses e pausa sem gravar save',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 const c=jogador();c.aparencia={modelo:'modelo-01',tom:'original',cabelo:'castanho'};
 await abrir(page,c);const d=page.getByRole('dialog',{name:'Lucas Bravo',exact:true});
 const antes=await lerSave(page);
 const seletor=d.getByLabel('Pose do atleta');
 await expect(seletor.locator('option')).toHaveCount(13);
 await seletor.selectOption('central-bracos-cruzados');
 const atleta=d.locator('.mjs-personagem');
 await expect(atleta).toHaveAttribute('data-pose','central-bracos-cruzados');
 await expect(atleta).toHaveAttribute('data-modelo','modelo-01');
 await expect(atleta).toHaveAttribute('data-living-player','calmo');
 await expect(atleta).toHaveAttribute('data-uniforme-status','adaptado');
 expect(await atleta.evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
 await d.getByRole('button',{name:'Pausar movimento'}).click();
 await expect(atleta).toHaveAttribute('data-living-pausado','true');
 await seletor.selectOption('central-sobre-o-ombro');
 await expect(atleta).toHaveAttribute('data-pose','central-sobre-o-ombro');
 await expect(atleta.locator('[data-numero-uniforme]')).toHaveText(String(numeroDe(c)));
 await d.getByRole('button',{name:'Retomar movimento'}).click();
 await expect(atleta).toHaveAttribute('data-living-pausado','false');
 expect((await lerSave(page)).c).toEqual(antes.c);
});

for(const reduzido of [false,true])test('quadro intermediário respeita preferência de movimento '+reduzido,async({page})=>{
 await page.setViewportSize({width:1200,height:900});
 await page.emulateMedia({reducedMotion:reduzido?'reduce':'no-preference'});
 const c=jogador();c.aparencia={modelo:'modelo-04',tom:'bronze',cabelo:'castanho'};
 await abrir(page,c);const d=page.getByRole('dialog',{name:'Lucas Bravo',exact:true});
 const antes=await lerSave(page),seletor=d.getByLabel('Pose do atleta'),atleta=d.locator('.mjs-personagem');
 await seletor.selectOption('central-sorriso');
 await expect(atleta).toHaveAttribute('data-pose','central-sorriso');
 await expect(atleta).toHaveAttribute('data-living-visivel','true');
 await d.evaluate(el=>{
  window.__quadrosLiving=[];
  const registrar=()=>{const img=el.querySelector('.mjs-personagem[data-quadro-living]');if(img)window.__quadrosLiving.push([img.dataset.quadroLiving,img.dataset.modelo,img.dataset.uniformeStatus,!!img.querySelector('[data-escudo-uniforme]')]);};
  const obs=new MutationObserver(registrar);obs.observe(el,{subtree:true,attributes:true,childList:true});window.__pararLiving=()=>obs.disconnect();
 });
 await seletor.selectOption('central-bracos-cruzados');
 await expect(atleta).toHaveAttribute('data-pose','central-bracos-cruzados');
 await expect(atleta).not.toHaveAttribute('data-quadro-living','central-transicao-bracos');
 const quadros=await page.evaluate(()=>{window.__pararLiving();return window.__quadrosLiving});
 if(reduzido)expect(quadros).toEqual([]);
 else expect(quadros).toContainEqual(['central-transicao-bracos','modelo-04','adaptado',true]);
 expect((await lerSave(page)).c).toEqual(antes.c);
});

test('piscada localizada acontece em repouso e para com o controle de movimento',async({page})=>{
 await page.setViewportSize({width:1200,height:900});
 await page.emulateMedia({reducedMotion:'no-preference'});
 const c=jogador();c.aparencia={modelo:'modelo-01',tom:'escuro',cabelo:'castanho'};
 await abrir(page,c);const d=page.getByRole('dialog',{name:'Lucas Bravo',exact:true});
 const antes=await lerSave(page),seletor=d.getByLabel('Pose do atleta'),atleta=d.locator('.mjs-personagem');
 await seletor.selectOption('central-bracos-cruzados');
 await expect(atleta).toHaveAttribute('data-pose','central-bracos-cruzados');
 await expect(atleta).toHaveAttribute('data-living-visivel','true');
 await d.evaluate(el=>{
  window.__piscadasLiving=0;
  const obs=new MutationObserver(()=>{if(el.querySelector('.mjs-personagem[data-piscada-living=true]'))window.__piscadasLiving++});
  obs.observe(el,{subtree:true,attributes:true,attributeFilter:['data-piscada-living'],childList:true});
  window.__pararPiscadas=()=>obs.disconnect();
 });
 await expect.poll(()=>page.evaluate(()=>window.__piscadasLiving),{timeout:12000}).toBeGreaterThan(0);
 await d.getByRole('button',{name:'Pausar movimento'}).click();
 await expect(atleta).not.toHaveAttribute('data-piscada-living','true');
 const n=await page.evaluate(()=>window.__piscadasLiving);
 await page.waitForTimeout(5300);
 expect(await page.evaluate(()=>window.__piscadasLiving)).toBe(n);
 await page.evaluate(()=>window.__pararPiscadas());
 expect((await lerSave(page)).c).toEqual(antes.c);
});
