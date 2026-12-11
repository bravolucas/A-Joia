import test from 'node:test';
import assert from 'node:assert/strict';
import {perfilProfissionalF11,nivelIdiomaF11} from '../src/treinador/perfilProfissionalF11.js';
const ano=(a,clube,liga,extra={})=>({ano:a,clube,liga,posicao:5,...extra});
test('F11.1: idiomas e regiões vêm só das temporadas concluídas, com idioma nativo',()=>{
 const t={modalidade:'historia',motorTecnicoVersao:2,ano:2036,temporadas:[
  ano(2030,'Santos','brasileirao'),ano(2031,'Santos','serieB'),ano(2032,'Porto','portugal'),
  ano(2033,'Ajax','holanda'),ano(2034,'Ajax','holanda'),ano(2035,'Lyon','franca',{interrompida:true}),
  {ano:2035,tipoEquipe:'selecao',clube:'Brasil',jogos:5},
 ]};
 const c={nac:'BRA',tecnico:t},antes=JSON.stringify(c);
 const p=perfilProfissionalF11(c);
 assert.equal(p.temporadas,5);assert.equal(p.clubes,3);
 assert.deepEqual(p.idiomas.map(i=>[i.idioma,i.nivel,i.temporadas]),[['Português','nativo',3],['Holandês','intermediário',2]]);
 assert.deepEqual(p.regioes,[{regiao:'América do Sul',temporadas:2},{regiao:'Europa',temporadas:3}].sort((a,b)=>b.temporadas-a.temporadas));
 assert.ok(!p.idiomas.some(i=>i.idioma==='Francês'),'temporada interrompida não conta');
 assert.equal(JSON.stringify(c),antes);
});
test('F11.1: níveis de idioma e carreira vazia',()=>{
 assert.deepEqual([0,1,2,3,4,9].map(nivelIdiomaF11),[null,'básico','intermediário','intermediário','fluente','fluente']);
 const p=perfilProfissionalF11({nac:'XXX',tecnico:{}});
 assert.deepEqual(p,{temporadas:0,clubes:0,idiomas:[],regioes:[]});
 assert.equal(perfilProfissionalF11({}).temporadas,0);
});
