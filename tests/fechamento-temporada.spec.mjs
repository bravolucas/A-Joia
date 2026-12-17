import {instalarSave,lerSave,aguardarSave} from './helpers/save-browser.mjs';
// Full-world fixtures include thousands of players and IndexedDB hydration.
test.setTimeout(90000);
import{test,expect}from'@playwright/test';
import{criarJogador,jogarTemporada,fecharTemporada,aplicarMomento}from'../src/jogador/rapido.js';
const base='http://127.0.0.1:4173/A-Joia/';
function atleta(){const c=criarJogador({nome:'Lucas Campeão',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',pe:'destro',numero:9,ritmo:'normal',codigo:'FESTA-COPA'});c.ano=2027;c.idade=20;c.clubeNome='Santos';c.primeiroClube='Santos';c.flags.baseEscolhida=true;c.desafioAno=c.ano;for(const a of Object.keys(c.attrs))c.attrs[a]=67;return c;}
function final(){const r=jogarTemporada(atleta());r.card.copa=null;r.card.selecao=null;r.card.titulos=[];r.card.copaNac={nome:'Copa do Brasil',fase:'Final'};r.card.pendente={tipo:'copa',nome:'Copa do Brasil',titulo:'Final da Copa do Brasil',mini:'penalti',texto:'O título está na sua cobrança',ordem:1,total:1,adversario:{tipo:'clube',nome:'Flamengo'}};r.card.filaMomentos=[];return r;}
async function abrir(page,estado){await page.goto(base);await instalarSave(page,((s)=>({v:1,...s}))(estado),"ajoia_rapido_v1");await page.reload();await page.getByRole('button',{name:/Continuar · Lucas Campeão/}).click();await aguardarSave(page);if(['fechamento','festa','bolaOuro'].includes(estado.etapa))await expect(page.getByRole('dialog',{name:/Resultado da temporada|Fim da temporada/}).first()).toBeVisible({timeout:30000});for(let i=0;i<12;i++){const intro=page.getByRole('dialog',{name:/Resultado da temporada/});if(!await intro.count())break;await intro.getByRole('button',{name:/Próximo resultado|Ver resumo da temporada/}).click();await aguardarSave(page);}}
for(const [width,height]of[[320,568],[390,640],[1366,640]])test(`Copa do Brasil celebra, resume, persiste e só avança ao continuar em ${width}×${height}`,async({page})=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});const r=final();await abrir(page,{etapa:'momento',...r});await page.evaluate(()=>{Math.random=()=>0;});await page.locator('.dj-escolhas button').first().click();await page.locator('.dj-continuar').click();const intro=page.getByRole('dialog',{name:/Resultado da temporada/});await expect(intro).toContainText('CAMPEÃO!');await expect(intro.getByRole('region',{name:'Resumo da temporada'})).toHaveCount(0);for(let i=0;i<12&&await intro.count();i++){await intro.getByRole('button',{name:/Próximo resultado|Ver resumo da temporada/}).click();await aguardarSave(page);}const popup=page.getByRole('dialog',{name:'Fim da temporada 2027'});await expect(popup).toContainText('CAMPEÃO!');await expect(popup).toContainText('Copa do Brasil');await expect(popup.getByRole('region',{name:'Resumo da temporada'})).toContainText('Jogos');await expect(popup.getByRole('region',{name:'Resumo da temporada'})).toContainText('Assistências');
 const antes=await lerSave(page,"ajoia_rapido_v1").then(salvo=>(salvo));expect(antes.etapa).toBe('fechamento');expect(antes.c.temporadas).toHaveLength(1);expect(antes.c.titulos.copa).toBe(1);const btn=popup.getByRole('button',{name:/Continuar carreira/}),box=await btn.boundingBox();expect(box.y+box.height).toBeLessThanOrEqual(height);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:`/tmp/fim-copa-brasil-${width}.png`,animations:'disabled'});
 await page.reload();await page.getByRole('button',{name:/Continuar · Lucas Campeão/}).click();await expect(popup).toBeVisible();expect(await lerSave(page,"ajoia_rapido_v1").then(salvo=>(salvo.c.temporadas.length))).toBe(1);await btn.click();await expect(popup).toHaveCount(0);const depois=await lerSave(page,"ajoia_rapido_v1").then(salvo=>(salvo));expect(depois.etapa).not.toBe('fechamento');expect(depois.c.lista.filter(t=>t.nome==='Copa do Brasil')).toHaveLength(1);expect(depois.c.ano).toBe(2028);
});
test('múltiplas conquistas ficam na mesma janela, com quantidade e anos da carreira',async({page})=>{
 const r=final(),f=fecharTemporada(r.c,aplicarMomento(r.card,true));f.c.lista.push({nome:'Copa do Brasil',tipo:'copa',ano:2026,clube:'Santos'});f.card.titulos.push({nome:'Brasileirão',tipo:'liga'});f.c.lista.push({nome:'Brasileirão',tipo:'liga',ano:2027,clube:'Santos'});await abrir(page,{etapa:'fechamento',...f});const popup=page.getByRole('dialog',{name:'Fim da temporada 2027'});await popup.locator('.ft-titulos').getByRole('button',{name:/Copa do Brasil/}).click();await expect(popup.getByLabel('2 conquistas na carreira')).toBeVisible();await expect(popup.locator('.ft-anos')).toHaveText('2026 · 2027');await expect(popup.getByRole('button',{name:/Continuar carreira/})).toBeVisible();
});
test('a temporada sem título também mostra resumo e não avança sozinha',async({page})=>{
 const r=final();r.card.pendente=null;r.card.titulos=[];const f=fecharTemporada(r.c,r.card);f.card.titulos=[];await abrir(page,{etapa:'fechamento',...f});const popup=page.getByRole('dialog',{name:'Fim da temporada 2027'});await expect(popup).toContainText('Temporada concluída');await page.clock.install();await page.clock.fastForward(15000);await expect(popup).toBeVisible();expect(await lerSave(page,"ajoia_rapido_v1").then(salvo=>(salvo.etapa))).toBe('fechamento');
});

