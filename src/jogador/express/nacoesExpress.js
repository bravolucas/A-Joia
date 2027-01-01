// O acervo histórico e os demais modos conservam suas seleções originais.
import {NACIONALIDADES as base,CONFEDERACAO_POR_NACAO as conf} from '../../dados/data.js';
export const NACIONALIDADES=[...base,{id:'VEN',label:'Venezuela',forcaSelecao:70}];
export const CONFEDERACAO_POR_NACAO={...conf,VEN:'CONMEBOL'};
