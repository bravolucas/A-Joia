// Cartas do Express escondidas (aba da carreira e Hall) até o redesenho. Os dados seguem salvos.
// Para voltar a mostrar a todos: EXIBIR_CARTAS=true. Os testes e a revisão ligam pela chave do navegador.
const EXIBIR_CARTAS=false;
export const CHAVE_PREVIA_CARTAS='ajoia_previa_cartas_express';
export function cartasVisiveis(){
 if(EXIBIR_CARTAS)return true;
 try{return globalThis.localStorage?.getItem(CHAVE_PREVIA_CARTAS)==='1';}catch{return false;}
}
