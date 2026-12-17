// Diversificação de nacionalidades de newgens fictícios, não transferências
// internacionais reais de menores. Não infere nacionalidade de pessoas reais.
import {nacionalidadeLocalLiga,nacionalidadeNovoAtletaLiga} from './nacionalidadesLiga.js';
import {sortearNacionalidadeMundo} from './nomesRegionais.js';
const grupos=[
 ['BRA','ARG','URU','COL','CHI','PAR','PER','ECU','VEN','BOL'],
 ['ENG','FRA','ESP','ITA','ALE','POR','HOL','BEL','SUI','CRO','POL','DIN','SUE','NOR'],
 ['EUA','MEX','CAN'],
 ['ARS','TUR','JAP','COR','CHN']
];
export function nacionalidadeAcademiaHistoria(liga,rng,estrutura=55){
 const local=nacionalidadeLocalLiga(liga);
 if(!local)return nacionalidadeNovoAtletaLiga(liga,rng);
 const alcance=Math.max(0,Math.min(1,((Number.isFinite(estrutura)?estrutura:55)-30)/65));
 const r=rng(),chanceLocal=.92-.17*alcance;
 if(r<chanceLocal)return local;
 const vizinhos=(grupos.find(g=>g.includes(local))||[]).filter(n=>n!==local);
 if(vizinhos.length&&rng()<.75)return vizinhos[Math.min(vizinhos.length-1,Math.floor(rng()*vizinhos.length))];
 return sortearNacionalidadeMundo(rng);
}
