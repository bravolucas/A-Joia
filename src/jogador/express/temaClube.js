// Tema do painel Express: as cores do clube atual (ou da seleção, no banco) tingem a página.
// Só cores, calculadas uma vez por troca de clube; sem clube vale o azul do A JOIA (CSS).
import {uniformeDe} from '../../dados/uniformes.js';
import {uniformeSelecao} from '../../dados/uniformesSelecoes.js';
import {CLUBES_EXPRESS} from './catalogoExpress.js';

const rgb=h=>{const n=parseInt(h.slice(1),16);return [n>>16,n>>8&255,n&255];};
const hex=c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
const misturar=(a,b,p)=>{const x=rgb(a),y=rgb(b);return hex(x.map((v,i)=>v+(y[i]-v)*p));};
const luz=h=>{const [r,g,b]=rgb(h);return .299*r+.587*g+.114*b;};
const viva=h=>{const c=rgb(h);return Math.max(...c)-Math.min(...c)>45;};
const distancia=(a,b)=>{const x=rgb(a),y=rgb(b);return Math.hypot(...x.map((v,i)=>v-y[i]));};
const relativa=h=>{const [r,g,b]=rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4;});return .2126*r+.7152*g+.0722*b;};
export const contraste=(a,b)=>{const [x,y]=[relativa(a),relativa(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05);};
/** Texto escuro sobre cor clara (branco, amarelo), branco no resto. */
export const tintaSobre=h=>valida(h)&&luz(h)>150?'#14171b':'#ffffff';
const valida=c=>/^#[0-9a-f]{6}$/i.test(c||'');

/** As duas cores que identificam o time. Preto e branco conta como par, sem inventar cor. */
export function paletaDe({clube,nac}){
 const cor=clube?CLUBES_EXPRESS.find(c=>c.nome===clube)?.cor:null,u=nac?uniformeSelecao(nac):uniformeDe(clube,valida(cor)?cor:'#64748b');
 // Sem uniforme revisado a tabela devolve um verde genérico: nesse caso só vale a cor do cadastro.
 const camisa=(u.revisado?[u.base,u.secundaria,u.detalhe]:[]).filter(valida),todas=[cor,...camisa].filter(valida);
 const principal=todas.find(viva)&&(!valida(cor)||viva(cor))?todas.find(viva):todas[0]||'#64748b';
 const segunda=camisa.filter(c=>distancia(c,principal)>90).sort((a,b)=>(viva(principal)?viva(b)-viva(a):0)||distancia(b,principal)-distancia(a,principal))[0]||(luz(principal)>150?'#181b20':'#f4f3ed');
 return {principal,segunda};
}
/** Variáveis de cor do painel; {} deixa o tema padrão. */
export function temaDoClube(time){
 if(!time?.clube&&!time?.nac)return {};
 const {principal,segunda}=paletaDe(time),neutro=!viva(principal);
 // Amarelo e laranja viram lama em fundo escuro, e quem tem preto no uniforme pede fundo mais preto.
 const forca=neutro?.25:(1-.74*luz(principal)/255)*(luz(segunda)<60?.72:1),tom=(base,p)=>misturar(base,principal,p*forca);
 const painel=tom('#0b0c0e',.17),caixa=tom('#17191c',.25),item=tom('#1b1d21',.26);
 let destaque=neutro?'#f4f5f7':principal;for(let i=0;i<20&&contraste(destaque,item)<4.5;i++)destaque=misturar(destaque,'#ffffff',.12);
 return {'--pa-chao':tom('#060709',.13),'--pa-halo':misturar('#060709',principal,neutro?.1:.34*(1-.8*luz(principal)/255)),'--pa-painel':painel,'--pa-poco':tom('#08090b',.1),'--pa-caixa':caixa,'--pa-item':item,'--pa-fio':tom('#2c2f34',.5),'--pa-fio-forte':tom('#4a4e55',.6),
  '--pa-texto':'#b3b8bf','--pa-rotulo':'#a2a8b0','--pa-apagado':'#666c74','--pa-cristal':destaque,'--pa-clube':neutro&&luz(principal)<60?'#000000':principal,'--pa-clube2':segunda};
}
/** Time que veste a tela agora. No resumo final volta o azul do jogo: ali são todos os clubes. */
export function timeAtual(estado){
 if(!estado||estado.etapa==='fim')return null;
 if(estado.etapa!=='tecnico')return estado.clube?{clube:estado.clube}:null;
 const t=estado.tecnicoExpress;if(t.fase==='fim')return null;
 if(t.selecao)return {nac:t.selecao};if(t.clube)return {clube:t.clube};
 const a=t.temporadas.at(-1);// demitido agora: a cor fica até a próxima escolha
 return a?.ano===estado.ano-1?(a.nac?{nac:a.nac}:{clube:a.clube}):null;
}
