import test from 'node:test';
import {CLUBES} from '../src/dados/data.js';
import assert from 'node:assert/strict';
import {gerarMundoJogadores} from '../src/comum/lib.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {prepararGestaoTecnico,negociarElencoTecnico,consultarCompraScoutingHistoria,consultarVendaIntermediariaHistoria,venderJogadorTecnico} from '../src/treinador/mercadoTecnico.js';
import {pausaJanelaIntermediariaHistoria,fecharJanelaIntermediariaHistoria} from '../src/treinador/janelaRecrutamentoHistoria.js';
import {jogadorDaGestao} from '../src/simulacao/elencoUnificado.js';
import {estatisticasDasPartidas} from '../src/simulacao/estatisticasMundo.js';
import {aplicarCreditoMensalAtletaF2,creditoAplicadoValidoF2,atletaBaseCreditoF2,reconciliarOvrAnualF2} from '../src/simulacao/creditoPermanenteF2.js';
import {evolucaoProgressivaHistoria} from '../src/simulacao/desenvolvimentoAtletaHistoria.js';
function fixture(){
 let c=prepararGestaoTecnico({nome:'Treinador',idade:45,ano:2030,mundo:gerarMundoJogadores(geradorTecnico('unificado')),tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'Avaí',liga:'brasileirao',elenco:65,ano:2030,fase:'pretemporada',temporadas:[],personagens:[],reputacao:50,moral:50,diretoria:60,torcida:50}});
 const p={id:'livre-fixture',nome:'Livre',clubeNome:null,contrato:0,salario:0,economia:c.mundo.economia,ovr:45,idade:23,posicao:'ATA',liga:'brasileirao',carreira:{jogos:10,gols:2}};
 const calendario={tipo:'calendario',indice:1,datas:[6.9,7.2],calendario:[{nome:'B',forca:60},{nome:'B',forca:60}],mundo:{mercadoCanonicoHistoria:true,equipes:[],elencos:{},ligas:{},memoria:{}}};
 const t={...c.tecnico,fase:'calendario',temporadaPausada:calendario};
 return {...c,mundo:{...c.mundo,jogadores:[...c.mundo.jogadores,p]},tecnico:{...t,janelaIntermediariaHistoria:pausaJanelaIntermediariaHistoria(t,{data:7.2})}};
}
test('agente livre entra por scouting, sem duplicação e com ajuste de salários',()=>{
 const c=fixture(),id='livre-fixture',q=consultarCompraScoutingHistoria(c,id);assert.equal(q.status,'negociavel',q.motivo);assert.equal(q.agenteLivre,true);assert.equal(q.pedido,0);assert.equal(q.piso,0);assert.ok(q.salario>0);
 const termos={cotacao:q,valor:q.pedido,salario:q.salarioExigido??q.salario,anos:3,luvas:0};
 assert.equal(negociarElencoTecnico(c,'compra',id).tecnico.avisoGestao.erro,true);
 const r=negociarElencoTecnico(c,'compra-scouting',id,termos);assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);
 assert.equal(r.mundo.jogadores.filter(p=>p.id===id).length,1);
 const p=r.mundo.jogadores.find(p=>p.id===id);assert.equal(p.clubeNome,c.tecnico.clube);assert.equal(p.salario,q.salario);assert.equal(p.chegadaIntermediariaHistoria.diaFiscal,168);
 assert.equal(r.tecnico.gestao.saldo,c.tecnico.gestao.saldo);assert.equal(r.mundo.transferencias.at(-1).valor,0);assert.equal(r.mundo.transferencias.at(-1).tipo,'livre');
 assert.equal(r.mundo.ajustesSalariaisHistoria.ajustes.find(x=>x[0]===c.tecnico.clube)[1],-q.salario*168);
 assert.equal(negociarElencoTecnico(r,'compra-scouting',id,termos).tecnico.avisoGestao.erro,true);
 assert.equal(negociarElencoTecnico({...c,tecnico:fecharJanelaIntermediariaHistoria(c.tecnico)},'compra-scouting',id,termos).tecnico.avisoGestao.erro,true);
});
test('contratação de vinculado de outra liga ou liberado nesta edição fica bloqueada',()=>{
 const c=fixture(),p=c.mundo.jogadores.find(p=>p.clubeNome&&p.clubeNome!==c.tecnico.clube&&p.liga!==c.tecnico.liga);assert.equal(consultarCompraScoutingHistoria(c,p.id).status,'janela');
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

test('vinculado da mesma liga pode ser comprado sem memória a migrar; vendedor recebe preço',()=>{
 let c=fixture();const modelo=c.mundo.jogadores.find(p=>p.clubeNome&&p.clubeNome!==c.tecnico.clube&&p.liga===c.tecnico.liga);
 assert.ok(modelo);
 const origem=modelo.clubeNome,p={...modelo,id:'vinculado-fixture',nome:'Excedente',ovr:45,potencial:65,idade:23,contrato:2,emprestimo:undefined,movimentos:[],aposentado:false,voce:false};
 c={...c,mundo:{...c.mundo,jogadores:[...c.mundo.jogadores,p],caixaClubes:{...c.mundo.caixaClubes,[origem]:5000}}};
 const q=consultarCompraScoutingHistoria(c,p.id);assert.equal(q.status,'negociavel',q.motivo);
 const termos={cotacao:q,valor:q.pedido,salario:q.salarioExigido??q.salario,anos:3,luvas:0};
 const bloqueado={...c,tecnico:{...c.tecnico,temporadaPausada:{...c.tecnico.temporadaPausada,mundo:{...c.tecnico.temporadaPausada.mundo,memoria:{[p.id]:{carga:30,rodada:5}}}}}};
 assert.equal(consultarCompraScoutingHistoria(bloqueado,p.id).status,'janela');
 const antes=JSON.stringify(c),r=negociarElencoTecnico(c,'compra-scouting',p.id,termos);assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);
 assert.equal(JSON.stringify(c),antes);assert.equal(r.mundo.caixaClubes[origem],5000+q.pedido);
 const atleta=r.mundo.jogadores.find(x=>x.id===p.id);assert.equal(atleta.clubeNome,c.tecnico.clube);assert.equal(atleta.chegadaIntermediariaHistoria.origem,origem);assert.equal(r.mundo.jogadores.filter(x=>x.id===p.id).length,1);
 assert.equal(negociarElencoTecnico(r,'compra-scouting',p.id,termos).tecnico.avisoGestao.erro,true);
});
test('única participação comprovada pelo clube anterior não é atribuída ao destino',()=>{
 const p={id:1,nome:'Reforço',clubeNome:'A',posicao:'ATA',ovr:70,idade:23,carreira:{jogos:10,gols:2},chegadaIntermediariaHistoria:{ano:2030,clube:'A',origem:'B',diaFiscal:168}};
 const antes={jogadores:[p]},mundo={temporada:1,jogadores:[{...p,jogos:30,gols:8}]};
 const jogo={casa:'B',fora:'C',golsCasa:1,golsFora:0,lancesAtletas:[{ids:['1'],gols:[['1',null]],goleiro:null},null]};
 const r=estatisticasDasPartidas(mundo,antes,{ano:2030,clube:'A',classificacoesMundo:{teste:{jogos:[jogo]}}},'teste',{separarClubesHistoria:true}).jogadores[0];
 assert.deepEqual(r.porClubeTemporada,[['B',1,1,0]]);assert.equal(r.carreira.jogos,11);
});

test('venda intermediária: proposta identificada, caixa bilateral, cobertura e recusa de memória ativa',()=>{
 let c=fixture();const t=c.tecnico,g=t.gestao,modelo=c.mundo.jogadores.find(p=>p.clubeNome===t.clube&&!p.aposentado&&p.posicao==='ATA');
 // Fixar um comprador que efetivamente tenha vaga e força compatível, em vez do primeiro atleta do cadastro.
 const destino=CLUBES.find(cl=>{const n=c.mundo.jogadores.filter(p=>p.clubeNome===cl.nome&&!p.aposentado).length;return cl.nome!==t.clube&&(t.ligasMundo?.[cl.nome]||cl.liga)===t.liga&&n>0&&n<30;});
 assert.ok(destino,'fixture precisa de clube elegível com vaga');
 const forca=t.forcasMundo?.[destino.nome]??destino.forca??60;
 const p={...modelo,id:'venda-fixture',nome:'Excedente venda',ovr:Math.round(forca),contrato:2,salario:5,valor:50,voce:false,emprestimo:undefined,movimentos:[]};
 c={...c,mundo:{...c.mundo,jogadores:[...c.mundo.jogadores,p],caixaClubes:{[t.clube]:g.saldo,[destino.nome]:100000},financasClubesV2:{[destino.nome]:{tetoSalarial:100000}}},tecnico:{...t,gestao:{...g,elenco:[...g.elenco,jogadorDaGestao(p)]},calendarioRecentes:[{ano:t.ano,data:6.9}]}};
 const q=consultarVendaIntermediariaHistoria(c,p.id);assert.equal(q.status,'negociavel',q.motivo);assert.equal(q.destino,destino.nome);
 const bloqueado={...c,tecnico:{...c.tecnico,calendarioRecentes:[{ano:t.ano,data:6.9,partidaId:'carga',escalacao:{clube:t.clube},cargaFisicaHistoria:[[p.id,90]]}]}};
 assert.equal(consultarVendaIntermediariaHistoria(bloqueado,p.id).status,'memoria');
 const antes=JSON.stringify(c),r=negociarElencoTecnico(c,'venda-intermediaria',p.id,{cotacao:q});assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);
 assert.equal(JSON.stringify(c),antes);assert.equal(r.mundo.caixaClubes[destino.nome],100000-q.valor);assert.equal(r.tecnico.gestao.saldo,g.saldo+q.valor);
 assert.equal(r.mundo.jogadores.find(x=>x.id===p.id).clubeNome,destino.nome);assert.equal(r.mundo.jogadores.find(x=>x.id===p.id).chegadaIntermediariaHistoria.origem,t.clube);
 assert.equal(negociarElencoTecnico(r,'venda-intermediaria',p.id,{cotacao:q}).tecnico.avisoGestao.erro,true);
 assert.equal(negociarElencoTecnico(c,'venda-intermediaria',p.id,{cotacao:{...q,valor:q.valor+1}}).tecnico.avisoGestao.erro,true);
});

