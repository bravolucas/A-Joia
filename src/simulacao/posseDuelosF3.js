import {geradorTecnico} from '../treinador/momentosTecnico.js';
import {atributosAtletaPilotoF3} from './momentosAtributosF3.js';
import {vagaEmMinutoHistoria} from './papeisPartidaHistoria.js';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const ativos=(l,m)=>l.filter(p=>p.id!=null&&p.inicio<=m&&p.fim>=m&&!p.expulso&&!p.lesionado);
const media=(l,k)=>l.reduce((s,p)=>s+p[k],0)/l.length;
function atributos(estado,lista,minuto,plano,comBola,cache){
 const vagas=new Map((comBola?plano?.comBola:plano?.semBola||[])?.map(x=>[x.id,x.posicao])||[]);
 const campo=ativos(lista,minuto).filter(p=>vagaEmMinutoHistoria(p,minuto)!=='GOL');
 if(campo.length<6)return null;
 const ps=[];
 for(const p of campo){
  const pos=vagaEmMinutoHistoria(p,minuto),papel=vagas.get(String(p.id))||pos;
  const a=atributosAtletaPilotoF3(estado,p,pos,cache);if(!a)return null;
  ps.push({...a,papel});
 }
 const meio=ps.filter(p=>['MC','VOL','MEI'].includes(p.papel));
 const construcao=meio.length?meio:ps;
 const base={passe:media(construcao,'passe'),visao:media(construcao,'visao'),decisao:media(ps,'decisao'),desarme:media(ps,'desarme'),forca:media(ps,'forca'),drible:media(ps,'drible'),n:ps.length};
 if(!(estado.versaoCalibracaoF3>=2))return base;
 return {...base,
  passe:.68*base.passe+.17*media(construcao,'controleBola')+.15*media(construcao,'passeLongo'),
  drible:.70*base.drible+.18*media(ps,'equilibrio')+.12*media(ps,'aceleracao'),
  desarme:.65*base.desarme+.23*media(ps,'marcacao')+.12*media(ps,'antecipacao')};
}
const instr=(p,k)=>p?.instrucoes?.[k]??50;
function ritmoPassesPartidaF3(semente){
 // Média e dispersão por jogo observadas na fase de grupos da Euro 2024.
 const rng=geradorTecnico(semente+'|ritmo-passes-f3-v3');
 return 2.68+1.33*(rng()+rng()-1);
}
const estilo=p=>({posse:.04,pressao:.025,'bloco-baixo':-.04,'contra-ataque':-.025}[p?.estilo]??0);
function ajusteControleF3(estado,minuto){
 if(!(estado.versaoCalibracaoF3>=5))return 0;
 // A tendência do confronto e a fase de cinco minutos têm sementes próprias.
 // A fase dá continuidade ao controle sem depender da ordem de simulação.
 const fase=Math.floor((minuto-1)/5);
 const confronto=geradorTecnico(estado.semente+'|controle-f3-v5')();
 const momento=geradorTecnico(estado.semente+'|fase-controle-f3-v5|'+fase)();
 return .16*(2*confronto-1)+.06*(2*momento-1);
}
// Uma linha compacta por minuto: [minuto, posseProEmSegundos,
// passesPro, certosPro, passesContra, certosContra, duelosPro, duelosContra].
// Os dois intervalos de 30s são eventos simulados do motor, não inferência do placar.
export function simularPosseMinutoF3(estado,minuto,cache=new Map()){
 if(!estado?.pilotoPosseF3||!estado.adversarioConfirmadoHistoria||!estado.escalacao?.cadastroConfirmadoHistoria)return null;
 const planos=estado.planosTaticosF4??{},lados={pro:estado.participantes,contra:estado.oponentes};
 const a={},d={};
 for(const lado of ['pro','contra']){
  a[lado]=atributos(estado,lados[lado],minuto,planos[lado],true,cache);
  d[lado]=atributos(estado,lados[lado],minuto,planos[lado],false,cache);
  if(!a[lado]||!d[lado])return null;
 }
 const pa=planos.pro,pb=planos.contra;
 const controle=x=>.6*x.passe+.25*x.visao+.15*x.decisao;
 const divisorControle=estado.versaoCalibracaoF3>=5?100:180;
 const prob=clamp(.5+(controle(a.pro)-controle(a.contra))/divisorControle
  +(a.pro.n-a.contra.n)*.035+estilo(pa)-estilo(pb)
  +(instr(pa,'pressao')-instr(pb,'pressao'))/1000+ajusteControleF3(estado,minuto),.22,.78);
 const rng=geradorTecnico(estado.semente+'|posse-f3-v1|'+minuto),linha=[minuto,0,0,0,0,0,0,0];
 // A série adicional tem semente própria para preservar posse e duelos da versão 2.
 const rngPasses=estado.versaoCalibracaoF3>=3?geradorTecnico(estado.semente+'|passes-f3-v3|'+minuto):null;
 const ritmoPasses=rngPasses?ritmoPassesPartidaF3(estado.semente):0;
 for(let i=0;i<2;i++){
  const lado=rng()<prob?'pro':'contra',rival=lado==='pro'?'contra':'pro',p=planos[lado],op=planos[rival],x=a[lado],y=d[rival];
  if(lado==='pro')linha[1]+=30;
  const base=lado==='pro'?2:4;
  const tentativas=Math.max(1,Math.round(2+rng()*2+(instr(p,'ritmo')-50)/50));
  const acerto=clamp(.78+(x.passe-70)/180+(x.decisao-70)/400-(instr(op,'pressao')-50)/500-Math.abs(instr(p,'largura')-instr(op,'largura'))/1000,.42,.96);
  linha[base]+=tentativas;
  for(let k=0;k<tentativas;k++)linha[base+1]+=Number(rng()<acerto);
  if(rngPasses){
   const inteiros=Math.floor(ritmoPasses);
   const adicionais=inteiros+Number(rngPasses()<ritmoPasses-inteiros);
   linha[base]+=adicionais;
   for(let k=0;k<adicionais;k++)linha[base+1]+=Number(rngPasses()<acerto);
  }
  const duelo=clamp(.5+(x.drible+x.forca-y.desarme-y.forca)/240,.20,.80);
  linha[rng()<duelo?(lado==='pro'?6:7):(lado==='pro'?7:6)]++;
 }
 // Posse do próprio minuto influencia moderadamente o volume de chances.
 // Ambos os lados continuam capazes de finalizar mesmo em transição.
 const fatores={pro:clamp(.9+linha[1]/300+(instr(pb,'linha')-50)/1500,.87,1.13),contra:clamp(.9+(60-linha[1])/300+(instr(pa,'linha')-50)/1500,.87,1.13)};
 return {linha,fatores};
}
export function resumoPosseF3(estado){
 if(!estado?.pilotoPosseF3||!Array.isArray(estado.posseF3))return null;
 const duracao=estado.encerramento?estado.encerramento.minuto-1:estado.ate;
 if(!Number.isInteger(duracao)||duracao<1||duracao>120)return null;
 const r={minutos:0,pro:{segundos:0,passes:0,certos:0,duelos:0},contra:{segundos:0,passes:0,certos:0,duelos:0}};
 const vistos=new Set();
 for(const l of estado.posseF3){
  if(!Array.isArray(l)||l.length!==8||!l.every(Number.isInteger)||l[0]<1||l[0]>duracao||vistos.has(l[0])||![0,30,60].includes(l[1])||l.slice(2).some(n=>n<0)||l[3]>l[2]||l[5]>l[4]||l[6]+l[7]!==2)return null;
  vistos.add(l[0]);r.minutos++;r.pro.segundos+=l[1];r.contra.segundos+=60-l[1];
  for(const [lado,i,j] of [['pro',2,6],['contra',4,7]]){r[lado].passes+=l[i];r[lado].certos+=l[i+1];r[lado].duelos+=l[j];}
 }
 if(!r.minutos)return null;
 return {...r,cobertura:r.minutos/duracao,pro:{...r.pro,posse:r.pro.segundos/(60*r.minutos)},contra:{...r.contra,posse:r.contra.segundos/(60*r.minutos)}};
}


export function estatisticasPilotoDaPartidaF3(jogo){
 const estado=jogo?.dinamicaHistoria;
 if(!estado||!jogo.casa||!jogo.fora||jogo.casa===jogo.fora)return null;
 const proEmCasa=estado.pro===jogo.casa&&estado.contra===jogo.fora;
 const proFora=estado.pro===jogo.fora&&estado.contra===jogo.casa;
 if(!proEmCasa&&!proFora)return null;
 const resumo=resumoPosseF3(estado);
 if(!resumo)return null;
 const ladoCasa=proEmCasa?'pro':'contra',ladoFora=proEmCasa?'contra':'pro';
 return {
  minutos:resumo.minutos,cobertura:resumo.cobertura,
  equipes:[
   {nome:jogo.casa,lado:ladoCasa,...resumo[ladoCasa]},
   {nome:jogo.fora,lado:ladoFora,...resumo[ladoFora]}
  ]
 };
}
