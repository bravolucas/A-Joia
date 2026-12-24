// H4 — livro-sombra mensal. Nenhum atributo canônico é alterado.
// Cada janela deve ser encerrada pelo calendário, com oportunidades comprovadas.
const faixa=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const attrs=['velocidade','drible','finalizacao','passe','defesa','fisico'];
const picos={GOL:32,ZAG:30,VOL:29,MC:29,MEI:28,ATA:28,SA:28,LD:27,LE:27,PE:27,PD:27,MD:28,ME:28,ALE:27,ALD:27};
const arred=x=>Math.round(x*1000)/1000;
function hash(s){let h=2166136261;for(const x of s)h=Math.imul(h^x.charCodeAt(0),16777619);return(h>>>0)/4294967296;}
export function perfilCrescimentoH4(id){
 if(typeof id!=='string'||!id.trim())return null;
 const n=hash(id+'|H4');return n<.2?'precoce':n<.8?'regular':'tardio';
}
export function criarLivroH4(c){
 if(!c?.museuId||typeof c.museuId!=='string'||!Number.isInteger(c.ano)||!faixa(c.idade,16,50)||!picos[c.posicao]||!attrs.every(a=>faixa(c.attrs?.[a],1,99)&&faixa(c.potencial?.[a],1,99)))return null;
 return {versao:1,id:c.museuId,ano:c.ano,idade:c.idade,posicao:c.posicao,perfil:perfilCrescimentoH4(c.museuId),base:Object.fromEntries(attrs.map(a=>[a,c.attrs[a]])),tetos:Object.fromEntries(attrs.map(a=>[a,c.potencial[a]])),meses:[]};
}
function validarJanela(j){
 return j&&Number.isInteger(j.mes)&&j.mes>=1&&j.mes<=12&&j.encerrada===true&&
 Number.isSafeInteger(j.partidas)&&j.partidas>=2&&Number.isSafeInteger(j.fichas)&&j.fichas>=2&&j.fichas<=j.partidas&&
 Number.isSafeInteger(j.minutosPossiveis)&&j.minutosPossiveis>0&&Number.isSafeInteger(j.minutosObservados)&&j.minutosObservados>0&&j.minutosObservados<=j.minutosPossiveis&&
 Number.isSafeInteger(j.minutosAtleta)&&j.minutosAtleta>=0&&j.minutosAtleta<=j.minutosObservados&&
 j.fichas/j.partidas>=.5&&j.minutosObservados/j.minutosPossiveis>=.5&&
 (j.treino===null||faixa(j.treino,0,1))&&(j.indisponibilidade===null||faixa(j.indisponibilidade,0,1));
}
export function registrarMesH4(livro,janela){
 if(livro?.versao!==1||!validarJanela(janela)||janela.ano!==livro.ano||janela.atletaId!==livro.id)return livro;
 const {mes,partidas,fichas,minutosPossiveis,minutosObservados,minutosAtleta,treino,indisponibilidade}=janela;
 const dados={mes,partidas,fichas,minutosPossiveis,minutosObservados,minutosAtleta,treino,indisponibilidade};
 const anterior=livro.meses.find(x=>x.mes===mes);
 if(anterior){if(JSON.stringify(anterior)!==JSON.stringify(dados))throw Error('Conflito de janela H4.');return livro;}
 return {...livro,meses:[...livro.meses,dados].sort((a,b)=>a.mes-b.mes)};
}
export function projetarEvolucaoH4(livro){
 if(livro?.versao!==1)return null;
 const pico=picos[livro.posicao],idade=livro.idade,projecao={...livro.base};
 const limite=idade<=20?6:idade<=23?4:idade<=26?3:2;
 for(const m of livro.meses){
  const uso=(m.minutosAtleta+(m.minutosPossiveis-m.minutosObservados)*.5)/m.minutosPossiveis;
  const treino=m.treino??.5,lesao=m.indisponibilidade??0;
  const ritmo=livro.perfil==='precoce'?(idade<=21?1.2:.85):livro.perfil==='tardio'?(idade<=21?.8:1.2):1;
  for(const a of attrs){
   if(idade>pico){
    const fisico=['velocidade','fisico'].includes(a)?1.2:.65;
    const perda=Math.min(6,(idade-pico)*.65)*fisico*(1+lesao*.5)*(1-treino*.2)/12*(livro.posicao==='GOL'?.7:1)*(livro.foco===a?.75:1);
    projecao[a]=Math.max(Math.min(livro.base[a],35),projecao[a]-perda);
   }else{
    const teto=Math.max(livro.base[a],Math.min(livro.tetos[a],livro.base[a]+limite));
    // Foco do treino individual (H7): 1,35 no atributo escolhido e 0,93 nos demais (soma neutra).
    const foco=livro.foco?(livro.foco===a?1.35:.93):1;
    const taxa=(idade<=20?.25:idade<=23?.19:idade<=26?.12:.06)*ritmo*(.25+.75*uso)*(.8+.4*treino)*(1-.65*lesao)*foco;
    projecao[a]=Math.min(teto,projecao[a]+Math.max(0,livro.tetos[a]-projecao[a])*(1-Math.pow(1-clamp(taxa,0,.8),1/12)));
   }
  }
 }
 return {tipo:'projecao-experimental',mesesObservados:livro.meses.length,perfil:livro.perfil,foco:livro.foco||null,
 atributos:Object.fromEntries(attrs.map(a=>[a,arred(projecao[a])])),saldo:Object.fromEntries(attrs.map(a=>[a,arred(projecao[a]-livro.base[a])]))};
}