import {elencosParaLigasRapidas} from '../src/jogador/escalacoesLigasRapido.js';
import {rotaIntermediariaHistoria,dataOperacaoMercadoHistoria} from '../src/treinador/rotasMercadoIntermediarioHistoria.js';
test('compra intermediária transfronteiriça sem memória, em edição externa ativa, preserva projeções e caixa',()=>{
 let c=fixture(),t=c.tecnico;
 const modelo=c.mundo.jogadores.find(p=>p.clubeNome&&p.liga==='argentina'&&!p.aposentado);
 assert.ok(modelo,'origem argentina no catálogo');
 const p={...modelo,id:'externo-intermediario',nome:'Excedente externo',ovr:45,potencial:65,idade:23,contrato:2,emprestimo:undefined,movimentos:[],aposentado:false,voce:false};
 const origem=p.clubeNome,jogadores=[...c.mundo.jogadores,p],elencos=elencosParaLigasRapidas(jogadores);
 const ligas={argentina:{progresso:.5,classificacao:[{nome:origem,pontos:20}],jogos:[{casa:origem,fora:'Outro',golsCasa:1,golsFora:0}]}};
 const m={...t.temporadaPausada.mundo,equipes:[{nome:origem,liga:'argentina',elenco:60}],elencos:{[origem]:elencos[origem]},periodos:{argentina:{inicio:1.5,fim:12.05}},ligas};
 c={...c,mundo:{...c.mundo,jogadores,caixaClubes:{...c.mundo.caixaClubes,[origem]:5000}},tecnico:{...t,temporadaPausada:{...t.temporadaPausada,mundo:m}}};
 const q=consultarCompraScoutingHistoria(c,p.id);assert.equal(q.status,'negociavel',q.motivo);
 const antes=JSON.stringify(c),r=negociarElencoTecnico(c,'compra-scouting',p.id,{cotacao:q,valor:q.pedido,salario:q.salarioExigido??q.salario,anos:3,luvas:0});
 assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);assert.equal(JSON.stringify(c),antes);
 assert.equal(r.mundo.jogadores.find(x=>x.id===p.id).liga,t.liga);
 assert.equal(r.mundo.caixaClubes[origem],5000+q.pedido);
 assert.ok(!r.tecnico.temporadaPausada.mundo.elencos[origem].some(x=>x.id===p.id));
 assert.equal(r.tecnico.temporadaPausada.mundo.ligas,ligas);
 const comMemoria={...c,tecnico:{...c.tecnico,temporadaPausada:{...c.tecnico.temporadaPausada,mundo:{...m,memoria:{[p.id]:{minutos:90}}}}}};
 assert.equal(consultarCompraScoutingHistoria(comMemoria,p.id).status,'janela');
 assert.equal(rotaIntermediariaHistoria(c.tecnico,{clubeNome:'Real Madrid',liga:'espanha'},{clubeNome:t.clube,liga:t.liga}).ok,false);
 assert.equal(rotaIntermediariaHistoria({...c.tecnico,temporadaPausada:{...t.temporadaPausada,mundo:{...m,ligas:{argentina:{progresso:1}}}}},p,{clubeNome:t.clube,liga:t.liga}).ok,false);
});
test('saída usa data efetiva da janela, sem retroceder para apagar pendências',()=>{
 const t=fixture().tecnico;
 const j={...t,calendarioRecentes:[{ano:t.ano,data:6.6}]};
 assert.equal(dataOperacaoMercadoHistoria(j),7);
 assert.equal(dataOperacaoMercadoHistoria({...j,calendarioRecentes:[{ano:t.ano,data:7.1}]}),7.1);
});

