import {ovrDoAno} from './painelCarreira.js';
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
 tecnicoInicio:{nome:'À beira do campo',pose:'gala',base:'#0b2847',claro:'#356e9e',borda:'#8fbad7',tinta:'#e9f5ff'},
 tecnicoPrestigio:{nome:'Prestígio técnico',pose:'gala',base:'#182949',claro:'#416fbb',borda:'#a3c7ff',tinta:'#fff'},
 tecnicoAcesso:{nome:'Ascensão',pose:'gala',base:'#112c40',claro:'#308eac',borda:'#a6e4eb',tinta:'#fff'},
 tecnicoCampeao:{nome:'Mestre campeão',pose:'gala',base:'#10253d',claro:'#496996',borda:'#e0c27c',tinta:'#fff3d6'},
 tecnicoContinental:{nome:'Glória continental',pose:'gala',base:'#17243e',claro:'#435d9d',borda:'#d2defb',tinta:'#fff'},
 tecnicoMundial:{nome:'Mestre do mundo',pose:'gala',base:'#11333e',claro:'#538c94',borda:'#ead08e',tinta:'#fff4d5'},
 tecnicoHistorico:{nome:'Temporada histórica',pose:'gala',base:'#211e41',claro:'#7060a5',borda:'#c8b0ef',tinta:'#fff'},
 tecnicoMarco:{nome:'Marco no banco',pose:'gala',base:'#182e48',claro:'#497399',borda:'#b3d4eb',tinta:'#fff'},
 tecnicoHall:{nome:'Hall dos treinadores',pose:'gala',base:'#0b1b31',claro:'#2d4a70',borda:'#e8c885',tinta:'#fff1c8'},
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
 if(e==='hall'||e==='tecnicoHall')return 'acervo';
 if(['tecnicoCampeao','tecnicoContinental','tecnicoMundial','tecnicoHistorico','tecnicoAcesso'].includes(e))return 'conquista';
 if(e==='bola')return 'premiacao';
 if(['libertadores','champions','copaMundo','liga','copa','europa','conference','triplice'].includes(e))return 'conquista';
 if(e&&Object.hasOwn(EDICOES_CARTA,e))return 'marco';
 return carta?.ovr>=81?'prestigio':'classica';
}
export const cartaFormal=edicao=>edicao==='bola'||edicao==='hall'||String(edicao||'').startsWith('tecnico');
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
 if(!estado?.perfil||!(id==='atual'||cartasDaCarreira(estado).some(c=>c.id===id)||cartasTreinadorExpress(estado).some(c=>c.id===id)))return estado;
 const atual=visualCarta(estado,id),proximo={...atual};
 if(FUNDOS_CARTA.some(([k])=>k===alteracao?.fundo))proximo.fundo=alteracao.fundo;
 const edicao=id==='atual'?null:[...cartasDaCarreira(estado),...cartasTreinadorExpress(estado)].find(c=>c.id===id)?.edicao;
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
 const nota=a=>Math.max(a.ovrAntes,a.ovrDepois,ovrDoAno(a));
 const melhor=anos.reduce((a,b)=>nota(b)>nota(a)?b:a);
 const pico=nota(melhor),noAno=pico>Math.max(melhor.ovrAntes,melhor.ovrDepois);
 criar('hall',melhor.ano,pico,melhor.clube,melhor.idade+(!noAno&&melhor.ovrDepois>=melhor.ovrAntes?1:0),'hall','Pico da carreira');
 }
 return cartas;
}

