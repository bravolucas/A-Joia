import {VERSAO_ECONOMIA} from '../simulacao/economia.js';
import {normalizarPosicao} from '../simulacao/profundidadeElenco.js';
import {elegivelPlanejamentoHistoria} from './planejamentoElencoHistoria.js';

// Capacidade de observação: unidades de design, não dinheiro do caixa.
export const CREDITOS_SCOUTING_HISTORIA=12;
export const LIMITE_OBSERVACAO_HISTORIA=40;
const identidade=j=>j?.mundoId??j?.id;
const id=j=>String(identidade(j));
const nome=j=>typeof j.nome==='string'&&j.nome.trim()?j.nome:'Atleta sem nome';
const clube=j=>typeof j.clubeNome==='string'&&j.clubeNome.trim()?j.clubeNome:null;
const nota=j=>Number.isFinite(j.ovr)&&j.ovr>=1&&j.ovr<=99?Math.round(j.ovr):null;
const limpar=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
const elegivel=c=>elegivelPlanejamentoHistoria(c?.tecnico)&&Number.isInteger(c.tecnico.ano);
function candidatos(c){
 if(!elegivel(c))return [];
 const t=c.tecnico,lista=Array.isArray(c.mundo?.jogadores)?c.mundo.jogadores:[];
 const proprio=new Set((t.gestao?.clube===t.clube?t.gestao.elenco||[]:[]).map(id));
 const dispensados=new Set((t.gestao?.clube===t.clube?t.gestao.movimentos||[]:[]).filter(m=>m.ano===t.ano&&m.tipo==='dispensa').map(m=>String(m.mundoId??m.jogador)));
 const vistos=new Set(),res=[];
 for(const j of lista){
  if(!j||identidade(j)==null||j.aposentado||j.voce||clube(j)===t.clube||proprio.has(id(j))||dispensados.has(id(j))||vistos.has(id(j)))continue;
  const pos=normalizarPosicao(j.posicao);if(!pos)continue;
  vistos.add(id(j));res.push(j);
 }
 return res;
}
function base(t){return {versao:1,clube:t.clube,ano:t.ano,gastos:0,observados:[],relatorios:[]};}
export function estadoScoutingHistoria(c){
 if(!elegivel(c))return null;
 const t=c.tecnico,s=t.scoutingHistoria;
 if(!s||s.versao!==1||s.clube!==t.clube)return base(t);
 const observados=[...new Set(Array.isArray(s.observados)?s.observados.filter(x=>typeof x==='string'):[])].slice(0,LIMITE_OBSERVACAO_HISTORIA);
 const relatorios=(Array.isArray(s.relatorios)?s.relatorios:[]).filter(r=>r&&typeof r.id==='string'&&Number.isInteger(r.ano)&&r.ano<=t.ano).slice(0,LIMITE_OBSERVACAO_HISTORIA);
 const gastos=s.ano===t.ano&&Number.isInteger(s.gastos)?Math.max(0,Math.min(CREDITOS_SCOUTING_HISTORIA,s.gastos)):0;
 return {...base(t),observados,relatorios,gastos};
}
function valido(r,j,s){return !!r&&r.ano===s.ano&&r.clube===clube(j);}
function publico(j,s,mapa,observados){
 const r=mapa.get(id(j)),vigente=valido(r,j,s);
 return {id:id(j),nome:nome(j),clube:clube(j),posicao:normalizarPosicao(j.posicao),
  idade:Number.isFinite(j.idade)&&j.idade>0?j.idade:null,nac:typeof j.nac==='string'?j.nac:null,
  liga:typeof j.liga==='string'?j.liga:null,contrato:Number.isInteger(j.contrato)&&j.contrato>=0?j.contrato:null,
  valor:j.economia===VERSAO_ECONOMIA&&Number.isFinite(j.valor)&&j.valor>=0?j.valor:null,
  salario:j.economia===VERSAO_ECONOMIA&&Number.isFinite(j.salario)&&j.salario>=0?j.salario:null,
  emprestado:!!j.emprestimo,observado:observados.has(id(j)),disponivelParaRelatorio:nota(j)!==null,
  relatorio:vigente?r:null,relatorioAnterior:!vigente&&r?{ano:r.ano,clube:r.clube}:null};
}
export function pesquisarScoutingHistoria(c,{busca='',posicao='',idadeMax=null,apenasObservados=false,prioridades=[],liga='',nacionalidade='',contratoMax=null,valorMax=null,ovrMin=null,ordem='prioridade',somenteLivres=false}={}){
 const s=estadoScoutingHistoria(c);if(!s)return [];
 const pos=posicao?normalizarPosicao(posicao):null;if(posicao&&!pos)return [];
 const q=limpar(busca),ranking=new Map(prioridades.map((p,i)=>[p,i]));
 const mapa=new Map(s.relatorios.map(r=>[r.id,r])),obs=new Set(s.observados);
 return candidatos(c).filter(j=>(!pos||normalizarPosicao(j.posicao)===pos)&&
  (!q||limpar(nome(j)+' '+(clube(j)||'')).includes(q))&&
  (idadeMax==null||(Number.isFinite(j.idade)&&j.idade<=idadeMax))&&
  (!apenasObservados||obs.has(id(j)))).map(j=>publico(j,s,mapa,obs))
   .filter(j=>(!somenteLivres||(!j.clube&&!j.emprestado))&&(!liga||j.liga===liga)&&(!nacionalidade||j.nac===nacionalidade)&&
   (contratoMax==null||(j.contrato!==null&&j.contrato<=contratoMax))&&(valorMax==null||(j.valor!==null&&j.valor<=valorMax))&&
   (ovrMin==null||(j.relatorio&&j.relatorio.faixa[0]>=ovrMin)))
  .sort((a,b)=>(ordem==='valor'?(a.valor??Infinity)-(b.valor??Infinity):ordem==='idade'?(a.idade??Infinity)-(b.idade??Infinity):ordem==='nome'?0:(ranking.get(a.posicao)??999)-(ranking.get(b.posicao)??999))||a.nome.localeCompare(b.nome,'pt-BR')||a.id.localeCompare(b.id));
}
// Faixas por bandas aninhadas, não probabilidades estatísticas nem previsão de potencial.
function faixa(ovr,nivel){
 const largura=nivel==='aprofundado'?5:15;
 const min=Math.floor((ovr-1)/largura)*largura+1;
 return [min,Math.min(99,min+largura-1)];
}
export function agirScoutingHistoria(c,acao={}){
 const s=estadoScoutingHistoria(c);
 if(!s||acao.clube!==s.clube||acao.ano!==s.ano||acao.id==null)return c;
 const chave=String(acao.id);
 // Permite limpar uma observação mesmo se o atleta já se aposentou ou foi contratado.
 if(acao.tipo==='remover'&&s.observados.includes(chave)){
  return {...c,tecnico:{...c.tecnico,scoutingHistoria:{...s,observados:s.observados.filter(x=>x!==chave)}}};
 }
 const j=candidatos(c).find(p=>id(p)===chave);if(!j)return c;
 let novo=s;
 if(acao.tipo==='observar'){
  if(s.observados.includes(chave)||s.observados.length>=LIMITE_OBSERVACAO_HISTORIA)return c;
  novo={...s,observados:[...s.observados,chave]};
 }else if(acao.tipo==='relatorio'||acao.tipo==='aprofundar'){
  const anterior=s.relatorios.find(r=>r.id===chave),vigente=valido(anterior,j,s);
  const aprofundar=acao.tipo==='aprofundar',custo=aprofundar?2:1,ovr=nota(j);
  if(ovr===null||s.gastos+custo>CREDITOS_SCOUTING_HISTORIA||
    (aprofundar?(!vigente||anterior.nivel!=='inicial'):vigente))return c;
  const nivel=aprofundar?'aprofundado':'inicial';
  const r={id:chave,clube:clube(j),ano:s.ano,nivel,faixa:faixa(ovr,nivel),posicao:normalizarPosicao(j.posicao)};
  const relatorios=[r,...s.relatorios.filter(x=>x.id!==chave)].slice(0,LIMITE_OBSERVACAO_HISTORIA);
  novo={...s,gastos:s.gastos+custo,relatorios};
 }else return c;
 return {...c,tecnico:{...c.tecnico,scoutingHistoria:novo}};
}
export function compararScoutingHistoria(c,ids=[]){
 const escolhidos=[...new Set(ids.map(String))].slice(0,3);
 const porId=new Map(pesquisarScoutingHistoria(c).map(x=>[x.id,x]));
 return escolhidos.map(x=>porId.get(x)).filter(Boolean);
}
