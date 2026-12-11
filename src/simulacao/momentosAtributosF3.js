// F3, piloto explícito. Ajusta conversão de chances, não reconstitui lances antigos.
import {perfilAtletaHistoria} from './perfilAtletaHistoria.js';
import {vagaEmMinutoHistoria} from './papeisPartidaHistoria.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const ativo=(p,m)=>p.inicio<=m&&p.fim>=m&&!p.expulso&&!p.lesionado;
const perfil=p=>perfilAtletaHistoria({...p,ovr:p.ovr??p.qualidade,posicao:p.posicao??p.vaga})?.atributos;
const media=(xs)=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;
export function fatorConversaoF3(atacantes,defensores,minuto){
 const ataque=atacantes.filter(p=>ativo(p,minuto)&&p.id!=null&&['ATA','PD','PE','MEI'].includes(vagaEmMinutoHistoria(p,minuto))).map(perfil).filter(Boolean);
 const guarda=defensores.find(p=>ativo(p,minuto)&&p.id!=null&&vagaEmMinutoHistoria(p,minuto)==='GOL');
 const g=guarda&&perfil(guarda);
 if(!ataque.length||!g)return 1;
 const a=media(ataque.map(x=>.55*x.finalizacao+.25*x.compostura+.20*x.decisao));
 const d=.7*g.reflexos+.3*g.posicionamento;
 // Limita impacto adicional porque as taxas coletivas já incluem força.
 return clamp(1+(a-d)/200,.82,1.18);
}
export function fatoresConversaoF3(estado,minuto){
 return {pro:fatorConversaoF3(estado.participantes,estado.oponentes,minuto),contra:fatorConversaoF3(estado.oponentes,estado.participantes,minuto)};
}
