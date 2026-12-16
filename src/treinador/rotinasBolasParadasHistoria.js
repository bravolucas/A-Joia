import {normalizarPosicao} from '../simulacao/profundidadeElenco.js';
export const ROTINAS_BOLAS_PARADAS=Object.freeze({
 ofensiva:Object.freeze(['primeiro-pau','segundo-pau','curta']),
 defensiva:Object.freeze(['zona','individual','mista'])
});
const atributo=(p,k)=>[p.atributos?.[k],p.stats?.[k],p[k]].find(v=>Number.isFinite(v)&&v>=1&&v<=99);
export function planejarRotinaBolasParadasHistoria(elenco=[],{ofensiva='segundo-pau',defensiva='mista'}={}){
 if(!ROTINAS_BOLAS_PARADAS.ofensiva.includes(ofensiva)||!ROTINAS_BOLAS_PARADAS.defensiva.includes(defensiva))return null;
 const vistos=new Set(),aptos=[];
 for(const p of elenco){
  if(!p||p.aposentado||p.indisponivel||p.suspenso||p.lesao?.jogosRestantes>0||(p.mundoId==null&&p.id==null))continue;
  const id=String(p.mundoId??p.id),pos=normalizarPosicao(p.posicao);
  if(!pos||pos==='GOL'||vistos.has(id))continue;
  vistos.add(id);aptos.push({...p,id});
 }
 const usados=new Set();
 const escolher=(campos,n=1)=>{
  const lista=aptos.filter(p=>!usados.has(p.id)).map(p=>({id:p.id,nome:p.nome||'Atleta',valores:campos.map(k=>atributo(p,k))})).filter(p=>p.valores.every(Number.isFinite)).map(p=>({id:p.id,nome:p.nome,nota:p.valores.reduce((a,b)=>a+b,0)/campos.length})).sort((a,b)=>b.nota-a.nota||a.id.localeCompare(b.id)).slice(0,n);
  lista.forEach(p=>usados.add(p.id));return lista;
 };
 const cobrador=escolher(['passe']);
 const alvos=escolher(ofensiva==='curta'?['passe','drible']:['fisico','finalizacao'],2);
 const cobertura=escolher(['defesa'],2);
 usados.clear();
 const marcadores=escolher(['defesa','fisico'],defensiva==='zona'?4:3);
 const rebote=escolher(['defesa'],2);
 return {ofensiva,defensiva,cobrador,alvos,cobertura,marcadores,rebote,consultivo:true};
}

export function preferenciasBolasParadasHistoria(t){
 const p=t?.bolasParadasF46;
 return p?.clube===t?.clube&&p?.ano===t?.ano&&ROTINAS_BOLAS_PARADAS.ofensiva.includes(p.ofensiva)&&ROTINAS_BOLAS_PARADAS.defensiva.includes(p.defensiva)?p:{ofensiva:'segundo-pau',defensiva:'mista'};
}
export function configurarBolasParadasHistoria(c,opcoes){
 const t=c?.tecnico;
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!t.clube||!Number.isInteger(t.ano)||t.aposentado||t.demitido||t.desempregado||!['pretemporada','calendario'].includes(t.fase)||t.partidaManualHistoria||t.resultadoLigaPendente||t.copasEmJogo?.pausa)throw Error('Configuração indisponível neste momento.');
 if(opcoes?.clube!==t.clube||opcoes?.ano!==t.ano||!ROTINAS_BOLAS_PARADAS.ofensiva.includes(opcoes.ofensiva)||!ROTINAS_BOLAS_PARADAS.defensiva.includes(opcoes.defensiva))throw Error('Rotina ou contexto inválido.');
 return {...c,tecnico:{...t,bolasParadasF46:{versao:1,clube:t.clube,ano:t.ano,ofensiva:opcoes.ofensiva,defensiva:opcoes.defensiva}}};
}
