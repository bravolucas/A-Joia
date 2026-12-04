// Mercado anual independente: catálogo compartilhado, decisões e propostas leves.
import {rngExpress} from './motorAnual.js';
import {papelExpress} from './atleta.js';
import {contratoExpress} from './contratos.js';
const home={"BRA":["brasileirao","serieB"],"ARG":["argentina"],"ENG":["inglaterra","inglaterra2"],"ESP":["espanha","espanha2"],"ITA":["italia","italia2"],"ALE":["alemanha","alemanha2"],"FRA":["franca","franca2"],"POR":["portugal","portugal2"],"HOL":["holanda"],"TUR":["turquia"],"EUA":["mls"],"CAN":["mls"],"MEX":["mls"],"COL":["brasileirao","serieB","espanha2"],"URU":["argentina","brasileirao"],"PAR":["argentina","serieB"],"CHI":["argentina","espanha2"],"ECU":["argentina","serieB"],"EQU":["argentina","serieB"],"PER":["argentina","serieB"],"BOL":["argentina","serieB"],"JAP":["alemanha2","portugal2"],"COR":["alemanha2","portugal2"],"MAR":["franca","franca2"],"SNE":["franca","franca2"],"ALG":["franca","franca2"],"CMR":["franca","franca2"],"CSC":["franca","franca2"],"NIG":["franca2","portugal2"],"BEL":["holanda","franca2"],"SUI":["alemanha2","franca2"],"AUT":["alemanha2"],"DIN":["alemanha2","holanda"],"CRO":["italia2","alemanha2"],"ARS":["arabia"],"QAT":["arabia"],"EAU":["arabia"]};
const elite=new Set(["inglaterra","espanha","italia","alemanha","franca"]);
const europa=new Set(["inglaterra","espanha","italia","alemanha","franca","portugal","holanda","turquia","inglaterra2","espanha2","italia2","alemanha2","franca2","portugal2"]);
const alternativas=new Set(["brasileirao","serieB","argentina","mls","arabia"]);
function limitar(x,a,b){return Math.max(a,Math.min(b,x));}

export function mercadoOrigemExpress(nac){return home[nac]||['portugal2','franca2','inglaterra2'];}

function catalogo(clubes,ligas){
 const vistos=new Set();
 return clubes.filter(c=>c.nome&&Number.isFinite(c.forca)&&c.forca>=10&&c.forca<=99&&ligas[c.liga]&&!ligas[c.liga].naoJogavel&&!vistos.has(c.nome)&&vistos.add(c.nome)).sort((a,b)=>a.nome.localeCompare(b.nome));
}

function sortear(pool,peso,rng){
 if(!pool.length)return null;
 const pesos=pool.map(c=>Math.max(0,peso(c))),total=pesos.reduce((a,b)=>a+b,0);
 if(!total)return null;
 let r=rng()*total;
 for(let i=0;i<pool.length;i++){r-=pesos[i];if(r<0)return pool[i];}
 return pool.at(-1);
}

function oferta(c,perfil,ligas,tipo,ano=2026){
 return {clube:c.nome,forca:c.forca,cor:c.cor,ligaId:c.liga,ligaNome:ligas[c.liga].nome,status:papelExpress(perfil.ovr,c.forca,perfil.idade).nome,tipo,duracao:contratoExpress({perfil,clube:c,ano}).duracao};
}

export function clubesIniciaisExpress({perfil,clubes,ligas,ano=2026}){
 const todos=catalogo(clubes,ligas),mercados=mercadoOrigemExpress(perfil.nac),rng=rngExpress(`${perfil.codigo}|base|express`);
 let pool=todos.filter(c=>mercados.includes(c.liga));
 if(pool.length<3)pool=[...pool,...todos.filter(c=>!mercados.includes(c.liga)&&['portugal2','franca2','inglaterra2'].includes(c.liga))];
 if(pool.length<3)pool=todos;
 if(pool.length<3)throw new Error('Express precisa de três clubes iniciais distintos.');
 pool=[...pool].sort((a,b)=>a.forca-b.forca||a.nome.localeCompare(b.nome));
 const n=pool.length,faixas=[pool.slice(0,Math.ceil(n/3)),pool.slice(Math.ceil(n/3),Math.ceil(2*n/3)),pool.slice(Math.ceil(2*n/3))];
 const nomes=['Espaço para jogar','Projeto de desenvolvimento','Desafio de alto nível'];
 const escolhidos=[];
 for(let i=0;i<3;i++){
 const op=sortear(faixas[i].filter(c=>!escolhidos.some(o=>o.nome===c.nome)),c=>1/(1+Math.abs(c.forca-(perfil.ovr+8+i*8))*.05),rng)||sortear(pool.filter(c=>!escolhidos.some(o=>o.nome===c.nome)),()=>1,rng);
 escolhidos.push(op);
 }
 return escolhidos.map((c,i)=>oferta(c,perfil,ligas,nomes[i],ano));
}

