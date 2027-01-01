import {IDS_SUL_2027,LIGAS_SUL_2027} from '../../dados/ligasSul2027.js';
// Mercado anual independente: catálogo compartilhado, decisões e propostas leves.
import {rngExpress} from './motorAnual.js';
import {papelExpress} from './atleta.js';
const home={"BRA":["brasileirao","serieB"],"ARG":["argentina"],"ENG":["inglaterra","inglaterra2"],"ESP":["espanha","espanha2"],"ITA":["italia","italia2"],"ALE":["alemanha","alemanha2"],"FRA":["franca","franca2"],"POR":["portugal","portugal2"],"HOL":["holanda"],"TUR":["turquia"],"EUA":["mls"],"CAN":["mls"],"MEX":["mls"],"COL":["colombia","brasileirao","serieB","espanha2"],"URU":["uruguai","argentina","brasileirao"],"PAR":["paraguai","argentina","serieB"],"CHI":["chile","argentina","espanha2"],"ECU":["argentina","serieB"],"VEN":["venezuela","argentina"],"EQU":["equador","argentina","serieB"],"PER":["peru","argentina","serieB"],"BOL":["bolivia","argentina","serieB"],"JAP":["alemanha2","portugal2"],"COR":["alemanha2","portugal2"],"MAR":["franca","franca2"],"SNE":["franca","franca2"],"ALG":["franca","franca2"],"CMR":["franca","franca2"],"CSC":["franca","franca2"],"NIG":["franca2","portugal2"],"BEL":["holanda","franca2"],"SUI":["alemanha2","franca2"],"AUT":["alemanha2"],"DIN":["alemanha2","holanda"],"CRO":["italia2","alemanha2"],"ARS":["arabia"],"QAT":["arabia"],"EAU":["arabia"]};
const elite=new Set(["inglaterra","espanha","italia","alemanha","franca"]);
const europa=new Set(["inglaterra","espanha","italia","alemanha","franca","portugal","holanda","turquia","inglaterra2","espanha2","italia2","alemanha2","franca2","portugal2"]);
const alternativas=new Set([...IDS_SUL_2027,"brasileirao","serieB","argentina","mls","arabia"]);
function limitar(x,a,b){return Math.max(a,Math.min(b,x));}

const nacionalSul=Object.fromEntries(IDS_SUL_2027.map(id=>[LIGAS_SUL_2027[id].nac,id]));
export function mercadoOrigemExpress(nac,clubes){
 const local=nacionalSul[nac];
 // Mercados vizinhos só substituem a liga nacional quando ela não existe no save.
 if(local&&(!clubes||clubes.some(c=>c.liga===local)))return [local];
 return home[nac]||['portugal2','franca2','inglaterra2'];
}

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

function oferta(c,perfil,ligas,tipo){
 return {clube:c.nome,forca:c.forca,cor:c.cor,ligaId:c.liga,ligaNome:ligas[c.liga].nome,status:papelExpress(perfil.ovr,c.forca,perfil.idade).nome,tipo};
}

export function clubesIniciaisExpress({perfil,clubes,ligas}){
 const todos=catalogo(clubes,ligas),mercados=mercadoOrigemExpress(perfil.nac,clubes),rng=rngExpress(`${perfil.codigo}|base|express`);
 const local=Object.keys(LIGAS_SUL_2027).find(id=>LIGAS_SUL_2027[id].nac===perfil.nac);
 const nacionais=local?todos.filter(c=>c.liga===local):[];
 let pool=nacionais.length>=3?nacionais:todos.filter(c=>mercados.includes(c.liga));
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
 return escolhidos.map((c,i)=>oferta(c,perfil,ligas,nomes[i]));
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
 if(destino.liga===atual.liga)peso*=1.15;
 if(mercadoOrigemExpress(perfil.nac).includes(destino.liga))peso*=idade>=32?2.1:1.15;
 if(europa.has(atual.liga)&&alternativas.has(destino.liga)&&pedido!==destino.liga)peso*=auge?(elite.has(atual.liga)?.025:.06):idade>=32?1.05:.23;
 if(!europa.has(atual.liga)&&europa.has(destino.liga)&&idade<=28)peso*=1.6;
 if(elite.has(atual.liga)&&elite.has(destino.liga))peso*=1.4;
 if(pedido&&destino.liga===pedido)peso*=2.8;
 if(perfil.exClubes?.includes(destino.nome))peso*=.72;
 return peso;
}

