// F1.3 — traços ocultos e rótulo de personalidade, derivados de forma
// determinística da identidade do atleta. Não são gravados no save nem
// alteram OVR, evolução ou motor; servem de base calibrável para F5/F6.
// A interface mostra apenas faixas, como relatório da comissão, nunca o valor.
import {personalidadeAtletaHistoria} from './perfilAtletaHistoria.js';
function hash(s){let n=2166136261;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
const escala20=v=>1+Math.round((Math.max(1,Math.min(99,v))-1)*19/98);
// Distribuição concentrada no centro: média de dois sorteios 1–20.
const traco=(chave,nome)=>Math.round((1+hash(chave+'|f1.3|'+nome+'|a')%20+1+hash(chave+'|f1.3|'+nome+'|b')%20)/2);
export const TRACOS_OCULTOS_F1=Object.freeze(['consistencia','jogosImportantes','propensaoLesao','versatilidade','ambicao','lealdade','pressao','temperamento','esportividade']);
export function tracosOcultosF1(p){
 const id=p?.mundoId??p?.id;if(id==null)return null;
 const chave=String(id),base=personalidadeAtletaHistoria(p);
 const t=Object.fromEntries(TRACOS_OCULTOS_F1.map(k=>[k,traco(chave,k)]));
 return {versao:1,profissionalismo:escala20(base.profissionalismo),determinacao:escala20(base.determinacao),adaptabilidade:escala20(base.adaptabilidade),...t};
}
// Ordem de prioridade fixa; texto próprio do A JOIA, sem reproduzir rótulos de terceiros.
export function rotuloPersonalidadeF1(t){
 if(!t)return null;
 if(t.profissionalismo>=17&&t.determinacao>=15)return 'Profissional exemplar';
 if(t.profissionalismo>=15&&t.ambicao>=15)return 'Ambicioso e dedicado';
 if(t.determinacao>=17)return 'Incansável';
 if(t.lealdade>=17&&t.profissionalismo>=12)return 'Identificado com o clube';
 if(t.pressao>=16&&t.jogosImportantes>=15)return 'Decisivo sob pressão';
 if(t.temperamento<=4)return 'Temperamental';
 if(t.profissionalismo<=5)return 'Pouco dedicado';
 if(t.ambicao<=5)return 'Acomodado';
 return 'Equilibrado';
}
const faixa=v=>v>=15?'alta':v>=8?'média':'baixa';
// Relatório público: somente faixas dos traços que a comissão consegue
// observar no dia a dia; a propensão a lesões é apresentada como risco.
export function relatorioPersonalidadeF1(p){
 const t=tracosOcultosF1(p);if(!t)return null;
 return {rotulo:rotuloPersonalidadeF1(t),faixas:{consistencia:faixa(t.consistencia),jogosImportantes:faixa(t.jogosImportantes),riscoLesao:faixa(t.propensaoLesao),versatilidade:faixa(t.versatilidade),pressao:faixa(t.pressao)}};
}
