// Universo nacional agregado do Express, sem inventar atletas.
import {rngExpress} from './motorAnual.js';
import {copaMundoExpress} from './competicoes.js';
import {placarMotorTecnico} from '../../simulacao/motorPartidaTecnico.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const red=v=>Math.round(v*10)/10;
export function selecoesExpressV2(catalogo,anterior={},ano,seed){
 const lista=catalogo.filter(n=>n.nac&&n.nome&&Number.isFinite(n.forca));
 return lista.map(n=>{const velho=anterior[n.nac],r=rngExpress(seed+'|selecao|'+n.nac+'|'+ano),fase=velho?.ano===ano?velho.fase:red(clamp((velho?.fase||0)*.78+(r()+r()-1)*4,-9,9));return {...n,ano,fase,forca:clamp(n.forca+fase,10,99),motorTecnico:2};});
}
export function ofertasSelecaoTecnicoExpress({tecnico,selecoes,ano,seed}){
 if(tecnico.temporadas.length<2||tecnico.reputacao<65)return [];
 const rng=rngExpress(seed+'|vagas-selecoes|'+ano),atual=tecnico.selecao;
 return selecoes.filter(n=>n.nac!==atual&&n.forca<=tecnico.reputacao+12&&n.forca>=tecnico.reputacao-22)
 .filter(()=>rng()<(ano%4===3?.38:.12)).map(n=>({...n,nota:Math.abs(n.forca-tecnico.reputacao)+rng()*8}))
 .sort((a,b)=>a.nota-b.nota||a.nac.localeCompare(b.nac)).slice(0,2).map(({nac,nome,forca,confederacao})=>({nac,nome,forca,confederacao,motivo:'Interesse da federação na sua trajetória'}));
}
export function simularSelecoesTecnicoExpress({catalogo,anterior={},ano,seed,classificar,usuario=null,estilo='equilibrado'}){
 if(anterior.ultimoAno>=ano)return {mundo:anterior,card:null};
 const lista=selecoesExpressV2(catalogo,anterior.selecoes,ano,seed),mapa=Object.fromEntries(lista.map(n=>[n.nac,n]));
 let vagas=anterior.vagas||null,edicao=null,card=null,partidas=[];
 const eu=mapa[usuario];
 if(ano%4===1&&lista.length>=48)vagas={ano:ano+1,ids:classificar(lista,seed+'|vagas|'+(ano+1)).map(n=>n.nac)};
 if(ano%4===2&&lista.length>=48){
  const fixas=vagas?.ano===ano?vagas.ids.map(id=>mapa[id]).filter(Boolean):[];
  const equipes=(fixas.length===48?fixas:classificar(lista,seed+'|vagas|'+ano)).map(n=>n.nac===usuario?{...n,estilo}:n);
  if(equipes.length===48){const r=copaMundoExpress({equipes,semente:seed+'|copa|'+ano,usuario:eu?.nome,detalhar:true});edicao={ano,nome:r.nome,campeao:r.campeao,vice:r.vice,participantes:equipes.map(n=>n.nac)};if(eu&&equipes.some(n=>n.nac===usuario)){partidas=r.partidas.filter(p=>p.a===eu.nome||p.b===eu.nome);card={resultado:r.faseUsuario,campeao:r.campeao,vice:r.vice,competicao:r.nome,titulo:r.campeao===eu.nome};}else if(eu)card={resultado:'Não classificada',campeao:r.campeao,competicao:r.nome,titulo:false};}
 }
 if(eu&&!partidas.length){const rng=rngExpress(seed+'|amistosos|'+ano+'|'+usuario);const rivais=lista.filter(n=>n.nac!==usuario).map(n=>({...n,nota:Math.abs(n.forca-eu.forca)+rng()*15})).sort((a,b)=>a.nota-b.nota).slice(0,4);
 for(const r of rivais){const p=placarMotorTecnico({...eu,estilo},r,0,rng);partidas.push({a:eu.nome,b:r.nome,ga:p.pro,gb:p.contra});}
 card=card||{resultado:'Amistosos',competicao:'Amistosos internacionais',titulo:false};}
 if(eu&&card){const placares=partidas.map(p=>p.a===eu.nome?[p.ga,p.gb]:[p.gb,p.ga]),vitorias=placares.filter(([a,b])=>a>b).length,empates=placares.filter(([a,b])=>a===b).length;Object.assign(card,{nac:eu.nac,nome:eu.nome,forca:eu.forca,jogos:placares.length,vitorias,empates,derrotas:placares.length-vitorias-empates,golsPro:placares.reduce((n,p)=>n+p[0],0),golsContra:placares.reduce((n,p)=>n+p[1],0)});}
 return {mundo:{ultimoAno:ano,selecoes:mapa,vagas,edicoes:[...(anterior.edicoes||[]),...(edicao?[edicao]:[])]},card};
}
