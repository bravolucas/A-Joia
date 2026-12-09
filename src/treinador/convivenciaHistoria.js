// Política experimental de expectativas, sem alterar OVR ou atributos permanentes.
import {cargaDaPartidaHistoria} from './condicaoFisicaHistoria.js';
export const PAPEIS_CONVIVENCIA=Object.freeze({titular:{nome:'Titular',minimo:.70},rotacao:{nome:'Rotação',minimo:.40},reserva:{nome:'Reserva',minimo:.15}});
const id=j=>String(j?.mundoId??j?.id);
const habilitado=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&!!t.clube&&!t.demitido&&!t.desempregado&&Number.isInteger(t.ano);
const elenco=t=>t.gestao?.clube===t.clube&&Array.isArray(t.gestao.elenco)?t.gestao.elenco.filter(j=>j&&!j.aposentado&&(j.id!=null||j.mundoId!=null)):[];
const base=t=>({versao:1,clube:t.clube,ano:t.ano,acordos:[],partidas:[],pedidosAnteriores:pedidosSaidaHistoria(t).filter(p=>p.anoOrigem===t.ano-1).map(({id,anoOrigem,proporcao,meta})=>({id,anoOrigem,proporcao,meta})).slice(0,30)});
export function estadoConvivenciaHistoria(t){
 if(!habilitado(t))return null;
 const s=t.convivenciaHistoria;
 return s?.versao===1&&s.clube===t.clube&&s.ano===t.ano&&Array.isArray(s.acordos)&&Array.isArray(s.partidas)?s:base(t);
}
export function agirConvivenciaHistoria(c,acao={}){
 const t=c?.tecnico,s=estadoConvivenciaHistoria(t);
 if(!s||acao.clube!==s.clube||acao.ano!==s.ano||acao.id==null)return c;
 const chave=String(acao.id);
 if(!elenco(t).some(j=>id(j)===chave))return c;
 const anterior=s.acordos.find(a=>a.id===chave);
 if(acao.tipo==='definir'){
  if(!Object.hasOwn(PAPEIS_CONVIVENCIA,acao.papel)||anterior)return c;
  const acordo={id:chave,papel:acao.papel,jogos:[],conversa:false};
  return {...c,tecnico:{...t,convivenciaHistoria:{...s,acordos:[...s.acordos,acordo].slice(0,30)}}};
 }
 if(acao.tipo==='conversar'&&anterior&&!anterior.conversa&&avaliarExpectativaHistoria(anterior).status==='insatisfeito'){
  return {...c,tecnico:{...t,convivenciaHistoria:{...s,acordos:s.acordos.map(a=>a.id===chave?{...a,conversa:true}:a)}}};
 }
 return c;
}
export function avaliarExpectativaHistoria(acordo){
 const papel=PAPEIS_CONVIVENCIA[acordo?.papel];
 const jogos=Array.isArray(acordo?.jogos)?acordo.jogos:[];
 const minutos=jogos.reduce((n,j)=>n+j.minutos,0),possiveis=jogos.reduce((n,j)=>n+j.duracao,0);
 const proporcao=possiveis?minutos/possiveis:null;
 if(!papel||jogos.length<5)return {status:'avaliando',minutos,possiveis,proporcao,jogos:jogos.length};
 const deficit=papel.minimo-proporcao;
 const status=deficit<=0?'satisfeito':deficit<=.15?'atencao':jogos.length>=8&&deficit>=.30?'pedido_transferencia':'insatisfeito';
 return {status,minutos,possiveis,proporcao,jogos:jogos.length};
}
// Só compromissos confirmados do calendário com participação e folha verificáveis.
// Afastados antes do jogo são excluídos do denominador; ausência sem informação
// de elenco não é convertida em zero. Janela móvel das últimas 8 partidas elegíveis.
export function registrarConvivenciaHistoria(t,j){
 const s=estadoConvivenciaHistoria(t);
 if(!s||!s.acordos.length||j?.ano!==t.ano||!j.partidaId||j.agregado||j.escalacao?.clube!==t.clube||
    !Array.isArray(j.escalacao.titulares)||j.escalacao.titulares.length!==11||s.partidas.includes(j.partidaId)||s.partidas.length>=160)return t;
 const cargas=cargaDaPartidaHistoria(j,t.clube);
 if(!cargas.length||!cargas.some(x=>Number.isFinite(x[1])&&x[1]>0))return t;
 const duracao=j.prorrogacao||cargas.some(x=>x[1]>90)?120:90;
 const minutos=new Map(cargas.map(([k,v])=>[String(k),Math.min(duracao,Math.max(0,Number(v)||0))]));
 const convocados=new Set([...j.escalacao.titulares.map(x=>x?.jogador),...(j.escalacao.banco||[])].filter(x=>x?.id!=null).map(id));
 const afastados=new Set([...(j.escalacao.suspensos||[]),...(j.escalacao.lesionados||[])].filter(x=>x?.id!=null).map(id));
 const registrados=new Set(elenco(t).map(id));
 const acordos=s.acordos.map(a=>{
  if(afastados.has(a.id)||(!registrados.has(a.id)&&!convocados.has(a.id)&&!minutos.has(a.id)))return a;
  const jogos=[...(a.jogos||[]),{minutos:minutos.get(a.id)||0,duracao}].slice(-8);
  const novo={...a,jogos};
  if(avaliarExpectativaHistoria(novo).status==='satisfeito')novo.conversa=false;
  return novo;
 });
 return {...t,convivenciaHistoria:{...s,acordos,partidas:[...s.partidas,j.partidaId]}};
}
export function painelConvivenciaHistoria(t,atletas=[]){
 const s=estadoConvivenciaHistoria(t);if(!s)return null;
 const porId=new Map(s.acordos.map(a=>[a.id,a]));
 const unicos=new Map(atletas.filter(j=>j&&!j.aposentado&&(j.id!=null||j.mundoId!=null)).map(j=>[id(j),j]));
 return [...unicos].map(([id,j])=>{const acordo=porId.get(id);return {id,nome:j.nome,posicao:j.posicao,acordo:acordo||null,avaliacao:acordo?avaliarExpectativaHistoria(acordo):null};});
}

