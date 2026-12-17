import test from 'node:test';
import assert from 'node:assert/strict';
import {clubeApresentacaoDiamond} from '../src/comum/diamond/apresentacaoTreinadorDiamond.js';
const base={modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'Londrina',ano:2030,fase:'pretemporada',clubeInicialEscolhido:true,temporadas:[]};
test('primeiro clube confirmado e visualização sem modificar save',()=>{
 const antes=JSON.stringify(base);
 assert.equal(clubeApresentacaoDiamond(base),'Londrina');
 assert.equal(JSON.stringify(base),antes);
 assert.equal(clubeApresentacaoDiamond({...base,clubeInicialEscolhido:false}),null);
});
test('identidade acompanha contratação efetiva e não proposta ou negociação recusada',()=>{
 const t={...base,fase:'resultado',ano:2031,temporadas:[{ano:2030,clube:'Londrina'}],clube:'Lens',contratacoesHistoria:[{ano:2031,clube:'Lens',tipoEquipe:'clube'}]};
 assert.equal(clubeApresentacaoDiamond(t),'Lens');
 assert.equal(clubeApresentacaoDiamond(JSON.parse(JSON.stringify(t))),'Lens');
 const novo={...t,clube:'Milan',contratacoesHistoria:[...t.contratacoesHistoria,{ano:2031,clube:'Milan',tipoEquipe:'clube'}]};
 assert.equal(clubeApresentacaoDiamond(novo),'Milan');
 assert.equal(clubeApresentacaoDiamond({...t,clube:'Milan',ultimaNegociacao:{clube:'Milan',aceita:false}}),null);
 assert.equal(clubeApresentacaoDiamond({...t,ano:2032}),null);
 assert.equal(clubeApresentacaoDiamond({...t,fase:'pretemporada',temporadas:[...t.temporadas,{ano:2031,clube:'Lens'}]}),null);
});
test('não exibir em campanha ativa, Express, seleção, desemprego ou aposentadoria',()=>{
 for(const alterado of [{modalidade:'express'},{modoTreinadorRapido:true},{motorTecnicoVersao:1},{tipoEquipe:'selecao'},{desempregado:true},{demitido:true},{aposentado:true},{clube:null},{fase:'calendario'},{andamento:{jogos:1}},{andamento:{rodadas:1}},{temporadaPausada:{}},{copasEmJogo:{}},{finaisPendentes:[{}]}])assert.equal(clubeApresentacaoDiamond({...base,...alterado}),null);
});
