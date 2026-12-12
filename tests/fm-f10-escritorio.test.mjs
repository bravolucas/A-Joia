import test from 'node:test';
import assert from 'node:assert/strict';
import {negociarElencoTecnico} from '../src/treinador/mercadoTecnico.js';
import {mensagensEscritorioF10,filtrarEscritorioF10} from '../src/treinador/escritorioF10.js';
const comissao=[{id:'olheiro',profissionalId:'p9',nome:'Zé Olheiro',ano:2030,salario:1},{id:'auxiliar',profissionalId:'p3',nome:'Tita',ano:2030,salario:1}];
const atleta=(id,nome)=>({id,mundoId:id,nome,contrato:3,salario:10,qualidade:60,setor:'MEI'});
const amarelo=(id,n)=>({time:'A',tipo:'amarelo',atleta:{id},minuto:n});
const carreira=()=>({tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'A',liga:'brasileirao',ano:2030,fase:'calendario',
 gestao:{clube:'A',ano:2030,saldo:0,elenco:[atleta(1,'Rui'),atleta(2,'Davi')],movimentos:[],comissao},
 temporadaPausada:{ano:2030,clube:'A',confrontos:[
  {partidaId:'j1',casa:'A',fora:'B',dinamicaHistoria:{disciplina:[amarelo(1,10),amarelo(1,40),{time:'A',tipo:'vermelho',atleta:{id:2},minuto:70}]}},
  {partidaId:'j2',casa:'C',fora:'A',dinamicaHistoria:{disciplina:[]}}]}},mundo:{jogadores:[]}});
test('F10.1a: Escritório reúne jurídico, comissão e pendências com remetente e cargo',()=>{
 let c=carreira();
 c=negociarElencoTecnico(c,'delegacao-scouting-historia','olheiro',{clube:'A',ano:2030,limite:2});
 const antes=JSON.stringify(c),m=mensagensEscritorioF10(c);
 assert.equal(JSON.stringify(c),antes,'leitura não altera o save');
 const pend=m.find(x=>x.id==='pendurado:1');
 assert.equal(pend.remetente,'juridico');assert.equal(pend.cargo,'Departamento jurídico');assert.match(pend.titulo,/Rui está pendurado \(2 amarelos\)/);
 assert.ok(!m.some(x=>x.id==='suspensao:2'),'a suspensão do vermelho já foi cumprida no jogo seguinte');
 const mand=m.find(x=>x.categoria==='comissao');
 assert.equal(mand.remetente,'olheiro');assert.match(mand.titulo,/Zé Olheiro assumiu observação de reforços \(limite 2\)/);
 assert.ok(m.every(x=>x.obrigatoria===false),'nada aqui trava o avanço');
 assert.deepEqual(mensagensEscritorioF10(c).map(x=>x.id),m.map(x=>x.id),'ids estáveis');
 assert.equal(new Set(m.map(x=>x.id)).size,m.length);
 assert.deepEqual(filtrarEscritorioF10(m,{categoria:'disciplina'}).map(x=>x.id),['pendurado:1']);
});
test('F10.1a: suspensão pendente aparece; fora do História V2 não há mensagens',()=>{
 const c=carreira();
 c.tecnico.temporadaPausada.confrontos.pop();
 const m=mensagensEscritorioF10(c);
 assert.match(m.find(x=>x.id==='suspensao:2').titulo,/Davi cumpre suspensão de 1 jogo na liga/);
 assert.deepEqual(mensagensEscritorioF10({tecnico:{...c.tecnico,motorTecnicoVersao:1}}),[]);
 assert.deepEqual(mensagensEscritorioF10({}),[]);
});

