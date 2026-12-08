// Mercado compartilhado dos treinadores v2. Escalas iniciais de design, não dados oficiais.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const num=(n,d)=>Number.isFinite(n)?n:d;
const PRINCIPAIS=new Set(['inglaterra','espanha','italia','alemanha','franca']);
const OUTRAS=new Set(['brasileirao','argentina','portugal','holanda','turquia','arabia','mls','sulamericano']);
const DIVISOES={serieB:2,serieC:3,serieD:4};
export function divisaoMercadoTecnico(liga=''){return DIVISOES[liga]||(/2$/.test(liga)?2:1);}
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
 const acesso=!nacional&&(a.acesso===true||a.acesso==='Acesso'||!!(a.acesso&&typeof a.acesso==='object'&&a.acesso.para)),queda=!nacional&&(!!a.rebaixado||a.acesso==='Rebaixamento');
 const continental=titulos.some(n=>/libertadores|champions league|copa do mundo|mundial de clubes/i.test(n)&&!/conference|sul-americana/i.test(n));
 const tituloElite=campeao&&divisao===1&&PRINCIPAIS.has(liga);
 const surpresa=nacional?0:clamp(esperado-pos,-10,12);
 let merito=clamp(surpresa*.65+(a.cumpriuObjetivo?2:0)+(campeao?(divisao===1?7:5):0)+(acesso&&!queda?5:0)+(continental?9:0)+(queda?-9:0)+(a.demitido?-4:0),-15,22);
 if(nacional){const conquista=titulos.length>0,vice=a.resultado==='Vice-campeão'||(a.vice&&a.vice===a.clube);merito=conquista?(continental?16:9):a.resultado==='Não classificada'?-5:vice?5:a.cumpriuObjetivo?3:(num(a.jogos,0)>0&&num(a.vitorias,0)>num(a.derrotas,0)?1:-2);if(a.demitido)merito-=4;}
 if(tituloElite)merito=Math.max(merito,11+Math.max(0,surpresa)*.65);
 return {merito:clamp(merito,-15,22),tituloElite,continental,acesso:acesso&&!queda,queda,campeao,divisao,liga,surpresa};
}
export function perfilMercadoTecnico(t={}){
 const anos=(t.temporadas||[]).slice().sort((a,b)=>a.ano-b.ano);
 const ult=anos.at(-1),avaliacao=avaliarTemporadaMercado(ult),recente=anos.slice(-3).map(avaliarTemporadaMercado);
 const reputacao=clamp(num(t.reputacao,40),10,99);
 const experiencia=Math.min(12,anos.length*2);
 const forma=recente.length?recente.reduce((n,a,i)=>n+a.merito*(i+1),0)/(recente.length*(recente.length+1)/2):0;
 const elite=recente.some(a=>a.tituloElite||a.continental);
 const prestigio=clamp(reputacao*.78+experiencia+forma*.7+(elite?8:0),10,99);
 const paises=new Set(anos.map(a=>a.liga||a.ligaId).filter(Boolean).map(l=>l.replace(/2$/,'').replace(/^serie[B-D]$/,'brasileirao')));
 const nacional=clamp(reputacao+forma*.5,10,99);
 const continental=clamp(reputacao*.65+experiencia+forma*.8+(elite?12:0)+(paises.size>1?6:0),10,99);
 const mundial=clamp(reputacao*.52+experiencia+forma*.65+(elite?15:0),10,99);
 return {prestigio,nacional,continental,mundial,forma,elite,avaliacao,ultima:ult,experiencia};
}
export function reputacaoAposTemporadaTecnico(reputacao,a){
 const atual=clamp(num(reputacao,40),10,99),m=avaliarTemporadaMercado(a).merito;
 return clamp(Math.round(atual+(m>=0?m*(1-atual/140):m*.65)),10,99);
}
/** Propostas preliminares. A existência de uma vaga real será integrada depois. */
export function selecionarProjetosTecnico({tecnico,clubes,referencia,antigos=[],recentes=[],vagas=null,rng=Math.random,limite=3}){
 const p=perfilMercadoTecnico(tecnico),a=p.avaliacao;
 const ref=referencia?prestigioClubeMercado(referencia):null;
 const sucesso=!!p.ultima&&(a.merito>=5||a.acesso||a.tituloElite||a.continental);
 const parado=Math.max(0,num(tecnico.anosDesempregado,0)),livre=!!(tecnico.desempregado||tecnico.demitido||parado);
 const teto=clamp(Math.max(p.prestigio+14,ref==null?0:ref+(sucesso?12:4),a.tituloElite||a.continental?88:0),20,99);
 const piso=ref==null?10:clamp(ref-(sucesso?4:livre?18+parado*3:10),10,99);
 const conhecidos=new Set(antigos),vistos=new Set(recentes);
 const candidatas=clubes.filter(c=>c.nome&&c.nome!==tecnico.clube&&(!vagas||vagas.has(c.nome))&&!['serieD','fora-piramide'].includes(c.liga)).map(c=>{
  const nivel=prestigioClubeMercado(c),idolo=!!c.idolo,div=divisaoMercadoTecnico(c.liga);
  const melhoria=ref!=null&&nivel>=ref+2;
  const primeira=div===1;
  const elegivel=(nivel<=teto||idolo&&nivel<=teto+8)&&(nivel>=piso||idolo||livre);
  // Após títulos de elite, divisões inferiores não competem como propostas ordinárias.
  const coerente=!(p.elite&&sucesso&&div>1&&!idolo&&!livre);
  const objetivo=clamp(Math.max(p.prestigio+4,ref==null?0:ref+(sucesso?8:1),a.tituloElite?80:0),25,teto);
  const nota=30-Math.abs(nivel-objetivo)*1.1+(melhoria&&sucesso?12:0)+(a.acesso&&primeira?9:0)+(idolo?6:0)+(conhecidos.has(c.nome)?3:0)-(vistos.has(c.nome)?12:0)+rng()*10;
  const motivo=idolo?'Vínculo histórico com o clube':a.tituloElite?'Reconhecimento pelo título em liga de elite':a.continental?'Reconhecimento internacional':a.acesso&&primeira?'Valorização pelo acesso':melhoria&&sucesso?'Ascensão após campanha acima das expectativas':conhecidos.has(c.nome)?'Clube que conhece seu trabalho':'Projeto compatível com sua reputação';
  return {...c,nivelProjeto:Math.round(nivel),melhoria,motivo,nota,elegivel:elegivel&&coerente};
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
 if(!projetos.length)return {status:'incompativel',motivo:'O projeto está fora da faixa profissional atual.'};
 const nivel=prestigioClubeMercado(clube);
 const chance=clamp(.68+(perfil.prestigio+12-nivel)*.016+perfil.forma*.006+(clube.idolo?.08:0),.22,.96);
 return {status:'elegivel',chance,motivo:'Seu perfil pode ser avaliado pela diretoria.',projeto:projetos[0]};
}
