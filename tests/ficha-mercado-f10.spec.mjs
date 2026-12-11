import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {criarJogador} from '../src/jogador/rapido.js';
import * as T from '../src/treinador/tecnico.js';
import {acoesFichaJogadorF10} from '../src/treinador/negociacaoFichaF10.js';
test.setTimeout(120000);
function carreira(){
 const base=criarJogador({nome:'Ficha Mercado',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'FICHA-MERCADO'});
 let c=T.iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};const o=c.tecnico.opcoesInicio?.[0];if(o)c=T.iniciarNoClubeIdolo(c,o.clube);c=T.prepararElencoTecnico(c);
 return {...c,tecnico:{...c.tecnico,gestao:{...c.tecnico.gestao,elenco:c.tecnico.gestao.elenco.slice(0,25)}}};
}
for(const width of [390,1366])test(`F10.6: proposta a partir da ficha abre a negociação do mercado em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});const erros=[];page.on('pageerror',e=>erros.push(e.message));
 const c=carreira();
 // Atleta de outro clube com compra disponível e nome único, para a busca não ser ambígua.
 const nomes=new Map();for(const p of c.mundo.jogadores)nomes.set(p.nome,(nomes.get(p.nome)||0)+1);
 const alvo=c.mundo.jogadores.find(p=>nomes.get(p.nome)===1&&p.nome.length>8&&acoesFichaJogadorF10(c,p.id)?.acoes.some(a=>a.tipo==='compra'&&a.disponivel));
 await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,{v:1,etapa:'tecnico',c});await page.reload();
 await page.getByRole('button',{name:/Continuar · Ficha Mercado/}).click();
 // Migrações de carga do save sintético podem ser gravadas depois; compara-se o que o mercado poderia alterar.
 const mercado=async()=>{const s=await lerSave(page);return {gestao:s.c.tecnico.gestao,mundo:s.c.mundo};};
 const antes=await mercado();
 const busca=page.getByRole('region',{name:'Busca global'});
 await busca.getByRole('searchbox').fill(alvo.nome);
 await busca.getByRole('button',{name:alvo.nome,exact:true}).click();
 const ficha=page.getByRole('article',{name:'Ficha de '+alvo.nome});await expect(ficha).toBeVisible();
 const grupo=ficha.getByRole('group',{name:'Ações de mercado'});
 await expect(grupo.getByRole('button',{name:'Fazer proposta'})).toBeEnabled();
 await page.screenshot({path:`/tmp/ficha-mercado-${width}.png`});
 await grupo.getByRole('button',{name:'Fazer proposta'}).click();
 await expect(page.locator('dialog.hf-dialog[open]')).toHaveCount(0);
 const negociacao=page.getByRole('region',{name:'Negociação de contratação'});
 await expect(negociacao).toBeInViewport();await expect(negociacao.getByRole('heading')).toContainText('Proposta por '+alvo.nome);await expect(negociacao.getByRole('heading')).toBeInViewport();
 await page.screenshot({path:`/tmp/ficha-mercado-negociacao-${width}.png`});
 // Abrir a negociação não envia proposta nem mexe no save.
 expect(await mercado()).toEqual(antes);expect(erros).toEqual([]);
});
test('F8.7: observar pela ficha grava na lista do scouting sem gastar crédito',async({page})=>{
 await page.setViewportSize({width:1366,height:900});const erros=[];page.on('pageerror',e=>erros.push(e.message));
 const c=carreira();
 const nomes=new Map();for(const p of c.mundo.jogadores)nomes.set(p.nome,(nomes.get(p.nome)||0)+1);
 const alvo=c.mundo.jogadores.find(p=>nomes.get(p.nome)===1&&p.nome.length>8&&acoesFichaJogadorF10(c,p.id)?.acoes.length);
 await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,{v:1,etapa:'tecnico',c});await page.reload();
 await page.getByRole('button',{name:/Continuar · Ficha Mercado/}).click();
 const busca=page.getByRole('region',{name:'Busca global'});
 await busca.getByRole('searchbox').fill(alvo.nome);
 await busca.getByRole('button',{name:alvo.nome,exact:true}).click();
 const grupo=page.getByRole('article',{name:'Ficha de '+alvo.nome}).getByRole('group',{name:'Ações de mercado'});
 await grupo.getByRole('button',{name:'Observar'}).click();
 await expect(grupo.getByRole('button',{name:'Na lista de observação ✓'})).toHaveAttribute('aria-pressed','true');
 await expect.poll(async()=>(await lerSave(page)).c.tecnico.scoutingHistoria?.observados).toEqual([String(alvo.id)]);
 expect((await lerSave(page)).c.tecnico.scoutingHistoria.gastos||0).toBe(0);
 expect(erros).toEqual([]);
});
test('F10.6: renovar pela ficha abre a confirmação do Elenco; pôr à venda leva à linha do atleta',async({page})=>{
 await page.setViewportSize({width:390,height:900});const erros=[];page.on('pageerror',e=>erros.push(e.message));
 let c=carreira();const g=c.tecnico.gestao;
 const nomes=new Map();for(const p of c.mundo.jogadores)nomes.set(p.nome,(nomes.get(p.nome)||0)+1);
 const j=g.elenco.find(x=>!x.emprestimo&&x.mundoId!=null&&nomes.get(x.nome)===1&&x.nome.length>6);
 c={...c,tecnico:{...c.tecnico,gestao:{...g,elenco:g.elenco.map(x=>x===j?{...x,contrato:1}:x)}}};
 await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,{v:1,etapa:'tecnico',c});await page.reload();
 await page.getByRole('button',{name:/Continuar · Ficha Mercado/}).click();
 const antes=JSON.stringify((await lerSave(page)).c.tecnico.gestao);
 const abrirFicha=async()=>{const busca=page.getByRole('region',{name:'Busca global'});await busca.getByRole('searchbox').fill(j.nome);await busca.getByRole('button',{name:j.nome,exact:true}).click();
  return page.getByRole('article',{name:'Ficha de '+j.nome}).getByRole('group',{name:'Ações de mercado'});};
 let grupo=await abrirFicha();
 await grupo.getByRole('button',{name:'Renovar contrato'}).click();
 await expect(page.locator('dialog.hf-dialog[open]')).toHaveCount(0);
 const janela=page.locator('.ge-negociacao');await expect(janela).toBeVisible();await expect(janela).toContainText(j.nome);
 await page.waitForTimeout(700);await page.screenshot({path:'/tmp/ficha-renovar-390.png'});
 await janela.getByRole('button',{name:/Cancelar|Fechar|Voltar/}).first().click();
 // A busca global fica na central: recarrega para voltar a ela.
 await page.reload();await page.getByRole('button',{name:/Continuar · Ficha Mercado/}).click();
 grupo=await abrirFicha();
 await grupo.getByRole('button',{name:'Pôr à venda'}).click();
 await expect(page.getByRole('button',{name:'Pôr à venda '+j.nome})).toBeInViewport();
 // Só abrir os fluxos não grava nada.
 expect(JSON.stringify((await lerSave(page)).c.tecnico.gestao)).toBe(antes);expect(erros).toEqual([]);
});
