import {test,expect} from '@playwright/test';
import {build} from 'esbuild';
import {resolve} from 'node:path';
import {SAVE_EXPRESS_ANUAL as CHAVE} from '../src/simulacao/chavesCarreira.js';
const URL='http://127.0.0.1:4173/A-Joia/';
let bundle;
test.setTimeout(90000);
test.beforeAll(async()=>{
 const r=await build({entryPoints:[resolve('src/simulacao/armazenamentoMundo.js')],bundle:true,write:false,platform:'browser',format:'iife',globalName:'__expressStorage',logLevel:'silent'});
 bundle=r.outputFiles[0].text;
});
async function preparar(page){await page.goto(URL);await page.addScriptTag({content:bundle});await page.evaluate(()=>window.__expressStorage.prepararArmazenamento());}
const antigo={versao:1,etapa:'tecnico',ano:2060,perfil:{codigo:'save-quota',nome:'Treinador persistente',nac:'BRA',posicao:'ATA',idade:40,ovr:85,pico:90},temporadas:[{ano:2045,clube:'Santos',jogos:40,gols:20,assist:5,titulos:[]}],totais:{jogos:40,gols:20,assist:5},tecnicoExpress:{idade:54,fase:'resumo',temporadas:[],universoCompacto:{versao:1,edicoes:[],clubes:{}},mercadoTecnicosIA:{versao:1,tecnicos:{},postos:{}}}};

for(const width of [390,1366])test('Express técnico: migra JSON legado mesmo após atingir cota e reabre sem perda '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:850});await preparar(page);
 const r=await page.evaluate(async({chave,antigo})=>{
  const api=window.__expressStorage;
  // JSON antigo permanece no navegador até a confirmação do novo registro.
  const legado=JSON.stringify(antigo);localStorage.setItem(chave,legado);
  localStorage.setItem('ajoia_teste_outro_save','outro save preservado');
  const novo=structuredClone(antigo);novo.ano++;novo.tecnicoExpress.idade++;
  // Reproduz a cota real sem descartar histórico: 45 edições com volume
  // deliberadamente superior aos 5 MiB usuais do localStorage.
  novo.tecnicoExpress.universoCompacto.edicoes=Array.from({length:45},(_,i)=>({ano:2046+i,ranking:{liga:Array.from({length:2000},(_,j)=>'Clube '+j+' '+('registro-'+i+'-'+j+'-').repeat(4))}}));
  const json=JSON.stringify(novo);
  let quota=false;try{localStorage.setItem(chave,json);}catch(e){quota=e.name==='QuotaExceededError';}
  if(!quota)throw Error('O cenário não reproduziu o limite do navegador.');
  if(localStorage.getItem(chave)!==legado)throw Error('O save anterior foi alterado.');
  const gravacao=api.gravarPersistente(chave,novo);
  const confirmou=await gravacao.pendente;
  const lido=api.lerPersistente(chave);
  return {quota,confirmou,igual:JSON.stringify(lido)===json,tamanho:json.length,marcador:localStorage.getItem(chave),outro:localStorage.getItem('ajoia_teste_outro_save'),edicoes:lido.tecnicoExpress.universoCompacto.edicoes.length};
 },{chave:CHAVE,antigo});
 expect(r).toMatchObject({quota:true,confirmou:true,igual:true,marcador:'{"arquivoMundo":1}',outro:'outro save preservado',edicoes:45});
 expect(r.tamanho).toBeGreaterThan(5000000);
 await page.reload();await page.addScriptTag({content:bundle});
 const salvo=await page.evaluate(async chave=>{const api=window.__expressStorage;await api.prepararArmazenamento();const s=api.lerPersistente(chave);return {ano:s.ano,idade:s.tecnicoExpress.idade,jogador:s.temporadas[0],edicoes:s.tecnicoExpress.universoCompacto.edicoes.length,ultimo:s.tecnicoExpress.universoCompacto.edicoes.at(-1).ranking.liga.at(-1)};},CHAVE);
 expect(salvo).toMatchObject({ano:2061,idade:55,jogador:antigo.temporadas[0],edicoes:45});expect(salvo.ultimo).toContain('registro-44-1999-');
});

test('Express técnico: falha do banco preserva a última temporada e permite repetir',async({page})=>{
 await preparar(page);
 const r=await page.evaluate(async({chave,antigo})=>{
  const api=window.__expressStorage;localStorage.setItem(chave,JSON.stringify(antigo));
  const novo={...antigo,ano:2061},put=IDBObjectStore.prototype.put;let erro;
  IDBObjectStore.prototype.put=function(...args){if(args[1]===chave)throw new DOMException('Falha de teste','QuotaExceededError');return put.apply(this,args);};
  try{await api.gravarPersistente(chave,novo).pendente;}catch(e){erro=e.name;}finally{IDBObjectStore.prototype.put=put;}
  const antes=api.lerPersistente(chave).ano;
  const jsonAntes=JSON.parse(localStorage.getItem(chave)).ano;
  await api.gravarPersistente(chave,novo).pendente;
  return {erro,antes,jsonAntes,depois:api.lerPersistente(chave).ano};
 },{chave:CHAVE,antigo});
 expect(r).toEqual({erro:'QuotaExceededError',antes:2060,jsonAntes:2060,depois:2061});
});

test('Express técnico: fallback compactado sem IndexedDB mantém todos os dados',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window,'indexedDB',{value:undefined,configurable:true}));await preparar(page);
 const r=await page.evaluate(({chave,antigo})=>{
  const api=window.__expressStorage;
  const novo=structuredClone(antigo);novo.tecnicoExpress.universoCompacto.edicoes=Array.from({length:45},(_,i)=>({ano:2046+i,ranking:{liga:Array.from({length:250},(_,j)=>'Clube '+j+' '+('histórico-'+i+'-').repeat(5))}}));
  const json=JSON.stringify(novo),salvo=api.gravarPersistente(chave,novo),texto=localStorage.getItem(chave);
  return {ok:salvo.ok,igual:JSON.stringify(api.lerPersistente(chave))===json,compactado:texto.length<json.length/3,marcador:JSON.parse(texto).tecnicoExpress.formato};
 },{chave:CHAVE,antigo});expect(r).toEqual({ok:true,igual:true,compactado:true,marcador:'ajoia-arquivo-lz1'});
 await page.reload();await page.addScriptTag({content:bundle});expect(await page.evaluate(chave=>window.__expressStorage.lerPersistente(chave).tecnicoExpress.universoCompacto.edicoes.length,CHAVE)).toBe(45);
});
