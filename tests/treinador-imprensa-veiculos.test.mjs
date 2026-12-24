import test from 'node:test';
import assert from 'node:assert/strict';
import {veiculosImprensaTecnico,manchetesImprensaTecnico,responderImprensaHistoria,painelImprensaHistoria} from '../src/treinador/imprensaHistoria.js';
const jogo=(i,gc,gf)=>({partidaId:'p'+i,ano:2030,casa:'Londrina',fora:'Rival'+i,golsCasa:gc,golsFora:gf,competicao:'Série B',escalacao:{clube:'Londrina'}});
const t=(jogos,extra={})=>({modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'Londrina',ano:2030,diretoria:60,torcida:55,fase:'calendario',calendarioRecentes:jogos,...extra});
test('veículos do técnico: vitórias aproximam, derrotas afastam, sensacionalista exagera',()=>{
 const bom=Object.fromEntries(veiculosImprensaTecnico(t([1,2,3,4,5].map(i=>jogo(i,3,0)))).map(v=>[v.id,v.relacao]));
 const ruim=Object.fromEntries(veiculosImprensaTecnico(t([1,2,3,4,5].map(i=>jogo(i,0,3)))).map(v=>[v.id,v.relacao]));
 for(const k of Object.keys(bom))assert.ok(bom[k]>ruim[k],k);
 assert.ok(bom.portal-50>bom.gazeta-50,'sensacionalista sobe mais');assert.ok(50-ruim.portal>50-ruim.gazeta,'e desce mais');
 assert.equal(veiculosImprensaTecnico({...t([]),modalidade:'express'}),null);
});
test('manchetes do técnico por veículo, determinísticas, com placar',()=>{
 const tt=t([jogo(1,2,1),jogo(2,0,0),jogo(3,0,2)]);
 const a=manchetesImprensaTecnico(tt),b=manchetesImprensaTecnico(structuredClone(tt));
 assert.deepEqual(a,b);assert.equal(a.length,3);
 for(const m of a){assert.ok(m.veiculo);assert.ok(m.titulo.includes('Londrina')||m.titulo.includes('Rival'));assert.ok(!/\{|\}/.test(m.titulo));assert.match(m.titulo,/\d × \d/);}
});
test('resposta na coletiva mexe na relação por viés',()=>{
 const tt=t([1,2,3].map(i=>jogo(i,0,2)));
 const p=painelImprensaHistoria(tt);assert.ok(p.entrevista,'crise gera entrevista');
 const antes=Object.fromEntries(veiculosImprensaTecnico(tt).map(v=>[v.id,v.relacao]));
 const c=responderImprensaHistoria({tecnico:tt},'responsabilidade',{clube:'Londrina',ano:2030,id:p.entrevista.id});
 const depois=Object.fromEntries(veiculosImprensaTecnico(c.tecnico).map(v=>[v.id,v.relacao]));
 assert.ok(depois.canal>antes.canal,'assumir a culpa agrada o crítico');assert.ok(depois.portal<antes.portal,'e esvazia o sensacionalista');
});
