// F1-B — atributos ampliados para apresentação e comparação futura.
// Não substitui os 15 atributos persistidos, não altera o OVR nem consome RNG.
import {perfilAtletaHistoria} from './perfilAtletaHistoria.js';
const congelar=a=>Object.freeze(a);
export const ATRIBUTOS_LINHA_HISTORIA=congelar(['finalizacao','passe','drible','desarme','cruzamento','primeiroToque','tecnica','cabecamento','marcacao','chutesLongos','bolasParadas','escanteios','penaltis','laterais']);
export const ATRIBUTOS_GOLEIRO_HISTORIA=congelar(['reflexos','encaixe','alcanceAereo','comandoArea','comunicacao','umContraUm','reposicaoMao','reposicaoPe','saidasGol','socoBola','excentricidade','passe','primeiroToque']);
export const ATRIBUTOS_MENTAIS_HISTORIA=congelar(['decisao','posicionamento','concentracao','visao','compostura','antecipacao','agressividade','coragem','determinacao','lideranca','movimentoSemBola','trabalhoEquipe','intensidade','criatividade']);
export const ATRIBUTOS_FISICOS_HISTORIA=congelar(['velocidade','resistencia','forca','agilidade','aceleracao','equilibrio','impulsao','condicaoNatural']);
const referencias={
 primeiroToque:['passe','drible'],tecnica:['passe','drible','compostura'],cabecamento:['forca','posicionamento'],marcacao:['desarme','posicionamento'],chutesLongos:['finalizacao','tecnica'],bolasParadas:['cruzamento','passe'],escanteios:['cruzamento','passe'],penaltis:['finalizacao','compostura'],laterais:['forca','cruzamento'],
 encaixe:['reflexos','concentracao'],alcanceAereo:['reflexos','forca'],comandoArea:['posicionamento','decisao'],comunicacao:['decisao','concentracao'],umContraUm:['reflexos','compostura'],reposicaoMao:['forca','visao'],reposicaoPe:['passe','decisao'],saidasGol:['reflexos','decisao'],socoBola:['reflexos','forca'],excentricidade:['compostura'],
 antecipacao:['posicionamento','decisao'],agressividade:['desarme','forca'],coragem:['compostura','forca'],lideranca:['decisao','compostura'],movimentoSemBola:['posicionamento','visao'],trabalhoEquipe:['passe','decisao'],intensidade:['resistencia','concentracao'],criatividade:['visao','drible'],aceleracao:['velocidade','agilidade'],equilibrio:['agilidade','forca'],impulsao:['forca','agilidade'],condicaoNatural:['resistencia','forca']
};
export const NOMES_ATRIBUTOS_EXPANDIDOS=Object.freeze({
 finalizacao:'Finalização',passe:'Passe',drible:'Drible',desarme:'Desarme',cruzamento:'Cruzamento',primeiroToque:'Primeiro toque',tecnica:'Técnica',cabecamento:'Cabeceamento',marcacao:'Marcação',chutesLongos:'Chutes de longe',bolasParadas:'Faltas',escanteios:'Escanteios',penaltis:'Pênaltis',laterais:'Arremessos laterais',
 reflexos:'Reflexos',encaixe:'Encaixe',alcanceAereo:'Alcance aéreo',comandoArea:'Comando da área',comunicacao:'Comunicação',umContraUm:'Um contra um',reposicaoMao:'Reposição com as mãos',reposicaoPe:'Reposição com os pés',saidasGol:'Saídas do gol',socoBola:'Soco na bola',excentricidade:'Excentricidade',
 decisao:'Decisão',posicionamento:'Posicionamento',concentracao:'Concentração',visao:'Visão',compostura:'Compostura',antecipacao:'Antecipação',agressividade:'Agressividade',coragem:'Coragem',determinacao:'Determinação',lideranca:'Liderança',movimentoSemBola:'Movimento sem bola',trabalhoEquipe:'Trabalho em equipe',intensidade:'Intensidade',criatividade:'Criatividade',
 velocidade:'Velocidade',resistencia:'Resistência',forca:'Força',agilidade:'Agilidade',aceleracao:'Aceleração',equilibrio:'Equilíbrio',impulsao:'Impulsão',condicaoNatural:'Condição natural'
});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function hash(s){let n=2166136261;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
export function escalaAtributo20Historia(valor){return Number.isFinite(valor)?1+Math.round((clamp(valor,1,99)-1)*19/98):null;}
export function atributosExpandidosHistoria(p,perfil=perfilAtletaHistoria(p)){
 if(!perfil)return null;
 const id=String(p.mundoId??p.id),goleiro=perfil.posicao==='GOL';
 const grupos={tecnico:goleiro?ATRIBUTOS_GOLEIRO_HISTORIA:ATRIBUTOS_LINHA_HISTORIA,mental:ATRIBUTOS_MENTAIS_HISTORIA,fisico:ATRIBUTOS_FISICOS_HISTORIA};
 const internos={...perfil.atributos,determinacao:perfil.personalidade.determinacao};
 const resolver=k=>{
  if(Number.isFinite(internos[k]))return internos[k];
  const bases=(referencias[k]||[]).map(resolver);
  const media=bases.length?bases.reduce((a,b)=>a+b,0)/bases.length:perfil.capacidade.atual;
  const v=clamp(Math.round(media+hash(id+'|atributo-expandido-v1|'+k)%13-6),1,99);
  internos[k]=v;return v;
 };
 const atributos=Object.fromEntries(Object.values(grupos).flat().map(k=>[k,escalaAtributo20Historia(resolver(k))]));
 return {versao:1,escala:20,origem:'projecao-simulada',goleiro,grupos,atributos};
}
