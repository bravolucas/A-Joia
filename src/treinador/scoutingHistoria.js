import {perfilAtletaHistoria,gruposVisiveisAtributosHistoria} from '../simulacao/perfilAtletaHistoria.js';
import {FUNCOES_F1} from '../simulacao/funcoesAtletaF1.js';
import {custoRelatorioMissaoF7} from './criteriosMissaoF7.js';
import {prazoMissaoOlheiroF7} from './perfilOlheiroF7.js';
import {VERSAO_ECONOMIA} from '../simulacao/economia.js';
import {normalizarPosicao} from '../simulacao/profundidadeElenco.js';
import {elegivelPlanejamentoHistoria,planejarElencoHistoria} from './planejamentoElencoHistoria.js';
import {delegacaoScoutingHistoria,podeOperarComissaoHistoria} from './delegacaoHistoria.js';
import {elencoPainelTecnico} from './painelTecnico.js';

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
 const gastosDelegados=s.ano===t.ano&&Number.isInteger(s.gastosDelegados)?Math.max(0,Math.min(gastos,s.gastosDelegados)):0;
 const missoesF7=s.ano===t.ano&&Array.isArray(s.missoesF7)?s.missoesF7.filter(m=>m?.ano===t.ano&&m.clube===t.clube&&typeof m.chave==='string'&&Array.isArray(m.ids)&&m.criterios&&typeof m.criterios==='object').slice(0,12):[];
 const fila=s.ano===t.ano&&Array.isArray(s.filaF7)?s.filaF7.filter(m=>m?.ano===t.ano&&m.clube===t.clube&&typeof m.chave==='string'&&m.criterios&&typeof m.responsavel==='string'&&Number.isInteger(m.restam)&&m.restam>=1&&m.restam<=5&&Array.isArray(m.alvos)&&m.alvos.length>=1&&m.alvos.length<=5&&m.alvos.every(a=>typeof a?.id==='string'&&(a.clube===null||typeof a.clube==='string'))).slice(0,12):[];
 const chaves=new Set(fila.map(m=>m.chave)),idsFila=fila.flatMap(m=>m.alvos.map(a=>a.id));
 const reserva=fila.reduce((n,m)=>n+m.alvos.length*custoRelatorioMissaoF7(m.criterios),0),reservaDelegada=fila.reduce((n,m)=>n+(m.criterios.delegada?m.alvos.length*custoRelatorioMissaoF7(m.criterios):0),0);
 const filaF7=chaves.size===fila.length&&new Set(idsFila).size===idsFila.length&&reserva<=gastos&&reservaDelegada<=gastosDelegados?fila:[];
 return {...base(t),observados,relatorios,gastos,...(gastosDelegados?{gastosDelegados}:{}),...(missoesF7.length?{missoesF7}:{}),...(filaF7.length?{filaF7}:{})};
}
const reservado=(s,chave)=>!!s.filaF7?.some(m=>m.alvos.some(a=>a.id===chave));
function valido(r,j,s){return !!r&&r.ano===s.ano&&r.clube===clube(j);}
function secundariasPublicas(j){
 return [...new Set((Array.isArray(j.posicoesSecundarias)?j.posicoesSecundarias:[]).map(p=>normalizarPosicao(typeof p==='string'?p:p?.posicao??p?.id)).filter(p=>p&&p!==normalizarPosicao(j.posicao)))];
}
function publico(j,s,mapa,observados){
 const r=mapa.get(id(j)),vigente=valido(r,j,s);
 return {id:id(j),nome:nome(j),clube:clube(j),posicao:normalizarPosicao(j.posicao),
  secundarias:secundariasPublicas(j),idade:Number.isFinite(j.idade)&&j.idade>0?j.idade:null,nac:typeof j.nac==='string'?j.nac:null,
  liga:typeof j.liga==='string'?j.liga:null,contrato:Number.isInteger(j.contrato)&&j.contrato>=0?j.contrato:null,
  valor:j.economia===VERSAO_ECONOMIA&&Number.isFinite(j.valor)&&j.valor>=0?j.valor:null,
  salario:j.economia===VERSAO_ECONOMIA&&Number.isFinite(j.salario)&&j.salario>=0?j.salario:null,
  emprestado:!!j.emprestimo,observado:observados.has(id(j)),disponivelParaRelatorio:nota(j)!==null,
  relatorio:vigente?r:null,relatorioAnterior:!vigente&&r?{ano:r.ano,clube:r.clube}:null};
}
export function pesquisarScoutingHistoria(c,{busca='',posicao='',idadeMax=null,idadeMin=null,apenasObservados=false,prioridades=[],liga='',nacionalidade='',contratoMax=null,valorMax=null,ovrMin=null,ovrMax=null,ordem='prioridade',direcao='',somenteLivres=false,incluirSecundarias=false,salarioMax=null,potencialMin=null,potencialMax=null,somenteEmprestaveis=false,dentroOrcamento=false}={}){
 const s=estadoScoutingHistoria(c);if(!s)return [];
 const pos=posicao?normalizarPosicao(posicao):null;if(posicao&&!pos)return [];
 const q=limpar(busca),ranking=new Map(prioridades.map((p,i)=>[p,i]));
 const mapa=new Map(s.relatorios.map(r=>[r.id,r])),obs=new Set(s.observados);
 const g=c.tecnico.gestao,gestaoValida=g?.clube===s.clube&&g?.ano===s.ano;
 const folha=gestaoValida?(g.folhaJogadoresHistoria??(g.elenco||[]).reduce((n,p)=>n+(p.salario||0),0))+(g.comissao||[]).filter(p=>p.ano===s.ano).reduce((n,p)=>n+(p.salario||0),0):null;
 const margem=gestaoValida&&Number.isFinite(g.tetoSalarial)?g.tetoSalarial-folha:null;
 // O filtro de empréstimo indica candidatos, não aprovação do vendedor.
 // Calcula o corte de titularidade uma vez por clube, sem consultar cada negócio.
 const notas=new Map();
 if(somenteEmprestaveis)for(const p of c.mundo?.jogadores||[]){if(p.aposentado||!p.clubeNome)continue;if(!notas.has(p.clubeNome))notas.set(p.clubeNome,[]);notas.get(p.clubeNome).push(p.ovr??0);}
 const cortes=new Map([...notas].map(([cl,ns])=>[cl,ns.length>11?ns.sort((a,b)=>b-a)[10]:-Infinity]));
 const campos={nome:j=>j.nome,clube:j=>j.clube,posicao:j=>j.posicao,nac:j=>j.nac,liga:j=>j.liga,idade:j=>j.idade,valor:j=>j.valor,salario:j=>j.salario,contrato:j=>j.contrato,ovr:j=>j.relatorio?.faixa?.[0],potencial:j=>j.relatorio?.potencialFaixa?.[0]};
 const comparar=(a,b)=>{
  if(ordem==='prioridade')return (ranking.get(a.posicao)??999)-(ranking.get(b.posicao)??999);
  const campo=campos[ordem]||campos.nome,x=campo(a),y=campo(b);
  if(x==null||y==null)return x==null?(y==null?0:1):-1;
  const n=typeof x==='string'?x.localeCompare(y,'pt-BR'):x-y;
  return n*(direcao==='desc'||(!direcao&&['ovr','potencial'].includes(ordem))?-1:1);
 };
 return candidatos(c).filter(j=>(!pos||normalizarPosicao(j.posicao)===pos||(incluirSecundarias&&secundariasPublicas(j).includes(pos)))&&
  (!q||q.split(/\s+/).every(p=>limpar(nome(j)+' '+(clube(j)||'')).includes(p)))&&
  (idadeMax==null||(Number.isFinite(j.idade)&&j.idade<=idadeMax))&&(idadeMin==null||(Number.isFinite(j.idade)&&j.idade>=idadeMin))&&
  (!apenasObservados||obs.has(id(j)))&&(!somenteEmprestaveis||(clube(j)&&!j.emprestimo&&j.idade<=23&&j.contrato>=2&&(j.ovr??0)<(cortes.get(clube(j))??-Infinity))))
  .map(j=>publico(j,s,mapa,obs))
  .filter(j=>(!somenteLivres||(!j.clube&&!j.emprestado))&&(!liga||j.liga===liga)&&(!nacionalidade||j.nac===nacionalidade)&&
   (contratoMax==null||(j.contrato!==null&&j.contrato<=contratoMax))&&(valorMax==null||(j.valor!==null&&j.valor<=valorMax))&&
   (salarioMax==null||(j.salario!==null&&j.salario<=salarioMax))&&
   (!dentroOrcamento||(gestaoValida&&Number.isFinite(g.saldo)&&margem!==null&&j.valor!==null&&j.salario!==null&&j.valor<=g.saldo&&j.salario<=margem))&&
   (ovrMin==null||(j.relatorio&&j.relatorio.faixa[0]>=ovrMin))&&(ovrMax==null||(j.relatorio&&j.relatorio.faixa[1]<=ovrMax))&&
   (potencialMin==null||(j.relatorio?.potencialFaixa&&j.relatorio.potencialFaixa[0]>=potencialMin))&&(potencialMax==null||(j.relatorio?.potencialFaixa&&j.relatorio.potencialFaixa[1]<=potencialMax)))
  .sort((a,b)=>comparar(a,b)||a.nome.localeCompare(b.nome,'pt-BR')||a.id.localeCompare(b.id));
}
// Faixas por bandas aninhadas, não probabilidades estatísticas nem previsão de potencial.
function faixa(ovr,nivel){
 const largura=nivel==='aprofundado'?5:15;
 const min=Math.floor((ovr-1)/largura)*largura+1;
 return [min,Math.min(99,min+largura-1)];
}
// F7: apenas relatório aprofundado revela bandas de atributos simulados.
// Nunca expõe o valor pontual, CA/PA interno ou medidas reais desconhecidas.
function bandasAtributosF7(j){
 const perfil=perfilAtletaHistoria(j);if(!perfil)return null;
 return Object.fromEntries(gruposVisiveisAtributosHistoria(perfil.posicao).map(([grupo,campos])=>[grupo,Object.fromEntries(campos.map(k=>{
  const v=perfil.atributosEscala20[k],min=1+Math.floor((v-1)/5)*5;
  return [k,[min,Math.min(20,min+4)]];
 }))]));
}

