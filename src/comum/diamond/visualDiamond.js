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
