// Registro único de URLs. ?no-inline evita embutir imagens pequenas no JS.
// A URL é usada somente pelo componente que exibe o cenário.
import manifesto from '../../../arte/diamond/manifesto.json';
import {resolverCenarioDiamond} from './cenariosDiamond.js';
const arquivos=Object.fromEntries(Object.entries(import.meta.glob('../../../arte/diamond/*.webp',{eager:true,query:'?url&no-inline',import:'default'})).map(([path,url])=>[path.split('/').pop(),url]));
export function cenarioLocalDiamond(id,fallback=null){
 return resolverCenarioDiamond(manifesto,arquivos,id,fallback);
}
