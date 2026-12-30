// H14/H15 — histórico de jogador, sem recontar conquistas no motor ativo.
import {projetarPosicionalTemporadaH14,acumularPosicionalH14} from './historicoPosicional.js';
import {projetarNotasTemporadaH14,acumularNotasCarreiraH14} from './historicoNotas.js';
const arr=x=>Array.isArray(x)?x:[];
const txt=x=>typeof x==='string'&&x.trim()?x:null;
const n=x=>Number.isFinite(x)?x:null;
const cont=x=>Number.isSafeInteger(x)&&x>=0?x:null;
const metricas=['jogos','gols','assist','defesas','cleanSheets','minutos'];
const premio=t=>['bolaOuro','botaOuro','luvaOuro','melhorJogador','melhorJovem'].includes(t);
const selecao=t=>['copaMundo','continentalSelecao'].includes(t);
const numeros=t=>Object.fromEntries(metricas.map(k=>[k,cont(t?.[k])]));
const soma=(rows,k)=>rows.length&&rows.every(t=>t[k]!==null)?rows.reduce((a,t)=>a+t[k],0):null;
const chaveTitulo=(ano,t)=>JSON.stringify([ano,t.tipo,t.nome]);
export function projetarHistoricoH14(c){
 if(!c)return null;
 const anos=new Set(),duplicados=[],temporadas=[],titulos=[],premios=[],registros=new Set();
 for(const t of arr(c.temporadas)){
  if(!Number.isInteger(t?.ano))continue;
  if(anos.has(t.ano)){duplicados.push(t.ano);continue;}
  anos.add(t.ano);
  const competicoes=arr(t.porCompeticao).filter(p=>txt(p?.nome)).map(p=>({nome:p.nome,origem:txt(p.origem)??'desconhecida',...numeros(p)}));
  const base=numeros(t);
  const conciliacao=Object.fromEntries(metricas.map(k=>[k,base[k]!==null&&soma(competicoes,k)!==null?base[k]===soma(competicoes,k):null]));
  const posicional=projetarPosicionalTemporadaH14(t,c.museuId);
  const notasH14=projetarNotasTemporadaH14(t,c.museuId);
  temporadas.push({...(posicional?{posicional}:{}),...(notasH14?{notasH14}:{}),ano:t.ano,clube:txt(t.clube),posicao:txt(t.posicao),idade:cont(t.idade),ovr:n(t.ovr),ovrDepois:n(t.ovrDepois),nota:n(t.nota),...base,competicoes,conciliacao});
  for(const x of arr(t.titulos)){
   if(!txt(x?.nome)||!txt(x.tipo))continue;
   const id=chaveTitulo(t.ano,x);
   if(registros.has(id))continue;
   registros.add(id);titulos.push({id,ano:t.ano,nome:x.nome,tipo:x.tipo,escopo:premio(x.tipo)?'individual':selecao(x.tipo)?'selecao':'clube',clube:selecao(x.tipo)||premio(x.tipo)?null:txt(x.clube)??txt(t.clube)});
  }
  if(Number.isSafeInteger(t.bola?.pos)&&t.bola.pos>=1&&t.bola.pos<999){
   premios.push({ano:t.ano,posicao:t.bola.pos,podio:arr(t.bola.top).slice(0,3).map((p,i)=>({posicao:i+1,id:p?.id==null?null:String(p.id),nome:txt(p?.nome),clube:txt(p?.clube),voce:p?.voce===true}))});
  }
 }
 temporadas.sort((a,b)=>b.ano-a.ano);
 // Duplicatas tornam o total ambíguo: não apresentar soma parcial como total confirmado.
 const acumulado=Object.fromEntries(metricas.map(k=>[k,duplicados.length?null:soma(temporadas,k)]));
 const lista=new Set(arr(c.lista).filter(t=>Number.isInteger(t?.ano)&&txt(t.tipo)&&txt(t.nome)).map(t=>chaveTitulo(t.ano,t)));
 const marcos=arr(c.marcos).filter(m=>txt(m?.titulo)||txt(m?.nome)).slice(-40).map(m=>({ano:Number.isInteger(m.ano)?m.ano:null,titulo:txt(m.titulo)??txt(m.nome),texto:txt(m.texto)??txt(m.desc)}));
 const melhores=Object.fromEntries(['jogos','gols','assist','defesas','cleanSheets','minutos','ovrDepois'].map(k=>{
  const validos=temporadas.filter(t=>t[k]!==null).sort((a,b)=>b[k]-a[k]||a.ano-b.ano);
  const t=duplicados.length?null:validos[0];return [k,t?{ano:t.ano,clube:t.clube,valor:t[k]}:null];
 }));
 const posicionalCarreira=acumularPosicionalH14(temporadas,duplicados);
 const transferencias=arr(c.transferencias).filter(t=>Number.isInteger(t?.ano)&&txt(t.de)&&txt(t.para)).map(t=>({ano:t.ano,de:t.de,para:t.para,valor:Number.isFinite(t.valor)&&t.valor>=0?t.valor:null,tipo:txt(t.tipo),anos:cont(t.anos)}));
 const movimentosTemporarios=arr(c.movimentosTemporarios).filter(t=>Number.isInteger(t?.ano)&&txt(t.de)&&txt(t.para)&&['emprestimo','retornoEmprestimo'].includes(t.tipo)).map(t=>({ano:t.ano,de:t.de,para:t.para,tipo:t.tipo,anos:cont(t.anos),ativo:false}));
 const e=c.emprestimo;
 if(Number.isInteger(e?.inicio)&&txt(e.origem)&&txt(e.destino))movimentosTemporarios.push({ano:e.inicio,de:e.origem,para:e.destino,tipo:'emprestimo',anos:cont(e.duracao),ativo:true});
 const u=c.jornada?.ultimaMudanca;
 if(u?.tipo==='retornoEmprestimo'&&Number.isInteger(u.ano)&&txt(u.de)&&txt(u.para))movimentosTemporarios.push({ano:u.ano,de:u.de,para:u.para,tipo:u.tipo,anos:null,ativo:false});
 const movimentosUnicos=[...new Map(movimentosTemporarios.map(t=>[JSON.stringify([t.ano,t.de,t.para,t.tipo]),t])).values()].sort((a,b)=>b.ano-a.ano);
 const notasCarreira=acumularNotasCarreiraH14(temporadas,duplicados);
 return {...(posicionalCarreira?{posicionalCarreira}:{}),...(notasCarreira?{notasCarreira}:{}),movimentosTemporarios:movimentosUnicos,transferencias,temporadas,titulos:titulos.sort((a,b)=>b.ano-a.ano||a.nome.localeCompare(b.nome)),premios:premios.sort((a,b)=>b.ano-a.ano),acumulado,
  totaisLegados:numeros(c.totais),melhores,marcos,duplicados:[...new Set(duplicados)],listaDisponivel:Array.isArray(c.lista),
  titulosSemLista:Array.isArray(c.lista)?titulos.filter(t=>!lista.has(t.id)).map(t=>t.id):null,
  listaSemTemporada:Array.isArray(c.lista)?[...lista].filter(id=>!registros.has(id)):null,
  escopo:'Temporadas do jogador, conforme gravadas; totais legados podem incluir seleção. Distribuição por competição simulada não é ficha de partida.'};
}
export function congelarLegadoH15(c,{optIn=false}={}){
 if(optIn!==true||!c?.aposentado||c.tecnico||!txt(c.museuId)||Object.hasOwn(c,'legadoH15'))return c;
 const h=projetarHistoricoH14(c);
 // Apenas dados próprios da fase jogador. Não copiar mundo, elencos ou arquivo histórico.
 const resumo={versao:1,atletaId:c.museuId,nome:txt(c.nome),nac:txt(c.nac),idade:cont(c.idade),ano:Number.isInteger(c.ano)?c.ano:null,clube:txt(c.emprestimo?.destino||c.clubeNome),picoOvr:n(c.picoOvr),
  ...(h.posicionalCarreira?{posicionalCarreira:h.posicionalCarreira}:{}),...(h.notasCarreira?{notasCarreira:h.notasCarreira}:{}),temporadas:h.temporadas.length,transferencias:h.transferencias.map(t=>({...t})),movimentosTemporarios:h.movimentosTemporarios.map(t=>({...t})),acumulado:{...h.acumulado},totaisLegados:{...h.totaisLegados},titulos:h.titulos.map(x=>({...x})),premios:h.premios.map(p=>({...p,podio:p.podio.map(x=>({...x}))})),
  melhores:h.melhores,legadoPontos:n(c.legado?.pontos),nivel:txt(c.legado?.nivel?.nome),rotulos:arr(c.legadoNarrativo).filter(x=>txt(x?.nome)).map(x=>({nome:txt(x.nome),motivo:txt(x.motivo)})),duplicados:h.duplicados};
 return {...c,legadoH15:resumo};
}
export function consultarLegadoH15(c){
 if(!c?.aposentado)return null;
 const legado=c.legadoH15;
 if(legado?.versao===1&&txt(c.museuId)&&legado.atletaId===c.museuId)return {...legado,origem:'encerramento registrado'};
 // Legados anteriores continuam acessíveis, sem gravar retrospectivamente.
 const h=projetarHistoricoH14(c);
 return {origem:'histórico legado',...(h.posicionalCarreira?{posicionalCarreira:h.posicionalCarreira}:{}),...(h.notasCarreira?{notasCarreira:h.notasCarreira}:{}),nome:txt(c.nome),nac:txt(c.nac),idade:null,ano:null,picoOvr:n(c.picoOvr),temporadas:h.temporadas.length,transferencias:h.transferencias,movimentosTemporarios:h.movimentosTemporarios,acumulado:h.acumulado,totaisLegados:h.totaisLegados,titulos:h.titulos,premios:h.premios,melhores:h.melhores,legadoPontos:n(c.legado?.pontos),nivel:txt(c.legado?.nivel?.nome),rotulos:arr(c.legadoNarrativo).filter(x=>txt(x?.nome)).map(x=>({nome:txt(x.nome),motivo:txt(x.motivo)})),duplicados:h.duplicados};
}
