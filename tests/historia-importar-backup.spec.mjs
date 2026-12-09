import {test,expect} from '@playwright/test';
import {build} from 'esbuild';
import {criarJogador} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,prepararElencoTecnico} from '../src/treinador/tecnico.js';
const URL='http://127.0.0.1:4173/A-Joia/',CHAVE='ajoia_treinador_v1';
let backup,bundle;
test.beforeAll(async()=>{
 const c=criarJogador({nome:'Auditoria de backup',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'IMPORT-AUD26'});
 let carreira=iniciarCarreiraTecnicoDireta({...c,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 carreira={...carreira,tecnico:{...carreira.tecnico,motorTecnicoVersao:2}};
 const o=carreira.tecnico.opcoesInicio?.[0];if(o)carreira=iniciarNoClubeIdolo(carreira,o.clube);
 backup=JSON.parse(JSON.stringify({etapa:'tecnico',c:prepararElencoTecnico(carreira)}));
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
