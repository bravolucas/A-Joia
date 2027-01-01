import test from 'node:test';
import assert from 'node:assert/strict';
import {projetarComunicados,projetarConversas} from '../src/jogador/mensagensCarreira.js';
test('somente registros existentes, sem alterar o save',()=>{
 const estado={etapa:'evento',c:{ano:2026,contrato:{restantes:1},sondagensEmpresario:[{ano:2025,clube:'A',status:'aguardando'},{ano:2026,clube:'B',status:'aguardando'}]},evento:{id:'oferta',titulo:'Proposta'}};
 const antes=JSON.stringify(estado);const p=projetarComunicados(estado);assert.deepEqual(p.mensagens.map(x=>x.titulo),['Decisão em aberto','Empresário · B']);assert.equal(p.totalMensagens,2);assert.equal(JSON.stringify(estado),antes);
 estado.resultado='Registrado';assert.equal(projetarComunicados(estado).mensagens[0].id,'resultado');
});
test('conversas preservam remetente, texto e ano; nenhuma é inventada',()=>{
 assert.deepEqual(projetarConversas(null),[]);
 const c={ano:2030,jornada:{mensagens:[{de:'Família',texto:'Olá'},{de:'',texto:'inválida'}]}};
 const antes=JSON.stringify(c);assert.deepEqual(projetarConversas(c),[{id:'["jornada",2030,0]',de:'Família',texto:'Olá',ano:2030,ficticio:false}]);assert.equal(JSON.stringify(c),antes);
 assert.deepEqual(projetarConversas(null,{treinador:'Rui',fala:'Treino amanhã'})[0],{id:'conversa-tecnico',de:'Rui',texto:'Treino amanhã',ano:null,treinador:true});
});
test('desafio da temporada sem resposta aparece como decisão em aberto',()=>{
 const c={ano:2030,desafioAno:2029,flags:{baseEscolhida:true}},estado={etapa:'evento',c};
 assert.equal(projetarComunicados(estado).mensagens[0].descricao,'Desafio da temporada');
 assert.equal(projetarComunicados({...estado,c:{...c,desafioAno:2030}}).totalMensagens,0);
 assert.equal(projetarComunicados({...estado,desafioResultado:{}}).totalMensagens,0);
});
