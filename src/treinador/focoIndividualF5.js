import {planejarElencoHistoria} from './planejamentoElencoHistoria.js';
import {diaMedicoHistoria} from './departamentoMedicoHistoria.js';
import {funcoesAtletaF1} from '../simulacao/funcoesAtletaF1.js';
import {opcoesAprendizadoPosicionalF5,escolherPosicaoAprendidaF5} from '../simulacao/aprendizadoPosicionalF5.js';
const elegivel=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&!!t.clube&&!t.demitido&&!t.desempregado&&Number.isInteger(t.ano);
const id=p=>String(p.mundoId??p.id);
export function opcoesFocoIndividualF5(p){
 if(!p||p.aposentado||p.voce||(p.mundoId??p.id)==null)return [];
 return funcoesAtletaF1(p).map(x=>({id:x.id,nome:x.nome,atributos:x.atributos.slice(0,3)}));
}
function estado(t){
 const a=t.focosIndividuaisF5;
 return a?.versao===1&&a.clube===t.clube&&a.ano===t.ano&&Array.isArray(a.planos)?a.planos:[];
}
export const opcoesPlanoIndividualF5=p=>[...opcoesFocoIndividualF5(p),...opcoesAprendizadoPosicionalF5(p)];
export function consultarFocoIndividualF5(c,p){
 const t=c?.tecnico;
 if(!elegivel(t)||!p||p.clubeNome!==t.clube)return null;
 const plano=estado(t).find(x=>x.id===id(p));
 const f=opcoesPlanoIndividualF5(p).find(x=>x.id===plano?.funcao);
 return f?{...plano,nome:f.nome,atributos:f.atributos,...(f.posicao?{posicao:f.posicao}:{})}:null;
}
export function definirFocoIndividualF5(c,atleta,funcao){
 const t=c?.tecnico;
 if(!elegivel(t)||t.partidaManualHistoria||!['pretemporada','calendario'].includes(t.fase))throw Error('Treinamento individual indisponível nesta etapa.');
 const elenco=(Array.isArray(c.mundo?.jogadores)?c.mundo.jogadores:[]).filter(p=>p&&!p.aposentado&&!p.voce&&p.clubeNome===t.clube&&(p.mundoId??p.id)!=null);
 const chave=String(atleta),p=elenco.find(x=>id(x)===chave);
 if(!p)throw Error('Atleta não pertence ao elenco atual.');
 if(funcao!==null&&!opcoesPlanoIndividualF5(p).some(x=>x.id===funcao))throw Error('Função não compatível com as posições aptas do atleta.');
 const ids=new Set(elenco.map(id)),planos=estado(t).filter(x=>ids.has(x.id)&&x.id!==chave);
 if(funcao!==null)planos.push({id:chave,funcao});
 planos.sort((a,b)=>a.id.localeCompare(b.id));
 if(planos.length>30)throw Error('Limite de planos individuais atingido.');
 return {...c,tecnico:{...t,focosIndividuaisF5:{versao:1,clube:t.clube,ano:t.ano,planos}}};
}

