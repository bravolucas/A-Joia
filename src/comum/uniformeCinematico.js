import {CAMISA_ERGUIDA_02} from './calibracaoModelo02.js';
import {CAMISA_ERGUIDA_03} from './calibracaoModelo03.js';
import {CAMISA_ERGUIDA_04} from './calibracaoModelo04.js';
import {CAMISA_ERGUIDA_05} from './calibracaoModelo05.js';
import {CAMISA_ERGUIDA_06} from './calibracaoModelo06.js';
import {CAMISA_ERGUIDA_07} from './calibracaoModelo07.js';
import {CAMISA_ERGUIDA_08} from './calibracaoModelo08.js';
import {CAMISA_ERGUIDA_09} from './calibracaoModelo09.js';
import {CAMISA_ERGUIDA_10} from './calibracaoModelo10.js';
const CAMISAS_ERGUIDAS_NOVAS=Object.freeze({'modelo-02':CAMISA_ERGUIDA_02,'modelo-03':CAMISA_ERGUIDA_03,'modelo-04':CAMISA_ERGUIDA_04,'modelo-05':CAMISA_ERGUIDA_05,'modelo-06':CAMISA_ERGUIDA_06,'modelo-07':CAMISA_ERGUIDA_07,'modelo-08':CAMISA_ERGUIDA_08,'modelo-09':CAMISA_ERGUIDA_09,'modelo-10':CAMISA_ERGUIDA_10});
const UNIFORME_COMPLETO_NOVO=new Set(['aplausos','corrida-comemoracao','derrota','determinacao','frustracao-maos-cabeca','gol-deslizando','jogador-neutro','mao-no-peito','silencio','vitoria-ajoelhado','vitoria']);
const REGIOES_ADICIONAIS=Object.freeze({"02/conducao-bola":[[185,130,580,545],[145,490,305,700]],"03/despedida-chuteiras":[[190,220,500,745]],"04/conducao-capitao":[[210,130,545,550],[175,475,360,645]],"05/conducao-capitao":[[155,145,470,560],[125,465,290,650]],"05/despedida-chuteiras":[[220,165,460,700]],"05/drible-lateral":[[180,135,575,550],[75,470,290,665]],"06/conducao-bola":[[195,145,565,560],[135,480,300,650]],"06/conducao-capitao":[[190,145,530,560],[145,460,290,660]],"06/despedida-chuteiras":[[205,155,440,700]],"06/drible-lateral":[[180,145,570,550],[90,470,280,660]],"06/reabilitacao":[[95,210,530,445],[100,540,420,735],[500,545,585,650]],"07/conducao-capitao":[[205,125,585,555],[120,460,330,650]],"07/reabilitacao":[[170,175,660,405],[110,535,420,690],[400,560,605,705]],"08/conducao-capitao":[[165,135,500,560],[120,475,295,650]],"09/conducao-capitao":[[200,140,540,560],[150,475,310,645]],"09/despedida-chuteiras":[[210,125,455,700]],"10/conducao-capitao":[[185,145,560,560],[130,485,310,650]],"10/despedida-chuteiras":[[210,145,470,750]],"10/reabilitacao":[[305,285,650,465],[520,585,650,690]],"10/treinador-prancheta":[[30,285,355,760],[355,300,440,435]]});
const PROTECOES_ADICIONAIS=Object.freeze({"02/conducao-bola":[245,625,420,768],"04/conducao-capitao":[205,645,345,768],"05/conducao-capitao":[215,650,350,768],"05/drible-lateral":[265,645,405,768],"06/conducao-bola":[290,640,425,768],"06/conducao-capitao":[225,645,355,768],"06/drible-lateral":[370,645,505,768],"07/conducao-capitao":[195,630,335,768],"08/conducao-capitao":[195,645,335,768],"09/conducao-capitao":[200,625,345,768],"10/conducao-capitao":[195,625,340,768]});
// Recolorir apenas tecido azul em poses conhecidas, sem filtrar o retrato inteiro.
// Coordenadas no acervo original de 720 × 768. Não são máscaras de escudo/número.
const CAMISAS={
 'vitoria':[245,125,485,345],
 'vitoria-ajoelhado':[230,170,505,465],
 'corrida-comemoracao':[255,130,460,380],
 'jogador-neutro':[245,120,460,335],
 'mao-no-peito':[245,120,460,335],
 'aplausos':[245,120,460,335],
 'determinacao':[230,120,460,335],
 'silencio':[240,120,460,335],
 'derrota':[240,105,455,335],
 'frustracao-maos-cabeca':[245,110,490,345],
 'gol-deslizando':[195,175,520,460],
 'conducao-bola':[220,120,465,350],
 'conducao-capitao':[245,120,490,350],
 'drible-lateral':[195,120,455,350]
};
const AGASALHOS=new Set(['saudacao-agasalho','treino-concentracao']);
export function roupaAdaptavel(id){return Object.hasOwn(CAMISAS,id)||AGASALHOS.has(id)||id==='apresentacao-camisa';}
export function tecidoAzul(r,g,b,a){return a>0&&b>32&&b-r>16&&b-g>8&&b>r*1.18&&b>g*1.09;}
function rgb(hex){if(!/^#[\da-f]{3}(?:[\da-f]{3})?$/i.test(hex||''))return null;const s=hex.slice(1),v=parseInt(s.length===3?s.split('').map(x=>x+x).join(''):s,16);return [v>>16&255,v>>8&255,v&255];}
const limitar=x=>Math.max(0,Math.min(255,Math.round(x)));
function dentro(x,y,rect){return x>=rect[0]&&x<=rect[2]&&y>=rect[1]&&y<=rect[3];}
const CAMISA_MAO=[205,180,450,440];
function corTecido(padrao,x,y){switch(padrao){
 case 'listras':return Math.floor(x*6)%2===1?'secundaria':'base';
 case 'horizontais':return Math.floor(y*5)%2===1?'secundaria':'base';
 case 'tricolor':return Math.floor(x*7)%3===1?'secundaria':Math.floor(x*7)%3===2?'detalhe':'base';
 case 'faixa':return y>.32&&y<.53?'secundaria':'base';
 case 'diagonal':return Math.abs(y-x)<.13?'secundaria':'base';
 case 'metades':return x>.5?'secundaria':'base';
 case 'central':return x>.33&&x<.67?'secundaria':'base';
 case 'xadrez':return (Math.floor(x*6)+Math.floor(y*6))%2?'secundaria':'base';
 default:return 'base';
}}
// Regiões exclusivas da identidade 01, medidas nos WebP reais.
// A camisa erguida inclui as mangas, mas não o agasalho atrás dela.
const CAMISA_ERGUIDA_01=[[276,358],[320,341],[396,323],[496,327],[553,347],[579,400],[613,498],[563,528],[575,730],[311,738],[306,514],[282,518],[246,487]];
const BOLAS_01={'conducao-bola':[344,708,61],'conducao-capitao':[348,611,58],'drible-lateral':[294,718,55]};
function dentroPoligono(x,y,p){let dentro=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)dentro=!dentro;}return dentro;}
function protegerBola(id,x,y){const b=BOLAS_01[id];return !!b&&Math.hypot(x-b[0],y-b[1])<=b[2];}
// O resultado é uma camada transparente somente nos pixels modificados.
export function camadaUniforme(pixels,width,height,id,u,calibracao){
 const out=new Uint8ClampedArray(pixels.length),base=rgb(u?.base),secundaria=rgb(u?.secundaria)||base,detalhe=rgb(u?.detalhe)||secundaria;
 if(!base||(calibracao?!calibracao.tecido:!roupaAdaptavel(id)))return out;
 const rect=calibracao?calibracao.tecido:id==='apresentacao-camisa'?CAMISA_MAO:CAMISAS[id];
 const poligonoNovo=CAMISAS_ERGUIDAS_NOVAS[calibracao?.modelo];
 const chaveExtra=calibracao?.modelo?.slice(-2)+"/"+id, extras=poligonoNovo?REGIOES_ADICIONAIS[chaveExtra]:null, protecao=extras?PROTECOES_ADICIONAIS[chaveExtra]:null;
 for(let i=0;i<pixels.length;i+=4){
  const r=pixels[i],g=pixels[i+1],b=pixels[i+2],a=pixels[i+3];
  if(!tecidoAzul(r,g,b,a))continue;
  const p=i/4,x=(p%width)*720/width,y=Math.floor(p/width)*768/height;
  const novo=calibracao?.modelo==='modelo-01';
  if(novo&&id==='apresentacao-camisa'&&!dentroPoligono(x,y,CAMISA_ERGUIDA_01))continue;
  if(!novo&&id==='apresentacao-camisa'&&!dentro(x,y,rect))continue;
  if(calibracao&&id==='reabilitacao'&&!extras&&!dentro(x,y,rect))continue;
  if(novo&&protegerBola(id,x,y))continue;
  if(poligonoNovo){
   if(!rect||(!UNIFORME_COMPLETO_NOVO.has(id)&&!dentro(x,y,rect)&&!extras?.some(r=>dentro(x,y,r))))continue;
   if(protecao&&dentro(x,y,protecao))continue;
   if(id==='apresentacao-camisa'&&!dentroPoligono(x,y,poligonoNovo))continue;
  }
  // Agasalho conserva tecido escuro; muda somente detalhes azuis saturados.
  const agasalho=novo&&['saudacao-agasalho','treinador-prancheta'].includes(id);
  if(agasalho&&(b<65||b-r<28||b-g<20))continue;
  const cor=agasalho?base:rect&&dentro(x,y,rect)?{base,secundaria,detalhe}[corTecido(u.padrao,(x-rect[0])/(rect[2]-rect[0]),(y-rect[1])/(rect[3]-rect[1]))]:base;
  // Retém as sombras e brilhos existentes no tecido; pele e cabelo ficam intactos.
  const luz=Math.max(.24,Math.min(1.42,(r*.2126+g*.7152+b*.0722)/57));
  for(let j=0;j<3;j++)out[i+j]=limitar(cor[j]*luz+(luz>1?(luz-1)*28:0));
  out[i+3]=a;
 }
 return out;
}
