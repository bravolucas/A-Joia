// F8/F13: reposição final de profissionais existentes, sem criar atletas ou caixa.
// Um reforço por clube a cada rodada; após a reposição não há mais vendas.
import {diagnosticarElenco,normalizarPosicao,MINIMOS_ELENCO,TOTAL_MINIMO_ELENCO} from '../simulacao/profundidadeElenco.js';
import {salarioMensalEuro} from '../simulacao/economia.js';
export const LIMITE_ELENCO_REPOSICAO_HISTORIA=26;
export function livreAptoReposicaoHistoria(p){
 return !!p&&p.id!=null&&!p.clubeNome&&!p.aposentado&&!p.emprestimo&&!p.voce&&p.contrato===0&&
  Number.isFinite(p.idade)&&p.idade>=16&&p.idade<=40&&
  Number.isFinite(p.ovr)&&p.ovr>=1&&p.ovr<=99&&!!normalizarPosicao(p.posicao)&&
  !p.indisponivel&&!p.suspenso&&!(p.lesao?.jogosRestantes>0);
}
const mudou=(p,temporada)=>!!p.movimentos?.some(m=>m.temporada===temporada&&m.de!==m.para&&m.para);
const id=p=>String(p.id);
// Perfis de aptidão equivalentes têm o mesmo ganho de cobertura no mesmo elenco.
// Não considerar rótulos secundários sem aptidão explícita.
function perfilCobertura(p){
 const principal=normalizarPosicao(p.posicao);
 const secundarias=(Array.isArray(p.posicoesSecundarias)?p.posicoesSecundarias:[]).filter(x=>x&&typeof x==='object'&&(x.apto===true||x.apta===true)).map(x=>normalizarPosicao(x.posicao??x.id)).filter(x=>x&&x!==principal);
 return [principal,...new Set(secundarias.sort())].join('|');
}
export function ganhoCoberturaReposicaoF8(elenco,p,diagnostico=diagnosticarElenco(elenco,{contarSecundarias:true})){
 return Math.max(0,diagnostico.totalFaltante-diagnosticarElenco([...elenco,p],{contarSecundarias:true}).totalFaltante);
}
export function reporLivresPosMercadoHistoria({jogadores,clubes,caixa,projetos,clubeControlado,temporada,folhas,movidos,mover}){
 const elencos=new Map(),negocios=[];
 for(const p of jogadores)if(p&&!p.aposentado&&p.clubeNome){if(!elencos.has(p.clubeNome))elencos.set(p.clubeNome,[]);elencos.get(p.clubeNome).push(p);}
 const pool=jogadores.filter(p=>livreAptoReposicaoHistoria(p)&&!movidos.has(id(p))&&!mudou(p,temporada));
 const nomes=new Set();
 const elegiveis=clubes.filter(c=>{
  if(!c?.nome||nomes.has(c.nome))return false;nomes.add(c.nome);
  return c.nome!==clubeControlado&&Number.isFinite(c.forca)&&Number.isFinite(projetos[c.nome]?.teto)&&projetos[c.nome].teto>=0&&Number.isFinite(caixa[c.nome])&&caixa[c.nome]>=0;
 });
 // Uma rodada por vaga possível, com saída imediata se não houver negócio.
 // Só amplia a faixa depois de esgotar as opções usuais de todos os clubes.
 let contingencia=false;
 for(let rodada=0;rodada<2*LIMITE_ELENCO_REPOSICAO_HISTORIA&&pool.length;rodada++){
  const ordem=elegiveis.map(c=>{const elenco=elencos.get(c.nome)||[];return {c,elenco,d:diagnosticarElenco(elenco,{contarSecundarias:true})};})
   .filter(x=>x.elenco.length<LIMITE_ELENCO_REPOSICAO_HISTORIA&&(!x.d.completo||x.elenco.length<TOTAL_MINIMO_ELENCO)&&(!contingencia||x.elenco.length<TOTAL_MINIMO_ELENCO))
   .sort((a,b)=>a.elenco.length-b.elenco.length||b.d.totalFaltante-a.d.totalFaltante||a.c.nome.localeCompare(b.c.nome));
  let mudouRodada=false;
  for(const {c,elenco,d} of ordem){
   const margem=projetos[c.nome].teto-(folhas.get(c.nome)||0);
   if(margem<=0)continue;
   const urgente=elenco.length<18;
   const deficitNumerico=elenco.length<TOTAL_MINIMO_ELENCO;
   // Relaxa a faixa esportiva SOMENTE para cobrir carências. Sem estoque
   // compatível, a vaga permanece aberta; não há obrigação de contratar.
   const minOvr=c.forca-(contingencia?23:urgente?18:15);
   let melhor=null;const ganhos=new Map();
   for(let i=0;i<pool.length;i++){
    const p=pool[i];if(!livreAptoReposicaoHistoria(p)||movidos.has(id(p)))continue;
    const pos=normalizarPosicao(p.posicao);
    if(p.ovr<minOvr||p.ovr>c.forca+10||(!urgente&&pos!=='GOL'&&p.idade>37))continue;
    const custo=salarioMensalEuro({...p,liga:c.liga});
    if(!Number.isSafeInteger(custo)||custo<1||custo>margem)continue;
    const perfil=perfilCobertura(p);
    if(!ganhos.has(perfil))ganhos.set(perfil,ganhoCoberturaReposicaoF8(elenco,p,d));
    const ganho=ganhos.get(perfil),falta=d.faltantes[pos]||0;
    // Testar cobertura efetiva: o reforço pode liberar um atleta versátil
    // para outra vaga. Complemento numérico até o mínimo, sem empilhar posições.
    if(!ganho&&(!deficitNumerico||pos==='GOL'||d.contagem[pos]>=MINIMOS_ELENCO[pos]+1||(!urgente&&p.idade>37)))continue;
    const nota=Number(ganho>0)*1000+falta*8-Math.abs(p.ovr-c.forca)*2-Math.log1p(custo)*(deficitNumerico?12:3);
    if(!melhor||nota>melhor.nota||nota===melhor.nota&&(custo<melhor.custo||custo===melhor.custo&&id(p).localeCompare(id(melhor.p))<0))melhor={p,pos,custo,nota,i};
   }
   if(!melhor)continue;
   const {p,pos,custo,i}=melhor;
   mover(p,c,{tipo:'livre',valor:0});
   if(p.clubeNome!==c.nome)throw Error('Reposição de livre não confirmou vínculo: '+id(p));
   pool.splice(i,1);movidos.add(id(p));folhas.set(c.nome,(folhas.get(c.nome)||0)+custo);
   elenco.push(p);elencos.set(c.nome,elenco);mudouRodada=true;
   negocios.push({id:p.id,de:null,para:c.nome,posicao:pos,valor:0,tipo:'livre',motivo:contingencia?'reposicao-final-contingencia':'reposicao-final-livre'});
  }
  if(!mudouRodada){if(contingencia)break;contingencia=true;}
 }
 return negocios;
}