/** Temporadas seguidas no clube atual, sem contar o período de empréstimo. */
export function anosNoClubeExpress(temporadas,clube){
 let n=0;for(const t of [...temporadas].reverse()){if(t.clube!==clube||t.emprestimo)break;n++;}
 return n;
}
/** O contrato garante as primeiras temporadas; depois, o clube decide ano a ano pelo que o atleta entrega. */
export function interesseRenovacaoExpress({perfil,atual,ultima,ano,anosNoClube=Infinity}){
 if(!atual)return false;
 if(anosNoClube<(perfil.idade>=33?2:3))return true;
 const diferenca=perfil.ovr-atual.forca;
 const nota=ultima?.nota??6.6, jogos=ultima?.jogos??0;
 const conquistas=(ultima?.titulos||[]).filter(t=>t.tipo!=='selecao').length;
 const interesse=limitar(.8+diferenca*.025+(nota-6.6)*.18+(jogos>=25?.12:0)+Math.min(.1,conquistas*.035)-(perfil.idade>=35?.16:0),.12,.98);
 return rngExpress(`${perfil.codigo}|${ano}|renovar-express`)()<interesse;
}

/** Empréstimos: clubes jogáveis em que o atleta teria espaço de verdade. */
export function ofertasEmprestimoExpress({perfil,atual,clubes,ligas,ano,recentes=[],fora=[],limite=3}){
 const rng=rngExpress(`${perfil.codigo}|${ano}|emprestimo-v1`),out=[],casa=mercadoOrigemExpress(perfil.nac,clubes);
 const expandido=clubes.some(c=>IDS_SUL_2027.includes(c.liga));
 const base=catalogo(clubes,ligas).filter(c=>c.nome!==atual.nome&&!fora.includes(c.nome)&&c.liga!=='arabia');
 let pool=base.filter(c=>c.forca>=perfil.ovr-7&&c.forca<=perfil.ovr+3);
 if(pool.length<limite)pool=[...base].sort((a,b)=>Math.abs(a.forca-perfil.ovr)-Math.abs(b.forca-perfil.ovr)||a.nome.localeCompare(b.nome)).slice(0,8);
 while(out.length<limite){
  const c=sortear(pool.filter(c=>!out.some(o=>o.clube===c.nome)),c=>{
   const local=casa.includes(c.liga);
   const distante=expandido&&europa.has(atual.liga)&&alternativas.has(c.liga)&&!local;
   return (c.liga===atual.liga?1.6:1)*(local?1.8:1)*(distante?.12:1)*(recentes.includes(c.nome)?.15:1);
  },rng);
  if(!c)break;out.push({...oferta(c,perfil,ligas,'Empréstimo'),emprestimo:true});
 }
 return out;
}

export function ofertasTransferenciaExpress({perfil,atual,clubes,ligas,ano,ultima={},pedido=null,recentes=[],limite=null,fluxoDireto=false}){
 if(fluxoDireto)return ofertasDiretasExpress({perfil,atual,clubes,ligas,ano,ultima,pedido,recentes,limite:limite??3});
 if(!atual||perfil.idade<17||perfil.idade>=40)return [];
 // Uma janela por ano, inclusive após transferência ou renovação. O desempenho
 // altera quantidade e qualidade das propostas, nunca a abertura do mercado.
 const rng=rngExpress(`${perfil.codigo}|${ano}|mercado-express`),todos=catalogo(clubes,ligas),diff=perfil.ovr-atual.forca;
 const atracao=limitar(.50+diff*.025+(ultima.nota??6.6)*.10-.66+(ultima.jogos>=25?.12:0)-(perfil.idade>=34?.12:0)+(pedido?.length?.10:0),.18,.92);
 const quantidade=limite??(1+Number(rng()<atracao)+Number(rng()<atracao*.60)),out=[],ligasUsadas=new Set(),recentesSet=new Set(recentes);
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
   ligasUsadas.add(c.liga);out.push(oferta(c,perfil,ligas,c.forca>=atual.forca+4?'Salto de carreira':c.forca<=atual.forca-4?'Mais espaço':'Novo desafio'));
 }
 return out;
}

