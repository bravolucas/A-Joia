import {CALIBRACAO_CENTRAL} from './calibracaoCentral.js';
import {normalizarAparencia} from './aparenciaCinematica.js';
import {grauGrisalho} from './cabeloCinematico.js';

export const POSES_CENTRAL=Object.freeze([
 'bracos-cruzados','maos-na-cintura','sorriso','pensativo','punho-no-peito','decepcao',
 'munhequeira','bola','capitao','sobre-o-ombro','treinamento','contrato'
].map(p=>'central-'+p));

// Eventos futuros devem chegar tipados, nunca ser inferidos do texto exibido.
const POR_EVENTO=Object.freeze({
 contrato:'central-contrato',preJogo:'central-munhequeira',capitania:'central-capitao',
 destaque:'central-bola',conquista:'central-punho-no-peito',derrota:'central-decepcao',
 moralAlta:'central-sorriso',apresentacao:'central-sobre-o-ombro',
 recuperacao:'central-treinamento',partida:'central-maos-na-cintura'
});
export function poseContextualCentral({perfil=false,encerrando=false,treino=false,pendente=false,pendencias=0,evento}={}){
 if(perfil||encerrando)return null;
 if(evento==='contrato')return POR_EVENTO.contrato;
 if(pendente||pendencias>0)return 'central-pensativo';
 if(treino)return 'central-treinamento';
 return Object.hasOwn(POR_EVENTO,evento)?POR_EVENTO[evento]:'central-bracos-cruzados';
}
export function selecionarPoseCentral(arquivos,{aparencia,idade,pose}={}){
 const visual=normalizarAparencia(aparencia);
 if(!POSES_CENTRAL.includes(pose)||visual.tom!=='original'||visual.cabelo||grauGrisalho(idade)>0)return null;
 const cal=CALIBRACAO_CENTRAL[visual.modelo]?.[pose];
 if(!cal?.permitida)return null;
 const imagem=arquivos?.[visual.modelo]?.[pose];
 if(typeof imagem!=='string'||!imagem)return null;
 return {modelo:visual.modelo,pose,imagem,calibracao:{...cal,modelo:visual.modelo}};
}
export function catalogarPosesCentral(glob){
 const resultado={};
 for(const [caminho,url] of Object.entries(glob||{})){
  const match=caminho.match(/\/central-identidades\/(modelo-(?:0[1-9]|10))\/(central-[a-z-]+)\.webp$/);
  if(match&&POSES_CENTRAL.includes(match[2])&&typeof url==='string') (resultado[match[1]]??={})[match[2]]=url;
 }
 return resultado;
}
