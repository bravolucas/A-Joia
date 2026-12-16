import test from 'node:test';
import assert from 'node:assert/strict';
import {SAVE_HISTORIA,SAVE_TREINADOR,SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
import {projetarCentralHistoria2} from '../src/jogador/historia2/central.js';
const estado=()=>({v:1,etapa:'calendario',c:{museuId:'id',nome:'Teste',nac:'BRA',posicao:'ATA',idade:20,ano:2030,clubeNome:'A',flags:{baseEscolhida:true},attrs:{passe:65},moral:0,contrato:{clube:'A',papel:'rotacao',restantes:0},jornada:{espacoClubes:{A:{confianca:70}}},temporadas:[{ano:2029,clube:'A',jogos:22,gols:8,assist:2,nota:7}],sondagensEmpresario:[]},card:{ano:2030,jogos:48,gols:30,ligaLances:{jogos:2,gols:0,assist:1}}});
const p=(s,op={})=>projetarCentralHistoria2(s,SAVE_HISTORIA,{preview:true,ovr:72,...op});
test('prévia desligada por padrão e isolamento dos outros modos',()=>{
 const s=estado();assert.equal(projetarCentralHistoria2(s,SAVE_HISTORIA),null);
 for(const chave of [SAVE_TREINADOR,SAVE_EXPRESS_ANUAL])assert.equal(projetarCentralHistoria2(s,chave,{preview:true}),null);
 for(const etapa of ['criacao','fim','tecnico','negociacao','fechamento'])assert.equal(p({...s,etapa}),null);
 assert.equal(p({...s,c:{...s.c,flags:{}}}),null);
 assert.equal(p({...s,c:{...s.c,tecnico:{}}}),null);
});
test('usa somente acumuladores de liga confirmados, não projeções anuais',()=>{
 const s=estado(),antes=JSON.stringify(s),m=p(s,{proximo:{tipo:'liga',adversario:'B',rodada:3}});
 assert.deepEqual(m.ligaConfirmada,{jogos:2,gols:0,assistencias:1});
 assert.equal(m.temporadaAnterior.gols,8);assert.equal(m.atleta.moral,0);assert.equal(m.atleta.ovr,72);
 assert.equal(m.agenda.adversario,'B');assert.equal(m.agenda.rodada,3);
 assert.equal(JSON.stringify(s),antes);
});
test('card antigo ou etapa entre temporadas não vira agenda/estatística atual',()=>{
 const s=estado();s.card.ano=2029;
 assert.equal(p(s,{proximo:{tipo:'liga'}}).agenda,null);assert.equal(p(s).ligaConfirmada,null);
 s.card.ano=2030;s.etapa='evento';assert.equal(p(s,{proximo:{tipo:'liga'}}).agenda,null);
 assert.equal(p(s).proxima,'Preparar temporada');
});
test('mensagens comprovadas, deduplicadas por ano e clube',()=>{
 const s=estado();s.etapa='evento';s.evento={titulo:'Oferta',id:'oferta'};
 s.c.sondagensEmpresario=[{ano:2030,clube:'B',status:'aguardando',texto:'Contato enviado'},{ano:2030,clube:'B',status:'aguardando'},{ano:2029,clube:'C',status:'positivo'}];
 const m=p(s);assert.equal(m.totalMensagens,3);
 assert.deepEqual(m.mensagens.map(x=>x.titulo),['Decisão em aberto','Empresário · B','Contrato encerrado']);
});
test('empréstimo não confunde clube atual, titularidade contratual e projeção',()=>{
 const s=estado();s.c.emprestimo={destino:'B'};const m=p(s);
 assert.equal(m.atleta.clube,'B');assert.equal(m.atleta.confianca,null);
 assert.equal(m.contrato.clube,'A');assert.equal(m.contrato.papel,'Rotação');
});
test('sem dados, não inventa valores ou partidas',()=>{
 const s=estado();delete s.card.ligaLances;s.c.temporadas=[];delete s.c.moral;
 const m=p(s,{ovr:undefined});assert.equal(m.atleta.ovr,null);assert.equal(m.atleta.moral,null);
 assert.equal(m.ligaConfirmada,null);assert.equal(m.temporadaAnterior,null);assert.equal(m.agenda,null);
});