// Mercado V3 do fluxo direto: força, nível da liga, rendimento e fase de carreira.
const primeiraEuropa=new Set([...elite,'portugal','holanda','turquia']);
const nivelProjeto=(clube,ligas)=>clube.forca+14*((ligas[clube.liga]?.mult??.65)-.65);
function momentoMercado(perfil,ultima,atual,ligas){
 const nota=ultima?.nota??6.5,jogos=ultima?.jogos??0;
 const titulos=(ultima?.titulos||[]).filter(t=>t.tipo!=='selecao').reduce((n,t)=>n+(t.tipo==='continental'?1.5:t.tipo==='liga'?1:.5),0);
 const subida=limitar((ultima?.ovrDepois??perfil.ovr)-(ultima?.ovrAntes??perfil.ovr),-6,6);
 const merito=limitar((nota-6.6)*2.4+(jogos>=30?1.5:jogos<12?-2:0)+Math.min(2,titulos)+subida*.3+(ultima?.acesso==='Acesso'?1:0),-5,6);
 const auge=perfil.idade>=23&&perfil.idade<=31&&perfil.ovr>=80&&primeiraEuropa.has(atual.liga)&&nota>=6.5&&jogos>=20;
 return {merito,auge,referencia:nivelProjeto(atual,ligas),nota,jogos};
}
export function ofertasDiretasExpress({perfil,atual,clubes,ligas,ano,ultima={},pedido=null,recentes=[],limite=3}){
 if(!atual||perfil.idade<17||perfil.idade>=40)return [];
 const {ovr,idade,potencial}=perfil,{merito,auge,referencia}=momentoMercado(perfil,ultima,atual,ligas);
 const rng=rngExpress(`${perfil.codigo}|${ano}|mercado-v3`);
 const jovem=idade<=22,veterano=idade>=32;
 const todos=catalogo(clubes,ligas).filter(c=>c.nome!==atual.nome);
 const limiteSuperior=ovr+(jovem?Math.min(13,6+Math.max(0,potencial-ovr)*.28):6)+Math.max(0,merito*.7);
 const limiteInferior=ovr-(veterano?18:idade>=29?12:9)+Math.max(0,merito*.4);
 const permitido=c=>{
  if(c.liga==='arabia'&&idade<27&&pedido!=='arabia')return false;
  if(c.forca>=90&&ovr<c.forca-6&&!(jovem&&potencial>=92&&ovr>=82))return false;
  // Jogador de elite em boa fase na Europa não recebe projeto de segunda divisão
  // nem retorna espontaneamente ao Brasil/MLS/Arábia no auge.
  if(auge&&(!primeiraEuropa.has(c.liga)||c.forca<ovr-10)&&c.liga!==pedido)return false;
  return true;
 };
 const seguros=todos.filter(permitido);
 const normais=seguros.filter(c=>c.forca>=limiteInferior&&c.forca<=limiteSuperior);
 const escolhidos=[],ligasUsadas=new Set(),recentesSet=new Set(recentes);
 const origem=mercadoOrigemExpress(perfil.nac,clubes);
 const alvo=ovr+(jovem?3:0)+merito*.7;
 const peso=(c,alvoProjeto)=>{
  const nivel=nivelProjeto(c,ligas);
  let w=Math.exp(-Math.abs(nivel-alvoProjeto)*.13);
  if(c.liga===atual.liga)w*=1.12;
  if(!europa.has(atual.liga)&&europa.has(c.liga)&&idade<=29)w*=1.5;
  if(europa.has(atual.liga)&&alternativas.has(c.liga)&&nacionalSul[perfil.nac]!==c.liga&&pedido!==c.liga)w*=veterano?1.4:.12;
  if(origem.includes(c.liga))w*=veterano?1.8:1.12;
  if(ligasUsadas.has(c.liga))w*=.24;
  if(recentesSet.has(c.nome))w*=.12;
  if(perfil.exClubes?.includes(c.nome))w*=veterano?.95:.65;
  if(pedido===c.liga)w*=3;
  return w;
 };
 const disponiveis=pool=>pool.filter(c=>!escolhidos.some(o=>o.clube===c.nome));
 const quantidade=limitar(Math.trunc(limite),0,3);
 for(let i=0;i<quantidade;i++){
  let pool=disponiveis(normais);
  // Primeira proposta: oportunidade de avanço quando desempenho e nível permitem.
  const salto=pool.filter(c=>nivelProjeto(c,ligas)>=referencia+2&&c.forca>=ovr-3);
  if(i===0&&merito>=1.5&&salto.length)pool=salto;
  if(i===1&&pool.length>0){
   const diferente=pool.filter(c=>!ligasUsadas.has(c.liga));
   if(diferente.length)pool=diferente;
  }
  // Catálogo reduzido em certos extremos de OVR: expandir por proximidade,
  // sem violar idade, acesso a gigantes ou proteção do auge europeu.
  if(!pool.length){
   const sobram=disponiveis(seguros);
   const distancia=c=>Math.max(0,limiteInferior-c.forca,c.forca-limiteSuperior);
   const minimo=sobram.reduce((n,c)=>Math.min(n,distancia(c)),Infinity);
   pool=sobram.filter(c=>distancia(c)<=minimo+3);
  }
  const c=sortear(pool,c=>peso(c,alvo+(i===0?3:i===2?-3:0)),rng);
  if(!c)break;
  const delta=nivelProjeto(c,ligas)-referencia;
  const tipo=delta>=3?'Salto de carreira':delta<=-4?'Mais espaço':'Novo desafio';
  escolhidos.push(oferta(c,perfil,ligas,tipo));ligasUsadas.add(c.liga);
 }
 return escolhidos;
}
