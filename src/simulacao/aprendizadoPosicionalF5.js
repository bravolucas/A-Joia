import {normalizarPosicao} from './profundidadeElenco.js';
import {podeAtuarNaVaga} from './escalacaoApta.js';
import {tracosOcultosF1} from './personalidadeF1.js';
const alternativas=Object.freeze({GOL:[],LD:['LE','ZAG'],LE:['LD','ZAG'],ZAG:['LD','LE','VOL'],VOL:['MC','ZAG'],MC:['VOL','MEI'],MEI:['MC','PD','PE'],PD:['PE','MEI','ATA'],PE:['PD','MEI','ATA'],ATA:['PD','PE']});
const rotulos={LD:'Lateral direito',LE:'Lateral esquerdo',ZAG:'Zagueiro',VOL:'Volante',MC:'Meio-campo',MEI:'Meia armador',PD:'Ponta direita',PE:'Ponta esquerda',ATA:'Atacante'};
const aptas=p=>Object.keys(alternativas).filter(x=>x!==normalizarPosicao(p?.posicao)&&podeAtuarNaVaga(p,x));
export function opcoesAprendizadoPosicionalF5(p){
 if(!p||p.aposentado||p.voce||p.emprestimo||p.chegadaIntermediariaHistoria||!Number.isFinite(p.idade)||p.idade<15||p.idade>32||(p.id??p.mundoId)==null||aptas(p).length>=2)return [];
 return (alternativas[normalizarPosicao(p.posicao)]||[]).filter(x=>!podeAtuarNaVaga(p,x)).map(posicao=>({id:'posicao:'+posicao,posicao,nome:rotulos[posicao],atributos:[]}));
}
export function metaAprendizadoPosicionalF5(p){
 const tracos=tracosOcultosF1(p);if(!tracos||!Number.isFinite(p.idade))return null;
 // Hipótese de design: formação mais rápida para jovens versáteis; sem sorteios por tela.
 return Math.max(36,Math.min(90,60+Math.max(0,p.idade-23)*3-(tracos.versatilidade-10)*2));
}
export function escolherPosicaoAprendidaF5(p,registros=[]){
 const meta=metaAprendizadoPosicionalF5(p);if(meta===null)return null;
 const opcoes=opcoesAprendizadoPosicionalF5(p);
 const candidatas=registros.filter(x=>Number.isInteger(x.dias)&&x.dias>=meta&&x.dias<=210&&opcoes.some(f=>f.id===x.funcao)).sort((a,b)=>b.dias-a.dias||a.funcao.localeCompare(b.funcao));
 return opcoes.find(x=>x.id===candidatas[0]?.funcao)?.posicao??null;
}
// Só chamado no fechamento canônico, após validação da exposição e antes de transferência.
// Preserva todas as posições existentes; não reclassifica a principal nem altera OVR.
export function aplicarPosicaoAprendidaF5(p,posicao){
 if(!opcoesAprendizadoPosicionalF5(p).some(x=>x.posicao===posicao))return p;
 const anteriores=Array.isArray(p.posicoesSecundarias)?p.posicoesSecundarias:[];
 const entradas=anteriores.filter(x=>normalizarPosicao(typeof x==='string'?x:x?.posicao??x?.id)!==posicao);
 return {...p,posicoesSecundarias:[...entradas,{posicao,apto:true,origem:'treinamento-f5'}]};
}
