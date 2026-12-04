// Express: identidade independente da nacionalidade e dos atributos.
export const IDENTIDADE_LEGADA='original';
export const POSES_EXPRESS=['neutro','determinacao','treino','comemoracao','gol','gratidao','capitania','decepcao','recuperacao','apresentacao','despedida','gala'];
export const POSES_OBRIGATORIAS=['neutro','determinacao','comemoracao','decepcao','gala'];
export const CATALOGO_EXPRESS=[
 {id:'original',nome:'Original A JOIA',tipo:'todos',legado:true},
 {id:'p001',nome:'Modelo 01',tipo:'linha',descricao:'Cabelo raspado, rosto arredondado'},
 {id:'p002',nome:'Modelo 02',tipo:'linha',descricao:'Cabelo crespo, rosto alongado'},
 {id:'p003',nome:'Modelo 03',tipo:'linha',descricao:'Cabelo ondulado, sem barba'},
 {id:'p004',nome:'Modelo 04',tipo:'linha',descricao:'Cabelo raspado, maxilar marcado'},
 {id:'p005',nome:'Modelo 05',tipo:'linha',descricao:'Cabelo liso, franja lateral'},
 {id:'p006',nome:'Modelo 06',tipo:'linha',descricao:'Cabelo cacheado, rosto oval'},
 {id:'p007',nome:'Modelo 07',tipo:'linha',descricao:'Cabelo curto, sobrancelhas grossas'},
 {id:'p008',nome:'Modelo 08',tipo:'linha',descricao:'Cabelo ondulado, rosto quadrado'},
 {id:'gk001',nome:'Goleiro 01',tipo:'goleiro',descricao:'Cabelo curto, luvas'},
 {id:'gk002',nome:'Goleiro 02',tipo:'goleiro',descricao:'Cabelo crespo, luvas'},
 {id:'gk003',nome:'Goleiro 03',tipo:'goleiro',descricao:'Cabelo liso, luvas'}
];
export function indexarRetratosExpress(arquivos={}){
 const indice={};
 for(const [caminho,url] of Object.entries(arquivos)){
  const m=caminho.match(/\/players\/(?:field|goalkeeper)\/([a-z0-9]+)\/([a-z0-9-]+)\.(?:webp|png)$/);
  if(!m||typeof url!=='string'||!url)continue;
  const [,id,arquivo]=m,pose=POSES_EXPRESS.find(p=>arquivo===p||arquivo.startsWith(p+'-'));
  if(!pose)continue;
  ((indice[id]??={})[pose]??=[]).push({arquivo,url});
 }
 for(const poses of Object.values(indice))for(const variantes of Object.values(poses))variantes.sort((a,b)=>a.arquivo.localeCompare(b.arquivo));
 return indice;
}
export function identidadesDisponiveisExpress(indice={},posicao='ATA'){
 return CATALOGO_EXPRESS.filter(m=>m.legado||((m.tipo==='goleiro')===(posicao==='GOL')&&POSES_OBRIGATORIAS.every(p=>indice[m.id]?.[p]?.length)));
}
const hash=s=>[...String(s)].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,7);
export function retratoExpress({indice={},identidade,pose='neutro',semente=''}){
 if(!identidade||identidade===IDENTIDADE_LEGADA)return null;
 const poses=indice[identidade];
 if(!poses)return null;
 const alternativas=pose==='gala'||pose.startsWith('premio-')||pose==='gala-decepcao'?['gala']:[pose,'determinacao','neutro'];
 const variantes=alternativas.map(p=>poses[p]).find(v=>v?.length);
 return variantes?.[hash(semente+'|'+identidade+'|'+pose)%variantes.length]?.url||null;
}