test('F10.1a: lidas e arquivo por carreira (c.codigo), clube e ano, limitados', async () => {
 const E=await import('../src/treinador/escritorioF10.js');
 const mem=new Map(),armazem={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 const car=(codigo,ano,clube='Clube A')=>({codigo,tecnico:{nome:'Mesmo Nome',clube,ano}});
 const c=car('C1',2026);
 assert.equal(E.lerLidasEscritorioF10(c,armazem).size,0);
 E.marcarLidasEscritorioF10(c,['a','b'],armazem);
 assert.deepEqual([...E.lerLidasEscritorioF10(c,armazem)],['a','b']);
 assert.equal(E.lerLidasEscritorioF10(car('C2',2026),armazem).size,0,'outra carreira com o mesmo nome não herda lidas');
 assert.equal(E.lerLidasEscritorioF10(car('C1',2027),armazem).size,0,'novo ano começa sem lidas');
 const lidas=E.lerLidasEscritorioF10(c,armazem),msgs=[{id:'a',categoria:'x'},{id:'c',categoria:'x'}];
 assert.deepEqual(E.filtrarEscritorioF10(msgs,{naoLidas:true,lidas}).map(m=>m.id),['c']);
 // arquivo: grava só quando muda, guarda temporadas anteriores e limita tamanho
 assert.equal(E.arquivarEscritorioF10(c,[{id:'m1',cargo:'Diretoria',titulo:'T1',categoria:'pendencia'}],armazem),true);
 assert.equal(E.arquivarEscritorioF10(c,[{id:'m1',cargo:'Diretoria',titulo:'T1',categoria:'pendencia'}],armazem),false);
 for(let a=2027;a<=2031;a++)E.arquivarEscritorioF10(car('C1',a),[{id:'m'+a,cargo:'X',titulo:'T'+a,categoria:'x'}],armazem);
 const arq=E.arquivoEscritorioF10(car('C1',2031),armazem);
 assert.deepEqual(arq.map(x=>x.ano),[2030,2029,2028],'temporada atual fora; só as 4 mais recentes guardadas');
 E.arquivarEscritorioF10(c,Array.from({length:E.LIMITE_ARQUIVO_ESCRITORIO_F10+15},(_,i)=>({id:'x'+i,titulo:'t',categoria:'x'})),armazem);
 E.marcarLidasEscritorioF10(c,Array.from({length:E.LIMITE_LIDAS_ESCRITORIO_F10+20},(_,i)=>'l'+i),armazem);
 const bruto=JSON.parse(mem.get(E.chaveEscritorioF10(c)));
 assert.ok(Object.values(bruto.temporadas).every(v=>(v.itens||[]).length<=E.LIMITE_ARQUIVO_ESCRITORIO_F10&&(v.lidas||[]).length<=E.LIMITE_LIDAS_ESCRITORIO_F10));
 armazem.setItem(E.chaveEscritorioF10(c),'{quebrado');
 assert.equal(E.lerLidasEscritorioF10(c,armazem).size,0,'dado corrompido não quebra');
 assert.deepEqual(E.arquivoEscritorioF10(c,armazem),[]);
});

test('F10.1a: cada oferta pendente vira mensagem do clube interessado', () => {
 const of=(id,extra={})=>({id:`2030|${id}|Rival FC`,mundoId:id,nome:'Atleta '+id,clube:'Rival FC',tipo:'definitiva',valor:12500,status:'pendente',...extra});
 const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:'Meu FC',tipoEquipe:'clube',liga:'brasileirao',fase:'pretemporada',
  gestao:{ano:2030,elenco:[{id:'a'},{id:'b'},{id:'c'}],ofertas:{ano:2030,itens:[of('a'),of('b',{tipo:'emprestimo',valor:0,salarioPago:50}),of('c',{status:'recusada'})]}}}};
 const msgs=mensagensEscritorioF10(c).filter(m=>m.categoria==='oferta');
 assert.equal(msgs.length,2);
 assert.match(msgs.find(m=>m.atletaId==='a').titulo,/Rival FC oferece € 12,5 mi por Atleta a/);
 assert.match(msgs.find(m=>m.atletaId==='b').titulo,/emprestado \(paga 50% do salário\)/);
 assert.ok(msgs.every(m=>m.area==='transferencias'&&m.cargo==='Rival FC'));
 assert.deepEqual(msgs.map(m=>m.ofertaId).sort(),['2030|a|Rival FC','2030|b|Rival FC'],'mesmo id que responderOfertaTecnico usa');
 assert.ok(!mensagensEscritorioF10(c).some(m=>m.id==='pendencia:ofertas'),'sem duplicar o resumo do portal');
});

test('F10.1a: jurídico nomeia os contratos no último ano', () => {
 const j=(id,q,contrato)=>({id,nome:'Atleta '+id,qualidade:q,contrato});
 const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:'Meu FC',tipoEquipe:'clube',liga:'brasileirao',fase:'temporada',
  gestao:{ano:2030,clube:'Meu FC',elenco:[j('a',60,1),j('b',80,1),j('c',70,0),j('d',50,1),j('e',90,3)]}}};
 const m=mensagensEscritorioF10(c).find(x=>x.id==='pendencia:contratos');
 assert.ok(m,'pendência de contratos presente');
 assert.equal(m.titulo,'Contrato no último ano: Atleta b, Atleta c, Atleta a e mais 1');
 assert.equal(m.cargo,'Departamento jurídico');
 assert.deepEqual(m.renovaveis,[{id:'b',nome:'Atleta b'},{id:'c',nome:'Atleta c'},{id:'a',nome:'Atleta a'}]);
});

