// Política experimental de expectativas, sem alterar OVR ou atributos permanentes.
import {cargaDaPartidaHistoria} from './condicaoFisicaHistoria.js';
import {criarPromessaMinutosF6,registrarPromessaMinutosF6} from './promessaMinutosF6.js';
import {criarPromessaPosicaoF6,progressoPromessaPosicaoF6,avaliarPromessaPosicaoF6} from './promessaPosicaoF6.js';
import {criarPromessaStatusF6,avaliarPromessaStatusF6} from './promessaStatusF6.js';
import {criarPromessaRenovacaoF6,avaliarPromessaRenovacaoF6} from './promessaRenovacaoF6.js';
import {criarMetaDesempenhoF6,registrarMetaDesempenhoF6,producaoNaPartidaF6} from './metaDesempenhoF6.js';
export const PAPEIS_CONVIVENCIA=Object.freeze({titular:{nome:'Titular',minimo:.70},rotacao:{nome:'Rotação',minimo:.40},reserva:{nome:'Reserva',minimo:.15}});
const id=j=>String(j?.mundoId??j?.id);
const habilitado=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&!!t.clube&&!t.demitido&&!t.desempregado&&Number.isInteger(t.ano);
const elenco=t=>t.gestao?.clube===t.clube&&Array.isArray(t.gestao.elenco)?t.gestao.elenco.filter(j=>j&&!j.aposentado&&(j.id!=null||j.mundoId!=null)):[];
const base=t=>({versao:1,clube:t.clube,ano:t.ano,acordos:[],partidas:[],promessasAnteriores:promessasOrigemF6(t),pedidosAnteriores:pedidosSaidaHistoria(t).filter(p=>p.anoOrigem===t.ano-1).map(({id,anoOrigem,proporcao,meta})=>({id,anoOrigem,proporcao,meta})).slice(0,30)});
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
 // Liderança pertence ao elenco atual e à edição. Não altera os acordos.
 if(acao.tipo==='vice-capitao'){
  if(!['pretemporada','calendario'].includes(t.fase)||t.partidaManualHistoria||t.copasEmJogo?.pausa||s.capitao===chave||s.viceCapitao===chave)return c;
  return {...c,tecnico:{...t,convivenciaHistoria:{...s,viceCapitao:chave}}};
 }
 if(acao.tipo==='capitao'){
  if(!['pretemporada','calendario'].includes(t.fase)||t.partidaManualHistoria||t.copasEmJogo?.pausa||s.capitao===chave)return c;
  return {...c,tecnico:{...t,convivenciaHistoria:{...s,capitao:chave,...(s.viceCapitao===chave?{viceCapitao:null}:{})}}};
 }
 const anterior=s.acordos.find(a=>a.id===chave);
 if(acao.tipo==='definir'){
  if(!Object.hasOwn(PAPEIS_CONVIVENCIA,acao.papel)||anterior)return c;
  const acordo={id:chave,papel:acao.papel,jogos:[],conversa:false};
  return {...c,tecnico:{...t,convivenciaHistoria:{...s,acordos:[...s.acordos,acordo].slice(0,30)}}};
 }
 if(acao.tipo==='conversa-f6'){
  if(!anterior||anterior.conversa||!['pretemporada','calendario'].includes(t.fase)||t.partidaManualHistoria||t.resultadoLigaPendente||t.copasEmJogo?.pausa)return c;
  const avaliacao=avaliarExpectativaHistoria(anterior),opcao=Object.hasOwn(OPCOES_CONVERSA_F6,acao.resposta)?OPCOES_CONVERSA_F6[acao.resposta]:null;
  if(!opcao||!opcao.status.includes(avaliacao.status)|| (acao.resposta==='prometer-minutos'&&anterior.promessaF6))return c;
  const promessaF6=acao.resposta==='prometer-minutos'?criarPromessaMinutosF6(PAPEIS_CONVIVENCIA[anterior.papel]?.minimo):null;
  if(acao.resposta==='prometer-minutos'&&!promessaF6)return c;
  // Reconhecer uma situação não garante titularidade, transferência ou bônus.
  const conversaF6={resposta:acao.resposta,status:avaliacao.status,minutos:avaliacao.minutos,possiveis:avaliacao.possiveis,jogos:avaliacao.jogos};
  return {...c,tecnico:{...t,convivenciaHistoria:{...s,acordos:s.acordos.map(a=>a.id===chave?{...a,conversa:true,conversaF6,...(promessaF6?{promessaF6}:{})}:a)}}};
 }
 // F6.3: meta de desempenho combinada; uma por acordo e edição, só fora da partida.
 if(acao.tipo==='meta-f6'){
  if(!anterior||anterior.metaF6||!['pretemporada','calendario'].includes(t.fase)||t.partidaManualHistoria||t.resultadoLigaPendente||t.copasEmJogo?.pausa)return c;
  const atleta=elenco(t).find(j=>id(j)===chave);
  const metaF6=criarMetaDesempenhoF6(acao.meta,acao.alvo,atleta?.posicao);
  if(!metaF6)return c;
  return {...c,tecnico:{...t,convivenciaHistoria:{...s,acordos:s.acordos.map(a=>a.id===chave?{...a,metaF6}:a)}}};
 }
 // F6.3: promessa de renovação, só com o contrato na janela de renovação e
 // atleta do próprio clube. Uma por acordo e edição.
 if(acao.tipo==='promessa-renovacao'){
  if(!anterior||anterior.promessaRenovacaoF6||!['pretemporada','calendario'].includes(t.fase)||t.partidaManualHistoria||t.resultadoLigaPendente||t.copasEmJogo?.pausa)return c;
  const atleta=elenco(t).find(j=>id(j)===chave);
  if(!atleta||atleta.emprestimo||atleta.voce)return c;
  const promessaRenovacaoF6=criarPromessaRenovacaoF6({contrato:atleta.contrato,ano:s.ano});
  if(!promessaRenovacaoF6)return c;
  return {...c,tecnico:{...t,convivenciaHistoria:{...s,acordos:s.acordos.map(a=>a.id===chave?{...a,promessaRenovacaoF6}:a)}}};
 }
 // F6.3: promessa de status para a próxima edição; um papel acima do atual.
 if(acao.tipo==='promessa-status'){
  if(!anterior||anterior.promessaStatusF6||!['pretemporada','calendario'].includes(t.fase)||t.partidaManualHistoria||t.resultadoLigaPendente||t.copasEmJogo?.pausa)return c;
  const atleta=elenco(t).find(j=>id(j)===chave);
  if(!atleta||atleta.emprestimo||atleta.voce)return c;
  const promessaStatusF6=criarPromessaStatusF6({papelAtual:anterior.papel,papel:acao.papel,ano:s.ano});
  if(!promessaStatusF6)return c;
  return {...c,tecnico:{...t,convivenciaHistoria:{...s,acordos:s.acordos.map(a=>a.id===chave?{...a,promessaStatusF6}:a)}}};
 }
 // F6.3: promessa de aprendizado de posição; usa as mesmas opções do plano F5.
 if(acao.tipo==='promessa-posicao'){
  if(!anterior||anterior.promessaPosicaoF6||!['pretemporada','calendario'].includes(t.fase)||t.partidaManualHistoria||t.resultadoLigaPendente||t.copasEmJogo?.pausa)return c;
  const atleta=(Array.isArray(c.mundo?.jogadores)?c.mundo.jogadores:[]).find(p=>p&&p.clubeNome===t.clube&&id(p)===chave);
  const promessaPosicaoF6=atleta?criarPromessaPosicaoF6(atleta,acao.posicao,s.ano):null;
  if(!promessaPosicaoF6)return c;
  return {...c,tecnico:{...t,convivenciaHistoria:{...s,acordos:s.acordos.map(a=>a.id===chave?{...a,promessaPosicaoF6}:a)}}};
 }
 if(acao.tipo==='conversar'&&anterior&&!anterior.conversa&&avaliarExpectativaHistoria(anterior).status==='insatisfeito'){
  return {...c,tecnico:{...t,convivenciaHistoria:{...s,acordos:s.acordos.map(a=>a.id===chave?{...a,conversa:true}:a)}}};
 }
 return c;
}
export function avaliarExpectativaHistoria(acordo){
 const papel=Object.hasOwn(PAPEIS_CONVIVENCIA,acordo?.papel)?PAPEIS_CONVIVENCIA[acordo.papel]:null;
 const jogos=Array.isArray(acordo?.jogos)?acordo.jogos.filter(j=>j&&Number.isFinite(j.minutos)&&Number.isFinite(j.duracao)&&j.duracao>0&&j.minutos>=0&&j.minutos<=j.duracao):[];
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
  const promessaF6=registrarPromessaMinutosF6(a.promessaF6,minutos.get(a.id)||0,duracao);
  const producao=a.metaF6?producaoNaPartidaF6(j,t.clube,a.id):null;
  const metaF6=a.metaF6&&producao?registrarMetaDesempenhoF6(a.metaF6,{partidaId:j.partidaId,minutos:minutos.get(a.id)||0,duracao,...producao}):a.metaF6;
  const novo={...a,jogos,...(promessaF6?{promessaF6}:{}),...(metaF6?{metaF6}:{})};
  if(avaliarExpectativaHistoria(novo).status==='satisfeito'){novo.conversa=false;delete novo.conversaF6;}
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

// Moral relativa: não confundir o atributo permanente "moral" do atleta
// com o estado emocional da temporada. Sem amostra não inventar insatisfação.
const limitar=(n,a,b)=>Math.min(b,Math.max(a,n));
const impactoExpectativa={avaliando:0,satisfeito:8,atencao:-4,insatisfeito:-14,pedido_transferencia:-24};
export function promessaPosicaoAcordoF6(t,acordo){
 if(!acordo?.promessaPosicaoF6)return null;
 const atleta=elenco(t).find(j=>id(j)===acordo.id)||null;
 return progressoPromessaPosicaoF6(acordo.promessaPosicaoF6,{atleta,exposicao:t?.exposicaoIndividualF5,ano:t?.ano});
}
export function promessaRenovacaoAcordoF6(t,acordo){
 if(!acordo?.promessaRenovacaoF6)return null;
 const atleta=elenco(t).find(j=>id(j)===acordo.id)||null;
 return avaliarPromessaRenovacaoF6(acordo.promessaRenovacaoF6,{atleta,movimentos:t?.gestao?.movimentos,fase:t?.fase,ano:t?.ano});
}
// Promessas de status e de renovação da edição anterior, no mesmo clube. O
// fechamento já leva o técnico ao ano seguinte; sem esta passagem uma promessa
// quebrada não teria consequência. Lê o estado antigo enquanto a nova edição
// não foi aberta, como os pedidos de saída.
function promessasOrigemF6(t){
 const s=t?.convivenciaHistoria;
 if(!habilitado(t)||s?.versao!==1||s.clube!==t.clube||s.ano!==t.ano-1||!Array.isArray(s.acordos))return [];
 return s.acordos.flatMap(a=>[
  ...(a?.promessaStatusF6?.versao===1&&a.promessaStatusF6.anoOrigem===s.ano?[{tipo:'status',id:a.id,...a.promessaStatusF6}]:[]),
  ...(a?.promessaRenovacaoF6?.versao===1&&a.promessaRenovacaoF6.ano===s.ano?[{tipo:'renovacao',id:a.id,anoOrigem:s.ano,...a.promessaRenovacaoF6}]:[]),
  ...(a?.promessaPosicaoF6?.versao===1&&a.promessaPosicaoF6.ano===s.ano?[{tipo:'posicao',id:a.id,anoOrigem:s.ano,...a.promessaPosicaoF6}]:[]),
 ]).slice(0,60);
}
export function promessasAnterioresF6(t){
 if(!habilitado(t))return [];
 const s=t.convivenciaHistoria;
 const atual=s?.versao===1&&s.clube===t.clube&&s.ano===t.ano;
 const lista=atual?(Array.isArray(s.promessasAnteriores)?s.promessasAnteriores:[]):promessasOrigemF6(t);
 const ativos=new Map(elenco(t).filter(j=>!j.emprestimo&&!j.voce).map(j=>[id(j),j]));
 return lista.filter(p=>p?.anoOrigem===t.ano-1).map(p=>{
  if(p.tipo==='status')return {...p,...avaliarPromessaStatusF6(p,{presente:ativos.has(p.id),acordoAtual:atual?s.acordos.find(a=>a.id===p.id):null,fase:t.fase})};
  if(p.tipo==='posicao')return {...p,...avaliarPromessaPosicaoF6(p,{atleta:ativos.get(p.id)||null})};
  if(p.tipo!=='renovacao')return null;
  const r=avaliarPromessaRenovacaoF6(p,{atleta:ativos.get(p.id)||null,movimentos:t.gestao?.movimentos,ano:t.ano});
  // Cumprida já contou na edição em que a renovação ocorreu.
  return r&&{...p,...r,impacto:r.status==='descumprida'?r.impacto:0};
 }).filter(Boolean);
}
export const promessasStatusF6=t=>promessasAnterioresF6(t).filter(p=>p.tipo==='status');
export function moralIndividualHistoria(t,acordo,atleta=acordo?.id){
 const avaliacao=acordo?avaliarExpectativaHistoria(acordo):null;
 const anteriores=atleta==null?0:promessasAnterioresF6(t).filter(p=>p.id===String(atleta)).reduce((n,p)=>n+(p.impacto||0),0);
 const impacto=(impactoExpectativa[avaliacao?.status]??0)+(promessaRenovacaoAcordoF6(t,acordo)?.impacto||0)+anteriores;
 const base=limitar(Number.isFinite(t?.moral)?t.moral:50,0,100);
 // A conversa é registrada, mas não apaga a promessa nem compra satisfação.
 return {valor:limitar(Math.round(base+impacto),0,100),impacto,avaliado:(!!avaliacao&&avaliacao.status!=='avaliando')||anteriores!==0};
}
// F6.1/F6.6: peso de cada grupo na média do vestiário. Quem lidera e quem joga
// mais contagia mais; o cargo sozinho não dá bônus, só amplia o que já existe.
export const PESO_GRUPO_F6=Object.freeze({capitao:2,'vice-capitao':1.5,referencia:1.5,nucleo:1.2,jovem:1,elenco:1});
const impactoPonderadoF6=lista=>{
 const peso=lista.reduce((n,j)=>n+PESO_GRUPO_F6[j.influencia],0);
 return peso?lista.reduce((n,j)=>n+j.moral.impacto*PESO_GRUPO_F6[j.influencia],0)/peso:0;
};
// Humor de cada grupo, só com atletas já avaliados; sem amostra fica "sem-amostra".
function climaGruposF6(jogadores){
 return Object.keys(PESO_GRUPO_F6).flatMap(grupo=>{
  const membros=jogadores.filter(j=>j.influencia===grupo);if(!membros.length)return [];
  const avaliados=membros.filter(j=>j.moral.avaliado),impacto=avaliados.length?avaliados.reduce((n,j)=>n+j.moral.impacto,0)/avaliados.length:null;
  return [{grupo,total:membros.length,avaliados:avaliados.length,peso:PESO_GRUPO_F6[grupo],
   clima:impacto===null?'sem-amostra':impacto<=-14?'insatisfeito':impacto<0?'atencao':'satisfeito',
   insatisfeitos:avaliados.filter(j=>j.moral.impacto<=-14).map(j=>({id:j.id,nome:j.nome}))}];
 });
}
export function painelVestiarioHistoria(t,atletas=elenco(t)){
 const s=estadoConvivenciaHistoria(t);if(!s)return null;
 const ativos=new Map(elenco(t).map(j=>[id(j),j]));
 const acordos=new Map(s.acordos.map(a=>[a.id,a]));
 const jogadores=[...new Map(atletas.filter(j=>j&&(j.id!=null||j.mundoId!=null)&&ativos.has(id(j))).map(j=>[id(j),j])).values()].map(j=>{
  const k=id(j),a=acordos.get(k),moral=moralIndividualHistoria(t,a,k);
  return {id:k,nome:j.nome,idade:Number.isFinite(j.idade)?j.idade:null,posicao:j.posicao,capitao:s.capitao===k,moral};
 });
 // Liderança estimada por evidência de participação recente, experiência etária
 // e função designada. Não presume amizade, nacionalidade ou afinidade pessoal.
 const minutos=new Map(),vistos=new Set();
 let partidas=0,minutosPossiveis=0;
 for(const jogo of t.calendarioRecentes||[]){
  if(jogo.ano!==t.ano||!jogo.partidaId||vistos.has(jogo.partidaId)||jogo.agregado||jogo.escalacao?.clube!==t.clube)continue;
  const cargas=cargaDaPartidaHistoria(jogo,t.clube).filter(x=>Number.isFinite(x[1])&&x[1]>0);
  if(!cargas.length)continue;
  const duracao=jogo.prorrogacao||cargas.some(([,v])=>v>90)?120:90;
  vistos.add(jogo.partidaId);partidas++;minutosPossiveis+=duracao;
  for(const [k,v] of cargas)minutos.set(String(k),(minutos.get(String(k))||0)+limitar(v,0,duracao));
 }
 for(const j of jogadores){
  j.viceCapitao=!j.capitao&&s.viceCapitao===j.id;
  const participacao=partidas>=3?limitar((minutos.get(j.id)||0)/minutosPossiveis,0,1):null;
  j.influencia=j.capitao?'capitao':j.viceCapitao?'vice-capitao':participacao!==null&&participacao>=.65&&j.idade!==null&&j.idade>=27?'referencia':participacao!==null&&participacao>=.65?'nucleo':j.idade!==null&&j.idade<=21?'jovem':'elenco';
  j.participacaoRecente=participacao;
 }
 const grupos=Object.fromEntries(['capitao','vice-capitao','referencia','nucleo','jovem','elenco'].map(k=>[k,jogadores.filter(j=>j.influencia===k).length]));
 const avaliados=jogadores.filter(j=>j.moral.avaliado);
 const coesao=avaliados.length>=3?limitar(Math.round(50+impactoPonderadoF6(avaliados)*2),0,100):null;
 return {capitao:jogadores.find(j=>j.capitao)||null,viceCapitao:jogadores.find(j=>j.viceCapitao)||null,grupos,clima:climaGruposF6(jogadores),partidasLideranca:partidas,jogadores,avaliados:avaliados.length,coesao,insatisfeitos:avaliados.filter(j=>j.moral.impacto<=-14).length};
}
// Só os titulares comprovados contribuem para o ajuste extra de vestiário.
// O impacto é relativo às promessas (o motor já considera a moral coletiva).
export function ajusteVestiarioHistoria(t,folha){
 if(!folha||folha.clube!==t?.clube||folha.titulares?.length!==11)return 0;
 const p=painelVestiarioHistoria(t);if(!p)return 0;
 const titulares=new Set(folha.titulares.flatMap(x=>x.jogador?.id!=null?[id(x.jogador)]:[]));
 const avaliados=p.jogadores.filter(j=>titulares.has(j.id)&&j.moral.avaliado);
 if(avaliados.length<3)return 0;
 return limitar(impactoPonderadoF6(avaliados)*.035,-.6,.35);
}


// F6: pauta explicável de conversas. Não altera moral nem promete minutos.
// Só apresenta alertas com evidência; sem acordo ou amostra, estado neutro.
export function pautaConversasF6(t,atletas=elenco(t)){
 const s=estadoConvivenciaHistoria(t);if(!s)return [];
 const porId=new Map(s.acordos.map(a=>[a.id,a]));
 return painelVestiarioHistoria(t,atletas).jogadores.flatMap(j=>{
  const acordo=porId.get(j.id),a=avaliarExpectativaHistoria(acordo);
  if(!acordo||!['atencao','insatisfeito','pedido_transferencia'].includes(a.status))return [];
  return [{id:j.id,nome:j.nome,status:a.status,minutos:a.minutos,possiveis:a.possiveis,
   meta:PAPEIS_CONVIVENCIA[acordo.papel].minimo,proporcao:a.proporcao,
   conversaRegistrada:!!acordo.conversa,promessaF6:acordo.promessaF6??null,prioridade:a.status==='pedido_transferencia'?3:a.status==='insatisfeito'?2:1}];
 }).sort((a,b)=>b.prioridade-a.prioridade||a.proporcao-b.proporcao||a.id.localeCompare(b.id));
}

export const OPCOES_CONVERSA_F6=Object.freeze({
 ouvir:{nome:'Ouvir e reconhecer a insatisfação',status:['atencao','insatisfeito','pedido_transferencia']},
 oportunidades:{nome:'Reavaliar oportunidades, sem garantir minutos',status:['atencao','insatisfeito']},
 'prometer-minutos':{nome:'Comprometer-se com a meta de minutos nas próximas 4 partidas elegíveis',status:['atencao','insatisfeito']},
 saida:{nome:'Reconhecer o pedido de saída, sem garantir negociação',status:['pedido_transferencia']}
});
