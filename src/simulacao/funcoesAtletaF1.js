import {perfilAtletaHistoria,atributoEscala20Historia} from './perfilAtletaHistoria.js';
import {normalizarPosicao} from './profundidadeElenco.js';
import {podeAtuarNaVaga} from './escalacaoApta.js';
const papel=(id,nome,posicoes,pesos)=>Object.freeze({id,nome,posicoes:Object.freeze(posicoes),pesos:Object.freeze(pesos)});
export const FUNCOES_F1=Object.freeze([
 papel('goleiro','Goleiro',['GOL'],{reflexos:5,posicionamento:4,concentracao:3,agilidade:2,decisao:2}),
 papel('zagueiro','Zagueiro de cobertura',['ZAG'],{desarme:5,posicionamento:5,forca:3,concentracao:3,velocidade:2}),
 papel('lateral','Lateral de apoio',['LD','LE'],{cruzamento:5,resistencia:4,velocidade:3,desarme:3,passe:2}),
 papel('volante','Volante de proteção',['VOL','MC'],{desarme:5,posicionamento:4,decisao:4,forca:2,passe:2}),
 papel('organizador','Organizador',['MC','MEI','VOL'],{passe:5,visao:5,decisao:4,compostura:2,drible:2}),
 papel('ponta','Ponta de profundidade',['PD','PE'],{velocidade:5,drible:5,cruzamento:3,agilidade:3,finalizacao:2}),
 papel('finalizador','Finalizador',['ATA'],{finalizacao:5,compostura:5,posicionamento:4,decisao:3,forca:2})
]);
/** Similaridade técnica não equivale a nova aptidão de escalação.
 * A posição deve existir no cadastro. Nunca registra posição nova. */
export function funcoesAtletaF1(p){
 const perfil=perfilAtletaHistoria(p);if(!perfil)return [];
 const principal=normalizarPosicao(p.posicao);
 return FUNCOES_F1.flatMap(f=>{
  const posicoes=f.posicoes.filter(pos=>podeAtuarNaVaga(p,pos));
  if(!posicoes.length)return [];
  let soma=0,peso=0;
  for(const [k,w] of Object.entries(f.pesos)){soma+=perfil.atributos[k]*w;peso+=w;}
  return [{id:f.id,nome:f.nome,posicoes,principal:posicoes.includes(principal),nota:atributoEscala20Historia(soma/peso),atributos:Object.keys(f.pesos)}];
 }).sort((a,b)=>b.nota-a.nota||Number(b.principal)-Number(a.principal)||a.id.localeCompare(b.id));
}
export function compararFuncaoF1(atletas,idFuncao){
 const f=FUNCOES_F1.find(x=>x.id===idFuncao);if(!f)return [];
 const vistos=new Set();
 return (atletas||[]).flatMap(p=>{
  const id=p?.mundoId??p?.id;if(id==null||p.aposentado||vistos.has(String(id)))return [];
  vistos.add(String(id));
  const funcao=funcoesAtletaF1(p).find(x=>x.id===idFuncao);
  return funcao?[{id:String(id),nome:p.nome||'Atleta',posicao:normalizarPosicao(p.posicao),nota:funcao.nota,principal:funcao.principal}]:[];
 }).sort((a,b)=>b.nota-a.nota||Number(b.principal)-Number(a.principal)||a.id.localeCompare(b.id));
}
