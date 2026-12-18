// Ativação exclusivamente visual; não altera save, RNG, regras ou preferências salvas.
const MODOS_HISTORIA=new Set(['historia','treinador']);
export function visualizarDiamond(search='',modo=null){
 return MODOS_HISTORIA.has(modo)||new URLSearchParams(search).get('visualDiamond')==='1';
}
export function aplicarDiamondPreview(raiz,search='',modo=null){
 const ativo=visualizarDiamond(search,modo);
 if(ativo)raiz.dataset.diamondPreview='1';
 else delete raiz.dataset.diamondPreview;
 return ativo;
}

// Mantém o tema escolhido e a prévia explícita legada. Nenhuma preferência é escrita.
export function diamondPreviewAtivo(raiz=typeof document==='undefined'?null:document.documentElement){
 return raiz?.dataset?.diamondPreview==='1'&&raiz?.dataset?.visual==='diamante';
}
