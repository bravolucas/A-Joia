// H14/H15 — projeção de notas H6, somente leitura. Nunca recalcula prêmios.
import {ORIGEM_NOTA_H6} from './notaPartida.js';
const txt=x=>typeof x==='string'&&x.trim().length>0;
const inteiro=x=>Number.isSafeInteger(x)&&x>=0;
const arredondar=x=>Math.round(x*100)/100;
const notaValida=f=>f?.jogou===true&&inteiro(f.minutos)&&f.minutos>=15&&
 f.origemNota===ORIGEM_NOTA_H6&&Number.isFinite(f.nota)&&f.nota>=3&&f.nota<=10;
function resumoPartidas(ps){
 const fichas=ps.filter(j=>j.ficha);
 const elegiveis=fichas.filter(j=>j.ficha.jogou===true&&j.ficha.minutos>=15);
 const avaliadas=elegiveis.filter(j=>notaValida(j.ficha));
 const somaNotas=avaliadas.reduce((s,j)=>s+j.ficha.nota,0);
 return {partidas:ps.length,fichas:fichas.length,elegiveis:elegiveis.length,
  avaliadas:avaliadas.length,somaNotas:arredondar(somaNotas),
  media:avaliadas.length?arredondar(somaNotas/avaliadas.length):null,
  completa:fichas.length===ps.length&&avaliadas.length===elegiveis.length};
}
export function projetarNotasTemporadaH14(t,atletaId){
 const h=t?.livroH6,p=h?.perfilProducao;
 if(!txt(atletaId)||h?.versao!==1||h.conflito===true||
 p?.modo!=='ativo'||p.avaliacao!==1||h.atletaId!==atletaId||
 p.atletaId!==atletaId||h.ano!==t.ano||p.ano!==t.ano||
 h.clube!==t.clube||p.clube!==t.clube||p.posicao!==t.posicao||
 !Array.isArray(h.partidas)||!h.partidas.length)return null;
 const vistos=new Set(),grupos=new Map();
 for(const j of h.partidas){
  if(!j||!txt(j.id)||vistos.has(j.id)||!txt(j.competicao)||
   !txt(j.casa)||!txt(j.fora)||j.casa===j.fora||
   ![j.casa,j.fora].includes(t.clube)||![90,120].includes(j.duracao)||
   !inteiro(j.golsCasa)||!inteiro(j.golsFora))return null;
  vistos.add(j.id);
  const f=j.ficha;
  if(f!==null&&f!==undefined&&
   (typeof f.jogou!=='boolean'||!inteiro(f.minutos)||f.minutos>j.duracao||
    !inteiro(f.gols)||!inteiro(f.assistencias)||
    f.jogou!==(f.minutos>0)||(!f.jogou&&(f.gols!==0||f.assistencias!==0))||
    f.gols+f.assistencias>(j.casa===t.clube?j.golsCasa:j.golsFora)))return null;
  if(!grupos.has(j.competicao))grupos.set(j.competicao,[]);
  grupos.get(j.competicao).push(j);
 }
 const total=resumoPartidas(h.partidas);
 const a=t.conciliacaoEstatisticasH6;
 const arquivosConciliados=a?.versao===1&&a.aplicado===true&&
 a.partidas===h.partidas.length&&Array.isArray(a.problemas)&&a.problemas.length===0;
 const notaAnualCorresponde=arquivosConciliados&&a.notaAplicada===true&&
 t.origemNota===ORIGEM_NOTA_H6&&Number.isFinite(t.nota)&&
 total.completa&&total.avaliadas>0?
 Math.abs(t.nota-total.media)<.011:null;
 return {...total,arquivosConciliados,notaAnualCorresponde,
  competicoes:[...grupos].map(([id,partidas])=>({
   id,nome:id==='liga'?(t.ligaNome||'Liga nacional'):id,
   ...resumoPartidas(partidas)
  })),
  escopo:'Notas simuladas de fichas individuais H6. Amostras incompletas não substituem a nota anual.'};
}
export function acumularNotasCarreiraH14(temporadas,duplicados=[]){
 if(!Array.isArray(temporadas))return null;
 const contagem=new Map();
 for(const t of temporadas)if(Number.isInteger(t?.ano))contagem.set(t.ano,(contagem.get(t.ano)||0)+1);
 const excluidos=new Set([...duplicados,...[...contagem].filter(([,q])=>q>1).map(([ano])=>ano)]);
 const unicas=temporadas.filter(t=>Number.isInteger(t?.ano)&&!excluidos.has(t.ano));
 const amostras=unicas.filter(t=>t.notasH14?.avaliadas>0);
 if(!amostras.length)return null;
 const somar=k=>amostras.reduce((s,t)=>s+t.notasH14[k],0);
 const somaNotas=somar('somaNotas'),avaliadas=somar('avaliadas');
 return {versao:1,temporadas:amostras.length,temporadasRegistradas:contagem.size,
  temporadasConciliadas:amostras.filter(t=>t.notasH14.arquivosConciliados&&t.notasH14.completa).length,
  fichas:somar('fichas'),elegiveis:somar('elegiveis'),avaliadas,
  media:avaliadas?arredondar(somaNotas/avaliadas):null,
  anosExcluidos:[...excluidos].sort((a,b)=>a-b),
  completa:excluidos.size===0&&amostras.length===unicas.length&&
   amostras.every(t=>t.notasH14.arquivosConciliados&&t.notasH14.completa),
  escopo:'Média ponderada pelas partidas avaliadas; exclui anos duplicados e fichas não registradas.'};
}
