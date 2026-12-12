import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES} from '../src/dados/data.js';
import {gerarMundoJogadores} from '../src/comum/lib.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {prepararGestaoTecnico,negociarElencoTecnico} from '../src/treinador/mercadoTecnico.js';
import {pausaJanelaIntermediariaHistoria,fecharJanelaIntermediariaHistoria} from '../src/treinador/janelaRecrutamentoHistoria.js';
import {jogadorDaGestao} from '../src/simulacao/elencoUnificado.js';
import {gerarOfertasIntermediariasF8} from '../src/treinador/ofertasIntermediariasF8.js';
import {ofertasRespondiveisF8,ofertasExpiradasF8} from '../src/treinador/janelaOfertasF8.js';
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

test('janela intermediária: proposta gerada uma vez, pela rota da venda intermediária',()=>{
 const {c,p,destino}=cenario();
 const r=gerarOfertasIntermediariasF8(c),ofs=ofertasRespondiveisF8(r.tecnico);
 const o=ofs.find(x=>x.mundoId===p.id);
 assert.ok(o,'atleta listado recebe proposta');
 assert.equal(o.clube,destino.nome);assert.equal(o.janela,'intermediaria');assert.equal(o.contraproposta,'indisponivel');
 assert.ok(ofs.length<=3);
 assert.deepEqual(gerarOfertasIntermediariasF8(r),r,'a mesma janela não gera de novo');
 assert.deepEqual(gerarOfertasIntermediariasF8(c),r,'sorteio estável');
 const m=mensagensEscritorioF10(r).find(x=>x.ofertaId===o.id);
 assert.ok(m&&m.contraproposta===false,'Escritório oferece aceitar e recusar, sem contraproposta');
});

test('aceitar vende ao clube da proposta; recusar só marca',()=>{
 const {c,p,destino}=cenario(),r=gerarOfertasIntermediariasF8(c),o=ofertasRespondiveisF8(r.tecnico).find(x=>x.mundoId===p.id);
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

test('retomar o calendário encerra a janela: a proposta expira e não pode mais ser aceita',()=>{
 const {c,p}=cenario(),r=gerarOfertasIntermediariasF8(c),o=ofertasRespondiveisF8(r.tecnico).find(x=>x.mundoId===p.id);
 const fechado={...r,tecnico:fecharJanelaIntermediariaHistoria(r.tecnico)};
 assert.deepEqual(ofertasRespondiveisF8(fechado.tecnico),[]);
 assert.ok(ofertasExpiradasF8(fechado.tecnico).some(x=>x.id===o.id));
 assert.equal(negociarElencoTecnico(fechado,'oferta-aceitar',o.id).tecnico.avisoGestao.erro,true);
 assert.ok(mensagensEscritorioF10(fechado).some(m=>m.id.startsWith('ofertas-expiradas:')));
});