export function pesoTransferenciaExpress({perfil,atual,destino,ultima={},pedido=null}){
 const {ovr,idade,potencial}=perfil;
 if(atual.nome===destino.nome)return 0;
 const jovem=idade<=21,auge=idade>=23&&idade<=30&&ovr>=80&&(ultima.nota??7)>=6.5;
 const teto=ovr+(jovem?Math.min(12,5+Math.max(0,potencial-ovr)*.3):6)+(ultima.nota>=7.5?2:0);
 const piso=ovr-(idade>=32?18:idade>=29?13:10);
 if(destino.forca>teto||destino.forca<piso)return 0;
 if(destino.forca>=90&&ovr<destino.forca-6&&!(jovem&&potencial>=92&&ovr>=82))return 0;
 if(destino.liga==='arabia'&&idade<27&&pedido!=='arabia')return 0;
 let peso=Math.exp(-Math.abs(destino.forca-ovr-(jovem?2:0))*.12);
 const reputacao=perfil.reputacao??Math.round(ovr*.65),reconhecimento=limitar((reputacao-ovr*.65)/20,-.35,.5);
 if(destino.forca>atual.forca+3)peso*=1+reconhecimento;
 if(ultima.jogos<12&&destino.forca<atual.forca)peso*=1.25;
 if(destino.liga===atual.liga)peso*=1.15;
 if(mercadoOrigemExpress(perfil.nac).includes(destino.liga))peso*=idade>=32?2.1:1.15;
 if(europa.has(atual.liga)&&alternativas.has(destino.liga)&&pedido!==destino.liga)peso*=auge?(elite.has(atual.liga)?.025:.06):idade>=32?1.05:.23;
 if(!europa.has(atual.liga)&&europa.has(destino.liga)&&idade<=28)peso*=1.6;
 if(elite.has(atual.liga)&&elite.has(destino.liga))peso*=1.4;
 if(pedido&&destino.liga===pedido)peso*=2.8;
 if(perfil.exClubes?.includes(destino.nome))peso*=.72;
 return peso;
}

export function ofertasTransferenciaExpress({perfil,atual,clubes,ligas,ano,ultima={},pedido=null,recentes=[]}){
 if(!atual||perfil.idade<17||perfil.idade>=40)return [];
 // Uma janela por ano, inclusive após transferência ou renovação. O desempenho
 // altera quantidade e qualidade das propostas, nunca a abertura do mercado.
 const rng=rngExpress(`${perfil.codigo}|${ano}|mercado-express`),todos=catalogo(clubes,ligas),diff=perfil.ovr-atual.forca;
 const atracao=limitar(.50+diff*.025+(ultima.nota??6.6)*.10-.66+(ultima.jogos>=25?.12:0)-(perfil.idade>=34?.12:0)+(pedido?.length?.10:0),.18,.92);
 const quantidade=1+Number(rng()<atracao)+Number(rng()<atracao*.60),out=[],ligasUsadas=new Set(),recentesSet=new Set(recentes);
 const peso=c=>pesoTransferenciaExpress({perfil,atual,destino:c,ultima,pedido});
 let elegiveis=todos.filter(c=>peso(c)>0);
 let reserva=false;
 // Se a faixa normal estiver vazia (ex.: veterano de OVR muito baixo),
 // procurar somente os clubes jogáveis mais próximos do nível, preservando
 // as restrições de idade na Arábia e o acesso aos gigantes.
 if(!elegiveis.length){
   const pool=todos.filter(c=>c.nome!==atual.nome&&(c.liga!=='arabia'||perfil.idade>=27||pedido==='arabia')&&(c.forca<90||perfil.ovr>=c.forca-6));
   const menor=pool.reduce((v,c)=>Math.min(v,Math.abs(c.forca-perfil.ovr)),Infinity);
   elegiveis=pool.filter(c=>Math.abs(c.forca-perfil.ovr)<=menor+2&&Math.abs(c.forca-perfil.ovr)<=16);
   reserva=true;
 }
 for(let i=0;i<quantidade;i++){
   const pool=elegiveis.filter(c=>!out.some(o=>o.clube===c.nome));
   const c=sortear(pool,c=>(reserva?Math.exp(-Math.abs(c.forca-perfil.ovr)*.12):peso(c))*(ligasUsadas.has(c.liga)&&c.liga!==pedido?.40:1)*(recentesSet.has(c.nome)?.22:1),rng);
   if(!c)break;
   ligasUsadas.add(c.liga);out.push(oferta(c,perfil,ligas,c.forca>=atual.forca+4?'Salto de carreira':c.forca<=atual.forca-4?'Mais espaço':'Novo desafio',ano));
 }
 return out;
}

// Empréstimo de uma temporada: oportunidade real de minutos para jovens sob contrato.
// Separado das ofertas definitivas para não confundir os dois tipos de transferência.
export function ofertaEmprestimoExpress({perfil,atual,clubes,ligas,ano,ultima={},contrato}){
 if(!atual||!contrato||contrato.clube!==atual.nome||contrato.fim<ano+2||perfil.idade>24||perfil.idade<17)return null;
 const papel=papelExpress(perfil.ovr,atual.forca,perfil.idade);
 if(papel.share>=.60&&(ultima.jogos??45)>=20)return null;
 const rng=rngExpress(perfil.codigo+'|'+ano+'|emprestimo');
 const elegiveis=catalogo(clubes,ligas).filter(c=>c.nome!==atual.nome&&c.forca<=atual.forca-4&&c.forca>=perfil.ovr-12&&papelExpress(perfil.ovr,c.forca,perfil.idade).share>=papel.share+.15&&(c.liga!=='arabia'||perfil.idade>=27));
 const c=sortear(elegiveis,c=>Math.exp(-Math.abs(c.forca-perfil.ovr)*.12)*(c.liga===atual.liga?2:1)*(mercadoOrigemExpress(perfil.nac).includes(c.liga)?1.3:1),rng);
 return c?{...oferta(c,perfil,ligas,'Empréstimo',ano),duracao:1,tipoVinculo:'emprestimo'}:null;
}
