import test from 'node:test';
import assert from 'node:assert/strict';
import {atualizarAcademiasV2,evoluirAtletaV2,potencialNewgenV2,criarJovemBaseV2} from '../src/treinador/baseFormacaoV2.js';
import {MINIMOS_ELENCO,diagnosticarElenco} from '../src/simulacao/profundidadeElenco.js';
const clube={nome:'Clube teste',liga:'brasileirao',forca:75};
const jogadores=Object.entries(MINIMOS_ELENCO).flatMap(([pos,n])=>Array.from({length:n},(_,i)=>({id:pos+i,posicao:pos,clubeNome:clube.nome,idade:25,ovr:70,potencial:75})));
test('turma anual independente, sem alterar elenco completo ou duplicar IDs',()=>{
 const antes=JSON.stringify(jogadores),r=atualizarAcademiasV2({jogadores,clubes:[clube],ano:2030});
 assert.equal(r.jogadores.length,jogadores.length);assert.equal(JSON.stringify(jogadores),antes);
 assert.ok(r.academias[clube.nome].candidatos.length>=3);
 const n=atualizarAcademiasV2({...r,clubes:[clube],ano:2030});assert.deepEqual(n,r);
 const ids=[...r.jogadores,...r.academias[clube.nome].candidatos].map(p=>String(p.id));assert.equal(new Set(ids).size,ids.length);
});
test('promoção preserva identidade do candidato e cobre necessidade real',()=>{
 const r=atualizarAcademiasV2({jogadores,clubes:[clube],ano:2030}),p=r.academias[clube.nome].candidatos[0];
 const n=atualizarAcademiasV2({jogadores:r.jogadores.filter(j=>j.id!==p.posicao+'0'),academias:r.academias,clubes:[clube],ano:2030});
 assert.ok(diagnosticarElenco(n.jogadores).completo);
 assert.ok(n.academias[clube.nome].promocoes.length===1);
 const promovido=n.jogadores.find(j=>j.id===n.academias[clube.nome].promocoes[0].id);assert.ok(promovido);assert.equal(promovido.jogos,0);
 assert.ok(!n.academias[clube.nome].candidatos.some(j=>j.id===promovido.id));
});
test('potencial raro e crescimento individual limitado',()=>{
 assert.ok(potencialNewgenV2(()=>.1,55)<=61);assert.ok(potencialNewgenV2(()=>.998,55)>=92);
 const p={ovr:60,potencial:90,idade:19,profissionalismo:80,picoIdade:28};
 assert.ok(evoluirAtletaV2(p,{utilizacao:1})>evoluirAtletaV2(p,{utilizacao:0}));
 assert.ok(evoluirAtletaV2(p,{utilizacao:1})<=66);
 assert.equal(evoluirAtletaV2({...p,ovr:90},{utilizacao:1}),90);
 assert.ok(evoluirAtletaV2({...p,idade:35},{variacao:-3})<60);
});
test('30 turmas sem inchar elenco, mantendo pool limitado e sem colisões',()=>{
 let r={jogadores,academias:{}};
 for(let ano=2030;ano<2060;ano++){r=atualizarAcademiasV2({...r,clubes:[clube],ano});const a=r.academias[clube.nome];assert.ok(a.candidatos.length<=12);assert.ok(a.candidatos.every(p=>p.idade<=20));assert.equal(r.jogadores.length,jogadores.length);}
});

test('estrutura institucional preserva alcance de recrutamento sem garantir craques',()=>{
 const pequeno={nome:'Mesmo clube',liga:'brasileirao',forca:60,forcaInstitucional:52},grande={...pequeno,forcaInstitucional:88};
 const a=[],b=[];for(let i=0;i<1000;i++){const id='amostra-'+i;a.push(criarJovemBaseV2(pequeno,2030,'ATA',id));b.push(criarJovemBaseV2(grande,2030,'ATA',id));}
 const media=xs=>xs.reduce((n,p)=>n+p.potencial,0)/xs.length;
 assert.ok(media(b)>media(a)+6);assert.ok(b.some(p=>p.potencial<70));assert.ok(a.some(p=>p.potencial>=82));
 assert.ok([...a,...b].every(p=>p.ovr<=p.potencial&&p.potencial<=99&&p.ovr<=73));
 assert.deepEqual(criarJovemBaseV2({...grande,forca:40},2030,'ATA','fixo'),criarJovemBaseV2(grande,2030,'ATA','fixo'));
});