// Coleção técnica independente, com chaves próprias e reputação em vez de overall.
export function cartasTreinadorExpress(estado){
 const p=estado?.perfil,t=estado?.tecnicoExpress;if(!p||!t)return [];
 const anos=[...(t.temporadas||[])].sort((a,b)=>a.ano-b.ano),cartas=[],ids=new Set(),primeira=anos[0];
 const rep=a=>Number.isFinite(a?.reputacaoDepois)?a.reputacaoDepois:Number.isFinite(a?.reputacaoAntes)?a.reputacaoAntes:0;
 const criar=(chave,a,edicao,detalhe,extras={})=>{
  const id='tec:'+chave;if(ids.has(id))return;ids.add(id);
  cartas.push({id,ano:a.ano,ovr:rep(a),clube:a.clube||null,idade:a.idade,edicao,detalhe,nome:p.nome,nac:p.nac,posicao:'TEC',profissao:'treinador',codigo:p.codigo,aparencia:p.aparencia,...(a.tipoEquipe==='selecao'?{nacEquipe:a.nac}:{}),...extras,visual:visualCarta(estado,id)});
 };
 if(primeira)criar('inicio',{...primeira,reputacaoDepois:primeira.reputacaoAntes??rep(primeira)},'tecnicoInicio','Primeira temporada');
 let jogos=0,vitorias=0,titulos=0;const passagens=new Map(),faixas=new Set();
 for(const a of anos){
  const r=rep(a),faixa=r>=95?95:r>=90?90:r>=80?80:r>=70?70:r>=60?60:null;
  if(faixa&&!faixas.has(faixa)){faixas.add(faixa);criar('rep:'+faixa,a,'tecnicoPrestigio','Reputação '+r);}
  if(a.acesso==='Acesso'||(a.acesso?.para&&!a.rebaixado))criar('acesso:'+a.ano,a,'tecnicoAcesso','Acesso conquistado');
  const ganhos=a.titulos||[];
  for(const premio of a.premios||[]){if(premio?.nome&&a.premiacaoTecnica?.posicao===1)criar('premio:'+a.ano+':'+norm(premio.nome),a,'tecnicoHistorico',premio.nome);}
  for(const x of ganhos){if(!x?.nome)continue;const n=norm(x.nome),e=x.tipo==='selecao'&&n==='copa do mundo'?'tecnicoMundial':x.tipo==='continental'||x.tipo==='selecao'?'tecnicoContinental':'tecnicoCampeao';criar('titulo:'+a.ano+':'+n,a,e,x.nome,{trofeu:x.nome,tipoTrofeu:x.tipo});}
  if(new Set(ganhos.filter(x=>['liga','copa','continental'].includes(x.tipo)).map(x=>x.tipo)).size===3)criar('triplice:'+a.ano,a,'tecnicoHistorico','Tríplice coroa');
  if(a.tipoEquipe!=='selecao'&&a.posLiga===1&&Number.isFinite(a.posicaoEsperada)&&a.posicaoEsperada>=8)criar('surpresa:'+a.ano,a,'tecnicoHistorico','Campeão contra as expectativas');
  if(a.tipoEquipe!=='selecao'&&a.jogos>=20&&a.derrotas===0)criar('invicto:'+a.ano,a,'tecnicoHistorico','Liga invicta');
  const cont=(passagens.get(a.clube)||0)+1;passagens.set(a.clube,cont);
  if(a.clube&&[5,10,15].includes(cont))criar('casa:'+a.clube+':'+cont,a,'tecnicoMarco',cont+' temporadas · '+a.clube);
  for(const [k,antes,agora,alvos] of [['jogos',jogos,jogos+(a.jogos||0),[100,500,1000]],['vitórias',vitorias,vitorias+(a.vitorias||0),[100,250,500]],['títulos',titulos,titulos+ganhos.length,[5,10,20,30]]]){
   for(const alvo of alvos)if(antes<alvo&&agora>=alvo)criar('marco:'+k+':'+alvo,a,'tecnicoMarco',alvo+' '+k);
  }
  jogos+=a.jogos||0;vitorias+=a.vitorias||0;titulos+=ganhos.length;
 }
 if(t.fase==='fim'&&anos.length){const melhor=anos.reduce((a,b)=>rep(b)>rep(a)?b:a);criar('hall',melhor,'tecnicoHall','Pico da carreira técnica');}
 return cartas;
}