test('venda para liga externa ativa mantém partidas, tabela, identidades e ajuste salarial bilateral',()=>{
 let c=fixture();const t=c.tecnico,g=t.gestao,modelo=c.mundo.jogadores.find(p=>p.clubeNome===t.clube&&!p.aposentado&&p.posicao==='ATA');
 const destino=CLUBES.find(cl=>cl.liga==='argentina'&&c.mundo.jogadores.filter(p=>p.clubeNome===cl.nome&&!p.aposentado).length>0&&c.mundo.jogadores.filter(p=>p.clubeNome===cl.nome&&!p.aposentado).length<30);
 assert.ok(destino);
 const p={...modelo,id:'venda-externa-fixture',nome:'Excedente externo',ovr:destino.forca,contrato:2,salario:5,valor:50,voce:false,emprestimo:undefined,movimentos:[]};
 const jogadores=[...c.mundo.jogadores,p],elencos=elencosParaLigasRapidas(jogadores);
 const ligas={argentina:{progresso:.5,classificacao:[{nome:destino.nome,pontos:20}],jogos:[{casa:destino.nome,fora:'Outro',golsCasa:1,golsFora:0}]}};
 const m={...t.temporadaPausada.mundo,equipes:[{nome:destino.nome,liga:'argentina',elenco:destino.forca}],elencos:{[destino.nome]:elencos[destino.nome]},periodos:{argentina:{inicio:1.5,fim:12.05}},ligas};
 c={...c,mundo:{...c.mundo,jogadores,caixaClubes:{[t.clube]:g.saldo,[destino.nome]:100000},financasClubesV2:{[destino.nome]:{tetoSalarial:100000}}},tecnico:{...t,gestao:{...g,elenco:[...g.elenco,jogadorDaGestao(p)]},temporadaPausada:{...t.temporadaPausada,mundo:m},calendarioRecentes:[{ano:t.ano,data:6.9}]}};
 const q=consultarVendaIntermediariaHistoria(c,p.id);assert.equal(q.status,'negociavel',q.motivo);assert.equal(q.destino,destino.nome);
 const antes=JSON.stringify(c),r=negociarElencoTecnico(c,'venda-intermediaria',p.id,{cotacao:q});assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);assert.equal(JSON.stringify(c),antes);
 const atleta=r.mundo.jogadores.find(x=>x.id===p.id);
 assert.equal(atleta.clubeNome,destino.nome);assert.equal(atleta.liga,'argentina');assert.equal(r.mundo.jogadores.length,jogadores.length);
 assert.equal(r.mundo.caixaClubes[destino.nome],100000-q.valor);assert.equal(r.tecnico.gestao.saldo,g.saldo+q.valor);
 assert.equal(r.tecnico.temporadaPausada.mundo.ligas,ligas);assert.ok(r.tecnico.temporadaPausada.mundo.elencos[destino.nome].some(x=>x.id===p.id));
 const ajustes=new Map(r.mundo.ajustesSalariaisHistoria.ajustes);
 assert.equal(ajustes.get(t.clube),p.salario*168);assert.equal(ajustes.get(destino.nome),-atleta.salario*168);
 assert.equal(negociarElencoTecnico(r,'venda-intermediaria',p.id,{cotacao:q}).tecnico.avisoGestao.erro,true);
});


