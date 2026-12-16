import test from 'node:test';
import assert from 'node:assert/strict';
import {planejarRenovacoesHistoria,renovacaoAntecipadaHistoria} from '../src/treinador/renovacoesPreventivasHistoria.js';
import {salarioMensalEuro} from '../src/simulacao/economia.js';
const c={nome:'A',forca:70,liga:'brasileirao'};
const p=(id,extra={})=>{const j={id,clubeNome:'A',posicao:'ZAG',ovr:70,potencial:75,idade:24,contrato:1,liga:c.liga,...extra};return {...j,salario:j.salario??salarioMensalEuro(j)};};
test('seleciona melhores vencimentos por posição, independente da ordem',()=>{
 const jogadores=[p('fraco',{ovr:55}),p('medio',{ovr:65}),p('forte',{ovr:76}),p('longo1',{contrato:3}),p('longo2',{contrato:4})];
 const antes=JSON.stringify(jogadores),r=planejarRenovacoesHistoria({jogadores,clubes:[c]});
 assert.deepEqual([...r.keys()],['forte','medio']);
 assert.deepEqual([...planejarRenovacoesHistoria({jogadores:[...jogadores].reverse(),clubes:[c]}).keys()],[...r.keys()]);assert.equal(JSON.stringify(jogadores),antes);
});
test('antecipação limitada a dois contratos em concentração, sem aumento e sem ignorar teto',()=>{
 const jogadores=Array.from({length:4},(_,i)=>p(String(i),{contrato:2,salario:10000}));
 const r=planejarRenovacoesHistoria({jogadores,clubes:[c]});assert.equal([...r.values()].filter(x=>x.tipo==='antecipada').length,2);
 const jogador={...jogadores[0],idade:25};
 assert.deepEqual(renovacaoAntecipadaHistoria(jogador,{folha:40000,teto:40000}),{salario:10000,contrato:3});
 assert.equal(renovacaoAntecipadaHistoria(jogador,{folha:40001,teto:40000}),null);
 assert.equal(renovacaoAntecipadaHistoria({...jogador,salario:1},{folha:10,teto:10000}),null);
});
test('protege clube humano, empréstimos e identidades duplicadas',()=>{
 const jogadores=[p('a'),p('b',{emprestimo:{dono:'B'}}),p('c',{aposentado:true}),p('d'),p('d'),p('e',{voce:true})];
 assert.deepEqual([...planejarRenovacoesHistoria({jogadores,clubes:[c]}).keys()],['a']);
 assert.equal(planejarRenovacoesHistoria({jogadores,clubes:[c],clubeControlado:'A'}).size,0);
});
test('minutagem observada identifica titular em posição coberta sem presumir dados ausentes',()=>{
 const jogadores=[p('a'),...Array.from({length:4},(_,i)=>p('l'+i,{contrato:4}))];
 const participacao=new Map([['A',{possiveis:900,observados:900,minutos:new Map([['a',720]])}]]);
 assert.equal(planejarRenovacoesHistoria({jogadores,clubes:[c],participacao}).get('a').titular,true);
 assert.equal(planejarRenovacoesHistoria({jogadores,clubes:[c]}).has('a'),false);
});

test('F8: renovação preventiva aproveita cobertura secundária explicitamente apta',()=>{
 const fixos=Array.from({length:4},(_,i)=>p('fixo'+i,{contrato:3}));
 const versatil=p('versatil',{posicoesSecundarias:[{posicao:'VOL',apto:true}]});
 const rotulo=p('rotulo',{posicoesSecundarias:['VOL'],ovr:90});
 const jogadores=[...fixos,versatil,rotulo],antes=JSON.stringify(jogadores);
 const plano=planejarRenovacoesHistoria({jogadores,clubes:[c]});
 assert.equal(plano.get('versatil')?.tipo,'prioritaria');assert.equal(plano.has('rotulo'),false);
 assert.equal(JSON.stringify(jogadores),antes);
 assert.deepEqual([...planejarRenovacoesHistoria({jogadores:[...jogadores].reverse(),clubes:[c]}).keys()],[...plano.keys()]);
});
