import test from 'node:test';
import assert from 'node:assert/strict';
import {IDBFactory} from 'fake-indexeddb';
import {abrirPersistenciaSegmentadaHistoria} from '../src/simulacao/persistenciaSegmentadaHistoria.js';
import {migrarBackupSegmentadoHistoria,lerBackupSegmentadoHistoria} from '../src/simulacao/migracaoSegmentadaHistoria.js';
const universo=()=>({versao:1,anos:[2026],edicoes:[{ano:2026,nome:'Liga',jogos:[{casa:'A',fora:'B',golsCasa:3,golsFora:1}]}],clubes:{A:{historico:[2026]}},atletas:{j:{historico:[2026]}}});
function backup(origem='treinador-independente'){
 const u=universo();
 return {v:1,etapa:'tecnico',c:{nome:'Teste',codigo:'ABC123',attrs:{ataque:50},temporadas:[],universo:u,tecnico:{modalidade:'historia',motorTecnicoVersao:2,origem,ano:2027,anoInicio:2026,temporadas:[{ano:2026}],universo:u,fase:'resultado'},mundo:{jogadores:[{id:'j',nome:'Jogador'}]}}};
}
const abrir=()=>abrirPersistenciaSegmentadaHistoria({indexedDB:new IDBFactory()});
function transacao(db,acao){return new Promise((resolve,reject)=>{const tx=db.transaction('segmentos','readwrite'),s=tx.objectStore('segmentos');acao(s);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error??Error('abortada'));});}
function chaves(db){return new Promise((ok,no)=>{const tx=db.transaction('segmentos'),r=tx.objectStore('segmentos').getAllKeys();tx.oncomplete=()=>ok(r.result);tx.onabort=()=>no(tx.error);});}
test('copia backup completo e preserva fonte e ordem, deduplicando universo compartilhado',async()=>{
 const db=await abrir(),v=backup(),antes=JSON.stringify(v);
 const m=await migrarBackupSegmentadoHistoria(db,'A',v);
 assert.equal(m.universos,1);assert.equal(m.referencias,2);assert.equal(m.verificado,true);
 const l=await lerBackupSegmentadoHistoria(db,'A');
 assert.equal(JSON.stringify(l.valor),antes);assert.equal(JSON.stringify(v),antes);
 assert.equal(l.valor.c.universo,l.valor.c.tecnico.universo);
 assert.equal(await lerBackupSegmentadoHistoria(db,'B'),null);
 await assert.rejects(migrarBackupSegmentadoHistoria(db,'A',v),/destino já contém/);db.close();
});
test('preserva universos diferentes na carreira de jogador para treinador',async()=>{
 const db=await abrir(),v=backup('historia-jogador');v.c.tecnico.universo=universo();v.c.tecnico.universo.edicoes[0].nome='Copa';
 const m=await migrarBackupSegmentadoHistoria(db,'B',v);
 assert.equal(m.universos,2);assert.deepEqual((await lerBackupSegmentadoHistoria(db,'B')).valor,v);db.close();
});
test('não publica backup parcial se um universo falhar; original continua intacto',async()=>{
 const db=await abrir(),v=backup();v.c.universo={...universo(),edicoes:[{nome:'Inválida'}]};const antes=JSON.stringify(v);
 await assert.rejects(migrarBackupSegmentadoHistoria(db,'C',v),/edição sem ano válido/);
 assert.equal(await lerBackupSegmentadoHistoria(db,'C'),null);assert.equal(JSON.stringify(v),antes);assert.deepEqual(await chaves(db),[]);db.close();
});
test('concorrência não sobrescreve manifesto existente',async()=>{
 const db=await abrir(),a=backup(),b=backup();b.c.codigo='OUTRO';
 const r=await Promise.allSettled([migrarBackupSegmentadoHistoria(db,'A',a),migrarBackupSegmentadoHistoria(db,'A',b)]);
 assert.equal(r.filter(x=>x.status==='fulfilled').length,1);
 const resultado=(await lerBackupSegmentadoHistoria(db,'A')).valor;
 assert.ok([a.c.codigo,b.c.codigo].includes(resultado.c.codigo));
 assert.deepEqual(resultado,resultado.c.codigo===a.c.codigo?a:b);
 const ks=await chaves(db),lotes=new Set(ks.filter(k=>typeof k[0]==='string'&&k[0].startsWith('migracao:')).map(k=>k[0].split(':').slice(0,2).join(':')));assert.equal(lotes.size,1);db.close();
});
test('recusa backup incompatível e detecta corrupção das referências do manifesto',async()=>{
 const db=await abrir(),v=backup();const inv=backup();inv.c.tecnico.motorTecnicoVersao=1;
 await assert.rejects(migrarBackupSegmentadoHistoria(db,'A',inv),/somente para História V2/);
 await migrarBackupSegmentadoHistoria(db,'A',v);
 await transacao(db,s=>{const r=s.get(['A','backup-migrado']);r.onsuccess=()=>{const m=r.result;m.refs[0].campos.reverse();s.put(m,['A','backup-migrado']);};});
 await assert.rejects(lerBackupSegmentadoHistoria(db,'A'),/Integridade histórica divergente/);db.close();
});
