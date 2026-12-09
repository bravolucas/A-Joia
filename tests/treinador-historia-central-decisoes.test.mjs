import test from 'node:test';
import assert from 'node:assert/strict';
import {centralDecisoesHistoria,rotaDecisaoHistoria} from '../src/treinador/centralDecisoesHistoria.js';
const t={modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'Londrina',fase:'calendario'};
const compromisso={tipo:'liga',adversario:{nome:'Santos'},rodada:15};
const janela={aberta:false,janelaIntermediariaHabilitada:true,rotulo:'Janela intermediária',motivo:'Operações limitadas'};
test('ordem prioriza sessão ativa, resultado, janela e próximo jogo',()=>{
 assert.equal(centralDecisoesHistoria({...t,partidaManualHistoria:{}},{janela,compromisso}).principal.id,'retomar');
 assert.equal(centralDecisoesHistoria({...t,resultadoLigaPendente:true},{janela,compromisso}).principal.id,'resultado');
 assert.equal(centralDecisoesHistoria(t,{janela,compromisso}).principal.destino,'transferencias');
 assert.equal(centralDecisoesHistoria(t,{compromisso}).principal.titulo,'Próximo compromisso: Santos');
 assert.equal(centralDecisoesHistoria(t,{compromisso:{tipo:'liga',adversario:{folga:true}}}).principal.id,'folga');
 assert.equal(centralDecisoesHistoria(t,{compromisso:{tipo:'copa',decisao:{adversario:'Milan'},campanha:{nome:'Copa'}}}).principal.titulo,'Próximo compromisso: Milan');
});
test('alertas são acionáveis, sem duplicação e sem dados inventados',()=>{
 const antes=JSON.stringify(t),r=centralDecisoesHistoria(t,{compromisso,desfalques:2});
 assert.deepEqual(r.alertas.map(a=>a.id),['medico']);assert.equal(r.alertas[0].destino,'decisao');
 assert.equal(centralDecisoesHistoria(t,{compromisso}).alertas.length,0);
 assert.equal(centralDecisoesHistoria(t,{janela,desfalques:1}).alertas.some(a=>a.id==='mercado'),false);
 assert.equal(centralDecisoesHistoria({...t,tipoEquipe:'selecao'},{janela:null,desfalques:2}).alertas.length,0);
 assert.equal(JSON.stringify(t),antes);
 assert.deepEqual(centralDecisoesHistoria(JSON.parse(antes),{compromisso,desfalques:2}),r);
});
test('primeira entrada, desemprego, encerramento e isolamento de modos',()=>{
 assert.equal(centralDecisoesHistoria({...t,clube:null},{primeira:true}).principal.id,'emprego');
 assert.equal(centralDecisoesHistoria({...t,desempregado:true},{janela,desfalques:5}).alertas.length,0);
 assert.equal(centralDecisoesHistoria(t,{encerrada:true}),null);
 for(const x of [{...t,modalidade:'express'},{...t,motorTecnicoVersao:1},null])assert.equal(centralDecisoesHistoria(x),null);
 assert.equal(centralDecisoesHistoria({...t,fase:'pretemporada'}).principal.id,'preparacao');
});

test('central respeita liga anterior à copa, marcadores e rodadas externas',()=>{
 const comCopa={...t,copasEmJogo:{pausa:{id:'metade'}}};
 assert.equal(centralDecisoesHistoria(comCopa,{compromisso}).principal.id,'partida');
 assert.equal(rotaDecisaoHistoria(comCopa,compromisso),'liga');
 assert.equal(rotaDecisaoHistoria(comCopa,{tipo:'liga',adversario:{folga:true}}),'calendario');
 assert.equal(rotaDecisaoHistoria(comCopa,{...compromisso,automatica:true}),'calendario');
 const marco={tipo:'marco',marco:{id:'metade'}};
 assert.equal(centralDecisoesHistoria(comCopa,{compromisso:marco}).principal.id,'marco');
 assert.equal(rotaDecisaoHistoria(comCopa,marco),'marco');
 const copa={tipo:'copa',campanha:{nome:'Libertadores',gruposSincronizadosHistoria:1,pendenteIA:{ordem:['A','B']}}};
 assert.equal(centralDecisoesHistoria(comCopa,{compromisso:copa}).principal.id,'copa-ia');
 assert.equal(rotaDecisaoHistoria(comCopa,copa),'copa');
 assert.equal(rotaDecisaoHistoria({...comCopa,resultadoLigaPendente:{}},copa),'liga');
 assert.equal(rotaDecisaoHistoria({...comCopa,partidaManualHistoria:{tipo:'copa'}},compromisso),'copa');
 assert.equal(rotaDecisaoHistoria({...comCopa,modalidade:'express'},compromisso),'copa');
});