test('F10.1a: departamento médico lista afastamentos vigentes e retornos recentes do clube atual', () => {
 const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:'Meu FC',tipoEquipe:'clube',liga:'brasileirao',fase:'temporada',
  gestao:{ano:2030,clube:'Meu FC',elenco:[{id:'x',mundoId:'m1',nome:'Lesionado Um',contrato:3}]},
  medicoHistoria:{versao:1,dia:1000,ativos:[
   {id:'m1',nome:'L1',gravidade:'moderada',clube:'Meu FC',partidaId:'p1',inicio:990,retorno:1012},
   {id:'m2',nome:'Recuperado',gravidade:'leve',clube:'Meu FC',partidaId:'p1',inicio:980,retorno:1000},
   {id:'m3',nome:'Outro clube',gravidade:'grave',clube:'Antigo FC',partidaId:'p0',inicio:990,retorno:1050}]}}};
 const m=mensagensEscritorioF10(c).filter(x=>x.categoria==='medico');
 assert.deepEqual(m.map(x=>x.titulo),['Lesionado Um: lesão moderada · cerca de 12 dias fora','Recuperado foi liberado e ainda recupera o ritmo de jogo']);
 assert.equal(m[0].cargo,'Departamento médico');
});

test('F10.1a: busca por atleta ou clube ignora acentos e caixa', () => {
 const msgs=[{id:'1',titulo:'Grêmio oferece € 9 mi por João',cargo:'Grêmio'},{id:'2',titulo:'Pedro está pendurado',cargo:'Departamento jurídico'}];
 assert.deepEqual(filtrarEscritorioF10(msgs,{busca:'joao'}).map(m=>m.id),['1']);
 assert.deepEqual(filtrarEscritorioF10(msgs,{busca:'GREMIO'}).map(m=>m.id),['1']);
 assert.deepEqual(filtrarEscritorioF10(msgs,{busca:'juridico'}).map(m=>m.id),['2']);
 assert.equal(filtrarEscritorioF10(msgs,{busca:'  '}).length,2);
});

test('F10.1a: vestiário detalha pedido de saída e insatisfação por atleta', () => {
 const jogos=(n,min)=>Array.from({length:n},()=>({minutos:min,duracao:90}));
 const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:'Meu FC',tipoEquipe:'clube',liga:'brasileirao',fase:'temporada',
  gestao:{ano:2030,clube:'Meu FC',elenco:[{id:'a',nome:'Ana',contrato:3},{id:'b',nome:'Beto',contrato:3},{id:'d',nome:'Dudu',contrato:3}]},
  convivenciaHistoria:{versao:1,clube:'Meu FC',ano:2030,partidas:[],acordos:[
   {id:'a',papel:'titular',jogos:jogos(8,0)},{id:'b',papel:'titular',jogos:jogos(5,45)},{id:'d',papel:'titular',jogos:jogos(8,90)}]}}};
 const m=mensagensEscritorioF10(c).filter(x=>x.categoria==='vestiario');
 assert.deepEqual(m.map(x=>x.titulo),['Ana pede para sair: jogou 0% dos minutos prometidos como titular','Beto está insatisfeito com a minutagem (50% como titular)']);
 assert.ok(!mensagensEscritorioF10(c).some(x=>x.id==='pendencia:vestiario'));
});

test('F10.1a: missões de observação viram mensagens do olheiro', () => {
 const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:'Meu FC',tipoEquipe:'clube',liga:'brasileirao',fase:'temporada',gestao:{ano:2030,clube:'Meu FC',elenco:[]},
  scoutingHistoria:{versao:1,clube:'Meu FC',ano:2030,observados:[],relatorios:[],gastos:3,gastosDelegados:3,missoesF7:[
   {chave:'k1',ano:2030,clube:'Meu FC',criterios:{posicao:'MC',idadeMax:23,limite:3,liga:'',delegada:true},responsavel:'Zé Olheiro',ids:['a','b'],custo:2},
   {chave:'k2',ano:2030,clube:'Meu FC',criterios:{posicao:'',idadeMax:21,limite:1,liga:'brasileirao',delegada:false},responsavel:'treinador',ids:['c'],custo:1}]}}};
 const m=mensagensEscritorioF10(c).filter(x=>x.id.startsWith('missao:'));
 assert.deepEqual(m.map(x=>[x.cargo,x.titulo]).sort(),[['Olheiro','1 relatório de observação pronto (todas as posições, até 21 anos, brasileirao)'],['Zé Olheiro · Olheiro','2 relatórios de observação prontos (MC, até 23 anos)']]);
});

