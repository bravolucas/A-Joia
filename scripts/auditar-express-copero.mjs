// Diagnóstico reproduzível: métricas do A JOIA, não estimativas do Copero.
// Uso: node scripts/auditar-express-copero.mjs [carreiras, padrão 72]
import {CLUBES,LIGAS,NACIONALIDADES,POSICOES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {writeFileSync} from 'node:fs';
const n=Number(process.argv[2]||72);
if(!Number.isInteger(n)||n<1||n>1000)throw Error('Informe entre 1 e 1000 carreiras.');
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2026,selecoes:NACIONALIDADES.map(p=>({nome:p.label,nac:p.id,forca:p.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[p.id]||'UEFA'}))};
const nacoes=['BRA','ENG','POR','ARG','JAP','FRA'],treinos=['equilibrio','evolucao','ataque','preservar'],estrategias=['lealdade','ascensao','minutos'];
const media=a=>a.length?+(a.reduce((s,x)=>s+x,0)/a.length).toFixed(3):null;
const quantil=(a,q)=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[Math.floor((b.length-1)*q)]:null};
const distribuicao=a=>Object.fromEntries([...new Set(a)].sort().map(k=>[k,a.filter(x=>x===k).length]));
const pct=(a,b)=>b?+(100*a/b).toFixed(2):null;
const carreiras=[];
for(let i=0;i<n;i++){
 // Variar fatores em velocidades diferentes para não associar país a estratégia.
 const estrategia=estrategias[i%3],treino=treinos[Math.floor(i/3)%4],nac=nacoes[Math.floor(i/12)%6],pos=POSICOES[(i+Math.floor(i/3)+Math.floor(i/12))%POSICOES.length].id;
 let s=criarCarreiraExpress({codigo:'auditoria-copero-v6-'+i,nome:'Atleta '+i,nac,posicao:pos},cat);
 const inicial=s.ofertas[Math.floor(i/5)%s.ofertas.length];s=avancarCarreiraExpress(s,{tipo:'clube',clube:inicial.clube},cat);
 const janelas=[],anos=[];
 for(let j=0;j<24;j++){
  const clube=CLUBES.find(c=>c.nome===s.clube);
  const anterior=s.perfil.ovr,idade=s.perfil.idade;
  s=avancarCarreiraExpress(s,{tipo:'simular',treino},cat);
  const t=s.temporadas.at(-1);
  if(s.etapa!=='resumo'||s.temporadas.length!==j+1||s.perfil.idade!==idade+1)throw Error('Transição inválida: '+i+'/'+j);
  anos.push({idade,ovrAnterior:anterior,ovr:s.perfil.ovr,clube:t.clube,liga:t.ligaId,forca:clube?.forca??null,jogos:t.jogos,gols:t.gols,assist:t.assist,nota:t.nota,titulos:(t.titulos||[]).map(x=>({tipo:x.tipo,nome:x.nome})),bolaOuro:t.premios.some(x=>x.nome==='Bola de Ouro'),lesao:!!t.lesao,acesso:t.acesso||null});
  s=avancarCarreiraExpress(s,{tipo:'continuar'},cat);
  if(j===23){if(s.etapa!=='fim')throw Error('Carreira não encerrada');break;}
  if(s.etapa!=='mercado')throw Error('Janela anual ausente: '+i+'/'+j);
  if(!s.ofertas.length)throw Error('Janela sem propostas: '+i+'/'+j);
  const ofertas=s.ofertas.map(o=>({clube:o.clube,forca:o.forca,liga:o.ligaId}));
  let destino=s.clube;
  if(estrategia==='ascensao'&&ofertas.length)destino=ofertas.reduce((a,b)=>b.forca>a.forca?b:a).clube;
  if(estrategia==='minutos'&&ofertas.length){const atual=CLUBES.find(c=>c.nome===s.clube);const melhor=ofertas.find(o=>Math.abs(o.forca-s.perfil.ovr+1)<Math.abs((atual?.forca??s.perfil.ovr)-s.perfil.ovr+1));if(melhor)destino=melhor.clube;}
  janelas.push({idade:s.perfil.idade,ovr:s.perfil.ovr,origem:s.clube,ligaOrigem:t.ligaId,ofertas,destino});
  s=avancarCarreiraExpress(s,{tipo:'clube',clube:destino},cat);
  if(s.clube!==destino||s.etapa!=='decisao')throw Error('Transferência inválida');
 }
 carreiras.push({codigo:s.perfil.codigo,nac,pos,estrategia,treino,classe:s.perfil.classe,potencial:s.perfil.potencial,pico:s.perfil.pico,inicial:inicial.clube,forcaInicial:inicial.forca,anos,janelas});
}
function resumir(cs){
 const anos=cs.flatMap(c=>c.anos),janelas=cs.flatMap(c=>c.janelas),titulos=cs.map(c=>c.anos.reduce((s,a)=>s+a.titulos.length,0)),bolas=cs.map(c=>c.anos.filter(a=>a.bolaOuro).length),picos=cs.map(c=>c.pico);
 const europeias=new Set(['inglaterra','espanha','italia','alemanha','franca','portugal','holanda','turquia']);
 const alternativas=new Set(['brasileirao','serieB','argentina','mls','arabia']);
 const auge=janelas.filter(j=>j.idade>=23&&j.idade<=30&&j.ovr>=80&&europeias.has(j.ligaOrigem));
 return {carreiras:cs.length,temporadas:anos.length,classes:distribuicao(cs.map(c=>c.classe)),pico:{media:media(picos),p10:quantil(picos,.1),mediana:quantil(picos,.5),p90:quantil(picos,.9),atingiram95:pct(picos.filter(x=>x>=95).length,cs.length)},titulos:{media:media(titulos),mediana:quantil(titulos,.5),p90:quantil(titulos,.9),semTitulos:pct(titulos.filter(x=>x===0).length,cs.length),porTipo:distribuicao(anos.flatMap(a=>a.titulos.map(t=>t.tipo)))},bolaOuro:{total:bolas.reduce((s,x)=>s+x,0),carreirasVencedoras:pct(bolas.filter(x=>x>0).length,cs.length),maximo:bolas.length?Math.max(...bolas):null},mercado:{janelas:janelas.length,semOfertas:janelas.filter(j=>!j.ofertas.length).length,quantidades:distribuicao(janelas.map(j=>j.ofertas.length)),transferencias:janelas.filter(j=>j.destino!==j.origem).length,augeEuropeuJanelas:auge.length,augeEuropeuComOfertaAlternativa:pct(auge.filter(j=>j.ofertas.some(o=>alternativas.has(o.liga))).length,auge.length)},idade:Array.from({length:24},(_,i)=>({idade:i+16,ovrMedio:media(anos.filter(a=>a.idade===i+16).map(a=>a.ovr)),jogosMedios:media(anos.filter(a=>a.idade===i+16).map(a=>a.jogos))}))};
}
const relatorio={versao:2,referencia:'https://copero.com.ar/juegos/simulador-carrera',origem:'simulação A JOIA; não contém medições do Copero',amostra:n,geral:resumir(carreiras),porEstrategia:Object.fromEntries(estrategias.map(k=>[k,resumir(carreiras.filter(c=>c.estrategia===k))])),porForcaInicial:Object.fromEntries([['baixa',c=>c.forcaInicial<65],['media',c=>c.forcaInicial>=65&&c.forcaInicial<80],['alta',c=>c.forcaInicial>=80]].map(([k,f])=>[k,resumir(carreiras.filter(f))])),carreiras};
const arquivo=process.env.AJOIA_RELATORIO_EXPRESS||'relatorio-express-copero.json';writeFileSync(arquivo,JSON.stringify(relatorio,null,2));console.log(JSON.stringify({...relatorio,carreiras:undefined},null,2));
