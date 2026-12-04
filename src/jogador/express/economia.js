// Economia fictícia do Express: valores em euros, sem vínculo com salários reais.
import {legadoClubesExpress} from './mundo.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function valorMercadoExpress(p){
 const ovr=clamp(p.ovr??50,40,99),idade=p.idade??16;
 const idadeFator=idade<=24?1.15:idade<=29?1:idade<=33?.65:idade<=36?.32:.12;
 return Math.round(clamp(180000*Math.exp((ovr-50)*.15)*idadeFator*(.85+(p.reputacao??ovr*.65)/200),50000,230000000)/10000)*10000;
}
export function ganhosTemporadaExpress({perfil,clube,card,contrato}){
 const anual=contrato?.salarioAnual??salarioExpress(perfil,clube);
 const bonus=(card.titulos||[]).reduce((s,t)=>s+anual*(t.tipo==='continental'?.10:t.tipo==='selecao'?.05:.04),0)+(card.premios||[]).length*anual*.10;
 return {salario:anual,bonus:Math.round(bonus),poupado:Math.round((anual+bonus)*.55)};
}
export function salarioExpress(perfil,clube){
 const forca=clamp(clube?.forca??perfil.ovr,40,99);
 return Math.round(clamp(16000*Math.exp((perfil.ovr-45)*.12)*(.55+forca/100),12000,22000000)/1000)*1000;
}
export function resumoLegadoExpress(estado){
 const p=estado.perfil,anos=estado.temporadas||[],clubes=legadoClubesExpress(anos);
 const feitos=[],vistos=new Set();
 const add=(id,nome,ano)=>{if(!vistos.has(id)){vistos.add(id);feitos.push({id,nome,ano});}};
 let jogos=0,gols=0,assist=0,defesas=0,patrimonio=0,comDados=0;
 for(const a of anos){
  const antes={jogos,gols,assist,defesas};jogos+=a.jogos||0;gols+=a.gols||0;assist+=a.assist||0;defesas+=a.defesas||0;
  for(const [k,v] of Object.entries({jogos,gols,assist,defesas}))for(const alvo of (k==='jogos'?[100,500,1000]:k==='defesas'?[500,1000]:[100,250,500]))if(antes[k]<alvo&&v>=alvo)add(k+alvo,alvo+' '+(k==='assist'?'assistências':k),a.ano);
  for(const t of [...(a.titulos||[]),...(a.premios||[])])add('titulo:'+t.nome,t.nome,a.ano);
  if(a.ovrDepois>=90)add('ovr90','Overall 90 alcançado',a.ano);
  if(a.financas){patrimonio+=a.financas.poupado||0;comDados++;}
 }
 const relacoes=Object.entries(clubes).map(([nome,l])=>({nome,...l})).sort((a,b)=>b.pontos-a.pontos);
 return {valorMercado:valorMercadoExpress(p),patrimonio,comDados,temporadas:anos.length,relacoes,feitos:feitos.reverse()};
}
