// Piloto estritamente visual; não altera save, RNG, regras ou preferências salvas.
export function visualizarDiamond(search=''){
 return new URLSearchParams(search).get('visualDiamond')==='1';
}
export function aplicarDiamondPreview(raiz,search=''){
 const ativo=visualizarDiamond(search);
 if(ativo)raiz.dataset.diamondPreview='1';
 else delete raiz.dataset.diamondPreview;
 return ativo;
}

// Leitura apenas do DOM, sem gravar preferências. CSS também protege os outros temas.
export function diamondPreviewAtivo(raiz=typeof document==='undefined'?null:document.documentElement){
 return raiz?.dataset?.diamondPreview==='1'&&raiz?.dataset?.visual==='diamante';
}
