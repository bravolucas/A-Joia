import test from 'node:test';
import assert from 'node:assert/strict';
import * as leve from '../src/museu/leituraMuseu.js';
import * as completo from '../src/museu/museu.js';

test('núcleo de leitura mantém a API anterior por identidade',()=>{
 for(const k of ['CHAVE_MUSEU','museuVazio','validarMuseu','lerMuseu'])assert.equal(leve[k],completo[k]);
});
test('leitura leve conserva conquistas válidas e não escreve no armazenamento',()=>{
 const colecao=leve.museuVazio();
 colecao.feitos['memoria-contrato']={nome:'Primeiro contrato',fontes:{'rapido:teste':{quantidade:1,atleta:'João',papel:'Jogador',ano:2026},invalida:{quantidade:1}}};
 const storage={getItem:k=>k===leve.CHAVE_MUSEU?JSON.stringify(colecao):null,setItem:()=>{throw Error('Leitura não deve gravar');}};
 const r=leve.lerMuseu(storage);
 assert.equal(r.feitos['memoria-contrato'].fontes['rapido:teste'].atleta,'João');
 assert.equal(Object.keys(r.feitos['memoria-contrato'].fontes).length,1);
 assert.deepEqual(leve.lerMuseu({getItem:()=>'{'}),leve.museuVazio());
});
