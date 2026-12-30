// Universo compacto exclusivo do Treinador Express: setores agregados, não jogadores nominais.
import {rngExpress} from './motorAnual.js';
import {valorBaseOvr,fatorLiga,salarioMensalEuro} from '../../simulacao/economia.js';
import {perfilInstitucionalClube} from '../../treinador/perfilInstitucional.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const red=x=>Math.round(x*10)/10;
const dinheiro=x=>Math.max(0,Math.round(x));
const setores=['DEF','MEI','ATA'],pesos={DEF:9,MEI:7,ATA:6};
const media=s=>setores.reduce((n,k)=>n+s[k]*pesos[k],0)/22;
const limiteSetor=(v,base)=>red(clamp(v,Math.max(10,base-12),Math.min(99,base+12)));
const valor=(forca,liga)=>valorBaseOvr(forca)*fatorLiga(liga);
function inicial(c,seed){
 const rng=rngExpress(seed+'|estrutura|'+c.nome),setoresClube=Object.fromEntries(setores.map(k=>[k,limiteSetor(c.forca+(rng()-.5)*3,c.forca)]));
 const forca=red(media(setoresClube));
 return {base:c.forca,setores:setoresClube,forca,idadeMedia:red(24+rng()*5),caixa:dinheiro(valor(forca,c.liga)*22*.20),divida:0,diretoria:60,torcida:60,ultimoAno:null};
}
export function iniciarUniversoTecnicoExpress({clubes,seed,anterior=null}){
 const dados={};for(const c of clubes)dados[c.nome]=anterior?.clubes?.[c.nome]||inicial(c,seed);
 return {versao:1,ultimoAno:anterior?.ultimoAno??null,clubes:dados,edicoes:anterior?.edicoes||[]};
}
export function clubesUniversoTecnicoExpress(clubes,universo){
 return clubes.map(c=>{const d=universo?.clubes?.[c.nome];if(!d)return c;return {...c,forca:d.forca,ataque:red(.65*d.setores.ATA+.35*d.setores.MEI),defesa:red(.75*d.setores.DEF+.25*d.setores.MEI)};});
}
export function aplicarMomentoTecnicoExpress(clubes,fases){
 return clubes.map(c=>{const fase=Number.isFinite(fases[c.nome])?fases[c.nome]:0;return {...c,forca:clamp(c.forca+fase,10,99),ataque:clamp((c.ataque??c.forca)+fase,10,99),defesa:clamp((c.defesa??c.forca)+fase,10,99),motorTecnico:2};});
}
export function atualizarUniversoTecnicoExpress({universo,clubes,ranking,campeoes=[],divisoes={},ano,seed}){
 if(universo?.ultimoAno!=null&&universo.ultimoAno>=ano)return universo;
 const u=iniciarUniversoTecnicoExpress({clubes,seed,anterior:universo}),dados={},resultados=new Map(),titulos=new Map();
 for(const [liga,nomes] of Object.entries(ranking||{})){
  if(nomes.length<2)continue;
  const mapa=new Map(clubes.filter(c=>c.liga===liga).map(c=>[c.nome,c]));
  const ordem=nomes.filter(n=>mapa.has(n)).slice().sort((a,b)=>(u.clubes[b]?.forca??mapa.get(b).forca)-(u.clubes[a]?.forca??mapa.get(a).forca)||a.localeCompare(b));
  nomes.forEach((nome,i)=>{if(mapa.has(nome))resultados.set(nome,{pos:i+1,total:nomes.length,esperado:ordem.indexOf(nome)+1,liga});});
 }
 for(const t of campeoes){if(t.clube&&t.nome){if(!titulos.has(t.clube))titulos.set(t.clube,new Set());titulos.get(t.clube).add(t.nome);}}
 for(const c of clubes){
  const d=u.clubes[c.nome],r=resultados.get(c.nome),perfil=perfilInstitucionalClube(c.nome),rng=rngExpress(seed+'|economia|'+ano+'|'+c.nome);
  const delta=r?clamp((r.esperado-r.pos)/Math.max(1,r.total-1),-1,1):0,queda=r&&fatorLiga(divisoes[c.nome]||c.liga)<fatorLiga(c.liga);
  const pos=r?(r.total-r.pos)/(r.total-1):.5,tacas=titulos.get(c.nome)?.size||0;
  const escala=valor(d.forca,c.liga)*22,receitas=dinheiro(escala*(.225+.05*pos+.018*Math.min(tacas,4)));
  const folha=dinheiro(22*12*salarioMensalEuro({ovr:d.forca,liga:c.liga})),operacao=dinheiro(escala*.035),juros=dinheiro(d.divida*.04),resultado=receitas-folha-operacao-juros;
  const disponivel=d.caixa+resultado,credito=dinheiro(-disponivel),amortizacao=dinheiro(Math.min(d.divida,Math.max(0,resultado)*.3,Math.max(0,disponivel)*.4));
  const caixa=dinheiro(disponivel+credito-amortizacao),divida=d.divida+credito-amortizacao;
  const idade=red(clamp(d.idadeMedia+.65-(perfil.id==='formador'?.8:.5)+(rng()-.5)*.7,23,31));
  // Renovação anual agregada: potencial de base e declínio competem, com retorno à referência.
  const renovacao=idade>=29?-.45:idade<=25?.25:0,formacao=perfil.id==='formador'?.18:0;
  const s=Object.fromEntries(setores.map(k=>[k,limiteSetor(d.setores[k]+(d.base-d.setores[k])*.07+(rng()+rng()-1)*1.5+renovacao+formacao,d.base)]));
  const diretoria=red(clamp(d.diretoria*.72+60*.28+delta*24+(tacas?Math.min(tacas,3)*5:0)-(queda?16:0),0,100));
  const torcida=red(clamp(d.torcida*.75+60*.25+delta*18+Math.min(tacas,3)*6-(queda?12:0),0,100));
  dados[c.nome]={...d,setores:s,forca:red(media(s)),idadeMedia:idade,caixa,divida,diretoria,torcida,ultimoAno:ano,balanco:{ano,abertura:d.caixa,receitas,folha,operacao,juros,resultado,credito,amortizacao,compras:0,vendas:0},movimentos:[]};
 }
 // Mercado agregado: cada operação tem comprador e vendedor, caixa e melhoria por setor.
 // Uma operação por clube, sem criar nomes ou históricos de atletas inexistentes.
 const ativos=clubes.filter(c=>resultados.has(c.nome)),usados=new Set(),movimentos=[];
 const ordem=ativos.slice().sort((a,b)=>{const x=dados[a.nome],y=dados[b.nome];return (x.forca-Math.min(...Object.values(x.setores)))-(y.forca-Math.min(...Object.values(y.setores)));}).reverse();
 for(const c of ordem){
  const d=dados[c.nome];if(usados.has(c.nome)||d.divida>d.caixa||d.caixa<=0)continue;
  const k=setores.slice().sort((a,b)=>d.setores[a]-d.setores[b])[0],perfil=perfilInstitucionalClube(c.nome);
  const aptos=ativos.filter(x=>x.nome!==c.nome&&!usados.has(x.nome)&&dados[x.nome].setores[k]>=d.setores[k]+2&&dados[x.nome].setores[k]>=dados[x.nome].forca+.8&&Math.abs(dados[x.nome].forca-d.forca)<=10&&fatorLiga(divisoes[c.nome]||c.liga)>=fatorLiga(divisoes[x.nome]||x.liga)*.65);
  const vendedor=aptos.sort((a,b)=>dados[b.nome].setores[k]-dados[a.nome].setores[k]||a.nome.localeCompare(b.nome))[0];if(!vendedor)continue;
  const v=dados[vendedor.nome],taxa=dinheiro(valor(v.setores[k],c.liga)*.65);
  if(taxa<=0||taxa>d.caixa*(perfil.id==='economico'?.25:.45))continue;
  const melhoria=clamp((v.setores[k]-d.setores[k])/pesos[k],.2,1.2);
  d.setores[k]=limiteSetor(d.setores[k]+melhoria,d.base);v.setores[k]=limiteSetor(v.setores[k]-.45,v.base);
  d.forca=red(media(d.setores));v.forca=red(media(v.setores));
  d.caixa-=taxa;v.caixa+=taxa;d.balanco.compras+=taxa;v.balanco.vendas+=taxa;
  const m={ano,de:vendedor.nome,para:c.nome,setor:k,valor:taxa};movimentos.push(m);d.movimentos.push(m);v.movimentos.push(m);usados.add(c.nome);usados.add(vendedor.nome);
 }
 const edicao={ano,campeoes:campeoes.map(t=>({...t})),ranking:Object.fromEntries(Object.entries(ranking||{}).map(([k,v])=>[k,[...v]])),movimentos};
 return {...u,ultimoAno:ano,clubes:dados,edicoes:[...u.edicoes,edicao]};
}
export function avaliarDiretoriaExpress({clube,linha,esperado,acesso,titulos,dirAnterior=60,torcidaAnterior=60,estreia=false}){
 const total=Math.max(2,linha.jogos/2+1),delta=clamp((esperado-linha.posicao)/(total-1),-1,1),queda=acesso==='Rebaixamento',tacas=titulos.length;
 // Cair com um elenco que já era candidato ao rebaixamento pesa menos do que derrubar um time forte.
 const pesoQueda=esperado>total-5?.45:1;
 const diretoria=Math.round(clamp(dirAnterior*.75+60*.25+delta*34+(tacas?Math.min(tacas,3)*7:0)-(queda?25*pesoQueda:0),0,100));
 const torcida=Math.round(clamp(torcidaAnterior*.75+60*.25+delta*25+Math.min(tacas,3)*7-(queda?18*pesoQueda:0),0,100));
 const paciencia=perfilInstitucionalClube(clube.nome).paciencia;
 return {diretoria,torcida,demitido:total>=8&&diretoria<Math.round((estreia?20:32)/paciencia)};
}
