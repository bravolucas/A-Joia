import {atributosBolasParadasF46} from './atributosBolasParadasF46.js';
import {vagaEmMinutoHistoria} from '../simulacao/papeisPartidaHistoria.js';
import {normalizarPosicao} from '../simulacao/profundidadeElenco.js';
export const ROTINAS_BOLAS_PARADAS=Object.freeze({
 ofensiva:Object.freeze(['primeiro-pau','segundo-pau','curta']),
 defensiva:Object.freeze(['zona','individual','mista'])
});
const atributo=(p,k)=>p.atributosF46?.[k];
export function planejarRotinaBolasParadasHistoria(elenco=[],{ofensiva='segundo-pau',defensiva='mista',manuais={}}={}){
 if(!ROTINAS_BOLAS_PARADAS.ofensiva.includes(ofensiva)||!ROTINAS_BOLAS_PARADAS.defensiva.includes(defensiva))return null;
 const vistos=new Set(),aptos=[];
 for(const p of elenco){
  if(!p||p.aposentado||p.indisponivel||p.suspenso||p.lesao?.jogosRestantes>0||(p.mundoId==null&&p.id==null))continue;
  const id=String(p.mundoId??p.id),pos=normalizarPosicao(p.posicao);
  if(!pos||pos==='GOL'||vistos.has(id))continue;
  vistos.add(id);aptos.push({...p,id,atributosF46:atributosBolasParadasF46(p)});
 }
 const usados=new Set();
 let grupo=['cobrador','alvos','cobertura'];
 const escolher=(papel,campos,n=1)=>{
  const fixos=(Array.isArray(manuais?.[papel])?manuais[papel]:[]).map(id=>aptos.find(p=>p.id===id)).filter(Boolean).filter(p=>!usados.has(p.id)).filter((p,i,a)=>a.findIndex(x=>x.id===p.id)===i).slice(0,n).map(p=>({id:p.id,nome:p.nome||'Atleta',nota:null,manual:true}));
  fixos.forEach(p=>usados.add(p.id));
  const reservados=new Set(grupo.filter(k=>k!==papel).flatMap(k=>Array.isArray(manuais?.[k])?manuais[k]:[]));
  const lista=aptos.filter(p=>!usados.has(p.id)&&!reservados.has(p.id)).map(p=>({id:p.id,nome:p.nome||'Atleta',valores:campos.map(k=>atributo(p,k))})).filter(p=>p.valores.every(Number.isFinite)).map(p=>({id:p.id,nome:p.nome,nota:p.valores.reduce((a,b)=>a+b,0)/campos.length})).sort((a,b)=>b.nota-a.nota||a.id.localeCompare(b.id)).slice(0,n-fixos.length);
  lista.forEach(p=>usados.add(p.id));return [...fixos,...lista];
 };
 const cobrador=escolher('cobrador',['passe']);
 const alvos=escolher('alvos',ofensiva==='curta'?['passe','drible']:['fisico','finalizacao'],2);
 const cobertura=escolher('cobertura',['defesa'],2);
 usados.clear();grupo=['marcadores','rebote'];
 const marcadores=escolher('marcadores',['defesa','fisico'],defensiva==='zona'?4:3);
 const rebote=escolher('rebote',['defesa'],2);
 return {ofensiva,defensiva,cobrador,alvos,cobertura,marcadores,rebote,consultivo:true};
}

export function preferenciasBolasParadasHistoria(t){
 const p=t?.bolasParadasF46;
 return p&&t&&p.clube===t.clube&&p.ano===t.ano&&ROTINAS_BOLAS_PARADAS.ofensiva.includes(p.ofensiva)&&ROTINAS_BOLAS_PARADAS.defensiva.includes(p.defensiva)?p:{ofensiva:'segundo-pau',defensiva:'mista'};
}
export function configurarBolasParadasHistoria(c,opcoes){
 const t=c?.tecnico;
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!t.clube||!Number.isInteger(t.ano)||t.aposentado||t.demitido||t.desempregado||!['pretemporada','calendario'].includes(t.fase)||t.partidaManualHistoria||t.resultadoLigaPendente||t.copasEmJogo?.pausa)throw Error('Configuração indisponível neste momento.');
 if(opcoes?.clube!==t.clube||opcoes?.ano!==t.ano||!ROTINAS_BOLAS_PARADAS.ofensiva.includes(opcoes.ofensiva)||!ROTINAS_BOLAS_PARADAS.defensiva.includes(opcoes.defensiva))throw Error('Rotina ou contexto inválido.');
 return {...c,tecnico:{...t,bolasParadasF46:{versao:1,clube:t.clube,ano:t.ano,ofensiva:opcoes.ofensiva,defensiva:opcoes.defensiva,manuais:validarManuaisBolasParadas(opcoes.manuais,opcoes.defensiva)}}};
}

export function validarManuaisBolasParadas(manuais={},defensiva='mista'){
 const limites={cobrador:1,alvos:2,cobertura:2,marcadores:defensiva==='zona'?4:3,rebote:2},r={};
 for(const grupo of [['cobrador','alvos','cobertura'],['marcadores','rebote']]){
  const vistos=new Set();for(const papel of grupo){const ids=manuais?.[papel]??[];if(!Array.isArray(ids)||ids.length>limites[papel]||ids.some(id=>typeof id!=='string'||!id||vistos.has(id)||(vistos.add(id),false)))throw Error('Jogadores ou responsabilidades inválidos.');r[papel]=ids.slice();}
 }return r;
}

// A prévia em jogo usa somente os participantes com intervalo vigente.
export function rotinaEmCampoF46(estado,minuto,preferencias){
 if(!Number.isInteger(minuto)||minuto<1||minuto>120||!preferencias)return null;
 const ativos=(estado?.participantes||[]).filter(p=>p.id!=null&&p.inicio<=minuto&&p.fim>=minuto&&!p.expulso&&!p.lesionado).map(p=>({...p,posicao:vagaEmMinutoHistoria(p,minuto)}));
 return planejarRotinaBolasParadasHistoria(ativos,preferencias);
}
