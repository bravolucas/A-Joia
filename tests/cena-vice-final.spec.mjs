import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {criarJogador,jogarTemporada} from '../src/jogador/rapido.js';
import {criarCampanhaCopa,decisaoCopa,escolherCopa} from '../src/treinador/copasEscolha.js';
import {escolhasCopa} from '../src/treinador/estrategiasCopas.js';
import {criarAgenda} from '../src/competicoes/calendarioCopas.js';
import {temaViceFinal} from '../src/treinador/cenaViceFinal.js';

test.setTimeout(90000);
function final(nome,usuario,adversario){
 for(let i=0;i<80;i++){
  const c=criarCampanhaCopa({nome,tipo:'continental',usuario,forcaUsuario:75,clubes:[{nome:usuario,forca:75},{nome:adversario,forca:88}],ano:2030,formato:'mata',seed:'VICE-VISUAL-'+i});
  const d=decisaoCopa(c);
  if(!d?.final||d.perna)continue;
  const op=escolhasCopa(c,d).opcoes[0];
  const r=escolherCopa(c,d.chave,op.id);
  if(r.vice===usuario&&!r.resultado?.penaltisPendentes)return {c,r};
 }
 throw Error('Não foi encontrada uma final perdida para '+nome);
}

for(const caso of [
 {nome:'Champions League',clube:'Real Madrid',rival:'Manchester City',width:1366,reduzir:'no-preference'},
 {nome:'Libertadores',clube:'Santos',rival:'Flamengo',width:320,reduzir:'reduce'}
])test('vice-campeonato: '+caso.nome+' em '+caso.width+'px',async({page})=>{
 const {c:cp,r}=final(caso.nome,caso.clube,caso.rival);
 const c=criarJogador({nome:'Vice Visual',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',pe:'destro',numero:9,codigo:'VICE-VISUAL'});
 c.clubeNome=caso.clube;c.flags.baseEscolhida=true;
 const card={...jogarTemporada(c).card,calendarioCopas:criarAgenda([cp],{ano:cp.ano,clube:caso.clube}),titulos:[]};
 await page.setViewportSize({width:caso.width,height:caso.width===320?568:768});
 await page.emulateMedia({reducedMotion:caso.reduzir});
 await page.addInitScript(()=>localStorage.setItem('a-joia:pular-sorteios','1'));
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto('http://127.0.0.1:4173/A-Joia/');
 await instalarSave(page,{v:1,etapa:'copasClubes',c,card,auto:false},'ajoia_rapido_v1');
 await page.reload();await page.getByRole('button',{name:/Continuar · Vice Visual/}).click();
 const d=page.getByRole('dialog',{name:'Copa em jogo · '+caso.nome});
 const cena=d.locator('.vice-final');
 await expect(cena).toHaveCount(0);
 await d.locator('.cce-opcoes button').first().click();
 await expect(cena).toBeVisible({timeout:15000});
 await expect(cena).toContainText('VICE-CAMPEÃO');
 await expect(cena).toHaveAttribute('data-competicao',temaViceFinal(cp).identidade);
 await expect(cena.locator('.vice-final-foto')).toHaveAttribute('data-cena',temaViceFinal(cp).cena);
 const img=cena.locator('img');
 await expect.poll(()=>img.evaluate(el=>el.complete&&el.naturalWidth>0)).toBe(true);
 expect(await img.evaluate(el=>el.currentSrc)).toContain(caso.reduzir==='reduce'?'vice-final-estatico':'vice-final-');
 if(caso.reduzir!=='reduce')expect(await img.evaluate(el=>el.currentSrc)).not.toContain('estatico');
 const antes=await lerSave(page);
 const salvo=antes.card.calendarioCopas.campeonatos[0];
 expect(salvo.vice).toBe(caso.clube);
 expect(salvo.resultado.jogo).toEqual(r.resultado.jogo);
 const j=salvo.resultado.jogoExibido||salvo.resultado.jogo;
 const lances=salvo.resultado.lancesJogador,cronologia=lances.cronologia;
 expect(cronologia.filter(e=>e.tipo==='gol'&&e.lado==='casa')).toHaveLength(j.golsCasa);
 expect(cronologia.filter(e=>e.tipo==='gol'&&e.lado==='fora')).toHaveLength(j.golsFora);
 const resumo=d.getByLabel('Resumo da partida');
 await expect(resumo).toHaveAttribute('data-cronologia','completa');
 await expect(resumo.locator('[data-evento="gol"]')).toHaveCount(j.golsCasa+j.golsFora);
 await expect(d.getByRole('button',{name:'Concluir campanha'})).toBeEnabled();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await cena.scrollIntoViewIfNeeded();await page.screenshot({path:'test-results/vice-final-'+caso.width+'.png'});
 expect(erros).toEqual([]);
});
