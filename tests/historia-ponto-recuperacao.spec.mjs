import {test,expect} from '@playwright/test';import {build} from 'esbuild';
const URL='http://127.0.0.1:4173/A-Joia/',CHAVE='ajoia_treinador_v1';
let bundle;
test.beforeAll(async()=>{bundle=(await build({entryPoints:['src/simulacao/armazenamentoMundo.js'],bundle:true,write:false,platform:'browser',format:'iife',globalName:'__pontos',logLevel:'silent'})).outputFiles[0].text;});
async function iniciar(page){await page.route('**/ponto-auditoria.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Pontos</title>'}));await page.goto(URL+'ponto-auditoria.html');await page.addScriptTag({content:bundle});await page.evaluate(()=>window.__pontos.prepararArmazenamento());}
const base={etapa:'tecnico',c:{nome:'Auditoria',codigo:'PONTO-1',tecnico:{modalidade:'historia',motorTecnicoVersao:2,origem:'treinador-independente',fase:'resultado',ano:2027,anoInicio:2026,temporadas:[{ano:2026}],universo:{versao:1,anos:[2026],edicoes:[],clubes:{},atletas:{},historico:'a'.repeat(300000)}}}};
test('ponto independente, móvel e carregado sob demanda após recarga',async({page})=>{
 await iniciar(page);
 const r=await page.evaluate(async({CHAVE,base})=>{
  const a=window.__pontos;
  await a.gravarPersistente(CHAVE,base).pendente;
  const p1=await a.exportarPontoRecuperacaoHistoria(CHAVE);
  const n=structuredClone(base);n.c.tecnico.fase='calendario';n.c.tecnico.universo.historico='b'.repeat(300000);
  await a.gravarPersistente(CHAVE,n).pendente;
  const p2=await a.exportarPontoRecuperacaoHistoria(CHAVE);
  const fim=structuredClone(n);fim.c.tecnico.fase='resultado';fim.c.tecnico.ano=2028;fim.c.tecnico.temporadas.push({ano:2027});fim.c.tecnico.universo.anos.push(2027);
  await a.gravarPersistente(CHAVE,fim).pendente;
  return {p1,p2,fim,pontos:a.listarPontosRecuperacaoHistoria()};
 },{CHAVE,base});
 expect(r.p1).toEqual(base);expect(r.p2).toEqual(base);expect(r.pontos).toHaveLength(1);expect(r.pontos[0].ano).toBe(2027);
 await page.reload();await page.addScriptTag({content:bundle});
 const salvo=await page.evaluate(async CHAVE=>{const a=window.__pontos;await a.prepararArmazenamento();return {pontos:a.listarPontosRecuperacaoHistoria(),valor:await a.exportarPontoRecuperacaoHistoria(CHAVE)};},CHAVE);
 expect(salvo.pontos[0].ano).toBe(2027);expect(salvo.valor).toEqual(r.fim);
 await page.evaluate(async CHAVE=>{await window.__pontos.apagarPersistente(CHAVE);},CHAVE);
 expect(await page.evaluate(()=>window.__pontos.listarPontosRecuperacaoHistoria())).toEqual([]);
});
test('falha de espaço do ponto não desfaz save principal',async({page})=>{
 await iniciar(page);
 const r=await page.evaluate(async({CHAVE,base})=>{
  const a=window.__pontos,put=IDBObjectStore.prototype.put;let falha=null;
  window.addEventListener('ajoia-ponto-recuperacao',e=>falha=e.detail.erro);
  IDBObjectStore.prototype.put=function(...args){if(String(args[1]).includes('::checkpoint-v1::'))throw new DOMException('Cota do backup','QuotaExceededError');return put.apply(this,args);};
  let ok;try{ok=await a.gravarPersistente(CHAVE,base).pendente;}finally{IDBObjectStore.prototype.put=put;}
  return {ok,falha,valor:a.consultarPersistente(CHAVE),pontos:a.listarPontosRecuperacaoHistoria()};
 },{CHAVE,base});
 expect(r.ok).toBe(true);expect(r.falha).toContain('Cota do backup');expect(r.valor).toEqual(base);expect(r.pontos).toEqual([]);
});
// H1: atleta da História no slot próprio. Ponto só entre temporadas; uma
// temporada em andamento não move o ponto; exportar → importar em slot vazio.
test('atleta da História: ponto entre temporadas, exportação e importação',async({page})=>{
 await iniciar(page);
 const H='ajoia_rapido_v1';
 const atleta={v:1,etapa:'fechamento',card:{ano:2026},c:{nome:'Atleta ponto',codigo:'PONTO-ATL-1',ano:2027,attrs:{fin:60},temporadas:[{ano:2026}],mundo:{jogadores:[{id:1,nome:'Outro'}]},universo:{versao:1,anos:[2026],edicoes:[],clubes:{},atletas:{},historico:'c'.repeat(300000)}}};
 const r=await page.evaluate(async({H,atleta})=>{
  const a=window.__pontos;
  await a.gravarPersistente(H,atleta).pendente;
  const p1=a.listarPontosRecuperacaoHistoria();
  const meio=structuredClone(atleta);meio.etapa='momento';meio.card={ano:2027};meio.c.universo.historico='d'.repeat(300000);
  await a.gravarPersistente(H,meio).pendente;
  const p2=await a.exportarPontoRecuperacaoHistoria(H);
  const fim=structuredClone(meio);fim.etapa='evento';fim.card={ano:2027};fim.c.ano=2028;fim.c.temporadas.push({ano:2027});fim.c.universo.anos.push(2027);
  await a.gravarPersistente(H,fim).pendente;
  const exportado=await a.exportarPontoRecuperacaoHistoria(H);
  await a.apagarPersistente(H);
  const resumo=await a.importarBackupHistoria(exportado);
  return {p1,p2,fim,exportado,resumo,pontos:a.listarPontosRecuperacaoHistoria()};
 },{H,atleta});
 expect(r.p1).toHaveLength(1);expect(r.p1[0]).toMatchObject({ano:2026,anoCarreira:2027,origem:'historia-jogador-atleta'});
 expect(r.p2).toEqual(atleta);expect(r.exportado).toEqual(r.fim);
 expect(r.resumo).toMatchObject({chave:H,ano:2028,temporadas:2,origem:'historia-jogador-atleta'});
 await page.reload();await page.addScriptTag({content:bundle});
 const lido=await page.evaluate(async H=>{const a=window.__pontos;await a.prepararArmazenamento();return a.lerPersistente(H);},H);
 expect(lido).toEqual(r.fim);
});
