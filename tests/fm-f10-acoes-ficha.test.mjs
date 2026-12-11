import test from 'node:test';
import assert from 'node:assert/strict';
import {criarJogador} from '../src/jogador/rapido.js';
import * as T from '../src/treinador/tecnico.js';
import {acoesFichaJogadorF10,solicitarNegociacaoF10,consumirNegociacaoF10} from '../src/treinador/negociacaoFichaF10.js';
import {consultarCompraScoutingHistoria} from '../src/treinador/mercadoTecnico.js';
function carreira(){
 const base=criarJogador({nome:'Ficha Mercado',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'FICHA-MERCADO'});
 let c=T.iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};const o=c.tecnico.opcoesInicio?.[0];if(o)c=T.iniciarNoClubeIdolo(c,o.clube);c=T.prepararElencoTecnico(c);
 return {...c,tecnico:{...c.tecnico,gestao:{...c.tecnico.gestao,elenco:c.tecnico.gestao.elenco.slice(0,25),saldo:1e9}}};
}
test('F10.6: a ficha mostra as mesmas condições da cotação do mercado, sem alterar a carreira',()=>{
 const c=carreira(),antes=JSON.stringify(c),t=c.tecnico;
 const fora=c.mundo.jogadores.filter(p=>!p.aposentado&&p.clubeNome&&p.clubeNome!==t.clube).slice(0,300);
 let livres=0;
 for(const p of fora){
  const q=acoesFichaJogadorF10(c,p.id),compra=q.acoes.find(a=>a.tipo==='compra'),cot=consultarCompraScoutingHistoria(c,p.id);
  assert.equal(compra.disponivel,cot.status==='negociavel');assert.equal(compra.motivo,cot.motivo);
  if(compra.disponivel)livres++;
 }
 assert.ok(livres>0);
 // Jogador do clube fora do elenco gerido (cadastro do mundo) não recebe ações.
 const ids=new Set(t.gestao.elenco.map(j=>String(j.mundoId??j.id)));
 const fora25=c.mundo.jogadores.find(p=>p.clubeNome===t.clube&&!ids.has(String(p.id)));
 if(fora25)assert.deepEqual(acoesFichaJogadorF10(c,fora25.id).acoes,[]);
 assert.equal(acoesFichaJogadorF10({...c,tecnico:{...t,modalidade:'express'}},fora[0].id),null);
 assert.equal(acoesFichaJogadorF10({...c,tecnico:{...t,tipoEquipe:'selecao'}},fora[0].id),null);
 assert.equal(JSON.stringify(c),antes);
});
test('F10.6: pedido só com ação disponível, consumido uma vez e no mesmo clube/temporada',()=>{
 const c=carreira(),t=c.tecnico,eventos=[],alvo={dispatchEvent:e=>eventos.push(e.detail)};
 const ok=c.mundo.jogadores.find(p=>acoesFichaJogadorF10(c,p.id)?.acoes.some(a=>a.tipo==='compra'&&a.disponivel));
 const bloqueado=c.mundo.jogadores.find(p=>acoesFichaJogadorF10(c,p.id)?.acoes.some(a=>a.tipo==='compra'&&!a.disponivel));
 assert.equal(solicitarNegociacaoF10(c,bloqueado.id,'compra',{alvo}),false);assert.equal(eventos.length,0);
 assert.equal(solicitarNegociacaoF10(c,ok.id,'compra',{alvo,agora:1000}),true);
 assert.deepEqual(eventos[0],{id:String(ok.id),tipo:'compra',clube:t.clube,ano:t.ano,em:1000});
 assert.equal(consumirNegociacaoF10('Outro',t.ano,{agora:1001}),null);
 assert.equal(consumirNegociacaoF10(t.clube,t.ano,{agora:1002}),null);
 solicitarNegociacaoF10(c,ok.id,'compra',{alvo,agora:1000});
 assert.equal(consumirNegociacaoF10(t.clube,t.ano,{agora:40000}),null);
 solicitarNegociacaoF10(c,ok.id,'compra',{alvo,agora:1000});
 assert.equal(consumirNegociacaoF10(t.clube,t.ano,{agora:2000}).id,String(ok.id));
 assert.equal(consumirNegociacaoF10(t.clube,t.ano,{agora:2001}),null);
});
test('Elenco real acima de 30 não bloqueia contratações; a trava técnica fica em 45',async()=>{
 const {LIMITE_ELENCO_HISTORIA}=await import('../src/treinador/mercadoTecnico.js');
 const base=criarJogador({nome:'Elenco Cheio',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'FICHA-MERCADO'});
 let c=T.iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 // Atlético-MG começa com 38 atletas no catálogo real: antes da correção, toda compra caía em 'inscricao'.
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2,clube:'Atlético-MG',clubeInicialEscolhido:true}};c=T.prepararElencoTecnico(c);
 c={...c,tecnico:{...c.tecnico,gestao:{...c.tecnico.gestao,saldo:1e9}}};
 const g=c.tecnico.gestao;assert.ok(g.elenco.length>30,'o clube de teste começa com elenco real acima de 30');
 const fora=c.mundo.jogadores.filter(p=>!p.aposentado&&p.clubeNome&&p.clubeNome!==c.tecnico.clube).slice(0,300);
 assert.ok(fora.some(p=>consultarCompraScoutingHistoria(c,p.id).status==='negociavel'));
 // A contratação direta usa a mesma trava: acima de 30 o erro nunca é de limite de elenco.
 const {contratarJogadorTecnico}=await import('../src/treinador/mercadoTecnico.js');
 for(const p of fora.filter(p=>consultarCompraScoutingHistoria(c,p.id).status==='negociavel').slice(0,3)){
  try{contratarJogadorTecnico(c,p.id);}catch(e){assert.doesNotMatch(e.message,/30 jogadores|limite técnico|Limite de 30/i);}
 }
 const cheio={...c,tecnico:{...c.tecnico,gestao:{...g,elenco:Array.from({length:LIMITE_ELENCO_HISTORIA},(_,i)=>g.elenco[i%g.elenco.length])}}};
 const q=fora.map(p=>consultarCompraScoutingHistoria(cheio,p.id)).find(x=>x.status==='inscricao');
 assert.equal(LIMITE_ELENCO_HISTORIA,45);assert.match(q.motivo,/Limite técnico de 45 atletas/);
});
test('F8.7: observar pela ficha usa a lista do scouting, sem crédito, e respeita o limite',async()=>{
 const {observacaoFichaF10,alternarObservacaoF10,EVENTO_OBSERVAR_F10}=await import('../src/treinador/negociacaoFichaF10.js');
 const {agirScoutingHistoria,estadoScoutingHistoria,LIMITE_OBSERVACAO_HISTORIA}=await import('../src/treinador/scoutingHistoria.js');
 const c=carreira(),t=c.tecnico;
 const alvo=c.mundo.jogadores.find(p=>!p.aposentado&&p.clubeNome&&p.clubeNome!==t.clube&&p.posicao);
 const proprio=c.mundo.jogadores.find(p=>p.clubeNome===t.clube);
 assert.equal(observacaoFichaF10(c,proprio.id),null);
 assert.deepEqual(observacaoFichaF10(c,alvo.id),{observado:false,disponivel:true,motivo:null,total:0});
 const eventos=[];const alvoEventos={dispatchEvent:e=>eventos.push(e)};
 const acao=alternarObservacaoF10(c,alvo.id,{alvo:alvoEventos});
 assert.equal(eventos[0].type,EVENTO_OBSERVAR_F10);assert.deepEqual(eventos[0].detail,acao);
 const n=agirScoutingHistoria(c,acao);
 assert.deepEqual(estadoScoutingHistoria(n).observados,[String(alvo.id)]);
 assert.equal(estadoScoutingHistoria(n).gastos,0);
 assert.equal(observacaoFichaF10(n,alvo.id).observado,true);
 assert.equal(alternarObservacaoF10(n,alvo.id,{alvo:alvoEventos}).tipo,'remover');
 const s=estadoScoutingHistoria(n);
 const cheia={...n,tecnico:{...n.tecnico,scoutingHistoria:{...s,observados:Array.from({length:LIMITE_OBSERVACAO_HISTORIA},(_,i)=>'x'+i)}}};
 const q=observacaoFichaF10(cheia,alvo.id);
 assert.equal(q.disponivel,false);assert.match(q.motivo,/já tem 40/);
 assert.equal(alternarObservacaoF10(cheia,alvo.id,{alvo:alvoEventos}),null);
});
test('F10.6: atleta do próprio elenco recebe renovar e pôr à venda com as regras da aba Elenco',async()=>{
 const {TIPOS_ELENCO_F10}=await import('../src/treinador/negociacaoFichaF10.js');
 const c=carreira(),t=c.tecnico,g=t.gestao;
 const j=g.elenco.find(x=>!x.emprestimo&&x.mundoId!=null);
 const curto={...c,tecnico:{...t,gestao:{...g,elenco:g.elenco.map(x=>x===j?{...x,contrato:1}:x)}}};
 const q=acoesFichaJogadorF10(curto,j.mundoId);
 assert.equal(q.proprio,true);
 assert.deepEqual(q.acoes.map(a=>a.tipo),['renovacao','lista']);
 const longo={...c,tecnico:{...t,gestao:{...g,elenco:g.elenco.map(x=>x===j?{...x,contrato:4}:x)}}};
 assert.deepEqual(acoesFichaJogadorF10(longo,j.mundoId).acoes.map(a=>a.tipo),['lista']);
 const listado={...longo,tecnico:{...longo.tecnico,gestao:{...longo.tecnico.gestao,listaTransferencia:[j.mundoId]}}};
 assert.equal(acoesFichaJogadorF10(listado,j.mundoId).acoes[0].rotulo,'Tirar da venda');
 // Um pedido de elenco não é consumido pela tela de mercado e espera a tela certa.
 const a=q.acoes.find(x=>x.tipo==='renovacao');
 if(a.disponivel){
  assert.equal(solicitarNegociacaoF10(curto,j.mundoId,'renovacao',{agora:5000,alvo:null}),true);
  assert.equal(consumirNegociacaoF10(t.clube,t.ano,{agora:5001}),null);
  assert.equal(consumirNegociacaoF10(t.clube,t.ano,{agora:5002,tipos:TIPOS_ELENCO_F10}).tipo,'renovacao');
 }
 console.log('janela aberta no fixture:',a.disponivel);
});
