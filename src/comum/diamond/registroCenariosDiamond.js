// Registro único de URLs. A configuração Vite impede embutir imagens no JS.
// A URL é usada somente pelo componente que exibe o cenário.
import manifesto from '../../../arte/diamond/manifesto.json';
import {resolverCenarioDiamond} from './cenariosDiamond.js';
const arquivos=Object.fromEntries(Object.entries(import.meta.glob('../../../arte/diamond/*.webp',{eager:true,query:'?url',import:'default'})).map(([path,url])=>[path.split('/').pop(),url]));
export function cenarioLocalDiamond(id,fallback=null){
 return resolverCenarioDiamond(manifesto,arquivos,id,fallback);
}
