// Apoio de leitura do mercado: agrupa e sugere a partir da lista pública do
// scouting. Não consulta OVR, não cria dados e não altera a carreira.
import {LIGAS} from '../dados/data.js';
export const textoBusca=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();

// Ligas na ordem do menu, com a bandeira do país. A MLS e as demais seguem os códigos da arte.
export const LIGAS_MERCADO=Object.freeze([['brasileirao','BRA'],['serieB','BRA'],['serieC','BRA'],['serieD','BRA'],['inglaterra','ENG'],['inglaterra2','ENG'],['espanha','ESP'],['espanha2','ESP'],['italia','ITA'],['italia2','ITA'],['alemanha','ALE'],['alemanha2','ALE'],['franca','FRA'],['franca2','FRA'],['portugal','POR'],['portugal2','POR'],['holanda','HOL'],['turquia','TUR'],['argentina','ARG'],['sulamericano',null],['mls','EUA'],['arabia','ARS']]);

// Campo em pé, ataque no alto: um lugar por posição, sem sobrepor.
export const CAMPO_POSICOES=Object.freeze({ATA:[50,9],PE:[17,20],PD:[83,20],MEI:[50,27],MC:[50,44],VOL:[50,60],LE:[15,72],LD:[85,72],ZAG:[50,77],GOL:[50,93]});
export const NOMES_POSICOES=Object.freeze({GOL:'Goleiro',LD:'Lateral-direito',LE:'Lateral-esquerdo',ZAG:'Zagueiro',VOL:'Volante',MC:'Meia central',MEI:'Meia ofensivo',PD:'Ponta-direita',PE:'Ponta-esquerda',ATA:'Atacante'});
export const SETORES_MERCADO=Object.freeze([['','Todos'],['DEF','Defesa'],['MEI','Meio'],['ATA','Ataque']]);
const SETOR={GOL:'DEF',LD:'DEF',LE:'DEF',ZAG:'DEF',VOL:'MEI',MC:'MEI',MEI:'MEI',PD:'ATA',PE:'ATA',ATA:'ATA'};
export const setorDaPosicao=p=>SETOR[p]||'';
const ORDEM=['GOL','LD','ZAG','LE','VOL','MC','MEI','PD','PE','ATA'];

/** Ligas → clubes → atletas, a partir dos registros públicos do scouting. */
export function agruparTimesMercado(lista=[]){
 const ligas=new Map();
 for(const j of lista){
  if(!j?.clube||!j.liga)continue;
  if(!ligas.has(j.liga))ligas.set(j.liga,new Map());
  const clubes=ligas.get(j.liga);
  if(!clubes.has(j.clube))clubes.set(j.clube,{nome:j.clube,liga:j.liga,atletas:[],valor:0});
  const t=clubes.get(j.clube);t.atletas.push(j);t.valor+=Number.isFinite(j.valor)?j.valor:0;
 }
 const ordem=new Map(LIGAS_MERCADO.map(([id],i)=>[id,i]));
 return [...ligas].map(([id,clubes])=>({id,nome:LIGAS[id]?.nome||id,bandeira:LIGAS_MERCADO.find(l=>l[0]===id)?.[1]||null,
  clubes:[...clubes.values()].sort((a,b)=>b.valor-a.valor||a.nome.localeCompare(b.nome,'pt-BR'))}))
  .sort((a,b)=>(ordem.get(a.id)??99)-(ordem.get(b.id)??99));
}
export function elencoDoTimeMercado(time,setor=''){
 return (time?.atletas||[]).filter(j=>!setor||setorDaPosicao(j.posicao)===setor)
  .sort((a,b)=>setor?(b.valor??-1)-(a.valor??-1)||a.nome.localeCompare(b.nome,'pt-BR'):(ORDEM.indexOf(a.posicao)-ORDEM.indexOf(b.posicao))||(b.valor??-1)-(a.valor??-1)||a.nome.localeCompare(b.nome,'pt-BR'));
}
// Quem começa pelo texto vem antes de quem só o contém; empate pelo valor público.
export function sugerirMercado(ligas=[],lista=[],texto='',{times=3,jogadores=5}={}){
 const q=textoBusca(texto);if(q.length<2)return null;
 const nota=n=>{const t=textoBusca(n);return t===q?3:t.startsWith(q)?2:t.split(/\s+/).some(p=>p.startsWith(q))?1:t.includes(q)?0:-1;};
 const acha=(itens,nome,valor,n)=>itens.map(x=>[nota(nome(x)),x]).filter(([p])=>p>=0).sort((a,b)=>b[0]-a[0]||valor(b[1])-valor(a[1])||nome(a[1]).localeCompare(nome(b[1]),'pt-BR')).slice(0,n).map(([,x])=>x);
 const clubes=acha(ligas.flatMap(l=>l.clubes),x=>x.nome,x=>x.valor,times);
 return {ligas:acha(ligas,x=>x.nome,x=>x.clubes.length,2),times:clubes,jogadores:acha(lista,x=>x.nome,x=>x.valor??-1,jogadores),
  atalho:clubes[0]?{clube:clubes[0].nome,idadeMax:21,texto:`Jogadores do ${clubes[0].nome} até 21 anos`}:null};
}

// Cinco atributos que mais contam em cada posição, para a comparação direta.
const CHAVES={GOL:['reflexos','posicionamento','agilidade','concentracao','decisao'],LD:['cruzamento','desarme','velocidade','resistencia','posicionamento'],ZAG:['desarme','posicionamento','forca','concentracao','decisao'],VOL:['desarme','passe','posicionamento','resistencia','decisao'],MC:['passe','drible','visao','resistencia','decisao'],MEI:['passe','drible','visao','finalizacao','decisao'],PD:['drible','velocidade','cruzamento','finalizacao','agilidade'],ATA:['finalizacao','velocidade','forca','compostura','decisao']};
CHAVES.LE=CHAVES.LD;CHAVES.PE=CHAVES.PD;
export const atributosDaPosicao=p=>CHAVES[p]||CHAVES.MC;
/** Faixas observadas do candidato ao lado do número exato do seu atleta. */
export function compararComTitular(relatorio,atributosProprios,posicao){
 const bandas=Object.assign({},...Object.values(relatorio?.atributosObservadosF7||{}));
 return atributosDaPosicao(posicao).filter(k=>Array.isArray(bandas[k])).map(k=>({chave:k,faixa:bandas[k],seu:Number.isFinite(atributosProprios?.[k])?atributosProprios[k]:null}));
}
/** O titular da posição que um reforço disputaria: o de menor OVR entre os escalados ali. */
export function titularDaPosicao(titulares=[],posicao){
 return titulares.filter(j=>j.id!==null&&j.setor===posicao).sort((a,b)=>(a.ovr??0)-(b.ovr??0))[0]||null;
}
