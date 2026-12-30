import test from 'node:test';
import assert from 'node:assert/strict';
import {focosFormacaoH3,jogarAmistosoBaseH3,registrarPrologoH3,registrarRecusasBaseH3,registrarSessaoBaseH3,relatorioObservadorH3,resultadoBaseH3} from '../src/jogador/historia2/formacaoSelecaoFinancas.js';
import {chanceLanceBaseH3,lanceBaseH3} from '../src/jogador/historia2/lancesBaseH3.js';
const POSICOES=['GOL','ZAG','LD','LE','VOL','MC','MEI','PD','PE','ATA'];
const ATTRS={velocidade:52,drible:51,finalizacao:53,passe:50,defesa:52,fisico:51};
const avaliado=(id,posicao,attrs=ATTRS)=>{const [foco]=focosFormacaoH3(posicao);
 return focosFormacaoH3(posicao).reduce((c,a)=>registrarSessaoBaseH3(c,a,{optIn:true}),registrarPrologoH3({museuId:id,idade:16,ano:2030,posicao,attrs,temporadas:[]},foco,{optIn:true}));};
const jogar=(c,escolha)=>jogarAmistosoBaseH3(c,{optIn:true,escolha});
test('toda posição tem três lances, com uma opção segura e uma ousada de atributos reais',()=>{
 for(const p of POSICOES)for(const r of [1,2,3]){const l=lanceBaseH3(p,r);assert.deepEqual(l.opcoes.map(o=>o.id),['segura','ousada'],p+r);assert.ok(l.opcoes.every(o=>o.atributo in ATTRS&&o.sim&&o.nao));}
 assert.equal(lanceBaseH3('ATA',4),null);
});
test('a escolha muda o jogo, recarregar não muda o resultado e nada profissional é tocado',()=>{
 const c=avaliado('x1','ATA'),a=jogar(c,'ousada'),b=jogar(JSON.parse(JSON.stringify(c)),'ousada');
 assert.deepEqual(a.formacaoH3,b.formacaoH3);assert.equal(a.formacaoH3.amistosos[0].lance.escolha,'ousada');
 assert.deepEqual(a.attrs,ATTRS);assert.deepEqual(a.temporadas,[]);
 assert.equal(jogar(c,'inventada'),c);
});
test('ousar vale mais para quem tem o atributo; gols do lance entram no placar',()=>{
 const media=(v,escolha)=>{let s=0;for(let i=0;i<400;i++)s+=jogar(avaliado('m'+i,'ATA',{...ATTRS,drible:v}),escolha).formacaoH3.amistosos[0].nota-resultadoBaseH3(avaliado('m'+i,'ATA',{...ATTRS,drible:v})).media;return s/400;};
 assert.ok(media(66,'ousada')>media(66,'segura')+1);assert.ok(media(38,'ousada')<media(38,'segura'));
 for(let i=0;i<200;i++){let c=avaliado('g'+i,'ATA');for(const e of ['ousada','ousada','ousada'])c=jogar(c,e);for(const j of c.formacaoH3.amistosos)assert.ok(j.gols+j.assistencias<=j.golsEquipe);}
 const ousada=lanceBaseH3('ATA',1).opcoes[1];assert.ok(chanceLanceBaseH3(ousada,99)<=.7&&chanceLanceBaseH3(ousada,0)>=.25);
});
test('aprovação separa os atletas reais de 16 anos',()=>{
 const nota=v=>resultadoBaseH3(avaliado('n','MC',Object.fromEntries(Object.keys(ATTRS).map(k=>[k,v])))).resultado;
 assert.equal(nota(54),'aprovado');assert.equal(nota(46),'em-desenvolvimento');
});
test('só recusa quem é forte demais para o mérito, e apenas uma vez',()=>{
 let c=avaliado('r','ATA');const antes=[{clube:'Grande',forca:90},{clube:'Médio',forca:52},{clube:'Fica',forca:91}];
 assert.equal(registrarRecusasBaseH3(c,antes,[]),c);
 for(let i=0;i<3;i++)c=jogar(c,'segura');
 assert.ok(relatorioObservadorH3(c).merito<80);
 const d=registrarRecusasBaseH3(c,antes,[{clube:'Fica',forca:91}]);
 assert.deepEqual(d.formacaoH3.recusas,['Grande']);assert.equal(registrarRecusasBaseH3(d,antes,[]),d);
});
test('placares dos amistosos variam entre atletas',()=>{
 const vistos=new Set(),derrotas=[0,0];
 for(let i=0;i<300;i++){let c=avaliado('atleta-'+i,'MC');for(let k=0;k<3;k++)c=jogar(c,'segura');const js=c.formacaoH3.amistosos;vistos.add(js.map(j=>j.golsEquipe+'x'+j.golsAdversario).join(' '));for(const j of js){derrotas[1]++;if(j.golsEquipe<j.golsAdversario)derrotas[0]++;}}
 assert.ok(vistos.size>200,String(vistos.size));assert.ok(derrotas[0]/derrotas[1]<.5);
});