test('F10.1a: secretaria avisa a janela aberta só na pré-temporada', () => {
 const base={modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:'Meu FC',tipoEquipe:'clube',liga:'brasileirao',gestao:{ano:2030,clube:'Meu FC',elenco:[]}};
 const pre=mensagensEscritorioF10({tecnico:{...base,fase:'pretemporada'}}).filter(m=>m.categoria==='prazo');
 assert.deepEqual(pre.map(m=>m.id),['janela:pretemporada:2030']);
 assert.equal(pre[0].cargo,'Secretaria do clube');
 const durante=mensagensEscritorioF10({tecnico:{...base,fase:'calendario',andamento:{jogos:3}}}).filter(m=>m.categoria==='prazo');
 assert.deepEqual(durante,[]);
});

test('F10.1a: com a janela fechada as ofertas viram um aviso de expiração, sem ações', () => {
 const of=id=>({id:`2030|${id}|Rival FC`,mundoId:id,nome:'Atleta '+id,clube:'Rival FC',tipo:'definitiva',valor:1000,status:'pendente'});
 const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:'Meu FC',tipoEquipe:'clube',liga:'brasileirao',fase:'calendario',andamento:{jogos:4},
  gestao:{ano:2030,clube:'Meu FC',elenco:[],ofertas:{ano:2030,itens:[of('a'),of('b')]}}}};
 const m=mensagensEscritorioF10(c).filter(x=>x.categoria==='oferta');
 assert.deepEqual(m.map(x=>x.titulo),['2 ofertas ficaram sem resposta e não podem mais ser aceitas: a janela fechou']);
 assert.ok(!m[0].ofertaId,'sem botões de resposta');
 assert.ok(!mensagensEscritorioF10(c).some(x=>x.id==='pendencia:ofertas'));
});

test('F5.3: preparador avisa quem chega cansado ao próximo jogo, sem contar lesionados',async()=>{
 const T=await import('../src/treinador/tecnico.js');
 const {alertaCondicaoF5}=await import('../src/treinador/escritorioF10.js');
 const {criarJogador}=await import('../src/jogador/rapido.js');
 const base=criarJogador({nome:'Cansaço',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'F5-CANSACO'});
 let c=T.iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};const o=c.tecnico.opcoesInicio?.[0];if(o)c=T.iniciarNoClubeIdolo(c,o.clube);c=T.prepararElencoTecnico(c);
 c=T.iniciarCalendarioTecnico(c,null,()=>.4);
 const t=c.tecnico,prox=T.proximoCompromissoTecnico(t),[a,b,d]=t.gestao.elenco.map(j=>String(j.mundoId??j.id));
 assert.equal(alertaCondicaoF5(t),null,'sem jogos recentes, ninguém cansado');
 // Dois jogos completos nos dois dias anteriores ao próximo compromisso.
 const jogo=(n,ids)=>({partidaId:'f5-'+n,ano:t.ano,data:prox.data-n/28,escalacao:{clube:t.clube},cargaFisicaHistoria:ids.map(id=>[id,90])});
 const cansado={...t,calendarioRecentes:[...(t.calendarioRecentes||[]),jogo(1,[a,b,d]),jogo(2,[a,b,d])],medicoHistoria:{versao:1,ativos:[{id:d,nome:'X',gravidade:'leve',clube:t.clube,partidaId:'f5-1',inicio:0,retorno:10**9}]}};
 const al=alertaCondicaoF5(cansado);
 assert.ok(al,'alerta gerado');
 assert.deepEqual(al.atletas.length,2,'lesionado fica fora do alerta do preparador');
 assert.ok(al.atletas.every(x=>x.condicao<75));
 const m=mensagensEscritorioF10({...c,tecnico:cansado}).find(x=>x.id.startsWith('condicao:'));
 assert.ok(m&&m.remetente==='preparador'&&/Considere o rodízio/.test(m.titulo));
 assert.equal(alertaCondicaoF5({...cansado,fase:'pretemporada'}),null);
});