// Pedidos da última edição sobrevivem até a janela imediatamente seguinte.
// Não levam promessas ou minutos de um ano ao outro. Apenas atletas ainda
// pertencentes ao clube e sem empréstimo são elegíveis para a pauta de mercado.
export function pedidosSaidaHistoria(t){
 if(!habilitado(t))return [];
 const s=t.convivenciaHistoria;
 if(s?.versao!==1||s.clube!==t.clube||![t.ano,t.ano-1].includes(s.ano)||!Array.isArray(s.acordos))return [];
 const ativos=new Map(elenco(t).filter(j=>!j.emprestimo&&!j.voce).map(j=>[id(j),j]));
 const atuais=s.acordos.flatMap(a=>{
  const j=ativos.get(a.id),v=avaliarExpectativaHistoria(a);
  return j&&v.status==='pedido_transferencia'?[{id:a.id,nome:j.nome,posicao:j.posicao,anoOrigem:s.ano,proporcao:v.proporcao,meta:PAPEIS_CONVIVENCIA[a.papel].minimo}]:[];
 });
 const ids=new Set(atuais.map(p=>p.id));
 const anteriores=s.ano===t.ano&&Array.isArray(s.pedidosAnteriores)?s.pedidosAnteriores.flatMap(p=>{const j=ativos.get(p.id);const atual=s.acordos.find(a=>a.id===p.id);return j&&!ids.has(p.id)&&p.anoOrigem===t.ano-1&&(!atual||avaliarExpectativaHistoria(atual).status!=='satisfeito')?[{...p,nome:j.nome,posicao:j.posicao}]:[];}):[];
 return [...atuais,...anteriores].slice(0,30);
}
