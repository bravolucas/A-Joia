import test from 'node:test';
import assert from 'node:assert/strict';
import {gerarMundoJogadores} from '../src/comum/lib.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {prepararGestaoTecnico,negociarElencoTecnico,consultarCompraScoutingHistoria} from '../src/treinador/mercadoTecnico.js';
import {pausaJanelaIntermediariaHistoria,fecharJanelaIntermediariaHistoria} from '../src/treinador/janelaRecrutamentoHistoria.js';
import {estatisticasDasPartidas} from '../src/simulacao/estatisticasMundo.js';
function fixture(){
 let c=prepararGestaoTecnico({nome:'Treinador',idade:45,ano:2030,mundo:gerarMundoJogadores(geradorTecnico('unificado')),tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'Avaí',liga:'brasileirao',elenco:65,ano:2030,fase:'pretemporada',temporadas:[],personagens:[],reputacao:50,moral:50,diretoria:60,torcida:50}});
 const p={id:'livre-fixture',nome:'Livre',clubeNome:null,contrato:0,salario:0,economia:c.mundo.economia,ovr:45,idade:23,posicao:'ATA',liga:'brasileirao',carreira:{jogos:10,gols:2}};
 const calendario={tipo:'calendario',indice:1,datas:[6.9,7.2],calendario:[{nome:'B',forca:60},{nome:'B',forca:60}],mundo:{mercadoCanonicoHistoria:true,equipes:[],elencos:{},ligas:{},memoria:{}}};
 const t={...c.tecnico,fase:'calendario',temporadaPausada:calendario};
 return {...c,mundo:{...c.mundo,jogadores:[...c.mundo.jogadores,p]},tecnico:{...t,janelaIntermediariaHistoria:pausaJanelaIntermediariaHistoria(t,{data:7.2})}};
}
test('agente livre entra por scouting, sem duplicação e com ajuste de salários',()=>{
 const c=fixture(),id='livre-fixture',q=consultarCompraScoutingHistoria(c,id);assert.equal(q.status,'negociavel',q.motivo);
 const termos={cotacao:q,valor:q.pedido,salario:q.salario,anos:3,luvas:0};
 assert.equal(negociarElencoTecnico(c,'compra',id).tecnico.avisoGestao.erro,true);
 const r=negociarElencoTecnico(c,'compra-scouting',id,termos);assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);
 assert.equal(r.mundo.jogadores.filter(p=>p.id===id).length,1);
 const p=r.mundo.jogadores.find(p=>p.id===id);assert.equal(p.clubeNome,c.tecnico.clube);assert.equal(p.salario,q.salario);assert.equal(p.chegadaIntermediariaHistoria.diaFiscal,168);
 assert.equal(r.tecnico.gestao.saldo,c.tecnico.gestao.saldo-q.pedido);
 assert.equal(r.mundo.ajustesSalariaisHistoria.ajustes.find(x=>x[0]===c.tecnico.clube)[1],-q.salario*168);
 assert.equal(negociarElencoTecnico(r,'compra-scouting',id,termos).tecnico.avisoGestao.erro,true);
 assert.equal(negociarElencoTecnico({...c,tecnico:fecharJanelaIntermediariaHistoria(c.tecnico)},'compra-scouting',id,termos).tecnico.avisoGestao.erro,true);
});
test('contratação de atleta vinculado ou liberado nesta edição fica bloqueada',()=>{
 const c=fixture(),p=c.mundo.jogadores.find(p=>p.clubeNome&&p.clubeNome!==c.tecnico.clube);assert.equal(consultarCompraScoutingHistoria(c,p.id).status,'janela');
 const r={...c,mundo:{...c.mundo,jogadores:c.mundo.jogadores.map(p=>p.id==='livre-fixture'?{...p,movimentos:[{ano:2030,de:'B',para:null}]}:p)}};
 assert.equal(consultarCompraScoutingHistoria(r,'livre-fixture').status,'janela');
});
test('reconstrução não atribui jogos antigos sem ficha a reforço intermediário',()=>{
 const p={id:1,nome:'Reforço',clubeNome:'A',posicao:'ATA',ovr:70,idade:23,carreira:{jogos:10,gols:2},chegadaIntermediariaHistoria:{ano:2030,clube:'A',diaFiscal:168}};
 const antes={jogadores:[p]},mundo={temporada:1,jogadores:[{...p,jogos:30,gols:8}]};
 const jogo={casa:'A',fora:'B',golsCasa:1,golsFora:0};
 const card={ano:2030,clube:'X',classificacoesMundo:{teste:{jogos:[jogo,{...jogo,lancesAtletas:[{ids:['1'],gols:[['1',null]],goleiro:null},null]}]}}};
 const r=estatisticasDasPartidas(mundo,antes,card,'teste',{separarClubesHistoria:true}).jogadores[0];
 assert.equal(r.jogos,1);assert.equal(r.gols,1);assert.equal(r.carreira.jogos,11);
 const z=estatisticasDasPartidas(mundo,antes,{...card,classificacoesMundo:{teste:{jogos:[jogo]}}},'teste',{separarClubesHistoria:true}).jogadores[0];assert.equal(z.jogos,0);assert.equal(z.gols,0);
});
