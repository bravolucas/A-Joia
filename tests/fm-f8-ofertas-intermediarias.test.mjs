import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES} from '../src/dados/data.js';
import {gerarMundoJogadores} from '../src/comum/lib.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {prepararGestaoTecnico,negociarElencoTecnico} from '../src/treinador/mercadoTecnico.js';
import {pausaJanelaIntermediariaHistoria,fecharJanelaIntermediariaHistoria} from '../src/treinador/janelaRecrutamentoHistoria.js';
import {jogadorDaGestao} from '../src/simulacao/elencoUnificado.js';
import {gerarOfertasIntermediariasF8,pausaEventoOfertasF8,paradaTemNovidadeF8} from '../src/treinador/ofertasIntermediariasF8.js';
import {ofertasRespondiveisF8,ofertasExpiradasF8,proximoDiaEventoIntermediarioF8,diaFiscalAtualF8} from '../src/treinador/janelaOfertasF8.js';
import {mensagensEscritorioF10} from '../src/treinador/escritorioF10.js';

// Mesmo cenário da venda intermediária: calendário parado na janela, comprador com caixa e vaga.
function cenario(){
 let c=prepararGestaoTecnico({nome:'Treinador',idade:45,ano:2030,mundo:gerarMundoJogadores(geradorTecnico('unificado')),tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'Avaí',liga:'brasileirao',elenco:65,ano:2030,fase:'pretemporada',temporadas:[],personagens:[],reputacao:50,moral:50,diretoria:60,torcida:50}});
 const calendario={tipo:'calendario',indice:1,datas:[6.9,7.2],confrontos:[],classificacao:[],calendario:[{nome:'B',forca:60},{nome:'B',forca:60}],mundo:{mercadoCanonicoHistoria:true,equipes:[],elencos:{},ligas:{},memoria:{}}};
 let t={...c.tecnico,fase:'calendario',temporadaPausada:calendario};
 t={...t,janelaIntermediariaHistoria:pausaJanelaIntermediariaHistoria(t,{data:7.2})};
 const g=t.gestao,modelo=c.mundo.jogadores.find(p=>p.clubeNome===t.clube&&!p.aposentado&&p.posicao==='ATA');
 const destino=CLUBES.find(cl=>{const n=c.mundo.jogadores.filter(p=>p.clubeNome===cl.nome&&!p.aposentado).length;return cl.nome!==t.clube&&(t.ligasMundo?.[cl.nome]||cl.liga)===t.liga&&n>0&&n<30;});
 const forca=t.forcasMundo?.[destino.nome]??destino.forca??60;
 const p={...modelo,id:'oferta-int-fixture',nome:'Excedente proposta',ovr:Math.round(forca),contrato:2,salario:5,valor:50,voce:false,emprestimo:undefined,movimentos:[]};
 // Só o atleta da fixture fica na lista de transferências e com caixa suficiente para o destino.
 c={...c,mundo:{...c.mundo,jogadores:[...c.mundo.jogadores,p],caixaClubes:{[t.clube]:g.saldo,[destino.nome]:100000},financasClubesV2:{[destino.nome]:{tetoSalarial:100000}}},
  tecnico:{...t,gestao:{...g,elenco:[...g.elenco,jogadorDaGestao(p)],listaTransferencia:[p.id]},calendarioRecentes:[{ano:t.ano,data:6.9}]}};
 return {c,p,destino};
}

// Leva o cenário até a parada em que a proposta do atleta da fixture chega.
function ateChegada(c,p){
 let r=gerarOfertasIntermediariasF8(c);
 for(let i=0;i<30;i++){
  const o=ofertasRespondiveisF8(r.tecnico).find(x=>x.mundoId===p.id);if(o)return {r,o};
  const t=fecharJanelaIntermediariaHistoria(r.tecnico),dia=proximoDiaEventoIntermediarioF8(t);if(dia===null)return {r,o:null};
  const j=pausaEventoOfertasF8(t,{data:99});assert.ok(j,'evento agendado gera parada');assert.equal(j.diaFiscal,dia);
  r=gerarOfertasIntermediariasF8({...r,tecnico:{...t,janelaIntermediariaHistoria:j}});
 }
 return {r,o:null};
}

test('agenda sorteada uma vez por edição; propostas chegam ao longo da janela',()=>{
 const {c,p}=cenario();
 const r=gerarOfertasIntermediariasF8(c),agenda=r.tecnico.gestao.ofertas.agendaIntermediaria;
 assert.ok(agenda.length>=1&&agenda.length<=4);
 assert.ok(agenda.some(a=>a.mundoId===p.id),'atleta à venda desperta interesse');
 assert.ok(agenda.every(a=>a.chegada>=168&&a.chegada<=195));
 assert.deepEqual(gerarOfertasIntermediariasF8(r),r,'a mesma parada não gera de novo');
 assert.deepEqual(gerarOfertasIntermediariasF8(c),r,'sorteio estável');
 for(const o of ofertasRespondiveisF8(r.tecnico)){assert.equal(o.chegada,168);assert.equal(o.prazo,174);}
});

