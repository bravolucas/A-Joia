import {perfilAtletaHistoria} from '../simulacao/perfilAtletaHistoria.js';
// Usa os atributos de jogo existentes. O perfil canônico pode ser simulado
// a partir do OVR; não representa medições reais.
export function atributosBolasParadasF46(p){
 if(!p)return {};
 let perfil;
 const ler=k=>{const direto=[p.atributosF46?.[k],p.atributos?.[k],p.stats?.[k],p[k]].find(v=>Number.isFinite(v)&&v>=1&&v<=99);if(direto!==undefined)return direto;if(perfil===undefined)perfil=perfilAtletaHistoria(p)?.atributos??null;return perfil?.[k];};
 const campos={passe:ler('passe'),drible:ler('drible'),finalizacao:ler('finalizacao'),fisico:ler('fisico')??ler('forca'),defesa:ler('defesa')??ler('marcacao')??ler('desarme')};
 return Object.fromEntries(Object.entries(campos).filter(([,v])=>Number.isFinite(v)));
}
