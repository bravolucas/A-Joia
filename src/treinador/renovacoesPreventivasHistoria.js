// F8/F13: planejar vencimentos conjuntamente, sem consumir RNG do mercado.
// A decisão final continua sujeita à aposentadoria, vínculo e orçamento reais.
import {MINIMOS_ELENCO,normalizarPosicao,diagnosticarElenco} from '../simulacao/profundidadeElenco.js';
import {salarioMensalEuro} from '../simulacao/economia.js';
const chave=p=>String(p.id);
const ativo=p=>p&&p.id!=null&&!p.aposentado&&!p.voce&&p.clubeNome&&!p.emprestimo&&Number.isInteger(p.contrato)&&p.contrato>0&&Number.isFinite(p.ovr)&&Number.isFinite(p.idade);
const salario=p=>p.salario??salarioMensalEuro(p);
function utilizacao(p,registro){
 if(p.chegadaIntermediariaHistoria||!registro?.possiveis||registro.observados/registro.possiveis<.5||!(registro.minutos instanceof Map))return null;
 return Math.min(1,(registro.minutos.get(chave(p))||0)/registro.observados);
}
export function planejarRenovacoesHistoria({jogadores=[],clubes=[],clubeControlado=null,participacao}={}){
 const plano=new Map(),grupos=new Map(),ids=new Map();
 for(const p of jogadores){if(p?.id!=null)ids.set(chave(p),(ids.get(chave(p))||0)+1);}
 for(const p of jogadores){if(!ativo(p)||p.clubeNome===clubeControlado||ids.get(chave(p))!==1)continue;if(!grupos.has(p.clubeNome))grupos.set(p.clubeNome,[]);grupos.get(p.clubeNome).push(p);}
 for(const c of clubes){
  const elenco=grupos.get(c.nome);if(!elenco?.length||!Number.isFinite(c.forca))continue;
  const uso=p=>utilizacao(p,participacao?.get(c.nome));
  const titular=p=>(uso(p)??0)>=.4;
  const nota=p=>p.ovr+8*(uso(p)??.5)+Math.max(0,Math.min(8,(p.potencial??p.ovr)-p.ovr))*.25-Math.max(0,p.idade-(p.posicao==='GOL'?35:32))*.7-Math.log1p(Math.max(0,salario(p)))*.5;
  const ordenar=(a,b)=>nota(b)-nota(a)||chave(a).localeCompare(chave(b));
  // Vencimentos atuais: manter a melhor cobertura projetada, em vez de
  // depender apenas da ordem em que cada contrato expira.
  for(const [pos,min] of Object.entries(MINIMOS_ELENCO)){
   const ps=elenco.filter(p=>normalizarPosicao(p.posicao)===pos);
   const garantidos=ps.filter(p=>p.contrato>1).length;
   const expiram=ps.filter(p=>p.contrato===1).sort(ordenar);
   for(const p of expiram.slice(0,Math.max(0,min-garantidos)))plano.set(chave(p),{tipo:'prioritaria',titular:titular(p),posicao:pos});
  }
  // Complementar cobertura futura usando aptidão real, sem ampliar o plano
  // quando não existe ganho de cobertura. Contratos prioritários existentes
  // são mantidos; nenhum jogador é renovado aqui nem há despesa automática.
  const projetado=elenco.filter(p=>p.contrato>1||plano.get(chave(p))?.tipo==='prioritaria');
  const restantes=elenco.filter(p=>p.contrato===1&&!plano.has(chave(p))).sort(ordenar);
  let falta=diagnosticarElenco(projetado,{contarSecundarias:true}).totalFaltante;
  for(const p of restantes){
   if(!falta)break;
   const nova=diagnosticarElenco([...projetado,p],{contarSecundarias:true}).totalFaltante;
   if(nova>=falta)continue;
   plano.set(chave(p),{tipo:'prioritaria',titular:titular(p),posicao:normalizarPosicao(p.posicao)});
   projetado.push(p);falta=nova;
  }
  // Minutagem observada também protege atletas úteis sem presumir titularidade.
  for(const p of elenco)if(p.contrato===1&&titular(p)&&!plano.has(chave(p)))plano.set(chave(p),{tipo:'ordinaria',titular:true});
  // Contrato de dois anos antes do fechamento terá só um depois. Antecipar
  // até dois acordos úteis quando há concentração de vencimentos, com salário
  // vigente suficiente para o mercado e idade compatível com novo prazo.
  const prox=elenco.filter(p=>p.contrato===2);
  const concentrado=prox.length>=Math.max(3,Math.ceil(elenco.length*.3));
  const candidatos=prox.filter(p=>{
   const pos=normalizarPosicao(p.posicao),mesma=elenco.filter(x=>normalizarPosicao(x.posicao)===pos),vencem=mesma.filter(x=>x.contrato===2).length;
   return pos&&(concentrado||vencem>=2&&vencem>=Math.ceil(mesma.length*.5))&&p.idade>=18&&p.idade<=(pos==='GOL'?32:29)&&(titular(p)||p.ovr>=c.forca-4)&&Number.isSafeInteger(salario(p))&&salario(p)>0&&salario(p)>=salarioMensalEuro(p);
  }).sort(ordenar);
  for(const p of candidatos.slice(0,2))plano.set(chave(p),{tipo:'antecipada',titular:titular(p),posicao:normalizarPosicao(p.posicao)});
 }
 return plano;
}
export function renovacaoAntecipadaHistoria(p,{folha,teto}={}){
 if(!ativo(p)||p.contrato!==2||!Number.isFinite(folha)||!Number.isFinite(teto)||folha>teto||folha<0||teto<0)return null;
 const pos=normalizarPosicao(p.posicao),atual=salario(p);
 if(!pos||p.idade<19||p.idade>(pos==='GOL'?33:30)||!Number.isSafeInteger(atual)||atual<1||atual<salarioMensalEuro(p))return null;
 // Três anos restantes depois do fechamento: extensão real, sem aumento.
 return {salario:atual,contrato:3};
}
