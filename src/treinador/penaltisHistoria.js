import {geradorTecnico} from './momentosTecnico.js';
import {resolverCobranca,ZONAS_PENALTI,notaCobrador,situacaoDisputa} from '../competicoes/disputaPenaltis.js';
import {vagaEmMinutoHistoria} from '../simulacao/papeisPartidaHistoria.js';
import {condicaoDurantePartidaHistoria} from './condicaoFisicaHistoria.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const numero=(v,f)=>Number.isFinite(v)?v:f;
const aptos=(lista,m)=>lista.filter(p=>p.inicio<=m&&p.fim>=m&&!p.expulso&&!p.lesionado);
const prioridade={ATA:5,MEI:4,PD:4,PE:4,MC:3,VOL:2,LE:1,LD:1,ZAG:0,GOL:-8};
export const PREFIXO_ORDEM_PENALTIS_HISTORIA='penaltis-historia-ordem:';
export function perfilCobradorHistoria(p,base,minuto){
 const ovr=numero(p.ovr,base),condicao=condicaoDurantePartidaHistoria(p,minuto);
 const finalizacao=numero(p.finalizacao,numero(p.atributos?.finalizacao,ovr));
 const moral=numero(p.moral,70),vaga=vagaEmMinutoHistoria(p,minuto);
 const nota=clamp(notaCobrador({ovr,finalizacao,moral},base)+(prioridade[vaga]??0)-(condicao===null?0:(100-condicao)*.12),20,99);
 return {id:String(p.id),nome:p.nome||'Atleta',vaga,ovr,nota,condicao};
}
// Só usa a súmula do último jogo, nunca o elenco atual ou o banco inicial.
export function prepararPenaltisHistoria(c){
 const r=c?.resultado,j=r?.jogoExibido||r?.jogo?.partidas?.at(-1)||r?.jogo,d=j?.dinamicaHistoria;
 if(!d||d.encerramento||d.pro!==c.usuario||!Number.isInteger(d.ate)||d.ate<90)return null;
 const m=d.ate,adversarios=aptos(d.oponentes||[],m);
 const jogadores=aptos(d.participantes||[],m).map(p=>perfilCobradorHistoria(p,c.forcaUsuario,m));
 if(jogadores.length<7||adversarios.length<7||new Set(jogadores.map(p=>p.id)).size!==jogadores.length)return null;
 const porNota=(a,b)=>b.nota-a.nota||a.id.localeCompare(b.id);
 jogadores.sort(porNota);
 const goleiro=jogadores.find(p=>p.vaga==='GOL'),goleiroAdv=adversarios.find(p=>vagaEmMinutoHistoria(p,m)==='GOL');
 if(!goleiro||!goleiroAdv)return null;
 const quantidade=Math.min(jogadores.length,adversarios.length);
 const disponiveis=jogadores.filter(p=>p.id!==goleiro.id).slice(0,quantidade-1).concat(goleiro).sort(porNota);
 const excluidos=jogadores.filter(p=>!disponiveis.some(x=>x.id===p.id));
 const forcaAdv=numero(c.forcas?.[d.contra],70);
 const rival=adversarios.map(p=>({id:'rival-'+p.slot,slot:p.slot,vaga:vagaEmMinutoHistoria(p,m),nota:clamp(forcaAdv+(prioridade[vagaEmMinutoHistoria(p,m)]??0),20,99)})).sort(porNota);
 const g=rival.find(p=>p.vaga==='GOL');
 const ordemAdv=rival.filter(p=>p!==g).slice(0,quantidade-1).concat(g).sort(porNota);
 const original=d.participantes.find(p=>String(p.id)===goleiro.id);
 const defesa=clamp(numero(original?.atributos?.defesa,numero(original?.defesa,numero(original?.ovr,c.forcaUsuario)))-(goleiro.condicao===null?0:(100-goleiro.condicao)*.10)-(original?.posicao==='GOL'?0:22),20,99);
 return {usuario:c.usuario,adversario:d.contra,partidaId:j.partidaId??null,minuto:m,disponiveis,excluidos,ordemAdv,goleiro:{...goleiro,notaDefesa:defesa},goleiroAdv:{notaDefesa:clamp(forcaAdv-(goleiroAdv.vaga==='GOL'?0:22),20,99)},ordemSugerida:disponiveis.map(p=>p.id)};
}
export function validarOrdemPenaltisHistoria(preparo,ids){
 return Array.isArray(ids)&&ids.length===preparo.disponiveis.length&&new Set(ids).size===ids.length&&ids.every(id=>typeof id==='string'&&preparo.disponiveis.some(p=>p.id===id));
}
export function disputarPenaltisHistoria(preparo,ids,seed,estrategia='canto'){
 if(!validarOrdemPenaltisHistoria(preparo,ids))throw new Error('Ordem de cobradores inválida.');
 const ordem=ids.map(id=>preparo.disponiveis.find(p=>p.id===id)),rival=preparo.ordemAdv;
 const primeiro=geradorTecnico(seed+'|primeiro')()<.5?'usuario':'adversario';
 let p={versao:1,usuario:preparo.usuario,adversario:preparo.adversario,partidaId:preparo.partidaId,primeiro,ordem:ids,excluidos:preparo.excluidos,batidas:[],placarUsuario:0,placarAdversario:0,status:'em-disputa',vencedor:null};
 for(let i=0;i<1000;i++){
  const lado=i%2===0?primeiro:primeiro==='usuario'?'adversario':'usuario',u=lado==='usuario';
  const n=p.batidas.filter(b=>b.lado===lado).length,lista=u?ordem:rival,cobrador=lista[n%lista.length];
  const rng=geradorTecnico(seed+'|historia-cobranca-v1|'+i);
  const zonas=u&&estrategia==='forte'?ZONAS_PENALTI.slice(0,3):u&&estrategia==='canto'?ZONAS_PENALTI.filter(z=>!z.startsWith('meio')):ZONAS_PENALTI;
  const alvo=zonas[Math.floor(rng()*zonas.length)];
  const batida={lado,ordem:n+1,cobradorId:u?cobrador.id:null,cobrador:u?cobrador.nome:null,...resolverCobranca({alvo,forca:cobrador.nota,goleiro:u?preparo.goleiroAdv.notaDefesa:preparo.goleiro.notaDefesa,pressao:n>=3,rng})};
  p.batidas.push(batida);
  if(batida.resultado==='gol')p[u?'placarUsuario':'placarAdversario']++;
  const vencedor=situacaoDisputa(p);
  if(vencedor)return {...p,status:'concluida',vencedor:vencedor==='usuario'?p.usuario:p.adversario};
 }
 throw new Error('Série de pênaltis excedeu o limite de segurança.');
}