import {verificarEntradaMemoriaHistoria} from '../src/treinador/inscricoesMercadoHistoria.js';
test('compra externa após recuperação comprovada preserva memória histórica e impede apagar pendências',()=>{
 let c=fixture();const t=c.tecnico,modelo=c.mundo.jogadores.find(p=>p.clubeNome&&p.liga==='argentina'&&!p.aposentado);
 const p={...modelo,id:'externo-recuperado',nome:'Excedente recuperado',ovr:45,potencial:65,idade:23,contrato:2,emprestimo:undefined,movimentos:[],aposentado:false,voce:false};
 const origem=p.clubeNome,jogadores=[...c.mundo.jogadores,p],elencos=elencosParaLigasRapidas(jogadores);
 const mem={rodada:5,carga:48,minutos:180,forma:1,lesionadoAte:6,amarelos:0,suspenso:false,disciplina:{'Copa':{amarelos:0,suspenso:false}}};
 const jogos=[{casa:origem,fora:'Outro',rodada:5,golsCasa:1,golsFora:0},{casa:'Outro',fora:origem,rodada:7,golsCasa:0,golsFora:0}];
 const ligas={argentina:{progresso:.5,jogos,classificacao:[]}};
 const m={...t.temporadaPausada.mundo,equipes:[{nome:origem,liga:'argentina',elenco:60}],elencos:{[origem]:elencos[origem]},periodos:{argentina:{inicio:1.5,fim:12.05}},ligas,memoria:{[p.id]:mem}};
 c={...c,mundo:{...c.mundo,jogadores,caixaClubes:{...c.mundo.caixaClubes,[origem]:5000}},tecnico:{...t,temporadaPausada:{...t.temporadaPausada,mundo:m}}};
 const q=consultarCompraScoutingHistoria(c,p.id);assert.equal(q.status,'negociavel',q.motivo);
 const antes=JSON.stringify(c),r=negociarElencoTecnico(c,'compra-scouting',p.id,{cotacao:q,valor:q.pedido,salario:q.salarioExigido??q.salario,anos:3,luvas:0});assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);
 assert.equal(JSON.stringify(c),antes);assert.equal(r.tecnico.temporadaPausada.mundo.memoria,m.memoria);assert.equal(r.tecnico.temporadaPausada.mundo.ligas,ligas);
 assert.equal(r.mundo.jogadores.find(x=>x.id===p.id).clubeNome,t.clube);assert.equal(r.mundo.caixaClubes[origem],5000+q.pedido);
 assert.deepEqual(verificarEntradaMemoriaHistoria(JSON.parse(JSON.stringify(c.tecnico)),p),{ok:true,ultimaRodada:7});
 for(const mod of [{carga:49},{lesionadoAte:7},{amarelos:1},{suspenso:true},{disciplina:{Copa:{amarelos:1}}},{outroCampo:true},{rodada:8}]){
  const bloqueado={...c,tecnico:{...c.tecnico,temporadaPausada:{...c.tecnico.temporadaPausada,mundo:{...m,memoria:{[p.id]:{...mem,...mod}}}}}};
  assert.equal(consultarCompraScoutingHistoria(bloqueado,p.id).status,'janela',JSON.stringify(mod));
 }
});

