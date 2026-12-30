import test from 'node:test';
import assert from 'node:assert/strict';
import {MINIMOS_ELENCO,TOTAL_MINIMO_ELENCO,diagnosticarElenco} from '../src/simulacao/profundidadeElenco.js';
import {planejarReforcosTreinadorIA,MAX_COMPRAS_CARENCIA_HISTORIA} from '../src/treinador/planejamentoElencosIA.js';
import {podeCederParaReforcoF8,podeVenderAutomaticamenteF8} from '../src/treinador/protecoesMercadoF8.js';
const clube=(nome,forca=70)=>({nome,liga:'brasileirao',forca});
const p=(id,clubeNome,posicao,extra={})=>({id,clubeNome,posicao,idade:25,ovr:70,liga:'brasileirao',contrato:3,salario:10,...extra});
const elenco=(nome,{faltas={},sobras={}}={})=>Object.entries(MINIMOS_ELENCO).flatMap(([pos,n])=>Array.from({length:n-(faltas[pos]||0)+(sobras[pos]||0)},(_,i)=>p(nome+pos+i,nome,pos)));
const total=(js,nome)=>js.filter(j=>j.clubeNome===nome).length;
const executar=(jogadores,clubes,{historia=true,controlado=null}={})=>{
 const caixa=Object.fromEntries(clubes.map(c=>[c.nome,1e7])),projetos=Object.fromEntries(clubes.map(c=>[c.nome,{teto:1e7}]));
 return planejarReforcosTreinadorIA({jogadores,clubes,caixa,projetos,clubeControlado:controlado,ano:2030,temporada:1,historia,
  mover:(j,c,{valor=0})=>{if(j.clubeNome)caixa[j.clubeNome]+=valor;caixa[c.nome]-=valor;j.clubeNome=c.nome;}});
};
const falhas={ZAG:2,PE:1,LE:1,LD:1,VOL:1};
const sobras={ZAG:3,PE:3,LE:3,LD:3,VOL:3};
test('F8: clube rico com seis vagas preenche todas na mesma janela, dentro do teto',()=>{
 const js=[...elenco('Grande',{faltas:falhas}),...elenco('Outro',{sobras})];
 const r=executar(js,[clube('Grande'),clube('Outro')]);
 assert.equal(diagnosticarElenco(js,{clubeNome:'Grande'}).totalFaltante,0);
 assert.ok(r.filter(n=>n.para==='Grande').length<=MAX_COMPRAS_CARENCIA_HISTORIA);
 assert.ok(total(js,'Outro')>=TOTAL_MINIMO_ELENCO);
});
test('F8: fora do História o limite ordinário de três compras não muda',()=>{
 const js=[...elenco('Grande',{faltas:falhas}),...elenco('Outro',{sobras})];
 assert.equal(executar(js,[clube('Grande'),clube('Outro')],{historia:false}).filter(n=>n.para==='Grande').length,3);
});
test('F8: reforço de um clube não esvazia outro que está no tamanho mínimo',()=>{
 const js=[...elenco('Grande',{faltas:falhas}),...elenco('Justo')];
 executar(js,[clube('Grande'),clube('Justo')]);
 assert.equal(total(js,'Justo'),TOTAL_MINIMO_ELENCO);
});
test('F8: elenco do treinador humano nunca é tocado e o piso é só de quantidade',()=>{
 const js=[...elenco('Grande',{faltas:falhas}),...elenco('Humano',{sobras})],antes=total(js,'Humano');
 executar(js,[clube('Grande'),clube('Humano')],{controlado:'Humano'});
 assert.equal(total(js,'Humano'),antes);
 const n=new Map([['A',TOTAL_MINIMO_ELENCO],['B',TOTAL_MINIMO_ELENCO+1]]);
 assert.equal(podeCederParaReforcoF8('A',n),false);assert.equal(podeCederParaReforcoF8('B',n),true);
 assert.equal(podeCederParaReforcoF8('B',n,'B'),false);assert.equal(podeCederParaReforcoF8(null,n),true);
 assert.equal(podeVenderAutomaticamenteF8('A',n),true,'venda espontânea mantém o piso próprio');
});
