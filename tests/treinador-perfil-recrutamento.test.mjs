import test from 'node:test';
import assert from 'node:assert/strict';
import {perfilInstitucionalClube,afinidadeRecrutamentoInstitucional} from '../src/treinador/perfilInstitucional.js';
import {notaSugestaoMercadoHistoria} from '../src/simulacao/elencoUnificado.js';
test('perfil de recrutamento orienta sem substituir qualidade técnica',()=>{
 const clube='Londrina',idade=perfilInstitucionalClube(clube).idadeAlvo,g={clube,forcaMercado:75};
 assert.equal(afinidadeRecrutamentoInstitucional(clube,idade).adequacao,'alta');
 assert.equal(afinidadeRecrutamentoInstitucional(clube,idade+7).adequacao,'baixa');
 assert.equal(afinidadeRecrutamentoInstitucional(clube,undefined).adequacao,'desconhecida');
 assert.ok(notaSugestaoMercadoHistoria({ovr:75,idade},g)<notaSugestaoMercadoHistoria({ovr:75,idade:idade+7},g));
 assert.ok(notaSugestaoMercadoHistoria({ovr:75,idade:idade+7},g)<notaSugestaoMercadoHistoria({ovr:80,idade},g));
});