test('venda do último centroavante nas duas janelas não exige reposição posicional',()=>{
 let c=fixture();const t=c.tecnico,g=t.gestao;
 const destino=CLUBES.find(cl=>cl.nome!==t.clube&&cl.liga===t.liga&&c.mundo.jogadores.filter(p=>p.clubeNome===cl.nome&&!p.aposentado).length>0&&c.mundo.jogadores.filter(p=>p.clubeNome===cl.nome&&!p.aposentado).length<30);
 assert.ok(destino);
 const modelo=c.mundo.jogadores.find(p=>p.clubeNome===t.clube&&!p.aposentado&&p.posicao==='ATA');
 assert.ok(modelo);
 const p={...modelo,id:'ultimo-ata-fixture',nome:'Último centroavante',ovr:destino.forca,contrato:2,salario:5,valor:50,voce:false,emprestimo:undefined,movimentos:[],posicoesSecundarias:[]};
 const jogadores=c.mundo.jogadores.filter(j=>!(j.clubeNome===t.clube&&j.posicao==='ATA')).map(j=>j.clubeNome===t.clube?{...j,posicoesSecundarias:[]}:j).concat(p);
 const elenco=jogadores.filter(j=>j.clubeNome===t.clube&&!j.aposentado).map(jogadorDaGestao);
 c={...c,mundo:{...c.mundo,elencosCompletos:true,jogadores,caixaClubes:{[t.clube]:g.saldo,[destino.nome]:100000},financasClubesV2:{[destino.nome]:{tetoSalarial:100000}}},tecnico:{...t,gestao:{...g,elenco},calendarioRecentes:[{ano:t.ano,data:6.9}]}};
 assert.equal(c.tecnico.gestao.elenco.filter(j=>j.posicao==='ATA').length,1);
 const q=consultarVendaIntermediariaHistoria(c,p.id);assert.equal(q.status,'negociavel',q.motivo);
 assert.match(q.motivo,/improvisação ou base/);
 const antes=JSON.stringify(c),r=negociarElencoTecnico(c,'venda-intermediaria',p.id,{cotacao:q});
 assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);
 assert.equal(JSON.stringify(c),antes);
 assert.equal(r.tecnico.gestao.elenco.filter(j=>j.posicao==='ATA').length,0);
 assert.equal(r.mundo.jogadores.find(j=>j.id===p.id).clubeNome,destino.nome);
 const pre={...c,tecnico:{...c.tecnico,fase:'pretemporada',temporadaPausada:null,janelaIntermediariaHistoria:null,calendarioRecentes:[]}};
 const preparado=prepararGestaoTecnico(pre),alvo=preparado.tecnico.gestao.elenco.find(j=>String(j.mundoId??j.id)===p.id);
 assert.ok(alvo);
 const vendido=venderJogadorTecnico(preparado,alvo.id);
 assert.equal(vendido.tecnico.gestao.elenco.filter(j=>j.posicao==='ATA').length,0);
 assert.notEqual(vendido.mundo.jogadores.find(j=>j.id===p.id).clubeNome,t.clube);
 assert.equal(vendido.mundo.jogadores.length,preparado.mundo.jogadores.length);
});