// Exposição simulada: sessões técnicas/táticas/físicas confirmadas, não
// presença observada. A escolha posterior nunca recebe crédito retroativo.
const tipoTreino=new Set(['tecnica','tatica','fisico']);
function exposicao(t){
 const a=t?.exposicaoIndividualF5;
 return a?.versao===1&&a.clube===t.clube&&a.ano===t.ano&&Array.isArray(a.registros)?a:null;
}
export function registrarExposicaoIndividualF5(c,t,registro){
 const antes=c?.tecnico,treino=registro?.escalacao?.treinoHistoria;
 if(!elegivel(antes)||!elegivel(t)||antes.clube!==t.clube||antes.ano!==t.ano||registro?.ano!==t.ano||
    registro.escalacao?.clube!==t.clube||registro.agregado||registro.finalPendente||registro.wo||
    !treino||treino.clube!==t.clube||treino.ano!==t.ano||!treino.chave||t.ultimoTreinoHistoria?.chave!==treino.chave||
    antes.ultimoTreinoHistoria?.chave===treino.chave||!Number.isInteger(treino.anterior)||!Number.isInteger(treino.dia)||
    treino.dia!==diaMedicoHistoria(t.ano,registro.data)||!Array.isArray(treino.sessoesF5))return t;
 const dias=treino.sessoesF5;
 if(!dias.length||dias.length>7||dias.some((s,i)=>!Number.isInteger(s?.dia)||s.dia!==treino.dia-dias.length+i||s.dia<=treino.anterior||!['descanso','recuperacao','tecnica','tatica','fisico'].includes(s.tipo)))return t;
 const velho=exposicao(antes);
 if(velho&&treino.dia<=velho.ultimoDia)return t;
 const elenco=(Array.isArray(c.mundo?.jogadores)?c.mundo.jogadores:[]).filter(p=>p&&p.clubeNome===t.clube&&!p.aposentado&&!p.voce&&(p.mundoId??p.id)!=null),porId=new Map(elenco.map(p=>[id(p),p]));
 const registros=(velho?.registros||[]).filter(x=>porId.has(x.id)&&Number.isInteger(x.dias)&&x.dias>0&&x.dias<=210).map(x=>({...x}));
 const lesionados=antes.medicoHistoria?.ativos||[],lesaoTreino=new Set((treino.lesoes||[]).map(e=>String(e.atleta?.id)));
 for(const plano of estado(antes)){
  const p=porId.get(plano.id);
  if(!p||p.emprestimo||p.chegadaIntermediariaHistoria||p.indisponivel||p.lesao?.jogosRestantes>0||lesaoTreino.has(plano.id)||!opcoesPlanoIndividualF5(p).some(x=>x.id===plano.funcao))continue;
  const posicional=plano.funcao.startsWith('posicao:');
  const n=dias.filter(s=>(posicional?s.tipo==='tecnica'||s.tipo==='tatica':tipoTreino.has(s.tipo))&&!lesionados.some(e=>String(e.id)===plano.id&&e.inicio<=s.dia&&e.retorno+7>s.dia)).length;
  if(!n)continue;
  const existente=registros.find(x=>x.id===plano.id&&x.funcao===plano.funcao);
  if(existente)existente.dias=Math.min(210,existente.dias+n);
  else if(registros.length<210)registros.push({id:plano.id,funcao:plano.funcao,dias:n});
 }
 return {...t,exposicaoIndividualF5:{versao:1,clube:t.clube,ano:t.ano,ultimoDia:treino.dia,registros}};
}
export function exposicaoFocoIndividualF5(t,p){
 if(!elegivel(t)||!p||p.clubeNome!==t.clube)return [];
 return (exposicao(t)?.registros||[]).filter(x=>x.id===id(p)).map(x=>({...x}));
}
// Um foco dominante por atleta, escolhido pelos dias realmente registrados.
// Não eleva OVR nem potencial. Sem amostra suficiente, regra anterior.
export function focosEvolucaoF5(t,jogadores,ano,clube){
 const mapa=new Map();
 if(!elegivel(t)||t.ano!==ano||t.clube!==clube||!exposicao(t))return mapa;
 for(const p of Array.isArray(jogadores)?jogadores:[]){
  if(!p||(p.mundoId??p.id)==null)continue;
  if(p.clubeNome!==clube||p.aposentado||p.voce||p.emprestimo||p.chegadaIntermediariaHistoria)continue;
  const opcoes=opcoesFocoIndividualF5(p),registros=exposicaoFocoIndividualF5(t,p).filter(x=>Number.isInteger(x.dias)&&x.dias>=12&&x.dias<=210&&opcoes.some(f=>f.id===x.funcao)).sort((a,b)=>b.dias-a.dias||a.funcao.localeCompare(b.funcao));
  const foco=registros[0];
  if(foco)mapa.set(id(p),{atributos:opcoes.find(f=>f.id===foco.funcao).atributos,intensidade:foco.dias>=24?2:1});
 }
 return mapa;
}

export function posicoesEvolucaoF5(t,jogadores,ano,clube){
 const mapa=new Map();
 if(!elegivel(t)||t.ano!==ano||t.clube!==clube||!exposicao(t))return mapa;
 for(const p of Array.isArray(jogadores)?jogadores:[]){
  if(!p||(p.mundoId??p.id)==null)continue;
  if(p.clubeNome!==clube)continue;
  const pos=escolherPosicaoAprendidaF5(p,exposicaoFocoIndividualF5(t,p));
  if(pos)mapa.set(id(p),pos);
 }
 return mapa;
}

// Sugestões consultivas: não substituem focos já escolhidos nem creditam sessões.
export function recomendarFocosSucessaoF5(c){
 const t=c?.tecnico;if(!elegivel(t))return [];
 const elenco=(Array.isArray(c?.mundo?.jogadores)?c.mundo.jogadores:[]).filter(p=>p&&!p.aposentado&&!p.voce&&p.clubeNome===t.clube&&(p.mundoId??p.id)!=null);
 const plano=planejarElencoHistoria(t,elenco),porId=new Map(elenco.map(p=>[id(p),p]));
 return (plano?.desenvolvimento||[]).flatMap(meta=>{
  const p=porId.get(meta.atleta.id);if(!p)return [];
  const opcoes=opcoesFocoIndividualF5(p);if(!opcoes.length)return [];
  return [{...meta,opcoes,focoAtual:consultarFocoIndividualF5(c,p)}];
 });
}