test('título anima a taça e a preferência por movimento reduzido remove os efeitos',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});const r=final(),f=fecharTemporada(r.c,aplicarMomento(r.card,true));await abrir(page,{etapa:'fechamento',...f});const taca=page.locator('.ft-taca');await expect(taca).toHaveCSS('animation-name','ftTrofeu');await expect(page.locator('.ft-halo')).toHaveCSS('animation-name','ftHalo');await page.emulateMedia({reducedMotion:'reduce'});await expect(taca).toHaveCSS('animation-name','none');
});
for(const width of[390,1366])test(`elenco continental e recordes locais ficam disponíveis sem misturar Copas em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:760});await page.emulateMedia({reducedMotion:'reduce'});let f;
 for(let i=0;i<12;i++){const c=atleta();c.ano=2028;c.idade=24;c.codigo=`UI-CONT-${i}`;for(const a of Object.keys(c.attrs)){c.attrs[a]=90;c.potencial[a]=95;}const r=jogarTemporada(c);while(r.card.pendente)r.card=aplicarMomento(r.card,true);if(r.card.selecao?.convocado){f=fecharTemporada(r.c,r.card);break;}}
 expect(f).toBeTruthy();f.c.desafioAno=f.c.ano;await abrir(page,{etapa:'evento',c:f.c,auto:false});await page.locator('.jr-painel>details>summary').first().click();await page.getByRole('tab',{name:'Desenvolvimento'}).click();await page.getByRole('button',{name:/Ver os 26 convocados/}).click();const modal=page.getByRole('dialog',{name:'Elenco da seleção'});await expect(modal.getByRole('button',{name:'Continentais',exact:true})).toHaveAttribute('aria-pressed','true');await expect(modal.locator('.jr-eu td').nth(1)).toHaveText(String(f.card.selecao.jogos));await modal.getByRole('button',{name:'Copas do Mundo',exact:true}).click();await expect(modal.locator('.jr-eu td').nth(1)).toHaveText('0');await page.keyboard.press('Escape');
 await page.getByRole('tab',{name:'Legado'}).click();await page.getByRole('button',{name:'Recordes desta carreira',exact:true}).click();const marcas=page.getByRole('dialog',{name:'Recordes do universo observado'});await expect(marcas).toContainText('São resultados simulados, não recordes históricos reais.');await marcas.getByRole('button',{name:'Liga',exact:true}).click();await expect(marcas).toContainText('Gols na temporada');await page.screenshot({path:`/tmp/recordes-simulados-${width}.png`,animations:'disabled'});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for(const postura of[0,1,2])test(`goleiro vê postura ${postura} e o cobrador pode enganar a leitura`,async({page})=>{
 const{lerPosturaCobrador}=await import('../src/jogador/leituraGoleiro.js');const hash=s=>[...s].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,7);let c,leitura;
 for(let i=0;i<1000;i++){const teste=atleta();teste.posicao='GOL';teste.codigo=`POSTURA-${i}`;const p=lerPosturaCobrador(hash(`${teste.codigo}|${teste.ano}|continental|reflexo|1`));if(p.pista===postura&&p.pista!==p.alvo){c=teste;leitura=p;break;}}
 expect(c).toBeTruthy();await page.setViewportSize({width:390,height:640});await page.emulateMedia({reducedMotion:'reduce'});const r=jogarTemporada(c);r.card.pendente={tipo:'continental',mini:'reflexo',titulo:'Defenda o lance',texto:'Final',ordem:1,total:1};r.card.continental={nome:'Libertadores'};r.card.filaMomentos=[];await abrir(page,{etapa:'momento',...r});await expect(page.locator('.lc-cobrador')).toHaveAttribute('data-postura',String(postura));await expect(page.locator('.lc-cobrador image')).toHaveAttribute('href',/cobrador/);await expect(page.locator('.lc-dica')).toContainText(leitura.descricao);await page.screenshot({path:`/tmp/leitura-cobrador-${postura}.png`,animations:'disabled'});await page.getByRole('button',{name:`Defender ${['Esquerda','Centro','Direita'][postura]}`,exact:true}).click();await expect(page.locator('.lc-impacto')).toContainText('LANCE PERDIDO');
});

test('revisão antiga de uma copa comum retoma a celebração e volta sem duplicar troféus',async({page})=>{
 const r=final(),f=fecharTemporada(r.c,aplicarMomento(r.card,true));f.c.desafioAno=f.c.ano;const retorno={etapa:'evento',c:f.c,ultimo:f.card,auto:false};await abrir(page,{etapa:'festa',...f,retorno});const popup=page.getByRole('dialog',{name:'Fim da temporada 2027'});await expect(popup).toContainText('Copa do Brasil');await popup.getByRole('button',{name:/Continuar carreira/}).click();await expect(popup).toHaveCount(0);const s=await lerSave(page,"ajoia_rapido_v1").then(salvo=>(salvo));expect(s.etapa).toBe('evento');expect(s.c.lista.filter(t=>t.nome==='Copa do Brasil')).toHaveLength(1);
});

test('conquista da seleção usa a bandeira e o país, com números internacionais separados',async({page})=>{
 const r=final(),f=fecharTemporada(r.c,aplicarMomento(r.card,true));f.card.titulos=[{tipo:'copaMundo',nome:'Copa do Mundo'}];f.card.selecao={tipo:'copaMundo',nome:'Copa do Mundo',convocado:true,campeao:true,resultado:'Campeão',jogos:7,gols:4,assist:2};f.c.lista.push({tipo:'copaMundo',nome:'Copa do Mundo',ano:2027,clube:'Brasil'});f.c.titulos.copaMundo=1;await abrir(page,{etapa:'fechamento',...f});const popup=page.getByRole('dialog',{name:'Fim da temporada 2027'});await expect(popup.locator('.ft-clube')).toHaveText('Brasil');await expect(popup.locator('.ft-internacional')).toContainText('7 jogos · 4 gols · 2 assistências');await expect(popup.getByRole('img',{name:'Bandeira de Brasil'})).toBeVisible();expect(await popup.locator('.ft-clube img').evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
});

test('a Copa do Brasil já ganha pode ser revista pelos detalhes da temporada',async({page})=>{
 const r=final(),f=fecharTemporada(r.c,aplicarMomento(r.card,true));f.c.desafioAno=f.c.ano;await abrir(page,{etapa:'evento',c:f.c,ultimo:f.card,auto:false});await page.getByRole('button',{name:/detalhes/}).click();const detalhes=page.getByRole('dialog',{name:'Temporada 2027'});await expect(detalhes.getByRole('button',{name:'Rever conquistas',exact:true})).toBeVisible();await detalhes.getByRole('button',{name:'Rever conquistas',exact:true}).click();await aguardarSave(page);for(let i=0;i<12;i++){const intro=page.getByRole('dialog',{name:/Resultado da temporada/});if(!await intro.count())break;await intro.getByRole('button',{name:/Próximo resultado|Ver resumo da temporada/}).click();await aguardarSave(page);}const festa=page.getByRole('dialog',{name:'Fim da temporada 2027'});await expect(festa).toContainText('Copa do Brasil');await festa.getByRole('button',{name:/Continuar carreira/}).click();await expect(festa).toHaveCount(0);const s=await lerSave(page,"ajoia_rapido_v1").then(salvo=>(salvo));expect(s.etapa).toBe('evento');expect(s.c.lista.filter(t=>t.nome==='Copa do Brasil')).toHaveLength(1);expect(s.c.temporadas).toHaveLength(1);
});

for(const [width,height]of[[390,844],[1366,760]])test(`resumo mostra liga, copas e tabela sem precisar abrir nada em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 const r=final();r.card.pendente=null;r.card.titulos=[];const f=fecharTemporada(r.c,r.card);f.card.titulos=[];
 f.card.copaNac={nome:'Copa do Brasil',fase:'Quartas de final'};f.card.continental={nome:'Libertadores',faseNome:'Semifinal'};
 await abrir(page,{etapa:'fechamento',...f});
 const popup=page.getByRole('dialog',{name:'Fim da temporada 2027'});
 const campanha=popup.getByLabel('Campanha nas competições');
 await expect(campanha).toContainText(f.card.ligaNome);await expect(campanha).toContainText(`${f.card.posLiga}º`);
 await expect(campanha).toContainText('Caiu: quartas de final');await expect(campanha).toContainText('Caiu: semifinal');
 await expect(popup.getByLabel(/Classificação final/)).toContainText('Santos');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:`test-results/fechamento-informativo-${width}.png`,fullPage:false});
});

