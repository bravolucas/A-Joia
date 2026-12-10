import test from 'node:test';
import assert from 'node:assert/strict';
import {shortlistContratacoesF8} from '../src/treinador/planejamentoContratacoesF8.js';
import {diagnosticoDiretoriaF9} from '../src/treinador/diagnosticoDiretoriaF9.js';
import {VERSAO_ECONOMIA} from '../src/simulacao/economia.js';
const carreira=()=>({tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'A',ano:2030,diretoria:65,torcida:50,gestao:{clube:'A',ano:2030,saldo:150,tetoSalarial:15,folhaJogadoresHistoria:5,elenco:[],comissao:[]}},mundo:{jogadores:['GOL','LD','ZAG','LE','MC','ATA'].map((posicao,i)=>({id:i+1,nome:'Atleta '+i,clubeNome:'B',posicao,idade:22,ovr:80,potencial:90,economia:VERSAO_ECONOMIA,valor:80,salario:6,contrato:2})),financasClubesV2:{A:{divida:50,ultimoAno:2029}}}});
test('F8: sugestões respeitam orçamento total e não revelam OVR oculto',()=>{
 const c=carreira(),antes=JSON.stringify(c),r=shortlistContratacoesF8(c);
 assert.equal(r.escolhidos.length,1);assert.equal(r.caixaProjetado,70);assert.equal(r.margemSalarialProjetada,4);
 assert.equal(r.escolhidos[0].faixaObservada,null);
 assert.equal(JSON.stringify(c),antes);
 assert.equal(shortlistContratacoesF8({...c,tecnico:{...c.tecnico,modalidade:'express'}}),null);
});
test('F9: diagnóstico distingue margem negativa e informação desconhecida',()=>{
 const c=carreira(),antes=JSON.stringify(c),r=diagnosticoDiretoriaF9(c);
 assert.deepEqual(r.financas,{saldo:150,folha:5,teto:15,margem:10,divida:50,anoBalanco:2029});
 assert.deepEqual(r.alertas,['divida-registrada']);assert.equal(r.meta,null);
 c.tecnico.gestao.folhaJogadoresHistoria=20;
 assert.ok(diagnosticoDiretoriaF9(c).alertas.includes('folha-acima-teto'));
 delete c.tecnico.gestao.folhaJogadoresHistoria;
 assert.equal(diagnosticoDiretoriaF9(c).financas.margem,null);
 assert.equal(diagnosticoDiretoriaF9(JSON.parse(antes)).confianca.diretoria,65);
});
