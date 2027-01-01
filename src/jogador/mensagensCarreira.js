// Projeção de leitura: não gera mensagens, não altera a carreira e não marca decisões como concluídas.
import {desafioPendente} from './rapido.js';
const txt=x=>typeof x==='string'&&x.trim()?x:null;
const lista=x=>Array.isArray(x)?x:[];

export function projetarComunicados(estado){
 const c=estado?.c;if(!c)return {mensagens:[],totalMensagens:0};
 const ano=c.ano,mensagens=[],chaves=new Set();
 const add=(id,titulo,descricao)=>{
  if(chaves.has(id))return;chaves.add(id);mensagens.push({id,titulo,descricao});
 };
 if(estado.etapa==='evento'&&estado.forcada)add('aposentadoria','Encerramento da carreira',txt(estado.forcada));
 if(estado.etapa==='evento'&&estado.evento&&!estado.resultado)add('decisao','Decisão em aberto',txt(estado.evento.titulo));
 if(estado.etapa==='evento'&&!estado.evento&&!estado.forcada&&!estado.desafioResultado&&desafioPendente(c))add('decisao','Decisão em aberto','Desafio da temporada');
 if(estado.etapa==='evento'&&estado.resultado)add('resultado','Decisão registrada','Confira o resultado na área de decisões.');
 for(const s of lista(c.sondagensEmpresario)){
  if(s?.ano!==ano||!txt(s.clube)||!txt(s.status))continue;
  add(JSON.stringify(['sondagem',ano,s.clube]),'Empresário · '+s.clube,txt(s.texto)??s.status);
 }
 if(c.contrato?.restantes===0)add('contrato','Contrato encerrado','Consulte a situação contratual na ficha.');
 if(estado.etapa==='evento'&&txt(estado.aviso))add('aviso','Aviso da carreira',estado.aviso);
 return {mensagens:mensagens.slice(0,12),totalMensagens:mensagens.length};
}

export function projetarConversas(ultimo,conversaTecnico=null){
 const mensagens=lista(ultimo?.jornada?.mensagens).filter(m=>txt(m?.de)&&txt(m?.texto)).map((m,i)=>({
  id:JSON.stringify(['jornada',ultimo.ano,i]),de:m.de,texto:m.texto,ano:ultimo.ano??null,ficticio:!!m.ficticio
 }));
 if(txt(conversaTecnico?.treinador)&&txt(conversaTecnico?.fala))mensagens.unshift({
  id:'conversa-tecnico',de:conversaTecnico.treinador,texto:conversaTecnico.fala,ano:null,treinador:true
 });
 return mensagens;
}
