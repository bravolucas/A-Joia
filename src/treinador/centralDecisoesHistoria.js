// Apresentação de decisões já existentes; nunca avança o calendário.
const habilitado=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2;
export function centralDecisoesHistoria(t,{encerrada=false,primeira=false,semClube=false,compromisso=null,janela=null,desfalques=null}={}){
 if(!habilitado(t)||encerrada)return null;
 let principal;
 if(primeira||semClube||!t.clube||t.demitido||t.desempregado)principal={id:'emprego',titulo:'Defina seu próximo trabalho',descricao:'Consulte as propostas disponíveis na central de decisões.',destino:'decisao'};
 else if(t.partidaManualHistoria)principal={id:'retomar',titulo:'Retome a partida em andamento',descricao:'Continue do ponto registrado.',destino:'decisao'};
 else if(t.resultadoLigaPendente||(t.copasEmJogo?.pausa&&t.fase!=='calendario')||t.fase==='resultado')principal={id:'resultado',titulo:'Confira o resultado pendente',descricao:'Conclua a decisão atual antes de avançar.',destino:'decisao'};
 else if(janela?.janelaIntermediariaHabilitada)principal={id:'janela',titulo:'Janela intermediária aberta',descricao:janela.motivo,destino:'transferencias'};
 else if(t.fase==='pretemporada')principal={id:'preparacao',titulo:'Prepare a temporada',descricao:'Revise o elenco e o plano de jogo antes do primeiro compromisso.',destino:'decisao'};
 else if(compromisso?.tipo==='marco')principal={id:'marco',titulo:'Próxima etapa da competição',descricao:'Consulte a decisão registrada no calendário.',destino:'decisao'};
 else if(compromisso?.tipo==='copa'&&compromisso.campanha?.gruposSincronizadosHistoria&&!compromisso.decisao&&!compromisso.campanha.resultado&&(compromisso.campanha.pendenteIA||['liga','grupos'].includes(compromisso.campanha.fase)))principal={id:'copa-ia',titulo:'Rodada dos demais clubes',descricao:compromisso.campanha.nome+' · seu clube não joga nesta rodada.',destino:'decisao'};
 else if(compromisso?.adversario?.folga)principal={id:'folga',titulo:'Rodada de folga',descricao:'Avance pelo calendário quando estiver pronto.',destino:'decisao'};
 else {
  const adversario=compromisso?.adversario?.nome??compromisso?.decisao?.adversario;
  principal=typeof adversario==='string'&&adversario?{id:'partida',titulo:'Próximo compromisso: '+adversario,descricao:compromisso?.campanha?.nome??(Number.isInteger(compromisso?.rodada)?'Rodada '+compromisso.rodada:'Compromisso do calendário'),destino:'decisao'}:{id:'agenda',titulo:'Consulte a próxima decisão',descricao:'Acompanhe o andamento da carreira.',destino:'decisao'};
 }
 const alertas=[];
 if(!primeira&&!semClube&&t.clube&&!t.demitido&&!t.desempregado&&t.tipoEquipe!=='selecao'){
  if(principal.id!=='janela'&&(janela?.aberta||janela?.janelaIntermediariaHabilitada))alertas.push({id:'mercado',titulo:janela.rotulo,descricao:janela.motivo,destino:'transferencias'});
  if(Number.isInteger(desfalques)&&desfalques>0)alertas.push({id:'medico',titulo:desfalques===1?'1 atleta indisponível para o próximo jogo':desfalques+' atletas indisponíveis para o próximo jogo',descricao:'Consulte a preparação e o departamento médico no calendário.',destino:'decisao'});
 }
 return {principal,alertas};
}

// Mesma prioridade do compromisso real. A existência de uma copa futura não
// é autorização para abrir seu modal antes da liga.
export function rotaDecisaoHistoria(t,compromisso){
 if(!habilitado(t))return t?.copasEmJogo?'copa':'geral';
 if(t.resultadoLigaPendente)return 'liga';
 if(t.partidaManualHistoria)return t.partidaManualHistoria.tipo==='copa'?'copa':'liga';
 if(t.fase==='calendario'){
  if(['liga','playoff'].includes(compromisso?.tipo)&&!compromisso.adversario?.folga&&!compromisso.automatica)return 'liga';
  if(compromisso?.tipo==='copa')return 'copa';
  if(compromisso?.tipo==='marco')return 'marco';
  return 'calendario';
 }
 return t.copasEmJogo?'copa':'geral';
}
