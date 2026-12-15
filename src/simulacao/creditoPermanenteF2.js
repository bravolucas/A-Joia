import {progressoDesenvolvimentoF2,evolucaoProgressivaHistoria} from './desenvolvimentoAtletaHistoria.js';
import {capacidadeHistoria,evoluirAtributosHistoria,decodificarAtributosHistoria} from './perfilAtletaHistoria.js';
const id=p=>String(p.id);
const inteiro=n=>Number.isInteger(n);
const limite=idade=>idade<=20?6:4;
const elegivel=p=>p&&p.id!=null&&!p.aposentado&&!p.voce&&inteiro(p.idade)&&p.idade>=15&&p.idade<=22&&inteiro(p.ovr)&&p.ovr>=35&&p.ovr<=99&&inteiro(p.potencial)&&p.potencial>=p.ovr&&p.potencial<=99;
// Crédito no atleta, não no treinador: a identidade e a edição mundial
// permanecem válidas após transferência, empréstimo ou troca de comando.
export function creditoAplicadoValidoF2(p,{ano,temporada}={}){
 const a=p?.creditoMensalAplicadoF2;
 if(!elegivel(p)||!a||a.versao!==1||!inteiro(ano)||!inteiro(temporada)||a.ano!==ano||a.temporada!==temporada||
  a.id!==id(p)||a.idadeInicial!==p.idade||a.posicao!==p.posicao||a.potencial!==p.potencial||
  !inteiro(a.ovrInicial)||a.ovrInicial<35||a.ovrInicial>p.ovr||!inteiro(a.aplicado)||a.aplicado<1||
  a.aplicado>limite(p.idade+1)||a.ovrInicial+a.aplicado!==p.ovr||!inteiro(a.meses)||a.meses<1||a.meses>12||
  (a.atributosIniciais!==null&&!decodificarAtributosHistoria(a.atributosIniciais)))return null;
 return a;
}
export function atletaBaseCreditoF2(p,a){
 if(!a)return p;
 const base={...p,ovr:a.ovrInicial};
 delete base.creditoMensalAplicadoF2;
 if(a.atributosIniciais===null)delete base.atributosHistoria;
 else base.atributosHistoria=a.atributosIniciais;
 return base;
}
// Núcleo puro, ainda não ligado ao calendário. Recebe registro mensal
// validado, recalcula o crédito e aplica apenas a diferença inteira.
export function aplicarCreditoMensalAtletaF2(p,r,{ano,temporada,seed='mundo'}={}){
 if(!elegivel(p)||!p.clubeNome||p.emprestimo||p.chegadaIntermediariaHistoria||!inteiro(ano)||!inteiro(temporada)||temporada<1||!r?.base||r.id!==id(p))return p;
 const anterior=creditoAplicadoValidoF2(p,{ano,temporada});
 if(p.creditoMensalAplicadoF2&&!anterior)return p;
 const base=atletaBaseCreditoF2(p,anterior),b=r.base;
 if(b.id!==id(p)||b.idade!==p.idade+1||b.posicao!==p.posicao||b.ovr!==base.ovr||b.potencial!==p.potencial||b.picoIdade!==(p.picoIdade??null))return p;
 const usos=r.utilizacoes,ctx=r.contexto;
 if(!Array.isArray(usos)||usos.length<1||usos.length>12||usos.some(v=>!Number.isFinite(v)||v<0||v>1)||!ctx||!Number.isFinite(ctx.estrutura)||ctx.estrutura<0||ctx.estrutura>100||![0,1].includes(ctx.treino)||usos.length<=(anterior?.meses??0))return p;
 const calculo=progressoDesenvolvimentoF2({...base,idade:p.idade+1},{estrutura:ctx.estrutura,treino:ctx.treino,meses:usos.length,utilizacoesMensais:[...usos,...Array(12-usos.length).fill(.5)]});
 if(!calculo||!Number.isFinite(calculo.ganho))return p;
 const aplicado=Math.min(limite(p.idade+1),p.potencial-base.ovr,Math.floor(calculo.ganho));
 if(aplicado<=(anterior?.aplicado??0))return p;
 const novo={...p,ovr:base.ovr+aplicado};
 // Sempre usa a mesma base, nunca acumula novamente a variação dos atributos.
 const atributos=evoluirAtributosHistoria(base,novo,{ano,seed,utilizacao:usos.reduce((s,v)=>s+v,0)/usos.length,treino:ctx.treino});
 if(!atributos)return p;
 return {...novo,atributosHistoria:atributos,creditoMensalAplicadoF2:{versao:1,id:id(p),ano,temporada,idadeInicial:p.idade,posicao:p.posicao,potencial:p.potencial,ovrInicial:base.ovr,atributosIniciais:decodificarAtributosHistoria(base.atributosHistoria)?base.atributosHistoria:null,aplicado,meses:usos.length}};
}
// O alvo anual é calculado do OVR de abertura, não do OVR já aumentado.
// Mantém o crédito já conquistado mesmo se o contexto posterior for pior.
export function reconciliarOvrAnualF2(p,base,credito,ctx){
 if(!credito)return evolucaoProgressivaHistoria(p,ctx);
 const alvo=evolucaoProgressivaHistoria({...p,ovr:base.ovr},ctx);
 return Math.max(p.ovr,Math.min(p.potencial,base.ovr+limite(p.idade),alvo));
}
