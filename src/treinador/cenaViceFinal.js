import {temaCopa} from '../competicoes/temasCopas.js';
import {cenaCopa} from '../comum/direcaoCenas.js';

// A campanha é a fonte de verdade, inclusive em finais de ida e volta e pênaltis.
export function deveMostrarViceFinal(c,modoJogador=true){
 const r=c?.resultado;
 return !!(modoJogador&&c?.usuario&&c.fase==='fim'&&c.vice===c.usuario&&c.campeao&&c.campeao!==c.usuario&&r&&!r.jogoIda&&!r.penaltisPendentes);
}
const selecoes=[
 [/Copa do Mundo|World Cup/i,'copa-mundo','#e9c989','#172d49','orbita','copa-mundial'],
 [/Eurocopa|UEFA Euro|Campeonato Europeu/i,'eurocopa','#91c9ff','#172a61','estrelas','copa-final-europa'],
 [/Copa Am[eé]rica/i,'copa-america','#f5d083','#102e4f','gloria','copa-final-sul'],
 [/Copa Africana|Africa Cup|AFCON/i,'africa','#f4ca66','#2b372a','faixas','copa-mundial'],
 [/Copa Asi[aá]tica|Asian Cup/i,'asia-selecao','#79e4d3','#123244','orbita','copa-mundial'],
 [/Gold Cup|Copa Ouro/i,'ouro-selecao','#e6d18d','#172941','linhas','copa-mundial'],
 [/Nations League|Liga das Nações/i,'nacoes','#abceff','#142c48','linhas','copa-final-europa']
];
const estadios={
 champions:'copa-final-europa',libertadores:'copa-final-sul',sulamericana:'copa-semifinal',europa:'estadioNoite',conference:'refletores',brasil:'copa-regional',fa:'torcida',rei:'copa-final-europa',italia:'estadioNoite',alemanha:'refletores',franca:'copa-final-europa',portugal:'porDoSol',holanda:'copa-semifinal',argentina:'copa-final-sul',asia:'copa-mundial',concacaf:'estadioNoite',mundial:'copa-mundial'
};
function hash(s){return [...s].reduce((n,ch)=>(Math.imul(n,31)+ch.codePointAt(0))>>>0,7)}
export function temaViceFinal(c){
 const nome=String(c?.nome||'Final');
 const s=selecoes.find(([re])=>re.test(nome));
 const base=s?{id:s[1],cor:s[2],fundo:s[3],motivo:s[4]}:temaCopa({nome,tipo:c?.tipo});
 const codigo=hash(nome.normalize('NFC').toLowerCase());
 const cena=s?.[5]||estadios[base.id]||cenaCopa({...c,nome},{final:true});
 // Estaduais e demais copas genéricas também têm composição própria, por nome.
 const hue=codigo%360;
 return {...base,cena,variante:`hsl(${hue} 65% 58%)`,angulo:20+codigo%141,foco:20+codigo%61,passo:36+codigo%43,identidade:`${base.id}-${codigo.toString(36)}`};
}
