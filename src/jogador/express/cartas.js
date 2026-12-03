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
 hall:{nome:'Hall da Fama',pose:'gala',base:'#15273a',claro:'#34597b',borda:'#dec280',tinta:'#fff1c8'}
};
export const rangoCarta=ovr=>RANGS_CARTA.find(r=>ovr<=r.max)||RANGS_CARTA.at(-1);
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function cartasDaCarreira(estado){
 const p=estado?.perfil;if(!p)return [];
 const anos=estado.temporadas||[],cartas=[],vistos=new Set();
 const criar=(id,ano,ovr,clube,idade,edicao=null,detalhe=null)=>{
 if(vistos.has(id))return;vistos.add(id);
 cartas.push({id,ano,ovr,clube,idade,edicao,detalhe,nome:p.nome,nac:p.nac,posicao:p.posicao,codigo:p.codigo,aparencia:p.aparencia});
 };
 const inicial=anos[0],ovrInicial=inicial?.ovrAntes??p.ovr;
 criar('rank:'+rangoCarta(ovrInicial).id,inicial?.ano??estado.ano,ovrInicial,inicial?.clube??estado.clube,inicial?.idade??p.idade);
 const totais={jogos:0,gols:0,assist:0,defesas:0,cleanSheets:0};
 const marcos={jogos:[100,500,1000],gols:[100,250,500,1000],assist:[100,250],defesas:[500,1000],cleanSheets:[100,200]};
 const labels={jogos:'jogos',gols:'gols',assist:'assistências',defesas:'defesas',cleanSheets:'jogos sem sofrer gols'};
 for(const a of anos){
 const ovr=a.ovrDepois,idade=a.idade+1;
 criar('rank:'+rangoCarta(ovr).id,a.ano,ovr,a.clube,idade);
 for(const t of [...(a.titulos||[]),...(a.premios||[])]){
 const n=norm(t.nome);let edicao=n==='bola de ouro'?'bola':n==='libertadores'||n==='copa libertadores'?'libertadores':n==='champions league'?'champions':n==='copa do mundo'?'copaMundo':null;
 if(edicao)criar(edicao+':'+a.ano,a.ano,ovr,t.clube||a.clube,idade,edicao,t.nome);
 }
 for(const [k,alvos] of Object.entries(marcos)){
 const antes=totais[k];totais[k]+=a[k]||0;
 for(const alvo of alvos)if(antes<alvo&&totais[k]>=alvo)criar('marco:'+k+':'+alvo,a.ano,ovr,a.clube,idade,'marco',alvo+' '+labels[k]);
 }
 }
 // Hall pessoal: memoriza o pico real, não cria título ou OVR artificial.
 if(estado.etapa==='fim'&&anos.length){
 const melhor=anos.reduce((a,b)=>Math.max(b.ovrAntes,b.ovrDepois)>Math.max(a.ovrAntes,a.ovrDepois)?b:a);
 const pico=Math.max(melhor.ovrAntes,melhor.ovrDepois);
 criar('hall',melhor.ano,pico,melhor.clube,melhor.idade+(melhor.ovrDepois>=melhor.ovrAntes?1:0),'hall','Pico da carreira');
 }
 return cartas;
}