test('F5.3: relatório semanal do preparador só em semana congestionada e aponta 270+ minutos',async()=>{
 const {sobrecargaSemanalF5}=await import('../src/treinador/escritorioF10.js');
 const elenco=[{id:'a',nome:'Ana'},{id:'b',nome:'Bia'},{id:'c',nome:'Cris',emprestimo:true}];
 const base={modalidade:'historia',motorTecnicoVersao:2,clube:'X',ano:2030,gestao:{elenco}};
 const jogo=(n,d,carga,clube='X',ano=2030)=>({partidaId:'p'+n,ano,data:d,escalacao:{clube},cargaFisicaHistoria:carga});
 assert.equal(sobrecargaSemanalF5({...base,calendarioRecentes:[jogo(1,3,[['a',90]])]}),null,'um jogo só não gera relatório');
 const t={...base,calendarioRecentes:[jogo(0,3-8/28,[['a',90],['b',90]]),jogo(1,3-6/28,[['a',90],['b',45],['c',90]]),jogo(2,3-3/28,[['a',90],['c',90]]),jogo(3,3,[['a',90],['b',90],['c',90]]),jogo(4,3,[['a',90]],'Y'),jogo(1,3-6/28,[['a',90]])]};
 const r=sobrecargaSemanalF5(t);
 assert.equal(r.jogos,3,'janela de 7 dias, sem duplicar partida nem contar outro clube');
 assert.deepEqual(r.atletas.map(a=>[a.nome,a.minutos]),[['Ana',270]],'emprestado fica de fora; Bia com 135 não entra');
 assert.equal(sobrecargaSemanalF5({...base,tipoEquipe:'selecao',calendarioRecentes:t.calendarioRecentes}),null);
});

test('F5.3: ritmo de jogo aponta quem jogava e ficou 4 jogos parado, sem lesionado nem reserva',async()=>{
 const {ritmoJogoF5,mensagensEscritorioF10:msgs}=await import('../src/treinador/escritorioF10.js');
 const elenco=Array.from({length:14},(_,i)=>({id:'j'+i,nome:'Atleta '+String(i).padStart(2,'0'),ovr:80-i}));
 const base={modalidade:'historia',motorTecnicoVersao:2,clube:'X',ano:2030,fase:'calendario',gestao:{ano:2030,elenco,ofertas:{ano:2030,itens:[]}}};
 const todos=['j0','j1','j2','j3','j4','j5','j6','j7','j8','j9','j10','j11'],depois=todos.filter(id=>id!=='j9'&&id!=='j11').concat('j12');
 const jogo=n=>({partidaId:'r'+n,ano:2030,data:2+n*4/28,escalacao:{clube:'X'},cargaFisicaHistoria:(n<=4?todos:depois).map(id=>[id,90])});
 assert.equal(ritmoJogoF5({...base,calendarioRecentes:[1,2,3,4,5,6,7].map(jogo)}),null,'menos de 8 jogos não conclui nada');
 const t={...base,calendarioRecentes:[1,2,3,4,5,6,7,8].map(jogo)};
 assert.deepEqual(ritmoJogoF5(t).atletas.map(a=>a.id),['j9','j11'],'reserva que nunca jogou (j13) fica fora');
 const lesao={...t,medicoHistoria:{versao:1,ativos:[{id:'j11',nome:'Atleta 11',clube:'X',partidaId:'r5',inicio:0,retorno:10**9}]}};
 assert.deepEqual(ritmoJogoF5(lesao).atletas.map(a=>a.id),['j9'],'lesionado não perde "ritmo" por escolha');
 const m=msgs({tecnico:lesao}).find(x=>x.id.startsWith('ritmo:'));
 assert.ok(m&&m.id==='ritmo:2030:j9'&&/Atleta 09 está há 4 jogos sem atuar/.test(m.titulo));
 const mais={...lesao,calendarioRecentes:[...lesao.calendarioRecentes,jogo(9)]};
 assert.equal(msgs({tecnico:mais}).find(x=>x.id.startsWith('ritmo:'))?.id,'ritmo:2030:j9','mesmo grupo parado: a mensagem não se repete a cada jogo');
});
test('F10.1a: treinador sem gestão de elenco (sem ano nem ofertas) não quebra o Escritório',()=>{
 const c=carreira();c.tecnico.gestao={};
 assert.doesNotThrow(()=>mensagensEscritorioF10(c));
 delete c.tecnico.gestao;assert.doesNotThrow(()=>mensagensEscritorioF10(c));
});
