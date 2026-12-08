// Calendário internacional compacto, próprio do jogador Express.
// Não reproduz datas oficiais, qualificações ou regulamentos futuros.
import {rngExpress} from './motorAnual.js';
import {convocacaoExpress,gruposExpress,copaNacionalExpress} from './competicoes.js';
const calendarios={UEFA:['Eurocopa',0,24],CONMEBOL:['Copa América',0,16],CAF:['Copa Africana de Nações',3,24],AFC:['Copa da Ásia',3,24],CONCACAF:['Copa Ouro',1,16],OFC:['Copa das Nações da Oceania',0,8]};
const fase=n=>({32:'16 avos',16:'Oitavas de final',8:'Quartas de final',4:'Semifinal',2:'Final'})[n]||n;
export function selecaoComplementarExpress({ano,perfil,selecao,catalogo=[],ultima={},semente,mundial=null}){
 if(!selecao)return null;
 const regra=calendarios[selecao.confederacao],edicao=regra&&ano%4===regra[1];
 const nome=edicao?regra[0]:'Amistosos internacionais';
 // Não duplicar jogos internacionais numa temporada de Copa do Mundo.
 if(mundial?.convocado)return null;
 const convocado=convocacaoExpress({perfil,forcaSelecao:selecao.forca,ultima,semente:semente+'|'+nome});
 if(!convocado)return {nome,convocado:false,titulo:false,resultado:null};
 const lista=[...new Map(catalogo.filter(n=>n.nome&&Number.isFinite(n.forca)&&n.forca>=10&&n.forca<=99).map(n=>[n.nome,n])).values()].sort((a,b)=>a.nome.localeCompare(b.nome));
 if(edicao){
  const rng=rngExpress(semente+'|classificacao|'+nome),pool=lista.filter(n=>n.confederacao===selecao.confederacao).map(n=>({...n,nota:n.forca+rng()*18})).sort((a,b)=>b.nota-a.nota);
  const equipes=pool.slice(0,regra[2]);
  if(equipes.length>=2&&equipes.some(n=>n.nome===selecao.nome)){
   const args={equipes,semente:semente+'|torneio|'+nome,usuario:selecao.nome,nome};
   const r=equipes.length===24?gruposExpress({...args,terceiros:4}):[8,16,32].includes(equipes.length)?gruposExpress(args):copaNacionalExpress(args);
   return {nome,convocado:true,classificada:true,titulo:r.campeao===selecao.nome,campeao:r.campeao,vice:r.vice,resultado:fase(r.faseUsuario),usuario:r.usuario};
  }
  if(equipes.length>=2)return {nome,convocado:false,classificada:false,titulo:false,resultado:'Não classificada'};
 }
 const rng=rngExpress(semente+'|amistosos'),rivais=lista.filter(n=>n.nome!==selecao.nome).map(n=>({...n,nota:Math.abs(n.forca-selecao.forca)+rng()*24})).sort((a,b)=>a.nota-b.nota).slice(0,4);
 if(!rivais.length)return null;
 const poisson=lambda=>{let p=1,n=0;do{n++;p*=rng()}while(p>Math.exp(-lambda));return n-1;};
 const usuario={jogos:rivais.length,golsPro:0,golsContra:0,cleanSheets:0};
 for(const rival of rivais){const delta=(selecao.forca-rival.forca)*.025,gp=poisson(1.3*Math.exp(delta)),gc=poisson(1.3*Math.exp(-delta));usuario.golsPro+=gp;usuario.golsContra+=gc;usuario.cleanSheets+=Number(gc===0);}
 return {nome:'Amistosos internacionais',convocado:true,titulo:false,resultado:'Amistosos',usuario};
}