test('Copa do Mundo vencida e perdida da lista é recuperada no save e exibida com a seleção',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});
 const r=final();r.c.ano=2030;r.card.ano=2030;r.card.pendente=null;r.card.titulos=[];
 r.card.copa={nome:'Copa do Mundo',tipo:'copaMundo',ano:2030,nac:'BRA',label:'Brasil',fim:true,convocado:true,campeao:true,jogos:[],gols:4,assist:2};
 r.card.selecao={nome:'Copa do Mundo',tipo:'copaMundo',convocado:true,campeao:true,resultado:'Campeão',jogos:7,gols:4,assist:2};
 r.card.torneios=[{nome:'Copa do Mundo',tipo:'copaMundo',ano:2030,selecao:'Brasil',campeao:'Brasil',vice:'Argentina',faseUsuario:'Campeão',fases:[],grupos:[]}];
 const f=fecharTemporada(r.c,r.card);
 expect(f.c.titulos.copaMundo).toBe(1);
 expect(f.c.lista.filter(t=>t.tipo==='copaMundo')).toEqual([{tipo:'copaMundo',nome:'Copa do Mundo',ano:2030,clube:'Brasil'}]);
 // Reproduz o bug de versões anteriores: campanha salva, título pessoal ausente.
 f.c.lista=f.c.lista.filter(t=>t.tipo!=='copaMundo');f.c.titulos.copaMundo=0;
 f.card.titulos=f.card.titulos.filter(t=>t.tipo!=='copaMundo');
 f.c.temporadas=f.c.temporadas.map(t=>t.ano===2030?{...t,titulos:t.titulos.filter(x=>x.tipo!=='copaMundo')}:t);
 await abrir(page,{etapa:'fechamento',...f});
 const popup=page.getByRole('dialog',{name:'Fim da temporada 2030'});
 await expect(popup).toContainText('Copa do Mundo');
 const verificar=async()=>{const s=await lerSave(page);expect(s.c.titulos.copaMundo).toBe(1);expect(s.c.lista.filter(t=>t.tipo==='copaMundo')).toHaveLength(1);expect(s.c.temporadas).toHaveLength(1);expect(s.c.lista.find(t=>t.tipo==='copaMundo').clube).toBe('Brasil');};
 await verificar();await page.reload();await page.getByRole('button',{name:/Continuar · Lucas Campeão/}).click();await verificar();
});
