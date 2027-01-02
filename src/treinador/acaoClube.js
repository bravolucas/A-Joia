import {useState} from 'react';
/** Uma ação do clube por vez, com a resposta do jogo pronta para mostrar na tela. */
export function useAcaoClube(onNegociar){
 const [ocupado,O]=useState(false),[mensagem,M]=useState('');
 const agir=async(tipo,id,opcoes)=>{if(ocupado||!onNegociar)return null;O(true);M('');try{const r=await onNegociar(tipo,id,opcoes);M(r?.texto||'Não foi possível confirmar.');return r;}catch(e){M(e.message);return null;}finally{O(false);}};
 return {ocupado,mensagem,agir,limpar:()=>M('')};
}
