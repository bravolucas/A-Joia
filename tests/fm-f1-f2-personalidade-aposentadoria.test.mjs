import test from 'node:test';
import assert from 'node:assert/strict';
import {tracosOcultosF1,rotuloPersonalidadeF1,relatorioPersonalidadeF1,TRACOS_OCULTOS_F1} from '../src/simulacao/personalidadeF1.js';
import {situacaoAposentadoriaF2,aposentadoriasAnunciadasF2,FAIXA_OVR_FECHAMENTO_F2} from '../src/treinador/aposentadoriaAnunciadaF2.js';
import {aposentarAtletaHistoria} from '../src/treinador/transicaoAtletaHistoria.js';
test('F1.3: traços determinísticos, limitados a 1–20 e sem mutar o atleta',()=>{
 const p={id:42,nome:'A',profissionalismo:90},antes=JSON.stringify(p);
 const a=tracosOcultosF1(p),b=tracosOcultosF1({...p});
 assert.deepEqual(a,b);assert.equal(JSON.stringify(p),antes);
 for(const k of [...TRACOS_OCULTOS_F1,'profissionalismo','determinacao','adaptabilidade'])assert.ok(Number.isInteger(a[k])&&a[k]>=1&&a[k]<=20,k);
 assert.equal(a.profissionalismo,18);
 assert.notDeepEqual(tracosOcultosF1({id:43}),tracosOcultosF1({id:44}));
 assert.equal(tracosOcultosF1({nome:'sem id'}),null);
});
test('F1.3: rótulo segue prioridade fixa e relatório expõe só faixas',()=>{
 const base=Object.fromEntries([...TRACOS_OCULTOS_F1,'profissionalismo','determinacao','adaptabilidade'].map(k=>[k,10]));
 assert.equal(rotuloPersonalidadeF1(base),'Equilibrado');
 assert.equal(rotuloPersonalidadeF1({...base,profissionalismo:18,determinacao:16}),'Profissional exemplar');
 assert.equal(rotuloPersonalidadeF1({...base,temperamento:3}),'Temperamental');
 const r=relatorioPersonalidadeF1({id:7});
 assert.ok(typeof r.rotulo==='string');
 assert.ok(Object.values(r.faixas).every(v=>['alta','média','baixa'].includes(v)));
 assert.ok(!JSON.stringify(r).match(/"\w+":\d/),'nenhum valor numérico exposto');
 // Distribuição: maioria dos atletas não recebe rótulos negativos.
 const rotulos=Array.from({length:2000},(_,i)=>relatorioPersonalidadeF1({id:i}).rotulo);
 const negativos=rotulos.filter(x=>['Temperamental','Pouco dedicado','Acomodado'].includes(x)).length;
 assert.ok(negativos/rotulos.length<.25,String(negativos));
});
test('F2.6: anúncio "encerra" nunca contradiz a regra do fechamento',()=>{
 let encerra=0,avalia=0;
 for(let i=0;i<3000;i++){
  const p={id:i,nome:'J'+i,posicao:i%7===0?'GOL':'ATA',idade:31+i%12,ovr:50+i%30,clubeNome:'A'};
  const s=situacaoAposentadoriaF2(p,{ano:2030,seed:'S'});
  if(s==='encerra'){encerra++;
   for(const ovr of [p.ovr-FAIXA_OVR_FECHAMENTO_F2.queda,p.ovr-3,p.ovr,p.ovr+FAIXA_OVR_FECHAMENTO_F2.alta])for(const u of [0,.25,.5,.75,1])
    assert.equal(aposentarAtletaHistoria({...p,idade:p.idade+1,ovr},{ano:2030,seed:'S',utilizacao:u}),true);
  }else if(s===null){
   for(const ovr of [p.ovr-FAIXA_OVR_FECHAMENTO_F2.queda,p.ovr+FAIXA_OVR_FECHAMENTO_F2.alta])for(const u of [0,1])
    assert.equal(aposentarAtletaHistoria({...p,idade:p.idade+1,ovr},{ano:2030,seed:'S',utilizacao:u}),false);
  }else avalia++;
 }
 assert.ok(encerra>0&&avalia>0);
});
test('F2.6: lista do elenco controlado, sem aposentados, duplicados ou outros clubes',()=>{
 const jogadores=[{id:1,nome:'Velho',posicao:'ATA',idade:41,ovr:60,clubeNome:'A'},{id:2,nome:'Jovem',posicao:'ATA',idade:22,ovr:70,clubeNome:'A'},{id:3,nome:'Outro',posicao:'ATA',idade:41,ovr:60,clubeNome:'B'},{id:4,nome:'Já',posicao:'ATA',idade:41,ovr:60,clubeNome:'A',aposentado:true}];
 const c={codigo:'X',tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030,gestao:{clube:'A',elenco:[{mundoId:1},{mundoId:1},{mundoId:2},{mundoId:3},{mundoId:4}]}},mundo:{jogadores}};
 const antes=JSON.stringify(c),r=aposentadoriasAnunciadasF2(c);
 assert.deepEqual(r.encerra.map(x=>x.nome),['Velho']);assert.deepEqual(r.avalia,[]);assert.equal(JSON.stringify(c),antes);
 assert.equal(aposentadoriasAnunciadasF2({...c,tecnico:{...c.tecnico,modalidade:'express'}}),null);
 assert.equal(aposentadoriasAnunciadasF2({...c,tecnico:{...c.tecnico,tipoEquipe:'selecao'}}),null);
});