test('proposta chega em parada própria, pela rota da venda intermediária, e o Escritório oferece aceitar e recusar',()=>{
 const {c,p,destino}=cenario(),{r,o}=ateChegada(c,p);
 assert.ok(o,'proposta pelo atleta listado chega');
 assert.equal(o.clube,destino.nome);assert.equal(o.janela,'intermediaria');assert.equal(o.contraproposta,'indisponivel');
 assert.equal(o.prazo,Math.min(195,o.chegada+6));
 assert.ok(paradaTemNovidadeF8(r.tecnico));
 const m=mensagensEscritorioF10(r).find(x=>x.ofertaId===o.id);
 assert.ok(m&&m.contraproposta===false);
});

test('aceitar vende ao clube da proposta; recusar só marca',()=>{
 const {c,p,destino}=cenario(),{r,o}=ateChegada(c,p);
 const antes=JSON.stringify(r),ok=negociarElencoTecnico(r,'oferta-aceitar',o.id);
 assert.equal(ok.tecnico.avisoGestao.erro,false,ok.tecnico.avisoGestao.texto);assert.equal(JSON.stringify(r),antes);
 assert.equal(ok.mundo.jogadores.find(x=>x.id===p.id).clubeNome,destino.nome);
 assert.equal(ok.tecnico.gestao.ofertas.itens.find(x=>x.id===o.id).status,'aceita');
 assert.equal(ok.tecnico.gestao.saldo,r.tecnico.gestao.saldo+o.valor);
 assert.equal(negociarElencoTecnico(ok,'oferta-aceitar',o.id).tecnico.avisoGestao.erro,true,'não vende duas vezes');
 const nao=negociarElencoTecnico(r,'oferta-recusar',o.id);
 assert.equal(nao.tecnico.gestao.ofertas.itens.find(x=>x.id===o.id).status,'recusada');
 assert.equal(nao.mundo.jogadores.find(x=>x.id===p.id).clubeNome,r.tecnico.clube);
});

test('entre paradas a proposta segue pendente; o calendário para no último dia e depois ela expira',()=>{
 const {c,p}=cenario(),{r,o}=ateChegada(c,p);
 const andando={...r,tecnico:fecharJanelaIntermediariaHistoria(r.tecnico)};
 assert.deepEqual(ofertasRespondiveisF8(andando.tecnico),[],'só se responde com o calendário parado');
 assert.ok(!ofertasExpiradasF8(andando.tecnico).some(x=>x.id===o.id),'ainda não venceu');
 assert.equal(negociarElencoTecnico(andando,'oferta-aceitar',o.id).tecnico.avisoGestao.erro,true);
 // Paradas seguintes até o último dia da proposta.
 let t=andando.tecnico,estado=andando;
 while(proximoDiaEventoIntermediarioF8(t)!==null&&proximoDiaEventoIntermediarioF8(t)<o.prazo){
  const j=pausaEventoOfertasF8(t,{data:99});estado=gerarOfertasIntermediariasF8({...estado,tecnico:{...t,janelaIntermediariaHistoria:j}});t=fecharJanelaIntermediariaHistoria(estado.tecnico);estado={...estado,tecnico:t};
 }
 assert.equal(proximoDiaEventoIntermediarioF8(t),o.prazo,'para no último dia');
 const ultimo=pausaEventoOfertasF8(t,{data:99});estado=gerarOfertasIntermediariasF8({...estado,tecnico:{...t,janelaIntermediariaHistoria:ultimo}});
 assert.ok(ofertasRespondiveisF8(estado.tecnico).some(x=>x.id===o.id),'ainda respondível no último dia');
 assert.ok(mensagensEscritorioF10(estado).find(m=>m.ofertaId===o.id).titulo.includes('vence hoje'));
 // Jogos passam do prazo: expira e não pode mais ser aceita.
 const depois={...estado,tecnico:{...fecharJanelaIntermediariaHistoria(estado.tecnico),calendarioRecentes:[...estado.tecnico.calendarioRecentes,{ano:estado.tecnico.ano,data:1+(o.prazo+2)/28}]}};
 assert.ok(diaFiscalAtualF8(depois.tecnico)>o.prazo);
 assert.ok(ofertasExpiradasF8(depois.tecnico).some(x=>x.id===o.id));
 assert.equal(negociarElencoTecnico(depois,'oferta-aceitar',o.id).tecnico.avisoGestao.erro,true);
 assert.ok(mensagensEscritorioF10(depois).some(m=>m.id==='oferta-expirada:'+o.id||m.id.startsWith('ofertas-expiradas:')));
});

test('evento depois do próximo jogo não para o calendário antes da hora',()=>{
 const {c,p}=cenario(),r=gerarOfertasIntermediariasF8(c),t=fecharJanelaIntermediariaHistoria(r.tecnico),dia=proximoDiaEventoIntermediarioF8(t);
 assert.ok(dia!==null);
 assert.equal(pausaEventoOfertasF8(t,{data:1+(dia-1)/28}),null,'jogo antes do evento: joga primeiro');
 assert.ok(pausaEventoOfertasF8(t,{data:1+dia/28}),'evento no dia do jogo: para antes');
 assert.equal(pausaEventoOfertasF8(r.tecnico,{data:99}),null,'parada aberta não abre outra');
});
