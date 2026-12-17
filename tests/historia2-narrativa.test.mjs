import test from 'node:test';
import assert from 'node:assert/strict';
import {diarioEscolhasH9,detalharEscolhaH9,imprensaH10,relacoesH11} from '../src/jogador/historia2/narrativa.js';
import {projetarCentralHistoria2} from '../src/jogador/historia2/central.js';
import {SAVE_HISTORIA,SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
const c=()=>({museuId:'carreira',ano:2030,idade:20,nome:'Atleta',posicao:'ATA',clubeNome:'A',personalidade:'disciplinado',fama:30,moral:60,attrs:{passe:60},flags:{baseEscolhida:true},torcida:{A:75,B:20},temporadas:[{ano:2029,clube:'A',titulos:[{tipo:'liga',nome:'Liga'}],jornada:{noticias:[{tipo:'destaque',titulo:'Destaque registrado',detalhe:'Temporada concluída'}]}}],jornada:{memorias:[{id:'escolha:2029:treino',tipo:'escolha',ano:2029,clube:'A',titulo:'Preparação',texto:'Resultado'}],ecos:[{id:'escolha:2029:treino',ano:2031,escolha:'Treinar',eixo:'preparo'}],duplas:[],rivalMemorias:[]}});
test('H9 diário distingue consequência prevista de realizada e não inventa escolha antiga',()=>{
 const s=c();const a=diarioEscolhasH9(s)[0];assert.equal(a.escolha,'Treinar');assert.equal(a.eco.estado,'previsto');
 s.jornada.ecos=[];assert.equal(diarioEscolhasH9(s)[0].escolha,null);
 s.jornada.memorias.push({id:'eco:escolha:2029:treino',tipo:'eco',ano:2030,texto:'Consequência +1 moral'});
 const b=diarioEscolhasH9(s)[0];assert.equal(b.eco.estado,'registrado');assert.equal(b.eco.texto,'Consequência +1 moral');
});
test('H9 detalhe opcional registra somente diferenças observadas e não altera estado',()=>{
 const a=c(),b=structuredClone(a);b.moral=62;b.attrs.passe=61;b.torcida.A=76;
 b.jornada.memorias.push({id:'escolha:2030:teste',tipo:'escolha',ano:2030,clube:'A',texto:'OK'});
 const evento={id:'teste'},op={id:'treinar',label:'Treinar'};
 assert.equal(detalharEscolhaH9(a,b,evento,op),b);
 const d=detalharEscolhaH9(a,b,evento,op,{optIn:true});
 assert.equal(d.moral,b.moral);assert.equal(b.jornada.memorias.at(-1).decisao,undefined);
 assert.deepEqual(d.jornada.memorias.at(-1).decisao.efeitos,[{campo:'moral',antes:60,depois:62},{campo:'passe',antes:60,depois:61},{campo:'torcida',antes:75,depois:76}]);
 assert.equal(detalharEscolhaH9(a,d,evento,op,{optIn:true}),d);
 assert.equal(detalharEscolhaH9(d,d,evento,op,{optIn:true}),d);
});
test('H9 não atribui variação de torcida à troca de clube',()=>{
 const a=c(),b=structuredClone(a);b.clubeNome='B';b.torcida.B=90;b.jornada.memorias.push({id:'escolha:2030:troca',tipo:'escolha',ano:2030});
 const d=detalharEscolhaH9(a,b,{id:'troca'},{id:'ir',label:'Ir'},{optIn:true});
 assert.deepEqual(d.jornada.memorias.at(-1).decisao.efeitos,[]);
});
test('H10 imprensa somente de fatos concluídos e sem duplicação de identidade',()=>{
 const s=c();s.temporadas.push({ano:2031,clube:'C',titulos:[{nome:'Título futuro'}]});
 s.jornada.memorias.push({id:'m1',tipo:'transferencia',ano:2030,titulo:'A → B',texto:'Mudança'},{id:'m1',tipo:'transferencia',ano:2030,titulo:'Duplicada'},{id:'m2',tipo:'eco',ano:2031,titulo:'Futuro'});
 const antes=JSON.stringify(s),m=imprensaH10(s);
 assert.ok(m.some(x=>x.titulo==='Liga'));assert.ok(m.some(x=>x.titulo==='Destaque registrado'));assert.ok(m.some(x=>x.titulo==='A → B'));
 assert.ok(!m.some(x=>['Título futuro','Futuro','Duplicada'].includes(x.titulo)));assert.equal(JSON.stringify(s),antes);
});
test('H11 relações distinguem personagens narrativos e elenco atual, empréstimo respeitado',()=>{
 const s=c();s.emprestimo={destino:'B'};s.jornada.capitao={clube:'A',desde:2029};s.jornada.duplas=[{id:'d',nome:'Parceiro',clube:'B',ficticio:true,temporadas:2}];s.mundo={jogadores:[{id:1,nome:'Colega',clubeNome:'B',posicao:'MC',ovr:73},{id:2,nome:'Outro',clubeNome:'A',ovr:80},{id:3,nome:'Aposentado',clubeNome:'B',aposentado:true},{id:1,nome:'Duplicado',clubeNome:'B'},{id:4,nome:'Usuário',clubeNome:'B',voce:true}]};
 const r=relacoesH11(s);assert.equal(r.torcidas[0].clube,'B');assert.equal(r.capitao,null);
 assert.equal(r.parceiros[0].ficticio,true);assert.equal(r.companheiros.length,1);assert.equal(r.companheiros[0].nome,'Colega');
 assert.equal(relacoesH11(c()).elencoConhecido,false);
});
test('H9-H11 projeção isolada no História, sem mudança no save',()=>{
 const s={v:1,etapa:'evento',c:c()},antes=JSON.stringify(s);
 assert.equal(projetarCentralHistoria2(s,SAVE_HISTORIA),null);
 assert.equal(projetarCentralHistoria2(s,SAVE_EXPRESS_ANUAL,{preview:true}),null);
 const m=projetarCentralHistoria2(s,SAVE_HISTORIA,{preview:true,ovr:70});
 assert.equal(m.narrativa.escolhas.length,1);assert.equal(m.narrativa.fama,30);assert.equal(JSON.stringify(s),antes);
});

test('H9-H11 toleram carreira ausente e identidade numérica legada',()=>{
 assert.deepEqual(diarioEscolhasH9(null),[]);assert.deepEqual(imprensaH10(null),[]);
 const s=c();s.mundoId='7';s.mundo={jogadores:[{id:7,nome:'Atleta',clubeNome:'A'},{id:8,nome:'Colega',clubeNome:'A'}]};
 assert.deepEqual(relacoesH11(s).companheiros.map(p=>p.id),['8']);
 s.jornada.ecos[0].ano=2028;assert.equal(diarioEscolhasH9(s)[0].eco,null);
 s.jornada.memorias.push({id:'eco:escolha:2029:treino',tipo:'eco',ano:2028,texto:'Inválido'});assert.equal(diarioEscolhasH9(s)[0].eco,null);
});
