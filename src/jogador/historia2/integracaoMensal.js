// H4/H5/H6: derivar janelas exclusivamente das rodadas independentes da liga.
// Não conta copa/seleção como liga, não presume jogos ausentes nem concede OVR.
// A agenda usa meses decimais; Europa começa em coordenadas negativas.
import {criarLivroH4,registrarMesH4,projetarEvolucaoH4} from './desenvolvimento.js';
import {janelaH4DeH6} from './participacao.js';
const arr=x=>Array.isArray(x)?x:[];
const txt=x=>typeof x==='string'&&x.trim()?x:null;
const int=x=>Number.isSafeInteger(x);
export function iniciarBaseMensalH4(c,card,{optIn=false}={}){
 if(optIn!==true||!card?.livroH6||Object.hasOwn(card,'baseMensalH4'))return card;
 const base=criarLivroH4(c);
 if(!base||base.id!==card.livroH6.atletaId||base.ano!==card.ano)return card;
 return {...card,baseMensalH4:base};
}
export function observarLigaH4(card){
 const b=card?.baseMensalH4,l=card?.ligaPropria,h=card?.livroH6;
 if(b?.versao!==1||!h||h.versao!==1||h.conflito||b.id!==h.atletaId||b.ano!==h.ano||h.ano!==card.ano||h.clube!==card.clube||!txt(l?.liga)||!Array.isArray(l.rodadas)||!l.rodadas.length||!int(l.indice)||l.indice<0||l.indice>l.rodadas.length)return null;
 const rodadas=l.rodadas;
 if(rodadas.some((r,i)=>!int(r?.rodada)||!Number.isFinite(r.data)||!txt(r.adversario)||typeof r.casa!=='boolean'||i>0&&r.data<rodadas[i-1].data)||new Set(rodadas.map(r=>r.rodada)).size!==rodadas.length)return null;
 const primeiro=Math.floor(rodadas[0].data),ultimo=Math.floor(rodadas.at(-1).data);
 if(ultimo-primeiro>=12)return null;
 const liga=arr(h.partidas).filter(p=>p.competicao==='liga'),ids=new Map(liga.map(p=>[p.id,p]));
 if(ids.size!==liga.length)return null;
 const esperadas=new Set(rodadas.slice(0,l.indice).map(r=>JSON.stringify([card.ano,'liga','liga|'+l.liga+'|'+r.rodada])));
 if(liga.some(p=>!esperadas.has(p.id)))return null;
 // Revalidar adversário, mando e data por chave de rodada, não apenas quantidade.
 const registros=[];
 for(let i=0;i<l.indice;i++){
  const r=rodadas[i],id=JSON.stringify([card.ano,'liga','liga|'+l.liga+'|'+r.rodada]),p=ids.get(id);
  if(!p)continue;
  if(p.data!==r.data||p.casa!==(r.casa?card.clube:r.adversario)||p.fora!==(r.casa?r.adversario:card.clube))return null;
  registros.push(p);
 }
 let livro={...b,meses:[]};const janelas=[];
 for(let m=primeiro;m<=ultimo;m++){
  const agenda=rodadas.map((r,i)=>({...r,i})).filter(r=>Math.floor(r.data)===m);
  if(!agenda.length)continue;
  const fechada=agenda.every(r=>r.i<l.indice);
  const partidas=registros.filter(p=>Math.floor(p.data)===m);
  const janela=janelaH4DeH6({...h,partidas:registros},{mes:m-primeiro+1,desde:m,ate:m+1,encerrada:fechada,totalEsperado:agenda.length});
  if(janela)livro=registrarMesH4(livro,janela);
  janelas.push({mes:m-primeiro+1,data:m,ano:card.ano+(m<=0?-1:Math.floor((m-1)/12)),mesCalendario:((m-1)%12+12)%12+1,fechada,esperados:agenda.length,registrados:partidas.length,fichas:partidas.filter(p=>p.ficha).length,aceita:!!janela});
 }
 const fichas=registros.filter(p=>p.ficha);
 return {escopo:'somente liga',janelas,projecao:projetarEvolucaoH4(livro),rodadasConcluidas:l.indice,rodadasRegistradas:registros.length,
  jogos:fichas.length?fichas.filter(p=>p.ficha.jogou).length:null,titularidades:fichas.length&&fichas.every(p=>p.ficha.titular!==null)?fichas.filter(p=>p.ficha.titular).length:null,
  minutos:fichas.length?fichas.reduce((n,p)=>n+p.ficha.minutos,0):null,observados:fichas.reduce((n,p)=>n+p.duracao,0)};
}
