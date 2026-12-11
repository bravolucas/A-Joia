// F2.6 — anúncio de aposentadoria durante a temporada, sem alterar a regra.
// A decisão do fechamento (aposentarAtletaHistoria) é determinística por
// semente, ano e atleta, e depende de idade+1, OVR final e utilização.
// Anuncia-se apenas quando a regra garante a aposentadoria em qualquer
// utilização (0–1) e OVR final dentro da faixa plausível; casos incertos
// aparecem como "avalia encerrar", sem compromisso.
import {aposentarAtletaHistoria} from './transicaoAtletaHistoria.js';
const ok=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&Number.isInteger(t.ano);
export const FAIXA_OVR_FECHAMENTO_F2=Object.freeze({queda:8,alta:3});
export function situacaoAposentadoriaF2(p,{ano,seed}){
 if(!p||p.id==null||p.aposentado||p.voce||!Number.isFinite(p.idade)||!Number.isFinite(p.ovr)||!Number.isInteger(ano))return null;
 const idade=p.idade+1,resultados=[];
 for(const ovr of [Math.min(99,p.ovr+FAIXA_OVR_FECHAMENTO_F2.alta),Math.max(1,p.ovr-FAIXA_OVR_FECHAMENTO_F2.queda)])
  for(const utilizacao of [0,1])resultados.push(aposentarAtletaHistoria({...p,idade,ovr},{ano,seed,utilizacao}));
 if(resultados.every(Boolean))return 'encerra';
 if(resultados.some(Boolean))return 'avalia';
 return null;
}
export function aposentadoriasAnunciadasF2(c){
 const t=c?.tecnico;if(!ok(t)||t.tipoEquipe==='selecao')return null;
 const g=t.gestao;if(g?.clube!==t.clube||!Array.isArray(g.elenco))return null;
 const seed=String(c.codigo||c.nome||'mundo'),mundo=new Map((c.mundo?.jogadores||[]).map(j=>[String(j.id),j]));
 const encerra=[],avalia=[],vistos=new Set();
 for(const e of g.elenco){
  const id=String(e?.mundoId??e?.id);if(vistos.has(id))continue;vistos.add(id);
  const p=mundo.get(id);if(!p||p.clubeNome!==t.clube)continue;
  const s=situacaoAposentadoriaF2(p,{ano:t.ano,seed});
  if(s)(s==='encerra'?encerra:avalia).push({id,nome:p.nome,posicao:p.posicao,idade:p.idade});
 }
 const ordem=(a,b)=>b.idade-a.idade||String(a.nome).localeCompare(String(b.nome),'pt-BR');
 return {ano:t.ano,encerra:encerra.sort(ordem),avalia:avalia.sort(ordem)};
}
