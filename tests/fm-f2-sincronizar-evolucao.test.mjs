import test from 'node:test';
import assert from 'node:assert/strict';
import {sincronizarEvolucaoMensalF2} from '../src/treinador/sincronizarEvolucaoMensalF2.js';
import {elencosParaLigasRapidas} from '../src/jogador/escalacoesLigasRapido.js';
import {sincronizarCopasMercadoHistoria} from '../src/treinador/inscricoesMercadoHistoria.js';
const jogador={id:1,nome:'Jovem',clubeNome:'A',liga:'l',posicao:'MC',idade:19,ovr:55,potencial:97,picoIdade:28,salario:10,contrato:2,valor:100};
function fixture(){
 const mundo={temporada:4,jogadores:[{...jogador},{id:2,nome:'Rival',clubeNome:'B',liga:'l',posicao:'ATA',ovr:70}],ajustesSalariaisHistoria:{versao:1,ano:2030,temporada:5,ultimoDia:100,ajustes:[]}};
 const calendario=[{nome:'B',forca:70},{nome:'B',forca:70}],confrontos=[{nome:'B',golsPro:1}],classificacao=[{nome:'A',pontos:3}];
 return {codigo:'teste',mundo,tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030,fase:'calendario',elenco:55,forcasMundo:{A:55,B:70},gestao:{clube:'A',ano:2030,cadastroUnificado:1,saldo:1000,elenco:[{...jogador,mundoId:1,qualidade:55}]},saldoMensalF2:{versao:1,clube:'A',ano:2030,atletas:[{id:'1',base:{id:'1',idade:20,posicao:'MC',ovr:55,potencial:97,picoIdade:28},contexto:{estrutura:95,treino:1},utilizacoes:Array(6).fill(1)}]},temporadaPausada:{tipo:'calendario',indice:1,calendario,confrontos,classificacao,mundo:{mercadoCanonicoHistoria:true,equipes:[{nome:'A',liga:'l',elenco:55},{nome:'B',liga:'l',elenco:70}],elencos:elencosParaLigasRapidas(mundo.jogadores),ligas:{l:{progresso:.5}},memoria:{1:{carga:10}},seed:'fixa'}},copasEmJogo:{campeonatos:[{fase:'grupo',usuario:'A',forcas:{A:55,B:70},forcaUsuario:55,pool:[{nome:'A',forca:55}],times:[]}]}}};
}
test('F2: transação atualiza jogador, gestão, força e projeções sem tocar histórico/finanças',()=>{
 const c=fixture(),antes=JSON.stringify(c),r=sincronizarEvolucaoMensalF2(c);assert.equal(r.ok,true,r.motivo);assert.deepEqual(r.mudancas,['1']);
 const n=r.estado,p=n.mundo.jogadores[0],g=n.tecnico.gestao;
 assert.ok(p.ovr>55);assert.equal(g.elenco[0].qualidade,p.ovr);assert.equal(g.elenco[0].valor,p.valor);assert.equal(p.salario,10);assert.equal(g.saldo,1000);
 assert.strictEqual(n.mundo.ajustesSalariaisHistoria,c.mundo.ajustesSalariaisHistoria);
 const a=c.tecnico.temporadaPausada,b=n.tecnico.temporadaPausada;
 assert.strictEqual(b.confrontos,a.confrontos);assert.strictEqual(b.classificacao,a.classificacao);assert.strictEqual(b.calendario[0],a.calendario[0]);assert.strictEqual(b.mundo.ligas,a.mundo.ligas);assert.strictEqual(b.mundo.memoria,a.mundo.memoria);assert.equal(b.mundo.seed,'fixa');
 assert.equal(n.tecnico.copasEmJogo.campeonatos[0].forcaUsuario,n.tecnico.forcasMundo.A);
 assert.equal(JSON.stringify(c),antes);
 assert.strictEqual(sincronizarEvolucaoMensalF2(n).estado,n);
});
test('F2: falha fechada diante de partida ativa, copa pendente ou projeção divergente',()=>{
 for(const tipo of ['manual','copa','legado','divergente']){
  const c=fixture();if(tipo==='manual')c.tecnico.partidaManualHistoria={};if(tipo==='copa')c.tecnico.copasEmJogo.campeonatos[0].resultado={};if(tipo==='legado')delete c.tecnico.temporadaPausada.mundo.mercadoCanonicoHistoria;if(tipo==='divergente')c.tecnico.temporadaPausada.mundo.elencos.A=[];
  const antes=JSON.stringify(c),r=sincronizarEvolucaoMensalF2(c);assert.equal(r.ok,false,tipo);assert.strictEqual(r.estado,c);assert.equal(JSON.stringify(c),antes);
 }
});


function comMarco(data){
 const c=fixture(),t=c.tecnico;
 t.temporadaPausada.datas=[4,8.3];
 t.copasEmJogo={...t.copasEmJogo,calendarioVersao:1,clube:'A',ano:2030,indice:-1,dataAtual:data,pausa:{id:'fim',tipo:'liga',data,titulo:'Fim do campeonato'},vistos:['inicio','metade'],eventos:[]};
 return c;
}
test('F2: marco futuro da liga não bloqueia crédito e mantém agenda intocada',()=>{
 const c=comMarco(12.05),a=c.tecnico.copasEmJogo,antes=JSON.stringify(c);
 const r=sincronizarEvolucaoMensalF2(c);assert.equal(r.ok,true,r.motivo);assert.deepEqual(r.mudancas,['1']);
 const n=r.estado.tecnico.copasEmJogo;
 assert.strictEqual(n.pausa,a.pausa);assert.strictEqual(n.vistos,a.vistos);assert.strictEqual(n.eventos,a.eventos);assert.equal(n.indice,a.indice);assert.equal(n.dataAtual,a.dataAtual);
 assert.equal(n.campeonatos[0].forcaUsuario,r.estado.tecnico.forcasMundo.A);
 assert.equal(JSON.stringify(c),antes);
});
test('F2: não passa marco atual, passado, externo, data desconhecida ou confronto ativo',()=>{
 for(const tipo of ['atual','passado','externo','sem-data','confronto','sem-liga']){
  const c=comMarco(tipo==='atual'?8.3:tipo==='passado'?7.5:12.05);
  if(tipo==='externo')c.tecnico.copasEmJogo.pausa.tipo='continental';
  if(tipo==='sem-data')delete c.tecnico.temporadaPausada.datas;
  if(tipo==='confronto')c.tecnico.copasEmJogo.campeonatos[0].pernaIda={casa:'A',fora:'B'};
  if(tipo==='sem-liga')c.tecnico.temporadaPausada.indice=2;
  const r=sincronizarEvolucaoMensalF2(c);assert.equal(r.ok,false,tipo);assert.strictEqual(r.estado,c);
 }
});
test('F2: exceção de marco futuro não autoriza transferências de mercado',()=>{
 const a=comMarco(12.05).tecnico.copasEmJogo;
 const r=sincronizarCopasMercadoHistoria(a,[{id:'1',de:'B',para:'A'}],{A:60,B:65},'A',{clubesForca:['A'],proximaDataLigaF2:8.3});
 assert.equal(r.ok,false);
 assert.equal(sincronizarCopasMercadoHistoria(a,[],{A:60},'A').ok,false);
});
