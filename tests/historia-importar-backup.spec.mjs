import {test,expect} from '@playwright/test';
import {build} from 'esbuild';
import {criarJogador,VERSAO_RAPIDO} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,prepararElencoTecnico,simularAnoCompletoTecnico} from '../src/treinador/tecnico.js';
const URL='http://127.0.0.1:4173/A-Joia/',CHAVE='ajoia_treinador_v1';
let backup,bundle;
test.beforeAll(async()=>{
 const c=criarJogador({nome:'Auditoria de backup',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'IMPORT-AUD26'});
 let carreira=iniciarCarreiraTecnicoDireta({...c,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 carreira={...carreira,tecnico:{...carreira.tecnico,motorTecnicoVersao:2}};
 const o=carreira.tecnico.opcoesInicio?.[0];if(o)carreira=iniciarNoClubeIdolo(carreira,o.clube);
 backup=JSON.parse(JSON.stringify({v:VERSAO_RAPIDO,etapa:'tecnico',c:prepararElencoTecnico(carreira)}));
 bundle=(await build({entryPoints:['src/simulacao/armazenamentoMundo.js'],bundle:true,write:false,platform:'browser',format:'iife',globalName:'__importacao',logLevel:'silent'})).outputFiles[0].text;
});
test('menu importa carreira real em slot vazio, reabre e bloqueia substituição',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto(URL);
 await page.getByText('Importar backup de treinador História',{exact:true}).click();
 const entrada=page.getByLabel('Arquivo JSON',{exact:true});
 await entrada.setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
 await expect(page.getByText('Destino: Modo Treinador')).toBeVisible();
 await page.getByRole('button',{name:'Confirmar importação em slot vazio'}).click();
 await expect(page.getByText('Backup importado. Recarregue o jogo para continuar a carreira.')).toBeVisible({timeout:60000});
 await page.getByRole('button',{name:'Recarregar e continuar'}).click();
 await expect(page.getByText('Continuar · Auditoria de backup',{exact:true})).toBeVisible();
 await page.addScriptTag({content:bundle});
 const r=await page.evaluate(async chave=>{const api=window.__importacao;await api.prepararArmazenamento();const valor=api.consultarPersistente(chave);let erro;try{await api.importarBackupHistoria(valor);}catch(e){erro=e.message;}return {valor,erro};},CHAVE);
 expect(r.valor).toEqual(backup);expect(r.erro).toContain('destino já contém');
 await page.getByRole('button',{name:/Modo Treinador.*Auditoria de backup/}).click();
 await expect(page.getByRole('region',{name:'Próximas decisões História'})).toBeVisible({timeout:30000});
 await expect(page.getByRole('button',{name:'Acompanhar temporada partida a partida'})).toBeVisible();
});
test('registro órfão existente impede importação sem remover dados',async({page})=>{
 await page.goto(URL);await page.addScriptTag({content:bundle});
 const r=await page.evaluate(async({CHAVE,backup})=>{
  const api=window.__importacao;await api.prepararArmazenamento();await api.gravarPersistente(CHAVE,backup).pendente;localStorage.removeItem(CHAVE);await api.prepararArmazenamento();
  let erro;try{await api.importarBackupHistoria(backup);}catch(e){erro=e.message;}
  return {erro,marcador:localStorage.getItem(CHAVE),diagnostico:api.diagnosticarRecuperacao().find(x=>x.chave===CHAVE)};
 },{CHAVE,backup});
 expect(r.erro).toContain('destino já contém');expect(r.marcador).toBe(null);expect(r.diagnostico.status).toBe('orfao');
});

test('ponto de recuperação real de uma temporada: exportar, falhar ao importar e tentar novamente sem perder dados',async({page})=>{
 test.setTimeout(180000);
 const c=simularAnoCompletoTecnico(backup.c),valor=JSON.parse(JSON.stringify({v:VERSAO_RAPIDO,etapa:'tecnico',c}));
 expect(c.tecnico.ano).toBe(backup.c.tecnico.ano+1);
 expect((c.tecnico.universo||c.universo).anos).toContain(backup.c.tecnico.ano);
 await page.goto(URL);await page.addScriptTag({content:bundle});
 const r=await page.evaluate(async({CHAVE,valor})=>{
  const a=window.__importacao;await a.prepararArmazenamento();await a.gravarPersistente(CHAVE,valor).pendente;
  const ponto=a.listarPontosRecuperacaoHistoria().find(x=>x.chave===CHAVE);
  if(!ponto)throw Error('Ponto real não gerado');
  const exportado=await a.exportarPontoRecuperacaoHistoria(CHAVE);
  const igual=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  const original=igual(exportado,valor);
  // Exclui somente o slot do contexto de teste, após exportar em memória.
  await a.apagarPersistente(CHAVE);
  const add=IDBObjectStore.prototype.add,transaction=IDBDatabase.prototype.transaction;
  let abortou=false,erro=null,ordem=[];
  IDBDatabase.prototype.transaction=function(...args){const tx=transaction.apply(this,args);if(args[1]==='readwrite')tx.addEventListener('abort',()=>{abortou=true;});return tx;};
  IDBObjectStore.prototype.add=function(v,k){ordem.push(String(k));if(k===CHAVE)throw new DOMException('Falha no principal importado','QuotaExceededError');return add.call(this,v,k);};
  try{await a.importarBackupHistoria(exportado);}catch(e){erro=e.message;}finally{IDBObjectStore.prototype.add=add;IDBDatabase.prototype.transaction=transaction;}
  const abortConfirmado=abortou;await a.prepararArmazenamento();
  const vazio=localStorage.getItem(CHAVE)===null&&!a.diagnosticarRecuperacao().some(x=>x.chave===CHAVE);
  // Inspeciona o payload que será realmente entregue ao IndexedDB, sem
  // substituir a gravação ou a leitura. A comparação integral vem abaixo.
  const arquivos=[];
  IDBObjectStore.prototype.add=function(v,k){
   if(k!==CHAVE&&v?.formatoArquivo){
    arquivos.push({formato:v.formatoArquivo,original:v.bytesOriginais,bytes:v.dados instanceof Blob?v.dados.size:v.dados?.byteLength});
   }
   return add.call(this,v,k);
  };
  let resumo;try{resumo=await a.importarBackupHistoria(exportado);}finally{IDBObjectStore.prototype.add=add;}
  await a.prepararArmazenamento();
  const restaurado=igual(a.consultarPersistente(CHAVE),valor);
  return {original,ponto,erro,abortConfirmado,vazio,ordem,resumo,restaurado,arquivos};
 },{CHAVE,valor});
 expect(r.original).toBe(true);expect(r.ponto.ano).toBe(backup.c.tecnico.ano);
 expect(r.ordem.length).toBeGreaterThan(1);expect(r.ordem.at(-1)).toBe(CHAVE);expect(r.erro).toContain('Falha no principal importado');expect(r.abortConfirmado).toBe(true);expect(r.vazio).toBe(true);
 expect(r.resumo.temporadas).toBe(c.tecnico.temporadas.length);expect(r.restaurado).toBe(true);
 expect(r.arquivos.length).toBeGreaterThan(0);
 for(const arq of r.arquivos){expect(arq.formato).toBe('ajoia-universo-gzip-v1');expect(arq.original).toBeGreaterThan(256*1024);expect(arq.bytes).toBeGreaterThan(0);expect(arq.bytes).toBeLessThan(arq.original*.9);}
});
