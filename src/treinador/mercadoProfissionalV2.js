// Mercado compartilhado dos treinadores v2. Escalas iniciais de design, não dados oficiais.
import {perfilInstitucionalClube} from './perfilInstitucional.js';
import {criteriosCandidaturaF11} from './criteriosCandidaturaF11.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const num=(n,d)=>Number.isFinite(n)?n:d;
const PRINCIPAIS=new Set(['inglaterra','espanha','italia','alemanha','franca']);
const OUTRAS=new Set(['brasileirao','argentina','portugal','holanda','turquia','arabia','mls','sulamericano']);
const DIVISOES={serieB:2,serieC:3,serieD:4};
export function divisaoMercadoTecnico(liga=''){return DIVISOES[liga]||(/2$/.test(liga)?2:/3$/.test(liga)?3:1);}
export function nivelLigaMercadoTecnico(liga=''){
 const d=divisaoMercadoTecnico(liga);
 const raiz=liga.replace(/2$/,'');
 if(d>1)return d>=3?27:PRINCIPAIS.has(raiz)?49:43;
 return PRINCIPAIS.has(liga)?84:OUTRAS.has(liga)?69:58;
}
export function prestigioClubeMercado(c={}){
 return clamp(.65*num(c.forca,num(c.elenco,50))+.35*nivelLigaMercadoTecnico(c.liga),10,99);
}
function titulosAno(a){
 const lista=[...(Array.isArray(a.titulos)?a.titulos:[]),...(Array.isArray(a.titulosConquistados)?a.titulosConquistados:[])];
 return [...new Set(lista.map(x=>typeof x==='string'?x:x?.nome).filter(Boolean))];
}
export function avaliarTemporadaMercado(a={}){
 const liga=a.liga||a.ligaId||'',divisao=divisaoMercadoTecnico(liga),pos=num(a.posicao,num(a.posLiga,99));
 const esperado=num(a.objetivoPosicao,num(a.posicaoEsperada,pos));
 const titulos=titulosAno(a);
 const nacional=a.tipoEquipe==='selecao';
 // O vencedor adversário e a liderança de fase não equivalem a título pessoal.
 const campeao=!nacional&&(typeof a.campeao==='boolean'?a.campeao:typeof a.campeao==='string'?a.campeao===a.clube:pos===1);
 const movimento=v=>v===true||!!(v&&typeof v==='object'&&typeof v.de==='string'&&typeof v.para==='string'&&v.de.trim()&&v.para.trim()&&v.de!==v.para);
 const acesso=!nacional&&(a.acesso==='Acesso'||movimento(a.acesso)),queda=!nacional&&(movimento(a.rebaixado)||a.rebaixado==='Rebaixamento'||a.acesso==='Rebaixamento');
 const continental=titulos.some(n=>/libertadores|champions league|copa do mundo|mundial de clubes/i.test(n)&&!/conference|sul-americana/i.test(n));
 const tituloElite=campeao&&divisao===1&&PRINCIPAIS.has(liga);
 const surpresa=nacional?0:clamp(esperado-pos,-10,12);
 let merito=clamp(surpresa*.65+(a.cumpriuObjetivo?2:0)+(campeao?(divisao===1?7:5):0)+(acesso&&!queda?5:0)+(continental?9:0)+(queda?-9:0)+(a.demitido?-4:0),-15,22);
 if(nacional){const conquista=titulos.length>0,vice=a.resultado==='Vice-campeão'||(a.vice&&a.vice===a.clube);merito=conquista?(continental?16:9):a.resultado==='Não classificada'?-5:vice?5:a.cumpriuObjetivo?3:(num(a.jogos,0)>0&&num(a.vitorias,0)>num(a.derrotas,0)?1:-2);if(a.demitido)merito-=4;}
 if(tituloElite)merito=Math.max(merito,11+Math.max(0,surpresa)*.65);
 return {merito:clamp(merito,-15,22),tituloElite,continental,acesso:acesso&&!queda,queda,campeao,divisao,liga,surpresa};
}
const historia=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2;
const raizLiga=l=>typeof l==='string'?l.replace(/[23]$/,'').replace(/^serie[B-D]$/,'brasileirao'):null;
// Só temporadas concluídas, com resultado verificável; avaliações de copas
// pendentes não são usadas como mérito definitivo. Não altera o histórico salvo.
export function temporadasMeritoHistoria(t={}){
 return (Array.isArray(t.temporadas)?t.temporadas:[]).filter(a=>a&&Number.isInteger(a.ano)&&(!Number.isInteger(t.ano)||a.ano<=t.ano)&&!a.interrompida&&!a.finalPendente&&!a.avaliacaoDiretoria?.pendente&&(a.tipoEquipe==='selecao'?Number.isFinite(a.jogos)&&a.jogos>0:Number.isInteger(a.posicao)&&a.posicao>0&&!!(a.liga||a.ligaId))).slice().sort((a,b)=>a.ano-b.ano);
}
export function reputacaoContextualHistoria(t={},anos=temporadasMeritoHistoria(t)){
 const ligas=new Map(),estilos=new Map(),formacoes=new Map(),ultimoAno=anos.at(-1)?.ano;
 for(const a of anos){
  const liga=raizLiga(a.liga||a.ligaId),m=avaliarTemporadaMercado(a),peso=Math.max(.2,1/(1+Math.max(0,(t.ano??ultimoAno)-a.ano)*.22));
  if(liga&&a.tipoEquipe!=='selecao'){
   const x=ligas.get(liga)||{liga,temporadas:0,titulos:0,acessos:0,peso:0,merito:0};
   x.temporadas++;x.titulos+=Number(m.campeao);x.acessos+=Number(m.acesso);x.peso+=peso;x.merito+=m.merito*peso;ligas.set(liga,x);
  }
  if(['ofensivo','defensivo','equilibrado'].includes(a.estilo))estilos.set(a.estilo,(estilos.get(a.estilo)||0)+peso);
  if(['4-3-3','4-4-2','3-5-2'].includes(a.formacao))formacoes.set(a.formacao,(formacoes.get(a.formacao)||0)+peso);
 }
 const principal=m=>[...m.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0]?.[0]??null;
 return {ligas:[...ligas.values()].map(({peso,merito,...x})=>({...x,merito:Math.round(merito/peso*10)/10})).sort((a,b)=>b.temporadas-a.temporadas||a.liga.localeCompare(b.liga)),estilo:principal(estilos),formacao:principal(formacoes),temporadas:anos.length};
}
export function afinidadeProjetoHistoria(contexto,clube){
 const liga=contexto.ligas.find(x=>x.liga===raizLiga(clube.liga));
 const experiencia=liga?clamp(Math.min(3,liga.temporadas)+liga.merito*.15,-3,5):0;
 const instituicao=perfilInstitucionalClube(clube.nome);
 // Compatibilidade institucional é um pequeno critério fictício, não veto
 // nem descrição factual de um clube real. Perfil desconhecido é neutro.
 const preferencias={formador:'equilibrado',competitivo:'ofensivo',vendedor:'equilibrado',economico:'defensivo',ambicioso:'ofensivo',tradicional:'equilibrado'};
 const tatica=contexto.estilo?contexto.estilo===preferencias[instituicao.id]?2:0:0;
 // Experiência de acesso é especialmente relevante para projetos de divisões inferiores.
 const acesso=liga&&divisaoMercadoTecnico(clube.liga)>1?Math.min(3,liga.acessos*1.5):0;
 return {experiencia,tatica,acesso,nota:experiencia+tatica+acesso,perfil:instituicao.id};
}
export function perfilMercadoTecnico(t={}){
 const anos=historia(t)?temporadasMeritoHistoria(t):(t.temporadas||[]).slice().sort((a,b)=>a.ano-b.ano);
 const ult=anos.at(-1),avaliacao=avaliarTemporadaMercado(ult),recente=anos.slice(-3).map(avaliarTemporadaMercado);
 const reputacao=clamp(num(t.reputacao,40),10,99);
 const experiencia=Math.min(12,anos.length*2);
 const formaBruta=recente.length?recente.reduce((n,a,i)=>n+a.merito*(i+1),0)/(recente.length*(recente.length+1)/2):0;
 const inatividade=historia(t)?Math.max(0,num(t.anosDesempregado,0)-2):0;
 const atualidade=1/(1+inatividade*.3),forma=formaBruta*atualidade;
 const elite=recente.some(a=>a.tituloElite||a.continental),creditoElite=elite?atualidade:0;
 const prestigio=clamp(reputacao*.78+experiencia+forma*.7+8*creditoElite,10,99);
 const paises=new Set(anos.filter(a=>a.tipoEquipe!=='selecao').map(a=>raizLiga(a.liga||a.ligaId)).filter(Boolean));
 const nacional=clamp(reputacao+forma*.5,10,99);
 const continental=clamp(reputacao*.65+experiencia+forma*.8+12*creditoElite+(paises.size>1?6:0),10,99);
 const mundial=clamp(reputacao*.52+experiencia+forma*.65+15*creditoElite,10,99);
 return {prestigio,nacional,continental,mundial,forma,elite,avaliacao,ultima:ult,experiencia,...(historia(t)?{contexto:reputacaoContextualHistoria(t,anos)}:{})};
}
export function reputacaoAposTemporadaTecnico(reputacao,a){
 const atual=clamp(num(reputacao,40),10,99),m=avaliarTemporadaMercado(a).merito;
 return clamp(Math.round(atual+(m>=0?m*(1-atual/140):m*.65)),10,99);
}
// Calibração F11 (História): variação do teto em relação ao último clube e nível
// mínimo sempre ao alcance, para que uma fase ruim não deixe o técnico sem saída.
const PASSO_FRACASSO=-8,PASSO_REGULAR=2,NIVEL_ENTRADA=54;
/** Propostas ordenadas por mérito e prestígio; vagas informadas são obrigatórias. */
export function selecionarProjetosTecnico({tecnico,clubes,referencia,antigos=[],recentes=[],vagas=null,rng=Math.random,limite=3}){
 const p=perfilMercadoTecnico(tecnico),a=p.avaliacao;
 const ref=referencia?prestigioClubeMercado(referencia):null;
 const sucesso=!!p.ultima&&(a.merito>=5||a.acesso||a.tituloElite||a.continental);
 const parado=Math.max(0,num(tecnico.anosDesempregado,0)),livre=!!(tecnico.desempregado||tecnico.demitido||parado);
 // F11: no História, o clube anterior só puxa a próxima proposta para cima com
 // trabalho bem avaliado. Demissão ou campanha ruim leva a projetos menores;
 // sem isso, cada demissão abria um clube maior que o anterior.
 const fracasso=historia(tecnico)&&!sucesso&&!!p.ultima&&(!!tecnico.demitido||!!p.ultima.demitido||a.merito<=-3);
 const passo=sucesso?12:fracasso?PASSO_FRACASSO:historia(tecnico)?PASSO_REGULAR:4;
 const teto=clamp(Math.max(p.prestigio+14,ref==null?0:ref+passo,historia(tecnico)?NIVEL_ENTRADA:0,a.tituloElite||a.continental?88:0),20,99);
 const piso=ref==null?10:clamp(ref-(sucesso?4:livre?18+parado*3:fracasso?18:10),10,99);
 const conhecidos=new Set(antigos),vistos=new Set(recentes);
 const candidatas=clubes.filter(c=>c.nome&&c.nome!==tecnico.clube&&(!vagas||vagas.has(c.nome))&&!['serieD','fora-piramide'].includes(c.liga)).map(c=>{
  const nivel=prestigioClubeMercado(c),idolo=!!c.idolo,div=divisaoMercadoTecnico(c.liga);
  const melhoria=ref!=null&&nivel>=ref+2;
  const primeira=div===1;
  const elegivel=(nivel<=teto||idolo&&nivel<=teto+8)&&(nivel>=piso||idolo||livre);
  // Após títulos de elite, divisões inferiores não competem como propostas ordinárias.
  const protegeElite=historia(tecnico)?p.elite&&parado<2:p.elite&&sucesso&&!livre;
  const coerente=!(protegeElite&&div>1&&!idolo);
  const objetivo=clamp(Math.max(p.prestigio+4,ref==null?0:ref+(sucesso?8:1),a.tituloElite?80:0),25,teto);
  const afinidade=p.contexto?afinidadeProjetoHistoria(p.contexto,c):null;
  const nota=30-Math.abs(nivel-objetivo)*1.1+(melhoria&&sucesso?12:0)+(a.acesso&&primeira?9:0)+(idolo?6:0)+(conhecidos.has(c.nome)?3:0)-(vistos.has(c.nome)?12:0)+rng()*10+(afinidade?.nota||0);
  const motivo=idolo?'Vínculo histórico com o clube':a.tituloElite?'Reconhecimento pelo título em liga de elite':a.continental?'Reconhecimento internacional':a.acesso&&primeira?'Valorização pelo acesso':melhoria&&sucesso?'Ascensão após campanha acima das expectativas':conhecidos.has(c.nome)?'Clube que conhece seu trabalho':'Projeto compatível com sua reputação';
  return {...c,nivelProjeto:Math.round(nivel),melhoria,motivo,nota,elegivel:elegivel&&coerente,...(afinidade?{afinidadeProjeto:afinidade}:{})};
 }).filter(c=>c.elegivel).sort((a,b)=>b.nota-a.nota||a.nome.localeCompare(b.nome));
 const escolhidas=[];
 const adicionar=c=>{if(c&&escolhidas.length<limite&&!escolhidas.some(x=>x.nome===c.nome))escolhidas.push(c);};
 if(sucesso){adicionar(candidatas.find(c=>c.melhoria&&(!a.acesso||divisaoMercadoTecnico(c.liga)===1)));adicionar(candidatas.find(c=>c.melhoria&&!escolhidas.some(x=>x.liga===c.liga)));}
 for(const c of candidatas){if(!escolhidas.some(x=>x.liga===c.liga))adicionar(c);}
 for(const c of candidatas)adicionar(c);
 return escolhidas.map(({nota,elegivel,melhoria,...c})=>c);
}

