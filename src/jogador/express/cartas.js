import {RETRATOS_CARTA} from '../../comum/posesCinematicas.js';
// Identidade visual: apenas metadados. OVR e conquistas não são alterados pelas cartas.
export const RANGS_CARTA = [
 {id:'bruto',nome:'Bruto',min:0,max:49,pose:'neutro',base:'#594b40',claro:'#a99b88',borda:'#b9aa93',tinta:'#fff5df'},
 {id:'bronze',nome:'Bronze',min:50,max:60,pose:'neutro',base:'#80502e',claro:'#d7a170',borda:'#e6b58d',tinta:'#25160e'},
 {id:'prata',nome:'Prata',min:61,max:70,pose:'determinacao',base:'#76848d',claro:'#e4e9ea',borda:'#f4f7fb',tinta:'#17212b'},
 {id:'ouro',nome:'Ouro',min:71,max:80,pose:'determinacao',base:'#bd9034',claro:'#f8df8c',borda:'#ffe8a5',tinta:'#332100'},
 {id:'elite',nome:'Elite',min:81,max:84,pose:'gratidao',base:'#222325',claro:'#8a743b',borda:'#d9b86e',tinta:'#fff1c8'},
 {id:'protagonista',nome:'Protagonista',min:85,max:87,pose:'capitania',base:'#102c51',claro:'#427daf',borda:'#83b8e8',tinta:'#f0f7ff'},
 {id:'estrela',nome:'Estrela',min:88,max:90,pose:'capitania',base:'#322042',claro:'#805ca8',borda:'#c8a4ed',tinta:'#faf0ff'},
 {id:'mundial',nome:'Classe mundial',min:91,max:94,pose:'determinacao',base:'#bfc5cc',claro:'#f5f3e9',borda:'#c4a368',tinta:'#25303a'},
 {id:'lendario',nome:'Lendário',min:95,max:99,pose:'capitania',base:'#112c4d',claro:'#315b8b',borda:'#dabb78',tinta:'#fff1c8'}
];
export const EDICOES_CARTA = {
 bola:{nome:'Bola de Ouro',pose:'gala',base:'#31230c',claro:'#9d762d',borda:'#e8c978',tinta:'#fff4c6',trofeu:'Bola de Ouro',tipo:'premio'},
 libertadores:{nome:'Glória eterna',pose:'comemoracao',base:'#1d2527',claro:'#777f81',borda:'#c6c9c3',tinta:'#fff',trofeu:'Libertadores',tipo:'continental'},
 champions:{nome:'Noite europeia',pose:'comemoracao',base:'#081d43',claro:'#315a9c',borda:'#a7c6f5',tinta:'#fff',trofeu:'Champions League',tipo:'continental'},
 copaMundo:{nome:'Campeão do mundo',pose:'gratidao',base:'#17374a',claro:'#8a793f',borda:'#e6cb7e',tinta:'#fff',trofeu:'Copa do Mundo',tipo:'selecao'},
 marco:{nome:'Marco de carreira',pose:'gol',base:'#162b3c',claro:'#537f94',borda:'#aed7dc',tinta:'#fff'},
 liga:{nome:'Rei da liga',pose:'comemoracao',base:'#10263e',claro:'#5480a8',borda:'#bbd9f3',tinta:'#fff'},
 copa:{nome:'Rei do mata-mata',pose:'comemoracao',base:'#302317',claro:'#8e643e',borda:'#e7bc80',tinta:'#fff'},
 europa:{nome:'Conquista europeia',pose:'comemoracao',base:'#311b16',claro:'#ae5c26',borda:'#ffbe71',tinta:'#fff'},
 conference:{nome:'Nova fronteira',pose:'comemoracao',base:'#132f36',claro:'#4c8596',borda:'#b5d8de',tinta:'#fff'},
 triplice:{nome:'Tríplice coroa',pose:'gratidao',base:'#21182f',claro:'#795ba0',borda:'#e8d095',tinta:'#fff'},
 lealdade:{nome:'Lealdade',pose:'capitania',base:'#0e2945',claro:'#3b6997',borda:'#bbd8fc',tinta:'#fff'},
 goleador:{nome:'Máquina de gols',pose:'gol',base:'#361b21',claro:'#a24851',borda:'#e9b093',tinta:'#fff'},
 muralha:{nome:'Muralha',pose:'determinacao',base:'#152d44',claro:'#547b9e',borda:'#c8e1f0',tinta:'#fff'},
 hall:{nome:'Hall da Fama',pose:'gala',base:'#15273a',claro:'#34597b',borda:'#dec280',tinta:'#fff1c8'}
};
export const rangoCarta=ovr=>RANGS_CARTA.find(r=>ovr<=r.max)||RANGS_CARTA.at(-1);
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const FUNDOS_CARTA=[['','Original'],['facetas','Lapidação'],['luz','Holofotes'],['metal','Metal escovado'],['noturno','Noite de gala'],['aurora','Aurora azul'],['arena','Arena iluminada'],['constelacao','Constelação'],['cristal','Cristal lapidado'],['safira','Safira profunda'],['arquivo','Arquivo dourado'],['prisma','Prisma azul']];
export const POSES_CARTA=[['','Automático por nível','Automático'],['neutro','Retrato','Retratos'],['determinacao','Concentrado','Retratos'],['gratidao','Agradecimento','Retratos'],['capitania','Capitão','Em campo'],['comemoracao','Comemoração','Comemorações'],['gol','Gol','Comemorações'],['gala','Cerimônia','Cerimônia'],...RETRATOS_CARTA.map(([id,nome,grupo])=>['arquivo:'+id,nome,grupo])];
// Uma regra única para cartas e editor: não altera os metadados de saves antigos.
// Famílias de acabamento: apenas apresentação, sem alterar raridade ou saves.
export function familiaCarta(carta){
 const e=carta?.edicao;
 if(e==='hall')return 'acervo';
 if(e==='bola')return 'premiacao';
 if(['libertadores','champions','copaMundo','liga','copa','europa','conference','triplice'].includes(e))return 'conquista';
 if(e&&Object.hasOwn(EDICOES_CARTA,e))return 'marco';
 return carta?.ovr>=81?'prestigio':'classica';
}
export const cartaFormal=edicao=>edicao==='bola'||edicao==='hall';
export const posePermitidaCarta=(edicao,pose)=>POSES_CARTA.some(([id,,grupo])=>id===pose&&(!cartaFormal(edicao)||!id||id==='gala'||grupo==='Cerimônia'));
export function resolverPoseCarta(carta,pose){
 const escolha=pose||carta.visual?.pose||'';
 return escolha&&posePermitidaCarta(carta.edicao,escolha)?escolha:(EDICOES_CARTA[carta.edicao]||rangoCarta(carta.ovr)).pose;
}
export function visualCarta(estado,id){
 const v=estado?.visuaisCartas?.[id]||{};
 return {fundo:FUNDOS_CARTA.some(([k])=>k===v.fundo)?v.fundo:'',pose:POSES_CARTA.some(([k])=>k===v.pose)?v.pose:''};
}
export function personalizarCarta(estado,id,alteracao){
 if(!estado?.perfil||!(id==='atual'||cartasDaCarreira(estado).some(c=>c.id===id)))return estado;
 const atual=visualCarta(estado,id),proximo={...atual};
 if(FUNDOS_CARTA.some(([k])=>k===alteracao?.fundo))proximo.fundo=alteracao.fundo;
 const edicao=id==='atual'?null:cartasDaCarreira(estado).find(c=>c.id===id)?.edicao;
 if(posePermitidaCarta(edicao,alteracao?.pose))proximo.pose=alteracao.pose;
 if(proximo.fundo===atual.fundo&&proximo.pose===atual.pose)return estado;
 return {...estado,visuaisCartas:{...estado.visuaisCartas,[id]:proximo}};
}
export function cartasDaCarreira(estado){
 const p=estado?.perfil;if(!p)return [];
 const anos=estado.temporadas||[],cartas=[],vistos=new Set();
 const criar=(id,ano,ovr,clube,idade,edicao=null,detalhe=null,extras={})=>{
 if(vistos.has(id))return;vistos.add(id);
 cartas.push({id,ano,ovr,clube,idade,edicao,detalhe,nome:p.nome,nac:p.nac,posicao:p.posicao,codigo:p.codigo,aparencia:p.aparencia,...extras,visual:visualCarta(estado,id)});
 };
 const inicial=anos[0],ovrInicial=inicial?.ovrAntes??p.ovr;
 criar('rank:'+rangoCarta(ovrInicial).id,inicial?.ano??estado.ano,ovrInicial,inicial?.clube??estado.clube,inicial?.idade??p.idade);
 const totais={jogos:0,gols:0,assist:0,defesas:0,cleanSheets:0};
 const marcos={jogos:[100,500,1000],gols:[100,250,500,1000],assist:[100,250],defesas:[500,1000],cleanSheets:[100,200]};
 const labels={jogos:'jogos',gols:'gols',assist:'assistências',defesas:'defesas',cleanSheets:'jogos sem sofrer gols'};
 const temporadasPorClube=new Map();
 for(const a of anos){
 const ovr=a.ovrDepois,idade=a.idade+1;
 criar('rank:'+rangoCarta(ovr).id,a.ano,ovr,a.clube,idade);
 for(const t of [...(a.titulos||[]),...(a.premios||[])]){
 const n=norm(t.nome);let edicao=n==='bola de ouro'?'bola':n==='libertadores'||n==='copa libertadores'?'libertadores':n==='champions league'?'champions':n==='copa do mundo'?'copaMundo':n==='europa league'?'europa':n==='conference league'?'conference':t.tipo==='liga'?'liga':t.tipo==='copa'?'copa':null;
 if(edicao)criar(edicao+':'+a.ano+(['liga','copa'].includes(edicao)?':'+n:''),a.ano,ovr,t.clube||a.clube,idade,edicao,t.nome,{trofeu:t.nome,tipoTrofeu:t.tipo});
 }
 const titulosClube=(a.titulos||[]).filter(t=>['liga','copa','continental'].includes(t.tipo));
 if(new Set(titulosClube.map(t=>t.tipo)).size===3)criar('triplice:'+a.ano,a.ano,ovr,a.clube,idade,'triplice','Liga, copa e continental');
 const temporadas=(temporadasPorClube.get(a.clube)||0)+1;temporadasPorClube.set(a.clube,temporadas);
 if([5,10,15].includes(temporadas))criar('lealdade:'+a.clube+':'+temporadas,a.ano,ovr,a.clube,idade,'lealdade',temporadas+' temporadas pelo clube');
 if(a.gols>=40)criar('goleador:'+a.ano,a.ano,ovr,a.clube,idade,'goleador',a.gols+' gols na temporada');
 if(p.posicao==='GOL'&&a.cleanSheets>=20)criar('muralha:'+a.ano,a.ano,ovr,a.clube,idade,'muralha',a.cleanSheets+' jogos sem sofrer gols');
 for(const [k,alvos] of Object.entries(marcos)){
 const antes=totais[k];totais[k]+=a[k]||0;
 for(const alvo of alvos)if(antes<alvo&&totais[k]>=alvo)criar('marco:'+k+':'+alvo,a.ano,ovr,a.clube,idade,'marco',alvo+' '+labels[k]);
 }
 }
 // Hall pessoal: memoriza o pico real, não cria título ou OVR artificial.
 if((estado.etapa==='fim'||estado.tecnicoExpress)&&anos.length){
 const melhor=anos.reduce((a,b)=>Math.max(b.ovrAntes,b.ovrDepois)>Math.max(a.ovrAntes,a.ovrDepois)?b:a);
 const pico=Math.max(melhor.ovrAntes,melhor.ovrDepois);
 criar('hall',melhor.ano,pico,melhor.clube,melhor.idade+(melhor.ovrDepois>=melhor.ovrAntes?1:0),'hall','Pico da carreira');
 }
 return cartas;
}
