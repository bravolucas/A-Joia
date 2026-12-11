import test from 'node:test';
import assert from 'node:assert/strict';
import {negociarElencoTecnico} from '../src/treinador/mercadoTecnico.js';
import {historicoMandatosF7,registrarMandatoF7,LIMITE_HISTORICO_MANDATOS_F7} from '../src/treinador/historicoMandatosF7.js';
const comissao=[{id:'olheiro',profissionalId:'p9',nome:'Zé Olheiro',ano:2030,salario:1},{id:'auxiliar',profissionalId:'p3',nome:'Tita',ano:2030,salario:1},{id:'preparador',profissionalId:'p4',nome:'Moraci',ano:2030,salario:1}];
const carreira=()=>({tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'A',ano:2030,fase:'calendario',gestao:{clube:'A',ano:2030,saldo:0,elenco:[],movimentos:[],comissao}},mundo:{jogadores:[]}});
const ctx={clube:'A',ano:2030};
test('F7.3: delegar, ajustar e revogar ficam registrados com responsável e temporada',()=>{
 let c=carreira();
 c=negociarElencoTecnico(c,'delegacao-scouting-historia','olheiro',{...ctx,limite:2});
 c=negociarElencoTecnico(c,'delegacao-scouting-historia','olheiro',{...ctx,limite:4});
 c=negociarElencoTecnico(c,'delegacao-treino-historia','preparador',ctx);
 c=negociarElencoTecnico(c,'delegacao-scouting-historia','manual',ctx);
 // Repetir o mesmo estado não cria registro novo.
 c=negociarElencoTecnico(c,'delegacao-scouting-historia','manual',ctx);
 const h=historicoMandatosF7(c.tecnico);
 assert.deepEqual(h.map(r=>[r.area,r.acao,r.responsavel]),[['scouting','revogado','Zé Olheiro'],['treino','delegado','Moraci'],['scouting','ajustado','Zé Olheiro'],['scouting','delegado','Zé Olheiro']]);
 assert.equal(h[2].limite,4);assert.equal(h[0].ano,2030);assert.equal(h[0].clube,'A');
 assert.equal(c.tecnico.delegacaoScoutingHistoria,null);
});
test('F7.3: falha de configuração não registra nada e o histórico tem teto',()=>{
 const c=carreira();
 const r=negociarElencoTecnico({...c,tecnico:{...c.tecnico,ano:2031}},'delegacao-trocas-historia','auxiliar',ctx);
 assert.equal(r.tecnico.historicoMandatosF7,undefined);
 let t=c.tecnico;
 for(let i=0;i<LIMITE_HISTORICO_MANDATOS_F7+5;i++){const on={...t,delegacaoTrocasHistoria:{versao:1,clube:'A',ano:2030,responsavel:'p3',politica:'desgaste-prudente'}};t=registrarMandatoF7(t,on,'trocas');const off={...t,delegacaoTrocasHistoria:null};t=registrarMandatoF7(t,off,'trocas');}
 assert.equal(t.historicoMandatosF7.length,LIMITE_HISTORICO_MANDATOS_F7);
});
test('F7.3: coletiva delegada é respondida pelo auxiliar com prudência e marcada',async()=>{
 const {responderImprensaDelegadaHistoria,painelImprensaHistoria}=await import('../src/treinador/imprensaHistoria.js');
 const derrota=i=>({partidaId:'p'+i,ano:2030,casa:'A',fora:'B'+i,golsCasa:0,golsFora:2,competicao:'Liga',data:i,escalacao:{clube:'A'}});
 let c=carreira();
 c={...c,tecnico:{...c.tecnico,torcida:50,moral:50,calendarioRecentes:[derrota(3),derrota(2),derrota(1)]}};
 assert.equal(painelImprensaHistoria(c.tecnico).entrevista.tema,'crise');
 // Sem mandato, nada muda.
 assert.strictEqual(responderImprensaDelegadaHistoria(c.tecnico),c.tecnico);
 c=negociarElencoTecnico(c,'delegacao-imprensa-historia','auxiliar',ctx);
 const t=responderImprensaDelegadaHistoria(c.tecnico),r=t.imprensaHistoria.respostas[0];
 assert.deepEqual([r.opcao,r.por,r.responsavel,r.id],['responsabilidade','auxiliar','Tita','p3']);
 assert.equal(t.torcida,52);
 // A mesma entrevista não é respondida duas vezes.
 assert.strictEqual(responderImprensaDelegadaHistoria(t),t);
 assert.equal(historicoMandatosF7(c.tecnico)[0].area,'imprensa');
 const revogado=negociarElencoTecnico(c,'delegacao-imprensa-historia','manual',ctx);
 assert.strictEqual(responderImprensaDelegadaHistoria(revogado.tecnico),revogado.tecnico);
});
