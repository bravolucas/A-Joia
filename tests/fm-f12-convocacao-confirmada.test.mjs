import test from 'node:test';
import {simularTemporadaTecnico,QUANTIDADE_DECISOES_TECNICO} from '../src/treinador/tecnico.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import assert from 'node:assert/strict';
import {agirPreliminarF12,lerPreliminarF12} from '../src/treinador/listaPreliminarF12.js';
import {atualizarSelecoesDinamicasV2} from '../src/treinador/selecoesDinamicasV2.js';
import {aplicarConvocacaoConfirmadaF12} from '../src/treinador/convocacaoConfirmadaF12.js';
const catalogo=[{nac:'BRA',nome:'Brasil',elenco:80},{nac:'ARG',nome:'Argentina',elenco:82}];
const j=(id,posicao,ovr=70,nac='BRA')=>({id,nome:'Atleta '+id,nac,clubeNome:'A',posicao,ovr,idade:24});
const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'selecao',selecao:'BRA',ano:2030,fase:'pretemporada'},mundo:{jogadores:[...Array.from({length:4},(_,i)=>j(i+1,'GOL')),...Array.from({length:12},(_,i)=>j(i+10,'ZAG')),...Array.from({length:12},(_,i)=>j(i+30,'MC')),...Array.from({length:12},(_,i)=>j(i+50,'ATA')),j(80,'ATA',99,'ARG')]}};
const agir=(c,tipo,id)=>agirPreliminarF12(c,{nac:'BRA',ano:2030,tipo,id});
const estado=atualizarSelecoesDinamicasV2({jogadores:c.mundo.jogadores,catalogo,ano:2030});
test('F12 confirmação manual aplica lista real e preserva os demais países',()=>{
 let x=agir(c,'preencher');const removido=lerPreliminarF12(x).principal.find(id=>id==='10');
 x=agir(x,'remover',removido);x=agir(x,'principal','21');
 assert.equal(aplicarConvocacaoConfirmadaF12(x,estado,catalogo),estado);
 x=agir(x,'confirmar');assert.equal(lerPreliminarF12(x).confirmada,true);
 const antes=JSON.stringify(estado),y=aplicarConvocacaoConfirmadaF12(JSON.parse(JSON.stringify(x)),estado,catalogo);
 assert.equal(y.selecoes.BRA.origemConvocacao,'manual');assert.equal(y.selecoes.BRA.convocados.length,26);
 assert.equal(y.selecoes.BRA.convocados.some(p=>p.id===10),false);assert.equal(y.selecoes.BRA.convocados.some(p=>p.id===21),true);
 assert.equal(y.selecoes.ARG,estado.selecoes.ARG);assert.equal(JSON.stringify(estado),antes);assert.equal(y.historico.at(-1).ranking,y.ranking);
 assert.equal(aplicarConvocacaoConfirmadaF12(agir(x,'cancelar-confirmacao'),estado,catalogo),estado);
});
test('F12 revalida convocação e impede uso de lista inválida sem sorteio',()=>{
 assert.equal(agir(c,'confirmar'),c);
 const x=agir(agir(c,'preencher'),'confirmar'),id=lerPreliminarF12(x).principal[0];
 const y={...x,mundo:{jogadores:x.mundo.jogadores.map(p=>String(p.id)===id?{...p,suspenso:true}:p)}};
 assert.throws(()=>aplicarConvocacaoConfirmadaF12(y,estado,catalogo),/Revise a convocação/);
 assert.equal(lerPreliminarF12(agir(x,'remover',id)).confirmada,false);
 const z={...x,tecnico:{...x.tecnico,ano:2031}};assert.equal(aplicarConvocacaoConfirmadaF12(z,estado,catalogo),estado);
 assert.equal(aplicarConvocacaoConfirmadaF12({...x,tecnico:{...x.tecnico,modalidade:'express'}},estado,catalogo),estado);
});

test('F12 fluxo integrado: inicia Mundial com lista manual e preserva convocação no save',()=>{
 const base={...structuredClone(c),nome:'Teste F12',idade:45,ano:2030,tecnico:{
  ...c.tecnico,clube:'Brasil',liga:'selecao:CONMEBOL',elenco:90,reputacao:85,diretoria:60,torcida:55,
  titulos:0,vitorias:0,empates:0,derrotas:0,temporadas:[],
  decisoes:Array.from({length:QUANTIDADE_DECISOES_TECNICO},()=>({carta:'auditoria',opcao:'neutra'})),
  classificacaoSelecao:{nac:'BRA',copa:2030,classificado:true}
 }};
 let x=agir(base,'preencher');x=agir(x,'remover','10');x=agir(x,'principal','21');x=agir(x,'confirmar');
 const antes=JSON.stringify(x),ids=lerPreliminarF12(x).principal;
 const iniciado=simularTemporadaTecnico(JSON.parse(antes),geradorTecnico('F12-Mundial'),{copasInterativas:true});
 const salvo=JSON.parse(JSON.stringify(iniciado)),a=salvo.tecnico.temporadas.at(-1);
 assert.equal(a.origemConvocacao,'manual');
 assert.deepEqual(a.convocadosSelecao.map(p=>String(p.id)),ids);
 assert.ok(salvo.tecnico.copasEmJogo.campeonatos.some(cp=>cp.nome==='Copa do Mundo'));
 assert.equal(salvo.tecnico.ano,2031);
 assert.equal(JSON.stringify(x),antes);
 const suspenso={...x,mundo:{...x.mundo,jogadores:x.mundo.jogadores.map(p=>String(p.id)===ids[0]?{...p,suspenso:true}:p)}};
 const antesErro=JSON.stringify(suspenso);
 assert.throws(()=>simularTemporadaTecnico(suspenso,()=>{throw Error('RNG não deveria ser chamado');},{copasInterativas:true}),/Revise a convocação/);
 assert.equal(JSON.stringify(suspenso),antesErro);
});
