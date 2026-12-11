// O piloto usa somente os atletas da sessão, com o perfil congelado no aceite.
import {perfilAtletaHistoria} from './perfilAtletaHistoria.js';
import {vagaEmMinutoHistoria} from './papeisPartidaHistoria.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const ativo=(p,m)=>p.inicio<=m&&p.fim>=m&&!p.expulso&&!p.lesionado;
const media=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;

export function atributosAtletaPilotoF3(estado,p,posicao,cache){
 const cadastral=p.posicao??posicao,ovr=p.ovr??p.qualidade;
 const instantaneo=estado?.versaoCalibracaoF3===2?estado.atributosCalibracaoF3:null;
 const salvo=instantaneo&&Object.hasOwn(instantaneo,String(p.id))?instantaneo[String(p.id)]:p.atributosHistoria;
 const chave=JSON.stringify([p.id,ovr,cadastral,salvo]);
 if(!cache.has(chave)){
  cache.set(chave,perfilAtletaHistoria({...p,ovr,posicao:cadastral,atributosHistoria:salvo})?.atributos??null);
 }
 return cache.get(chave);
}

export function fatorConversaoF3(atacantes,defensores,minuto,estado=null,cache=new Map()){
 const ataque=atacantes.filter(p=>ativo(p,minuto)&&p.id!=null&&['ATA','PD','PE','MEI'].includes(vagaEmMinutoHistoria(p,minuto)))
  .map(p=>atributosAtletaPilotoF3(estado,p,p.vaga,cache)).filter(Boolean);
 const guarda=defensores.find(p=>ativo(p,minuto)&&p.id!=null&&vagaEmMinutoHistoria(p,minuto)==='GOL');
 const g=guarda&&atributosAtletaPilotoF3(estado,guarda,guarda.vaga,cache);
 if(!ataque.length||!g)return 1;
 if(estado?.versaoCalibracaoF3===2){
  const a=media(ataque.map(x=>.50*x.finalizacao+.22*x.compostura+.16*x.movimentacao+.12*x.decisao));
  const d=.46*g.reflexos+.24*g.posicionamento+.18*g.umContraUm+.12*g.segurancaMaos;
  return clamp(1+(a-d)/260,.9,1.1);
 }
 const a=media(ataque.map(x=>.55*x.finalizacao+.25*x.compostura+.20*x.decisao));
 const d=.7*g.reflexos+.3*g.posicionamento;
 return clamp(1+(a-d)/200,.82,1.18);
}

export function fatoresConversaoF3(estado,minuto,cache=new Map()){
 return {
  pro:fatorConversaoF3(estado.participantes,estado.oponentes,minuto,estado,cache),
  contra:fatorConversaoF3(estado.oponentes,estado.participantes,minuto,estado,cache)
 };
}
