// Derivação exclusivamente visual do vínculo confirmado. Não grava o save.
export function clubeApresentacaoDiamond(t){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.modoTreinadorRapido||t.aposentado||t.demitido||t.desempregado||t.tipoEquipe==='selecao'||!t.clube)return null;
 if(!['pretemporada','resultado'].includes(t.fase)||t.copasEmJogo||t.finaisPendentes?.length||t.temporadaPausada||t.andamento?.jogos||t.andamento?.rodadas)return null;
 const ultima=t.temporadas?.at(-1);
 if(!ultima&&t.fase==='pretemporada'&&t.clubeInicialEscolhido===true)return t.clube;
 const registro=t.contratacoesHistoria?.at(-1);
 if(registro?.tipoEquipe==='clube'&&registro.clube===t.clube&&registro.ano===t.ano&&(!ultima||ultima.clube!==t.clube||registro.retorno===true))return t.clube;
 return null;
}