test('livre na janela intermediária: luvas são o único desembolso imediato e taxa positiva é recusada',()=>{
 const c=fixture(),q=consultarCompraScoutingHistoria(c,'livre-fixture');assert.equal(q.status,'negociavel',q.motivo);
 const luvas=Math.min(10,q.saldo);const termos={cotacao:q,valor:0,salario:q.salario,anos:3,luvas};
 const antes=JSON.stringify(c),r=negociarElencoTecnico(c,'compra-scouting',q.id,termos);assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);
 assert.equal(r.tecnico.gestao.saldo,c.tecnico.gestao.saldo-luvas);assert.equal(r.mundo.transferencias.at(-1).valor,0);
 assert.equal(r.mundo.jogadores.find(p=>p.id===q.id).movimentos.at(-1).luvas,luvas);assert.equal(JSON.stringify(c),antes);
 const invalido=negociarElencoTecnico(c,'compra-scouting',q.id,{...termos,valor:1});assert.equal(invalido.tecnico.avisoGestao.erro,true);assert.deepEqual(invalido.mundo,c.mundo);
});


test('F2 piloto: venda intermediária real preserva crédito, identidade, histórico e limite anual',()=>{
 let c=fixture();const t=c.tecnico,g=t.gestao,modelo=c.mundo.jogadores.find(p=>p.clubeNome===t.clube&&!p.aposentado&&p.posicao==='ATA');
 const destino=CLUBES.find(cl=>{const n=c.mundo.jogadores.filter(p=>p.clubeNome===cl.nome&&!p.aposentado).length;return cl.nome!==t.clube&&(t.ligasMundo?.[cl.nome]||cl.liga)===t.liga&&n>0&&n<30;});
 assert.ok(modelo&&destino);
 const forca=t.forcasMundo?.[destino.nome]??destino.forca??60;
 const inicial={...modelo,id:'venda-credito-f2',nome:'Jovem desenvolvido',ovr:Math.max(40,Math.min(85,Math.round(forca)-3)),idade:19,potencial:99,picoIdade:28,profissionalismo:95,contrato:2,salario:5,valor:50,voce:false,emprestimo:undefined,chegadaIntermediariaHistoria:undefined,atributosHistoria:undefined,movimentos:[]};
 const ctx={ano:t.ano,temporada:(c.mundo.temporada||0)+1,seed:'teste-venda-f2'};
 const p=aplicarCreditoMensalAtletaF2(inicial,{id:inicial.id,base:{id:inicial.id,idade:20,posicao:inicial.posicao,ovr:inicial.ovr,potencial:99,picoIdade:28},contexto:{estrutura:95,treino:1},utilizacoes:Array(8).fill(1)},ctx);
 assert.ok(p.ovr>inicial.ovr,'fixture precisa de crédito efetivamente aplicado');
 c={...c,mundo:{...c.mundo,jogadores:[...c.mundo.jogadores,p],caixaClubes:{[t.clube]:g.saldo,[destino.nome]:100000},financasClubesV2:{[destino.nome]:{tetoSalarial:100000}}},tecnico:{...t,gestao:{...g,elenco:[...g.elenco,jogadorDaGestao(p)]},calendarioRecentes:[{ano:t.ano,data:6.9}]}};
 const q=consultarVendaIntermediariaHistoria(c,p.id);assert.equal(q.status,'negociavel',q.motivo);assert.equal(q.destino,destino.nome);
 const antes=JSON.stringify(c),r=negociarElencoTecnico(c,'venda-intermediaria',p.id,{cotacao:q});
 assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);assert.equal(JSON.stringify(c),antes);
 assert.equal(r.mundo.jogadores.filter(x=>x.id===p.id).length,1);
 const vendido=JSON.parse(JSON.stringify(r.mundo.jogadores.find(x=>x.id===p.id)));
 assert.equal(vendido.clubeNome,destino.nome);assert.equal(vendido.ovr,p.ovr);assert.equal(vendido.atributosHistoria,p.atributosHistoria);
 assert.deepEqual(vendido.creditoMensalAplicadoF2,p.creditoMensalAplicadoF2);
 const credito=creditoAplicadoValidoF2(vendido,ctx);assert.ok(credito);
 const abertura=atletaBaseCreditoF2(vendido,credito),envelhecido={...vendido,idade:20},anual={ano:t.ano,seed:ctx.seed,utilizacao:.5,estrutura:55,treino:0};
 const final=reconciliarOvrAnualF2(envelhecido,abertura,credito,anual);
 assert.equal(final,Math.max(p.ovr,evolucaoProgressivaHistoria({...envelhecido,ovr:inicial.ovr},anual)));
 assert.ok(final<=inicial.ovr+6);assert.equal(r.mundo.caixaClubes[destino.nome],100000-q.valor);assert.equal(r.tecnico.gestao.saldo,g.saldo+q.valor);
});
