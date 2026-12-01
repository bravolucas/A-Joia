import {test,expect} from '@playwright/test';
import {build} from 'esbuild';
import {resolve} from 'node:path';

const URL='http://127.0.0.1:4173/A-Joia/';
const CHAVE='ajoia_auditoria_fila_save';
let bundle;
test.beforeAll(async()=>{
 const compilado=await build({entryPoints:[resolve('src/simulacao/armazenamentoMundo.js')],bundle:true,write:false,platform:'browser',format:'iife',globalName:'__ajoiaFilaSave',logLevel:'silent'});
 bundle=compilado.outputFiles[0].text;
});
async function preparar(page){
 await page.addScriptTag({content:bundle});
 await page.evaluate(()=>window.__ajoiaFilaSave.prepararArmazenamento());
}

for(const [dispositivo,viewport] of [['mobile',{width:390,height:844}],['desktop',{width:1366,height:900}]]){
 test(`exclusão durante gravação não apaga a nova carreira — ${dispositivo}`,async({page})=>{
  await page.setViewportSize(viewport);
  await page.goto(URL);
  await preparar(page);
  const resultado=await page.evaluate(async chave=>{
   const api=window.__ajoiaFilaSave;
   const save=nome=>({v:1,c:{nome,universo:{versao:1,temporadas:[nome]}}});
   await api.gravarPersistente(chave,save('Inicial')).pendente;
   const antiga=api.gravarPersistente(chave,save('Antiga')).pendente;
   const exclusao=api.apagarPersistente(chave);
   const nova=api.gravarPersistente(chave,save('Nova')).pendente;
   const resultados=await Promise.all([antiga,exclusao,nova]);
   await api.aguardarSalvamentos();
   return {resultados,marcador:localStorage.getItem(chave),salvo:api.lerPersistente(chave)};
  },CHAVE);
  expect(resultado.resultados).toEqual([false,true,true]);
  expect(resultado.marcador).toBe('{"arquivoMundo":1}');
  expect(resultado.salvo.c.nome).toBe('Nova');
  expect(resultado.salvo.c.universo.temporadas).toEqual(['Nova']);
  await page.reload();
  await preparar(page);
  expect(await page.evaluate(chave=>window.__ajoiaFilaSave.lerPersistente(chave).c,CHAVE)).toEqual(resultado.salvo.c);
 });
}

test('exclusão não ressuscita save pendente nem apaga substituição local',async({page})=>{
 await page.goto(URL);
 await preparar(page);
 const resultado=await page.evaluate(async chave=>{
  const api=window.__ajoiaFilaSave;
  const antigo=()=>api.gravarPersistente(chave,{v:1,c:{nome:'Antiga',universo:{versao:1}}}).pendente;
  const a=antigo();
  const apagar=api.apagarPersistente(chave);
  await Promise.all([a,apagar]);
  const ausente=api.lerPersistente(chave);
  const b=antigo();
  const apagar2=api.apagarPersistente(chave);
  api.gravarPersistente(chave,{v:1,c:{nome:'Nova local'}});
  await Promise.all([b,apagar2]);
  return {ausente,salvo:api.lerPersistente(chave)};
 },CHAVE);
 expect(resultado.ausente).toBeNull();
 expect(resultado.salvo.c.nome).toBe('Nova local');
 await page.reload();
 await preparar(page);
 expect(await page.evaluate(chave=>window.__ajoiaFilaSave.lerPersistente(chave).c.nome,CHAVE)).toBe('Nova local');
});