export function avaliarCandidaturaTecnico({tecnico,clube,referencia,vagas}){
 if(!clube||clube.nome===tecnico.clube)return {status:'indisponivel',motivo:'Clube atual ou inexistente.'};
 if(!vagas?.has(clube.nome))return {status:'ocupado',motivo:'O clube não possui vaga aberta.'};
 const perfil=perfilMercadoTecnico(tecnico);
 const projetos=selecionarProjetosTecnico({tecnico,clubes:[clube],referencia,vagas,rng:()=>.5,limite:1});
 // A candidatura voluntária não é uma oferta espontânea. No História
 // V2, qualquer vaga real pode receber o currículo; mérito afeta a decisão.
 if(historia(tecnico)){
  const nivel=prestigioClubeMercado(clube),afinidade=afinidadeProjetoHistoria(perfil.contexto,clube);
  const diferenca=nivel-perfil.prestigio;
  // Projetos acima do nível: chance progressivamente menor, nunca veto.
  // Projetos abaixo: possível dúvida sobre permanência, sem impedir candidatura.
  const excesso=Math.max(0,diferenca-8),abaixo=Math.max(0,-diferenca-20);
  const chance=clamp(.68+(12-diferenca)*.016+perfil.forma*.006+(clube.idolo?.08:0)+afinidade.nota*.006-excesso*.008-abaixo*.012,.01,.96);
  const motivo=diferenca>20?'Projeto exigente: a diretoria poderá preferir candidatos mais experientes.':diferenca<-25?'Projeto abaixo do seu prestígio: a diretoria avaliará sua adequação.':'Seu perfil pode ser avaliado pela diretoria.';
  const projeto=projetos[0]||{...clube,nivelProjeto:Math.round(nivel),afinidadeProjeto:afinidade,motivo:'Candidatura voluntária'};
  const compatibilidade=projetos.length?'habitual':'fora-da-faixa';
  return {status:'elegivel',chance,motivo,projeto,compatibilidade,criteriosF11:criteriosCandidaturaF11({perfil,nivel,afinidade,compatibilidade,clube})};
 }
 if(!projetos.length)return {status:'incompativel',motivo:'O projeto está fora da faixa profissional atual.'};
 const nivel=prestigioClubeMercado(clube);
 const chance=clamp(.68+(perfil.prestigio+12-nivel)*.016+perfil.forma*.006+(clube.idolo?.08:0)+(projetos[0].afinidadeProjeto?.nota||0)*.006,.22,.96);
 return {status:'elegivel',chance,motivo:'Seu perfil pode ser avaliado pela diretoria.',projeto:projetos[0]};
}
