import {decisaoCopa,tabelaCopa} from '../treinador/copasEscolha.js';

/* Leitura de uma campanha já salva para a tela de competições.
   Nada aqui sorteia, simula ou altera a campanha. */
const SELECOES=['copaMundo','continentalSelecao'];
const FASES={8:'Oitavas de final',4:'Quartas de final',2:'Semifinal',1:'Final'};
const BRONZE='Disputa do terceiro lugar';
const redesenhaCadaFase=c=>['copa','estadual'].includes(c.tipo);

/** Zonas do regulamento que o motor realmente aplica ao fim da primeira fase. */
function regraZonas(c){
 if(c.formato==='liga')return {de:p=>p<=8?'a':p<=24?'b':'',legenda:[['a','Oitavas de final'],['b','Playoff']]};
 if(c.regulamento==='paulista-a1')return {de:p=>p<=8?'a':p>=15?'c':'',legenda:[['a','Quartas de final'],['c','Rebaixamento']]};
 if(c.formato==='estadual')return {de:p=>p<=4?'a':'',legenda:[['a','Semifinal']]};
 if(c.formato==='copa48')return {de:p=>p<=2?'a':p===3?'b':'',legenda:[['a','Avança'],['b','Oito melhores terceiros avançam']]};
 if(!c.selecao&&!SELECOES.includes(c.tipo)){
  if(/Libertadores/i.test(c.nome))return {de:p=>p<=2?'a':p===3?'b':'',legenda:[['a','Oitavas de final'],['b','Playoff da Sul-Americana']]};
  if(/Sul-Americana/i.test(c.nome))return {de:p=>p===1?'a':p===2?'b':'',legenda:[['a','Oitavas de final'],['b','Playoff']]};
 }
 return {de:p=>p<=2?'a':'',legenda:[['a','Avança']]};
}
function tabelas(c){
 const times=c.times||[];
 if(!c.classificacao?.length&&!times.length&&!c.grupos?.length)return [];
 const minha=c.classificacao?.length?c.classificacao:times.length?tabelaCopa(c,times,c.jogosLiga||[]):[];
 const lista=[];
 if(minha.length)lista.push({titulo:c.letraGrupo?`Grupo ${c.letraGrupo}`:'Classificação',linhas:minha});
 if(c.grupos?.length>1)for(const g of c.grupos){if(!lista.length||g.grupo!==lista[0].titulo)lista.push({titulo:g.grupo,linhas:g.classificacao});}
 else for(const g of c.gruposSorteados||[])if(c.letraGrupo&&g.letra!==c.letraGrupo)
  lista.push({titulo:`Grupo ${g.letra}`,linhas:tabelaCopa(c,g.times.map(nome=>({nome})),c.jogosOutrosGrupos?.[g.letra]||[])});
 return lista;
}
/** Ordena cada fase pelos confrontos que alimentaram a seguinte, para a chave ser lida da esquerda para a direita. */
function alinhar(colunas){
 for(let i=colunas.length-1;i>0;i--){
  const resto=[...colunas[i-1].jogos],ordem=[];
  for(const g of colunas[i].jogos)for(const t of g.times){const k=resto.findIndex(x=>x.vencedor&&x.vencedor===t);if(k>=0)ordem.push(...resto.splice(k,1));}
  colunas[i-1].ligada=!resto.length&&colunas[i-1].jogos.length===2*colunas[i].jogos.length;
  colunas[i-1].jogos=[...ordem,...resto];
 }
}
function chave(c){
 const fases=(c.fases||[]).filter(f=>f.fase!==BRONZE).map(f=>({fase:f.fase,jogos:f.jogos.map(j=>({times:[j.casa,j.fora],jogo:j,vencedor:j.vencedor}))}));
 const fora=new Set(c.eliminados||[]),d=c.fase==='mata'?decisaoCopa(c):null;
 let pares=c.fase==='mata'&&c.quadroMata?.length&&!c.quadroMata.flat().some(n=>fora.has(n))?c.quadroMata:null;
 if(!pares&&c.fase==='mata'&&!redesenhaCadaFase(c)&&c.pendenteIA?.ordem?.length>1){
  const o=c.pendenteIA.ordem;pares=Array.from({length:Math.ceil(o.length/2)},(_,i)=>[o[2*i],o[2*i+1]??null]);
 }
 if(pares)fases.push({fase:d?.fase||(c.pendenteIA?.playoff||c.playoff&&c.tamanho===32?'Playoff de acesso às oitavas':FASES[pares.length])||'Próxima fase',atual:true,
  jogos:pares.map(times=>({times,ida:d?.idaAnterior&&times.includes(c.usuario)?d.idaAnterior:null}))});
 const colunas=fases.filter(f=>f.jogos.length<=8),anteriores=fases.filter(f=>f.jogos.length>8);
 const ultima=fases.at(-1);
 // Fases que ainda faltam: o tamanho é conhecido, os clubes não.
 if(ultima&&c.fase==='mata'&&!c.roteiroMundial&&!c.preContinental){
  let n=/playoff/i.test(ultima.fase)?8:Math.min(8,Math.floor(ultima.jogos.length/2));
  for(;n>=1;n=Math.floor(n/2))colunas.push({fase:FASES[n]||'Próxima fase',futura:true,jogos:Array.from({length:n},()=>({times:[null,null]}))});
 }
 alinhar(colunas);
 colunas.forEach((f,i)=>{const prox=colunas[i+1];if(prox?.futura)f.ligada=!redesenhaCadaFase(c)&&f.jogos.length===2*prox.jogos.length;});
 return {colunas,anteriores,bronze:(c.fases||[]).find(f=>f.fase===BRONZE)?.jogos[0]||null};
}
function situacao(c,tabs){
 if(c.fase==='fim'||/^Eliminado|lugar$|na fase de grupos$/.test(c.faseUsuario||''))return c.faseUsuario;
 if(c.fase==='mata')return decisaoCopa(c)?.fase||'Mata-mata';
 const eu=tabs[0]?.linhas.find(x=>x.nome===c.usuario);
 if(!eu?.jogos)return 'Ainda não começou';
 return `${eu.posicao}º ${c.letraGrupo?`no grupo ${c.letraGrupo}`:'na classificação'}`;
}
function jogosDoClube(c){
 return (c.jogosUsuario||[]).map(j=>{
  const emCasa=j.casa===c.usuario,pro=emCasa?j.golsCasa:j.golsFora,contra=emCasa?j.golsFora:j.golsCasa;
  return {fase:j.rodada?`${j.fase} · ${j.rodada}ª rodada`:j.fase,partidas:j.partidas?.length?j.partidas:[j],agregado:j.partidas?.length>1?j:null,penaltis:!!j.penaltis,
   resultado:j.penaltis?(j.vencedor===c.usuario?'V':'D'):pro>contra?'V':pro<contra?'D':'E'};
 }).reverse();
}
export function quadroCompeticao(c){
 const tabs=tabelas(c),mata=chave(c),zonas=regraZonas(c);
 return {nome:c.nome,tipo:c.tipo,usuario:c.usuario,entidade:SELECOES.includes(c.tipo)?'selecao':'clube',situacao:situacao(c,tabs),
  campeao:c.campeao||null,tabelas:tabs,zonas,...mata,jogos:jogosDoClube(c)};
}
/** Competições do clube na temporada; as que correm sem ele ficam de fora. */
export const competicoesDoClube=copas=>(copas||[]).filter(c=>c?.nome&&!c.externaSulHistoria);
