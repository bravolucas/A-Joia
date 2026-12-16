import {ZONAS_PENALTI} from '../competicoes/disputaPenaltis.js';
// SVG e grade de cliques compartilham o mesmo retângulo em qualquer viewport.
const largura=640,altura=288,esquerda=.07,direita=.07,topo=.16,base=.18;
export const GEOMETRIA_PENALTI=Object.freeze({viewBox:'0 0 640 288',inset:'16% 7% 18%'});
export function centroZonaPenalti(zona){
 const i=ZONAS_PENALTI.indexOf(zona);if(i<0)return null;
 return [largura*(esquerda+(i%3+.5)*(1-esquerda-direita)/3),altura*(topo+(Math.floor(i/3)+.5)*(1-topo-base)/2)];
}
export function visualCobrancaPenalti(batida){
 const alvo=centroZonaPenalti(batida?.alvo);
 if(!alvo)return {movimento:'pronto',destino:[320,272]};
 const [,y]=alvo,resultado=batida.resultado,coluna=ZONAS_PENALTI.indexOf(batida.alvo)%3;
 // Uma defesa ocorre na trajetória escolhida, não no canto sorteado.
 // O atlas de reação usa a região do contato; o mergulho sorteado original
 // continua intacto no save. Nas novas cobranças defesa exige zonas iguais.
 const movimento=resultado==='defesa'?batida.alvo:ZONAS_PENALTI.includes(batida.mergulho)?batida.mergulho:'pronto';
 // Cobranças legadas para fora preservam a trajetória fora da baliza.
 const destino=resultado==='fora'?(coluna===0?[20,y]:coluna===2?[620,y]:[320,22]):alvo;
 return {movimento,destino};
}
