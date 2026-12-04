import {POSES_CINEMATICAS,RETRATOS_CARTA,escolherPose} from './posesCinematicas.js';

// Uma identidade nova só entra no catálogo quando cobre todas as cenas do modelo A.
// Os arquivos devem manter a geometria e as regiões de uniforme/cabelo calibradas.
export const POSES_OBRIGATORIAS=Object.freeze([...new Set([...Object.values(POSES_CINEMATICAS).flat(),...RETRATOS_CARTA.map(([id])=>id)])]);
export const idIdentidadeValido=id=>typeof id==='string'&&/^modelo-[a-z0-9-]{1,40}$/.test(id);

export function catalogarIdentidades(originais,arquivos){
 const grupos={};
 for(const [path,url] of Object.entries(arquivos||{})){
  const m=path.match(/\/identidades\/(modelo-[a-z0-9-]{1,40})\/([a-z0-9-]+)\.webp$/);
  if(!m||!url||typeof url!=='string')continue;
  const [,id,pose]=m;if(!POSES_OBRIGATORIAS.includes(pose))continue;
  (grupos[id]??={})[pose]=url;
 }
 return [{id:'a',nome:'Modelo original',arquivos:originais},...Object.entries(grupos).filter(([,poses])=>POSES_OBRIGATORIAS.every(p=>poses[p])).sort(([a],[b])=>a.localeCompare(b)).map(([id,arquivos],i)=>({id,nome:'Atleta '+(i+2),arquivos}))];
}
export function selecionarImagemIdentidade(catalogo,modelo,pose,semente){
 const id=modelo||'a',identidade=catalogo.find(c=>c.id===id);
 if(!identidade)return null; // nunca substituir silenciosamente o rosto de uma carreira salva
 const imagem=escolherPose(pose,identidade.arquivos,semente);
 if(!imagem)return null;
 const poseId=Object.keys(identidade.arquivos).find(k=>identidade.arquivos[k]===imagem);
 return {imagem,poseId,modelo:identidade.id};
}
