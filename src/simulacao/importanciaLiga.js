import {ehClassico} from './classicos.js';
export const modoLiga=v=>v==='principais'?'principais':'jogo-a-jogo';
/** Classify using only pre-match data. No lookahead into simulated future scores. */
export function importanciaLiga({clube,adversario,rodada,total,tabela=[],forca,forcaAdv,ligaId}={}){
 const rival=typeof adversario==='string'?adversario:adversario?.nome;
 if(!clube||!rival||adversario?.folga)return null;
 if(ehClassico(clube,rival))return 'Clássico e rivalidade';
 const n=Number(total)||38,r=Number(rodada)||1;
 if(r===1)return 'Estreia no campeonato';
 const minha=tabela.find(t=>t.nome===clube),outra=tabela.find(t=>t.nome===rival);
 const restante=Math.max(1,n-r+1),fase=r/n;
 if(!minha||!outra||!Number.isFinite(minha.pontos)||!Number.isFinite(outra.pontos)||!minha.jogos){
  return r>=4&&Number.isFinite(forca)&&Number.isFinite(forcaAdv)&&forcaAdv>=85&&forcaAdv>=forca-4?'Adversário de alto nível':null;
 }
 const ordem=[...tabela].sort((a,b)=>a.posicao-b.posicao),tam=ordem.length;
 const diferenca=Math.abs(minha.pontos-outra.pontos),pos=minha.posicao,adv=outra.posicao;
 const perto=(p,limite)=>Math.abs(p-limite)<=2;
 const segunda=/serie.?b|segunda|championship|2bundes|ligue2/i.test(ligaId||'');
 const cortes=[1,...(segunda?[4]:[4,6]),Math.max(1,tam-4)];
 const disputa=cortes.some(l=>perto(pos,l)&&perto(adv,l));
 if(fase>=.28&&disputa&&diferenca<=4)return pos<=3&&adv<=3?'Confronto direto pelo título':pos>=tam-5&&adv>=tam-5?'Confronto direto pela permanência':segunda?'Confronto direto pelo acesso':'Confronto direto por posições';
 const lider=ordem[0],segundo=ordem[1];
 if(restante<=5&&pos<=3&&lider&&lider.pontos-minha.pontos<=3*restante&&(!segundo||pos!==1||minha.pontos-segundo.pontos<=3*restante))return 'Reta final na disputa pelo título';
 if(restante<=4&&tam>=8&&pos>=tam-5){const linha=ordem[Math.max(0,tam-5)];if(linha&&Math.abs(linha.pontos-minha.pontos)<=3*restante)return 'Rodada decisiva pela permanência';}
 if(restante<=3&&tam>=8&&pos>1&&cortes.slice(1,-1).some(l=>{const linha=ordem[l-1];return linha&&perto(pos,l)&&Math.abs(linha.pontos-minha.pontos)<=3*restante;}))return segunda?'Reta final pelo acesso':'Reta final por vaga continental';
 if(fase>=.25&&fase<=.9&&adv<=3&&Number.isFinite(forcaAdv)&&forcaAdv>=83&&Math.abs(pos-adv)<=5)return 'Adversário de destaque na liga';
 return null;
}
