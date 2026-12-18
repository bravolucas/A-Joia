import test from 'node:test';
import assert from 'node:assert/strict';
import {selecionarProjetosTecnico,perfilMercadoTecnico,reputacaoAposTemporadaTecnico,avaliarTemporadaMercado} from '../src/treinador/mercadoProfissionalV2.js';
const clubes=[{nome:'Londrina',liga:'brasileirao',forca:61},{nome:'Clube B',liga:'serieB',forca:64},{nome:'Clube C',liga:'serieB',forca:70},{nome:'Santos',liga:'brasileirao',forca:74},{nome:'Benfica',liga:'portugal',forca:84},{nome:'Guingamp',liga:'franca',forca:72},{nome:'Lyon',liga:'franca',forca:82},{nome:'Milan',liga:'italia',forca:86},{nome:'Liverpool',liga:'inglaterra',forca:91}];
const ofertas=t=>selecionarProjetosTecnico({tecnico:t,clubes,referencia:clubes.find(c=>c.nome===t.clube),rng:()=>.5});
test('Londrina campeão da Série B recebe projetos superiores na elite',()=>{
 const t={clube:'Londrina',reputacao:60,temporadas:[{ano:2029,liga:'serieB',posicao:1,objetivoPosicao:8,campeao:true,acesso:{para:'brasileirao'}}]};
 const r=ofertas(t);assert.ok(r.length);assert.ok(r.some(c=>c.liga==='brasileirao'&&c.nome!=='Londrina'));assert.ok(!r.some(c=>c.nome==='Londrina'));
});
test('Guingamp campeão francês recebe propostas de primeira divisão europeia, não Série B brasileira',()=>{
 const t={clube:'Guingamp',reputacao:88,temporadas:[{ano:2030,liga:'franca',posicao:1,objetivoPosicao:12,campeao:true,titulosConquistados:['Ligue 1']}]};
 const r=ofertas(t);assert.ok(r.length>=2);assert.ok(r.every(c=>c.liga!=='serieB'));assert.ok(r.some(c=>['italia','inglaterra'].includes(c.liga)));assert.equal(new Set(r.map(c=>c.nome)).size,r.length);
 assert.ok(perfilMercadoTecnico(t).continental>60);
});
test('mérito contextual diferencia título de favorito e de azarão; queda prejudica',()=>{
 const favorito={liga:'franca',posicao:1,objetivoPosicao:1,campeao:true},zebra={...favorito,objetivoPosicao:12};
 assert.ok(reputacaoAposTemporadaTecnico(60,zebra)>reputacaoAposTemporadaTecnico(60,favorito));
 assert.ok(reputacaoAposTemporadaTecnico(60,{liga:'franca',posicao:18,objetivoPosicao:8,rebaixado:true})<60);
});
test('sem clubes elegíveis não inventa proposta e não modifica catálogo',()=>{
 const antes=JSON.stringify(clubes);assert.deepEqual(selecionarProjetosTecnico({tecnico:{clube:'A'},clubes:[],rng:()=>.5}),[]);ofertas({clube:'Guingamp',reputacao:80,temporadas:[]});assert.equal(JSON.stringify(clubes),antes);
});

test('vice de seleção não ganha mérito de campeão e campeão verdadeiro recebe reconhecimento',()=>{
 const base={tipoEquipe:'selecao',clube:'Brasil',resultado:'Vice-campeão',campeao:'Argentina',vice:'Brasil',jogos:8,vitorias:5,derrotas:2,titulos:[]};
 const vice=avaliarTemporadaMercado(base),campeao=avaliarTemporadaMercado({...base,campeao:'Brasil',resultado:'Campeão',titulos:[{nome:'Copa do Mundo',tipo:'selecao'}]});
 assert.equal(vice.campeao,false);assert.equal(vice.tituloElite,false);assert.equal(vice.continental,false);assert.ok(campeao.continental);assert.ok(campeao.merito>vice.merito);
});
test('liderança sem título explícito e contadores legados não viram campeonato',()=>{
 const base={liga:'serieC',posicao:1,campeao:false,titulos:4,titulosConquistados:[],acesso:false};
 const r=avaliarTemporadaMercado(base);assert.equal(r.campeao,false);assert.equal(r.acesso,false);assert.ok(avaliarTemporadaMercado({...base,campeao:true}).merito>r.merito);
});

test('História V2: mérito e ofertas ignoram temporadas futuras, interrompidas e pendentes',()=>{
 const t={modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:'Londrina',reputacao:45,temporadas:[{ano:2029,liga:'brasileirao',posicao:10}]};
 const elite={ano:2031,liga:'franca',posicao:1,campeao:true,titulos:['Champions League']};
 const contaminado={...t,temporadas:[...t.temporadas,elite,{...elite,ano:2030,interrompida:true},{...elite,ano:2030,avaliacaoDiretoria:{pendente:true}}]};
 assert.deepEqual(perfilMercadoTecnico(contaminado),perfilMercadoTecnico(t));
 assert.deepEqual(ofertas(contaminado),ofertas(t));
 assert.deepEqual(perfilMercadoTecnico({...t,temporadas:{}}),perfilMercadoTecnico({...t,temporadas:[]}));
});
