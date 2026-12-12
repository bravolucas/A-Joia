// O arquivo histórico (universo) é gravado em registro próprio; o principal guarda só a referência.
import test from 'node:test';
import assert from 'node:assert/strict';
import {_arquivoSeparado} from '../src/simulacao/armazenamentoMundo.js';
const {separarArquivos,hidratar,ehMarcador}=_arquivoSeparado;

const universo={versao:1,atletas:{a:{id:'a'}},edicoes:[{ano:2026}]};
const save=()=>({v:1,etapa:'evento',c:{nome:'X',ano:2030,universo,tecnico:{universo,ano:2030},mundo:{jogadores:[{id:1}]}}});

test('registro principal troca o universo por referência e não altera o estado do jogo',()=>{
 const s=save();
 const {registro,arquivos}=separarArquivos('ajoia_rapido_v1',s);
 assert.ok(ehMarcador(registro.c.universo));
 assert.ok(ehMarcador(registro.c.tecnico.universo));
 assert.equal(registro.c.universo.arquivoSeparado,registro.c.tecnico.universo.arquivoSeparado,'mesmo arquivo gravado uma vez');
 assert.equal(arquivos.size,1);
 assert.equal(s.c.universo,universo,'o snapshot do jogo continua com o arquivo');
 assert.equal(registro.c.mundo,s.c.mundo,'o resto é compartilhado, sem cópia');
});

test('ler junta o arquivo de volta; sem o arquivo, o save é tratado como ilegível',()=>{
 const {registro,arquivos}=separarArquivos('ajoia_rapido_v1',save());
 const lido=structuredClone(registro);
 assert.equal(hidratar(lido,new Map([...arquivos].map(([k,u])=>[k,structuredClone(u)]))),true);
 assert.deepEqual(lido.c.universo,universo);assert.deepEqual(lido.c.tecnico.universo,universo);
 assert.equal(hidratar(structuredClone(registro),new Map()),false);
});

test('save antigo com o arquivo embutido continua válido',()=>{
 const antigo=save();assert.equal(hidratar(antigo,new Map()),true);assert.equal(antigo.c.universo,universo);
});

test('modo completo (carreira) e saves sem arquivo',()=>{
 const {registro,arquivos}=separarArquivos('ajoia_save_auto',{carreira:{universo},temporadas:[]});
 assert.ok(ehMarcador(registro.carreira.universo));assert.equal([...arquivos.keys()][0],'ajoia_save_auto::carreira.universo');
 const semArquivo={v:1,c:{nome:'Y'}};assert.equal(separarArquivos('k',semArquivo).registro,semArquivo);
});

// Temporadas encerradas do treinador também vão para registros próprios.
const {ehMarcadorTemporada}=_arquivoSeparado;
const comTemporadas=n=>({v:1,c:{nome:'T',universo,tecnico:{universo,ano:2030,temporadas:Array.from({length:n},(_,i)=>({ano:2026+i,confrontos:[{a:i}]}))}}});

test('temporadas encerradas viram referências; as duas últimas ficam no principal',()=>{
 const s=comTemporadas(5);
 const {registro,temporadas}=separarArquivos('ajoia_rapido_v1',s);
 const lista=registro.c.tecnico.temporadas;
 assert.equal(lista.length,5);
 assert.deepEqual(lista.slice(0,3).map(ehMarcadorTemporada),[true,true,true]);
 assert.deepEqual(lista.slice(3),s.c.tecnico.temporadas.slice(3));
 assert.equal(temporadas.size,3);
 assert.equal(temporadas.get('ajoia_rapido_v1::c.tecnico.temporadas.0'),s.c.tecnico.temporadas[0],'o registro é o próprio objeto do snapshot');
 assert.equal(s.c.tecnico.temporadas[0].ano,2026,'o snapshot do jogo não muda');
 assert.ok(ehMarcador(registro.c.tecnico.universo),'o universo continua separado');
});

test('ler junta as temporadas; faltando uma, o save é ilegível; outro save é recusado',()=>{
 const s=comTemporadas(4);
 const {registro,arquivos,temporadas}=separarArquivos('ajoia_rapido_v1',s);
 const todos=new Map([...arquivos,...temporadas].map(([k,v])=>[k,structuredClone(v)]));
 const lido=structuredClone(registro);
 assert.equal(hidratar(lido,todos,'ajoia_rapido_v1'),true);
 assert.deepEqual(lido.c.tecnico.temporadas,s.c.tecnico.temporadas);
 const falta=new Map(todos);falta.delete('ajoia_rapido_v1::c.tecnico.temporadas.1');
 assert.equal(hidratar(structuredClone(registro),falta,'ajoia_rapido_v1'),false);
 assert.equal(hidratar(structuredClone(registro),todos,'ajoia_save_auto'),false);
});

test('carreira curta e saves antigos com temporadas embutidas',()=>{
 const curta=comTemporadas(2);
 const {registro,temporadas}=separarArquivos('k',curta);
 assert.equal(temporadas.size,0);assert.equal(registro.c.tecnico.temporadas,curta.c.tecnico.temporadas);
 const antigo=comTemporadas(6);assert.equal(hidratar(antigo,new Map()),true);assert.equal(antigo.c.tecnico.temporadas.length,6);
});