export function agirScoutingHistoria(c,acao={}){
 const s=estadoScoutingHistoria(c);
 if(!s||acao.clube!==s.clube||acao.ano!==s.ano)return c;
 if(acao.tipo==='missao-f7')return executarMissaoScoutingF7(c,acao.filtros,acao.chaveMissao);
 if(acao.tipo==='cancelar-missao-f7')return cancelarMissaoF7(c,acao.chaveMissao);
 if(acao.tipo==='rodada-olheiro')return executarRodadaOlheiroHistoria(c,acao.chaveRodada);
 if(acao.id==null)return c;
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
  if(reservado(s,chave)||ovr===null||s.gastos+custo>CREDITOS_SCOUTING_HISTORIA||
    (aprofundar?(!vigente||anterior.nivel!=='inicial'):vigente))return c;
  const nivel=aprofundar?'aprofundado':'inicial';
  const r={id:chave,clube:clube(j),ano:s.ano,nivel,faixa:faixa(ovr,nivel),posicao:normalizarPosicao(j.posicao),...(aprofundar&&Number.isFinite(j.potencial)&&j.potencial>=ovr&&j.potencial<=99?{potencialFaixa:faixa(Math.round(j.potencial),'aprofundado')}: {})};
  if(aprofundar){const bandas=bandasAtributosF7(j);if(bandas)r.atributosObservadosF7=bandas;}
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

/** Shortlist baseada em necessidades e dados públicos. Não consulta OVR oculto,
 * não cria proposta nem consome créditos até confirmação explícita da rodada. */
export function planoOlheiroHistoria(c){
 const t=c?.tecnico,d=delegacaoScoutingHistoria(t),s=estadoScoutingHistoria(c);
 if(!d||!s||!podeOperarComissaoHistoria(t))return null;
 const restantes=Math.max(0,Math.min(d.limite-(s.gastosDelegados||0),CREDITOS_SCOUTING_HISTORIA-s.gastos,LIMITE_OBSERVACAO_HISTORIA-s.observados.length));
 const necessidades=planejarElencoHistoria(t,elencoPainelTecnico(c))?.necessidades.filter(x=>x.prioridade!=='coberta')||[];
 const g=t.gestao,caixa=g.saldo;
 const folhaJogadores=Number.isFinite(g.folhaJogadoresHistoria)?g.folhaJogadoresHistoria:(g.elenco||[]).reduce((n,p)=>n+(Number.isFinite(p.salario)?p.salario:0),0);
 const folha=folhaJogadores+(g.comissao||[]).filter(p=>p.ano===t.ano).reduce((n,p)=>n+(Number.isFinite(p.salario)?p.salario:0),0);
 const margem=Number.isFinite(g.tetoSalarial)?g.tetoSalarial-folha:null;
 const candidatos=pesquisarScoutingHistoria(c).filter(j=>!reservado(s,j.id)&&!j.observado&&!j.relatorio&&j.disponivelParaRelatorio&&!j.emprestado&&Number.isFinite(j.valor)&&Number.isFinite(j.salario)&&Number.isFinite(caixa)&&j.valor<=caixa&&margem!==null&&j.salario<=margem&&Number.isFinite(j.idade)&&j.idade>=18&&j.idade<=32);
 const sugestoes=[];
 for(const n of necessidades){
  if(sugestoes.length>=Math.min(3,restantes))break;
  const lista=candidatos.filter(j=>j.posicao===n.posicao).sort((a,b)=>Number(a.contrato!==0)-Number(b.contrato!==0)||a.valor-b.valor||a.idade-b.idade||a.id.localeCompare(b.id));
  if(lista[0])sugestoes.push({...lista[0],prioridade:n.prioridade});
 }
 // A autorização vale somente para o conjunto visível e o orçamento de
 // observação atual, não para a próxima lista recalculada após um clique.
 const chaveRodada=JSON.stringify([s.clube,s.ano,d.responsavel,d.limite,s.gastos,s.gastosDelegados||0,restantes,caixa,margem,sugestoes.map(j=>[j.id,j.nome,j.clube,j.posicao,j.idade,j.contrato,j.valor,j.salario,j.prioridade])]);
 return {responsavel:d.responsavel,restantes,sugestoes,chaveRodada};
}
export function executarRodadaOlheiroHistoria(c,chaveRodada){
 const plano=planoOlheiroHistoria(c);if(!plano?.sugestoes.length||typeof chaveRodada!=='string'||chaveRodada!==plano.chaveRodada)return c;
 const s=estadoScoutingHistoria(c);let novo=c;
 for(const j of plano.sugestoes){
  const ctx={id:j.id,ano:s.ano,clube:s.clube};
  const observado=agirScoutingHistoria(novo,{...ctx,tipo:'observar'});
  const relatado=agirScoutingHistoria(observado,{...ctx,tipo:'relatorio'});
  if(observado===novo||relatado===observado)continue;
  novo=relatado;
 }
 if(novo===c)return c;
 const depois=estadoScoutingHistoria(novo);
 return {...novo,tecnico:{...novo.tecnico,scoutingHistoria:{...depois,gastosDelegados:(s.gastosDelegados||0)+depois.gastos-s.gastos}}};
}


// Missão de observação explícita, utilizando o mesmo limite de créditos e
// a mesma rotina de relatório. Não oferece contratos nem descobre OVR oculto
// para ordenar candidatos. A chave vincula a autorização à prévia exata.
export function planejarMissaoScoutingF7(c,filtros={}){
 const s=estadoScoutingHistoria(c),t=c?.tecnico;
 if(!s||!podeOperarComissaoHistoria(t)||!filtros||typeof filtros!=='object'||Array.isArray(filtros))return null;
 const posicao=filtros.posicao?normalizarPosicao(filtros.posicao):'';
 const idadeMax=filtros.idadeMax??23,limite=filtros.limite??3,liga=filtros.liga??'',prazoJogos=filtros.prazoJogos??0;
 if(!Number.isInteger(prazoJogos)||prazoJogos<0||prazoJogos>5)return null;
 if(filtros.posicao&&!posicao||!Number.isInteger(idadeMax)||idadeMax<16||idadeMax>40||!Number.isInteger(limite)||limite<1||limite>5||typeof liga!=='string'||liga.length>64)return null;
 const funcao=filtros.funcao??'',papel=FUNCOES_F1.find(f=>f.id===funcao),nivel=filtros.nivel??'inicial';
 const valorMax=filtros.valorMax??null,salarioMax=filtros.salarioMax??null,potencialMin=filtros.potencialMin??null,notaFuncaoMin=filtros.notaFuncaoMin??null;
 const tetoValido=n=>n===null||Number.isSafeInteger(n)&&n>=0;
 if(typeof funcao!=='string'||funcao&&!papel||!['inicial','aprofundado'].includes(nivel)||!tetoValido(valorMax)||!tetoValido(salarioMax)||potencialMin!==null&&(!Number.isInteger(potencialMin)||potencialMin<1||potencialMin>99)||notaFuncaoMin!==null&&(!papel||!Number.isInteger(notaFuncaoMin)||notaFuncaoMin<1||notaFuncaoMin>20))return null;
 const somenteLivres=filtros.somenteLivres===true,dentroOrcamento=filtros.dentroOrcamento===true;
 const responsavel=delegacaoScoutingHistoria(t),delegada=filtros.delegada===true;
 if(delegada&&!responsavel)return null;
 const restantes=Math.max(0,Math.min(CREDITOS_SCOUTING_HISTORIA-s.gastos,delegada?responsavel.limite-(s.gastosDelegados||0):Infinity));
 const custoUnitario=custoRelatorioMissaoF7({nivel});
 const alvos=pesquisarScoutingHistoria(c,{posicao,idadeMax,liga,valorMax,salarioMax,somenteLivres,dentroOrcamento,ordem:'valor',direcao:'asc'})
  .filter(j=>!reservado(s,j.id)&&j.disponivelParaRelatorio&&(!papel||papel.posicoes.includes(j.posicao))&&(nivel==='aprofundado'?j.relatorio?.nivel==='inicial':!j.relatorio))
  .slice(0,Math.min(limite,Math.floor(restantes/custoUnitario)));
 // Metas técnicas e de potencial orientam a avaliação posterior; nunca
 // excluem ou classificam atleta por informação interna ainda desconhecida.
 const criterios={posicao,idadeMax,limite,liga,delegada,...(prazoJogos?{prazoJogos}:{}),...(funcao?{funcao}:{}),...(nivel==='aprofundado'?{nivel}:{}),...(valorMax!==null?{valorMax}:{}),...(salarioMax!==null?{salarioMax}:{}),...(potencialMin!==null?{potencialMin}:{}),...(notaFuncaoMin!==null?{notaFuncaoMin}:{}),...(somenteLivres?{somenteLivres}:{}),...(dentroOrcamento?{dentroOrcamento}:{})};
 const prazo=prazoMissaoOlheiroF7(c,criterios,alvos);
 const chave=JSON.stringify(['missao-f7',s.clube,s.ano,criterios,s.gastos,s.gastosDelegados||0,delegada?responsavel.responsavel:null,prazo,alvos.map(j=>[j.id,j.clube,j.posicao,j.idade,j.liga,j.valor,j.salario,j.contrato,j.relatorio?.nivel??null])]);
 return {criterios,chave,alvos,restantes,custoTotal:alvos.length*custoUnitario,responsavel:delegada?responsavel.responsavel:'treinador',prazo};
}
export function executarMissaoScoutingF7(c,filtros,chave){
 const p=planejarMissaoScoutingF7(c,filtros),s=estadoScoutingHistoria(c);
 if(!p?.alvos.length||p.chave!==chave||s.missoesF7?.some(m=>m.chave===chave)||s.filaF7?.some(m=>m.chave===chave))return c;
 if(p.criterios.prazoJogos){
  const custo=p.custoTotal,m={chave,ano:s.ano,clube:s.clube,criterios:p.criterios,responsavel:p.responsavel,restam:p.prazo.prazo,...(p.prazo.reducao?{reducaoPrazoF7:p.prazo.reducao}:{}),alvos:p.alvos.map(j=>({id:j.id,clube:j.clube}))};
  return {...c,tecnico:{...c.tecnico,scoutingHistoria:{...s,gastos:s.gastos+custo,...(p.criterios.delegada?{gastosDelegados:(s.gastosDelegados||0)+custo}:{}),filaF7:[...(s.filaF7||[]),m]}}};
 }
 let novo=c;const ids=[];
 for(const j of p.alvos){
  const atual=agirScoutingHistoria(novo,{tipo:p.criterios.nivel==='aprofundado'?'aprofundar':'relatorio',id:j.id,ano:s.ano,clube:s.clube});
  if(atual!==novo){ids.push(j.id);novo=atual;}
 }
 if(!ids.length)return c;
 const depois=estadoScoutingHistoria(novo),custo=depois.gastos-s.gastos;
 const missao={chave,ano:s.ano,clube:s.clube,criterios:p.criterios,responsavel:p.responsavel,ids,custo};
 return {...novo,tecnico:{...novo.tecnico,scoutingHistoria:{...depois,...(p.criterios.delegada?{gastosDelegados:(s.gastosDelegados||0)+custo}:{}),missoesF7:[missao,...(s.missoesF7||[])].slice(0,12)}}};
}

function liberarMissaoF7(c,m,s){
 const custo=m.alvos.length*custoRelatorioMissaoF7(m.criterios);
 return {...c,tecnico:{...c.tecnico,scoutingHistoria:{...s,gastos:s.gastos-custo,gastosDelegados:(s.gastosDelegados||0)-(m.criterios.delegada?custo:0),filaF7:(s.filaF7||[]).filter(x=>x.chave!==m.chave)}}};
}
export function cancelarMissaoF7(c,chave){
 const s=estadoScoutingHistoria(c),m=s?.filaF7?.find(x=>x.chave===chave);
 return m&&podeOperarComissaoHistoria(c.tecnico)?liberarMissaoF7(c,m,s):c;
}
// Apenas partidas novas confirmadas pelo acompanhamento canônico. O chamador
// fornece o estado anterior à partida, para não avançar a missão duas vezes.
export function avancarMissoesScoutingF7(antes,c,j){
 const t=c?.tecnico,a=t?.acompanhamentoMensalF2,ant=antes?.tecnico?.acompanhamentoMensalF2,s=estadoScoutingHistoria(c);
 if(!s?.filaF7?.length||!j?.partidaId||j.ano!==s.ano||j.escalacao?.clube!==s.clube||
    j.wo||j.agregado||j.finalPendente||j.dinamicaHistoria?.encerramento||
    a?.ano!==s.ano||a.clube!==s.clube||!a.partidas?.includes(j.partidaId)||
    (ant?.ano===s.ano&&ant.clube===s.clube&&ant.partidas?.includes(j.partidaId)))return c;
 let novo=c;
 for(const pendente of s.filaF7){
  const atual=estadoScoutingHistoria(novo),m=atual?.filaF7?.find(x=>x.chave===pendente.chave);if(!m)continue;
  const mandato=delegacaoScoutingHistoria(novo.tecnico);
  if(m.criterios.delegada&&(!mandato||mandato.responsavel!==m.responsavel||(atual.gastosDelegados||0)>mandato.limite)){
   novo=liberarMissaoF7(novo,m,atual);continue;
  }
  if(m.restam>1){
   novo={...novo,tecnico:{...novo.tecnico,scoutingHistoria:{...atual,filaF7:atual.filaF7.map(x=>x.chave===m.chave?{...x,restam:x.restam-1}:x)}}};continue;
  }
  // Libera a reserva antes de usar a rotina canônica de relatório. Alvo
  // transferido, aposentado ou já avaliado devolve o crédito, sem substituto.
  novo=liberarMissaoF7(novo,m,atual);
  const lista=new Map(candidatos(novo).map(p=>[id(p),p])),ids=[];
  for(const alvo of m.alvos){
   const p=lista.get(alvo.id);if(!p||clube(p)!==alvo.clube)continue;
   const n=agirScoutingHistoria(novo,{tipo:m.criterios.nivel==='aprofundado'?'aprofundar':'relatorio',id:alvo.id,clube:s.clube,ano:s.ano});if(n!==novo){ids.push(alvo.id);novo=n;}
  }
  const final=estadoScoutingHistoria(novo),unitario=custoRelatorioMissaoF7(m.criterios),custo=ids.length*unitario;
  const registro={chave:m.chave,ano:s.ano,clube:s.clube,criterios:m.criterios,responsavel:m.responsavel,ids,custo,devolvidos:m.alvos.length*unitario-custo};
  novo={...novo,tecnico:{...novo.tecnico,scoutingHistoria:{...final,...(m.criterios.delegada?{gastosDelegados:(final.gastosDelegados||0)+custo}:{}),missoesF7:[registro,...(final.missoesF7||[])].slice(0,12)}}};
 }
 return novo;
}
