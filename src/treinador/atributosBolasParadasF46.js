import {perfilAtletaHistoria} from '../simulacao/perfilAtletaHistoria.js';
// Usa os atributos de jogo existentes. O perfil canônico pode ser simulado
// a partir do OVR; não representa medições reais.
export function atributosBolasParadasF46(p){
 if(!p)return {};
 const perfil=perfilAtletaHistoria(p)?.atributos;
 const ler=k=>[p.atributosF46?.[k],p.atributos?.[k],p.stats?.[k],p[k],perfil?.[k]].find(v=>Number.isFinite(v)&&v>=1&&v<=99);
 const campos={passe:ler('passe'),drible:ler('drible'),finalizacao:ler('finalizacao'),fisico:ler('fisico')??ler('forca'),defesa:ler('defesa')??ler('marcacao')??ler('desarme')};
 return Object.fromEntries(Object.entries(campos).filter(([,v])=>Number.isFinite(v)));
}
