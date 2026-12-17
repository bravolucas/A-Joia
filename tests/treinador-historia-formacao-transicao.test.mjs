import test from 'node:test';
import assert from 'node:assert/strict';
import {probabilidadeAposentadoriaHistoria,aposentarAtletaHistoria,candidatosTransicaoHistoria} from '../src/treinador/transicaoAtletaHistoria.js';
import {criarMercadoTecnicosIA,avancarMercadoTecnicosIA} from '../src/treinador/mercadoTecnicosIA.js';
test('aposentadoria por idade, posição e utilização, com sorteio determinístico',()=>{
 const p={id:1,idade:37,ovr:75,posicao:'ATA',profissionalismo:80,clubeNome:'A'};
 assert.equal(probabilidadeAposentadoriaHistoria({...p,idade:29}),0);
 assert.equal(probabilidadeAposentadoriaHistoria({...p,idade:41}),1);
 assert.equal(probabilidadeAposentadoriaHistoria({...p,idade:44,posicao:'GOL'}),1);
 assert.ok(probabilidadeAposentadoriaHistoria({...p,posicao:'GOL'})<probabilidadeAposentadoriaHistoria(p));
 assert.ok(probabilidadeAposentadoriaHistoria(p,{utilizacao:0})>probabilidadeAposentadoriaHistoria(p,{utilizacao:1}));
 assert.equal(aposentarAtletaHistoria(p,{ano:2030}),aposentarAtletaHistoria(p,{ano:2030}));
});
const jogadores=Array.from({length:500},(_,id)=>({id:id+1,nome:'Atleta '+id,idade:38,ovr:75,posicao:'MC',nac:'BRA',aposentado:true,aposentadoriaHistoria:{ano:2030,clube:'A'},carreira:{temporadas:16,jogos:500,titulos:10}}));
test('transições limitadas, estáveis, sem duplicidade nem títulos técnicos herdados',()=>{
 const cs=candidatosTransicaoHistoria([...jogadores,jogadores[0],{...jogadores[1],id:501,voce:true}],2030,'teste');
 assert.ok(cs.some(p=>p.cargo==='treinador'));assert.ok(cs.some(p=>p.cargo!=='treinador'));
 assert.ok(cs.filter(p=>p.cargo==='treinador').length<=8);assert.ok(cs.filter(p=>p.cargo!=='treinador').length<=16);
 assert.equal(new Set(cs.map(p=>p.atletaId)).size,cs.length);assert.ok(cs.every(p=>p.reputacao<=62&&p.anoEntrada===2031&&p.atletaId!==501));
 assert.deepEqual(candidatosTransicaoHistoria(jogadores,2030,'teste'),cs);
 assert.deepEqual(candidatosTransicaoHistoria(jogadores,2031,'teste'),[]);
});
test('novos treinadores entram após a campanha e comissão fica separada',()=>{
 const clubes=[{nome:'A',liga:'brasileirao',elenco:60},{nome:'B',liga:'brasileirao',elenco:55}];
 const mercado=criarMercadoTecnicosIA({clubes,ano:2030,clubeUsuario:'A'}),transicoes=candidatosTransicaoHistoria(jogadores,2030,'teste');
 const r=avancarMercadoTecnicosIA({mercado,clubes,ano:2030,clubeUsuario:'A',transicoes});
 const novos=Object.values(r.tecnicos).filter(p=>p.atletaId!=null);
 assert.equal(novos.length,transicoes.filter(p=>p.cargo==='treinador').length);
 assert.ok(novos.every(p=>p.temporadas===0&&p.titulos===0&&p.idade===38&&p.carreiraJogador.titulos===10));
 assert.equal(r.postos.A.tecnicoId,'usuario');assert.ok(r.candidatosComissaoHistoria.every(p=>p.cargo!=='treinador'&&!r.tecnicos[p.id]));
 assert.equal(avancarMercadoTecnicosIA({mercado:r,clubes,ano:2030,transicoes}),r);
 assert.deepEqual(JSON.parse(JSON.stringify(r)),r);
});
